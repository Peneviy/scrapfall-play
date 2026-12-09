var Bosses = {

  list: [
    {
      id: 'crusher', shape: 4, hpMul: 1, dmgMul: 1, speed: 40, r: 46,
      body: '#3a4a56', trim: '#f0a24a',
      ru: { n: 'ДРОБИТЕЛЬ', d: 'Бьёт кольцом пуль, но в кольце всегда есть дыра' },
      en: { n: 'CRUSHER', d: 'Fires a ring of bullets, but the ring always has a gap' },
      ai: function (e, dt, d) {
        var K = Bosses.K.crusher;
        if (e.aim > 0) {
          e.vx = e.vy = 0;
          e.aim -= dt;
          if (e.aim <= 0) {
            FX.ring(e.x, e.y, e.r, e.r + 100, CFG.col.enemyShot, 0.4, 3);
            var hw = K.gap / 2, n = K.n, span = Math.PI * 2 - K.gap;
            for (var i = 0; i < n; i++) {
              Game.spawnEnemyBullet(e.x, e.y, e.chargeAng + hw + (i + 0.5) / n * span, K.sp, e.dmg * 0.5, CFG.col.enemyShot);
            }
            Snd.play('shotBig');
            if (++e.n1 >= K.salvos) { e.n1 = 0; Bosses.open(e, K.heat, K.heatK, 'heat'); }
          }
          return;
        }
        Bosses.approach(e, d, 260, 1.2, 0.5);
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(K.cd[0], K.cd[1]);
          e.aim = K.tell;
          e.chargeAng = Math.random() < K.back ? e.ang + Math.PI + U.rand(-0.5, 0.5)
            : e.ang + (Math.random() < 0.5 ? -1 : 1) * U.rand(K.off[0], K.off[1]);
          Bosses.mark({ k: 'fan', x: e.x, y: e.y, a: e.chargeAng, hw: K.gap / 2, r: 560, t: K.tell, c: '#d8f6ff', o: e, safe: true, follow: true,
            ring: K.n, rc: e.bd.trim, rin: e.r });
          Snd.play('tell');
        }
        e.t2 -= dt;
        if (e.t2 <= 0) {
          e.t2 = U.rand(7, 10);
          for (var k = 0; k < 4; k++) {
            var a = Math.random() * 6.28;
            Enemies.summon('runner', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80);
          }
          FX.burst(e.x, e.y, 14, e.bd.trim, 200, 0.5, 3);
        }
      }
    },

    {
      id: 'driller', shape: 3, hpMul: 0.85, dmgMul: 1.4, speed: 34, r: 42,
      body: '#5a3b2c', trim: '#ffb07a',
      ru: { n: 'БУРИЛЬЩИК', d: 'Таранит по прямой, не разбирая стен' },
      en: { n: 'DRILLER', d: 'Rams in a straight line, walls or not' },
      ai: function (e, dt, d) {
        var K = Bosses.K.driller;
        if (e.charge > 0) {
          e.charge -= dt;
          e.vx = Math.cos(e.chargeAng) * K.sp;
          e.vy = Math.sin(e.chargeAng) * K.sp;
          FX.spray(e.x, e.y, e.chargeAng + Math.PI, 2, e.bd.trim, 200);
          var fx = e.x + Math.cos(e.chargeAng) * e.r * 0.9, fy = e.y + Math.sin(e.chargeAng) * e.r * 0.9;
          if (World.blocked(fx, fy)) {
            e.charge = 0;
            FX.shake(12);
            FX.burst(fx, fy, 22, '#c9b08a', 260, 0.6, 4);
            Snd.play('boom');
            Bosses.open(e, K.stuck, K.stuckK, 'stuck');
          } else if (e.charge <= 0) {
            FX.burst(fx, fy, 14, '#c9b08a', 160, 0.5, 3);
            Bosses.open(e, K.dig, K.digK, 'dig');
          }
          return;
        }
        if (e.aim > 0) {
          e.aim -= dt;
          e.vx = e.vy = 0;
          e.chargeAng = U.turn(e.chargeAng, e.ang, 2.2 * dt);
          var ray = Bosses.ray(e.x, e.y, e.chargeAng, K.sp * K.time + e.r);
          e.m.x = ray.d; e.m.y = ray.hit ? 1 : 0;
          if (e.aim <= 0) {
            e.charge = K.time;
            Snd.play('boom');
            FX.shake(6);
          }
          return;
        }
        Bosses.approach(e, d, 200, 1, 0.4);
        e.t1 -= dt;
        if (e.t1 <= 0 && d < 720) {
          e.t1 = U.rand(3.2, 4.4);
          e.aim = 0.85;
          e.chargeAng = e.ang;
          FX.ring(e.x, e.y, e.r, e.r + 40, e.bd.trim, 0.8, 2);
          Snd.play('tell');
        }
      }
    },

    {
      id: 'weaver', shape: 6, hpMul: 0.95, dmgMul: 0.9, speed: 46, r: 40,
      body: '#3f5c3a', trim: '#b6e07a',
      ru: { n: 'ТКАЧ', d: 'Прячется за опорами и тянет нити' },
      en: { n: 'WEAVER', d: 'Hides behind pylons and pulls threads' },
      phases: [0.5],
      ai: function (e, dt, d) {
        var K = Bosses.K.weaver, ph = e.mech ? 0 : e.ph, p = Game.player;
        if (ph === 0) {
          if (e.inv) {
            Bosses.approach(e, d, 430, 0.25, -0.3);
            var ox = e.x - e.m.px, oy = e.y - e.m.py;
            if (ox * ox + oy * oy > K.stay * K.stay && e.vx * ox + e.vy * oy > 0) e.vx = e.vy = 0;
          } else Bosses.approach(e, d, 430, 1, -1);
          var alive = Bosses.pylonsAlive(e);
          if (e.inv && alive && U.dist2(e.x, e.y, e.m.px, e.m.py) > K.lost * K.lost) {
            Bosses.plant(e, true);
            alive = Bosses.pylonsAlive(e);
          }
          if (e.inv && !alive) {
            e.inv = false; e.n1 = K.bare;
            FX.ring(e.x, e.y, e.r, e.r + 160, e.bd.trim, 0.6, 5);
            Bosses.open(e, K.snap, K.snapK, 'snap');
            return;
          } else if (!e.inv && !alive) {
            e.n1 -= dt;
            if (e.n1 <= 0) Bosses.plant(e);
          }
        } else {
          Bosses.approach(e, d, 300, 1, 0.3);
          if (e.tie > 0) {
            e.tie -= dt;
            var r = Bosses.ray(e.x, e.y, e.ang, d);
            if (r.hit) {
              e.tie = 0;
              FX.burst((e.x + p.x) / 2, (e.y + p.y) / 2, 16, e.bd.trim, 220, 0.5, 3);
              Snd.play('snap');
              Bosses.open(e, K.snap, K.snapK, 'snap');
              return;
            }
            if (p.dashT <= 0 && d > e.r + p.r + 20) {
              p.x -= Math.cos(e.ang) * K.pull * dt;
              p.y -= Math.sin(e.ang) * K.pull * dt;
              World.resolve(p);
            }
          } else if (e.aim > 0) {
            e.aim -= dt;
            if (e.aim <= 0) { e.tie = K.tieT; Snd.play('thread'); }
          } else {
            e.t2 -= dt;
            if (e.t2 <= 0 && d < 680 && !Bosses.ray(e.x, e.y, e.ang, d).hit) {
              e.t2 = U.rand(K.tieCd[0], K.tieCd[1]);
              e.aim = K.tieTell;
              Snd.play('threadTell');
            }
          }
        }
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(2.2, 3);
          for (var i = -1; i <= 1; i++) {
            Game.spawnEnemyBullet(e.x, e.y, e.ang + i * 0.22, 250, e.dmg * 0.45, CFG.col.spit);
          }
        }
      },
      onPhase: function (e) {
        Bosses.dropPylons(e);
        e.inv = false;
        e.t2 = 1.5;
      }
    },

    {
      id: 'frostmaw', shape: 5, hpMul: 1.15, dmgMul: 1.1, speed: 52, r: 44,
      body: '#2f4f66', trim: '#7ec8ff',
      ru: { n: 'МОРОЗНИК', d: 'Пускает по земле ледяное кольцо' },
      en: { n: 'FROSTMAW', d: 'Sends an icy ring crawling across the ground' },
      ai: function (e, dt, d) {
        if (e.charge > 0) {
          e.charge -= dt;
          e.vx = Math.cos(e.chargeAng) * 620;
          e.vy = Math.sin(e.chargeAng) * 620;
          return;
        }
        var K = Bosses.K.frostmaw;
        if (e.aim > 0) {
          e.vx = e.vy = 0;
          e.aim -= dt;
          if (e.aim <= 0) {
            Bosses.frost.push({ x: e.x, y: e.y, r: e.r, max: K.max, sp: K.sp, dmg: e.dmg * 0.35, hit: false, o: e });
            FX.ring(e.x, e.y, e.r, e.r + 60, e.bd.trim, 0.4, 4);
            Snd.play('frostRing');
            Bosses.open(e, K.tired, K.tiredK, 'tired');
          }
          return;
        }
        Bosses.approach(e, d, 300, 1.1, 0.6);
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(K.cd[0], K.cd[1]);
          e.aim = K.tell;
          Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: e.r * 2.4, t: K.tell, c: e.bd.trim, o: e, follow: true });
          Snd.play('frostTell');
        }
        e.t2 -= dt;
        if (e.t2 <= 0 && d < 300) {
          e.t2 = U.rand(5.5, 7.5);
          e.charge = 0.5;
          e.chargeAng = e.ang;
        }
      }
    },

    {
      id: 'hive', shape: 8, hpMul: 1.5, dmgMul: 2.0, speed: 32, r: 52,
      body: '#4a3a5c', trim: '#b79ad6',
      ru: { n: 'УЛЕЙ', d: 'Рожает рой, потом сбрасывает соты, а под конец пускает личинок' },
      en: { n: 'HIVE', d: 'Breeds swarms, then sheds combs, and at the end lets loose larvae' },
      phases: [0.66, 0.33],
      ai: function (e, dt, d) {
        var K = Bosses.K.hive, ph = e.mech ? 0 : e.ph;
        if (e.shield > 0) e.shield -= dt;
        if (e.aim > 0) {
          e.vx = e.vy = 0;
          e.aim -= dt;
          if (e.aim > 0) return;
          if (ph === 2) {
            Bosses.larvae(e);
            Bosses.open(e, K.spent, K.spentK, 'empty');
            return;
          }
          e.shield = 1.6;
          FX.shake(4);
          Snd.play('swarm');
          var n = ph === 1 ? K.brood2 : K.brood;
          for (var k = 0; k < n; k++) {
            var a = e.ang + U.rand(-1.1, 1.1), rr = U.rand(70, 120);
            Enemies.summon('swarm', e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr);
          }
          FX.ring(e.x, e.y, e.r, e.r + 130, e.bd.trim, 0.7, 5);
          if (ph === 0 && ++e.n1 >= K.broods) { e.n1 = 0; Bosses.open(e, K.empty, K.emptyK, 'empty'); }
          return;
        }
        Bosses.approach(e, d, 300, 1, 0.6);
        if (ph === 1) {
          var alive = Bosses.pylonsAlive(e);
          if (alive < e.m.cn) { e.m.cn = alive; Bosses.open(e, K.snap, K.snapK, 'snap'); if (!alive) e.n2 = K.replant; return; }
          if (!alive) { e.n2 -= dt; if (e.n2 <= 0) Bosses.combs(e); }
        }
        e.t1 -= dt;
        if (e.t1 <= 0) {
          var cd = ph === 2 ? K.larvaCd : (ph === 1 ? K.cd2 : K.cd);
          e.t1 = U.rand(cd[0], cd[1]);
          e.aim = K.tell;
          Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: e.r * 2.2, t: K.tell, c: ph === 2 ? '#ff9a4a' : e.bd.trim, o: e, follow: true });
          Snd.play('hiveTell');
        }
      },
      onPhase: function (e, ph) {
        if (ph === 1) Bosses.combs(e);
        e.t1 = ph === 2 ? 1.2 : 2.5;
      }
    },

    {
      id: 'warden', shape: 4, hpMul: 1.35, dmgMul: 1.9, speed: 36, r: 48,
      body: '#5c2f3f', trim: '#ff4d8d',
      ru: { n: 'СТРАЖ', d: 'Крутит луч у земли, а вплотную к корпусу луч не достаёт' },
      en: { n: 'WARDEN', d: 'Sweeps a low beam, but it cannot reach right next to him' },
      ai: function (e, dt, d) {
        var K = Bosses.K.warden, p = Game.player, rin = e.r + K.safe;
        e.m.safe = rin;
        e.beamLen = K.len; e.beams = 1;
        if (d > K.walk) Bosses.approach(e, d, K.walk, 1, 0);
        else e.vx = e.vy = 0;
        if (!e.m.dir) e.m.dir = 1;
        if (e.aim > 0) { e.aim -= dt; if (e.aim <= 0) e.m.dir = -e.m.dir; }
        else {
          e.t2 -= dt;
          if (e.t2 <= 0) { e.t2 = U.rand(K.revCd[0], K.revCd[1]); e.aim = K.revTell; Snd.play('wardRev'); }
        }
        e.beamA = (e.beamA || 0) + dt * K.spin * e.m.dir * (e.aim > 0 ? 0.3 : 1);
        var px = p.x - e.x, py = p.y - e.y, bx = Math.cos(e.beamA), by = Math.sin(e.beamA);
        var proj = px * bx + py * by;
        if (proj > rin && proj < e.beamLen) {
          var perp = Math.abs(px * by - py * bx);
          if (perp < Bosses.beamW / 2 + p.r * 0.5) p.hurt(e.dmg * 0.6);
        }
        if (e.mode === 2) {
          e.m.pt -= dt;
          if (e.m.pt <= 0) {
            e.mode = 0; e.m.inT = 0;
            FX.ring(e.x, e.y, e.r, rin + 90, e.bd.trim, 0.45, 6);
            FX.shake(9);
            Snd.play('wardBlast');
            if (d < rin + 40 && p.dashT <= 0) {
              p.hurt(e.dmg * 0.8);
              var pa = U.angleTo(e.x, e.y, p.x, p.y);
              p.x = e.x + Math.cos(pa) * (rin + K.push); p.y = e.y + Math.sin(pa) * (rin + K.push);
              World.resolve(p);
            }
            Bosses.open(e, K.cool, K.coolK, 'cool');
            return;
          }
        } else if (d < rin + 10) {
          e.m.inT = (e.m.inT || 0) + dt;
          if (e.m.inT > K.inMax) {
            e.mode = 2; e.m.pt = K.pulseTell;
            Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: rin + 40, t: K.pulseTell, c: e.bd.trim, o: e, follow: true });
            Snd.play('wardPush');
          }
        } else if (e.m.inT > 0) e.m.inT = Math.max(0, e.m.inT - dt * 0.5);
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(4, 5.5);
          for (var i = 0; i < 6; i++) {
            Game.spawnEnemyBullet(e.x, e.y, e.beamA + 0.5 + i * 1.05, 220, e.dmg * 0.45, CFG.col.enemyShot);
          }
        }
      }
    }
,
    {
      id: 'sapper', shape: 3, hpMul: 0.9, dmgMul: 1.1, speed: 58, r: 40,
      body: '#5a4a2c', trim: '#ffd27d',
      ru: { n: 'ПОДРЫВНИК', d: 'Сыплет минами, а мины рвутся цепью' },
      en: { n: 'SAPPER', d: 'Scatters mines that blow up in a chain' },
      ai: function (e, dt, d) {
        Bosses.approach(e, d, 380, 1, -0.9);
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(1.6, 2.4);
          var p = Game.player, fk = Bosses.K.sapper.fuseK;
          Game.spawnMine(p.x + U.rand(-70, 70), p.y + U.rand(-70, 70), e.dmg * 0.8, 2.2 * fk);
          Game.spawnMine(e.x, e.y, e.dmg * 0.8, 2.6 * fk);
          if (++e.n1 >= 3) {
            e.n1 = 0;
            for (var k = 1; k <= 2; k++) Game.spawnMine(e.x + (p.x - e.x) * k / 3, e.y + (p.y - e.y) * k / 3, e.dmg * 0.8, 3.2 * fk);
          }
        }
      }
    },
    {
      id: 'lancer', shape: 4, hpMul: 1, dmgMul: 1.25, speed: 64, r: 38,
      body: '#40325c', trim: '#c0a8ff',
      ru: { n: 'КОПЕЙЩИК', d: 'Мечет копья, и они встают стеной' },
      en: { n: 'LANCER', d: 'Throws spears that stick up as walls' },
      phases: [0.5],
      ai: function (e, dt, d) {
        if (e.burst === undefined) { e.burst = 0; e.t2 = 0.8; }
        if (e.charge > 0) {
          e.charge -= dt;
          e.vx = Math.cos(e.chargeAng) * 780;
          e.vy = Math.sin(e.chargeAng) * 780;
          FX.spray(e.x, e.y, e.chargeAng + Math.PI, 2, e.bd.trim, 220);
          return;
        }
        var K = Bosses.K.lancer, p = Game.player, ph = e.mech ? 0 : e.ph;
        if (e.jump > 0) {
          e.jump -= dt;
          var jk = 1 - e.jump / K.jumpT;
          e.x = e.m.x + (e.m.tx - e.m.x) * jk;
          e.y = e.m.y + (e.m.ty - e.m.y) * jk;
          e.vx = e.vy = 0;
          e.lift = Math.sin(Math.PI * jk) * 160;
          if (e.jump <= 0) {
            e.lift = 0;
            FX.ring(e.x, e.y, 20, K.slamR, e.bd.trim, 0.45, 5);
            FX.burst(e.x, e.y, 20, '#c9b08a', 240, 0.5, 4);
            FX.shake(10);
            Snd.play('boom');
            if (U.dist2(e.x, e.y, p.x, p.y) < K.slamR * K.slamR) p.hurt(e.dmg * 0.8);
            Bosses.dropSpear(e.m.sp);
            if (++e.n2 >= 3) { e.n2 = 0; Bosses.open(e, K.dizzy, K.dizzyK, 'dizzy'); }
          }
          return;
        }
        if (e.aim > 0) {
          e.aim -= dt;
          e.vx = e.vy = 0;
          if (e.mode === 1) {
            if (e.aim <= 0) { e.jump = K.jumpT; Snd.play('leap'); }
            return;
          }
          e.chargeAng = U.turn(e.chargeAng, e.ang, 2.6 * dt);
          if (e.aim <= 0) { e.charge = 0.3; Snd.play('dash'); }
          return;
        }
        e.t2 -= dt;
        if (d < 250 && e.t2 <= 0) {
          e.t2 = U.rand(2.2, 3);
          e.aim = 0.5; e.mode = 0;
          e.chargeAng = e.ang;
          FX.ring(e.x, e.y, e.r, e.r + 40, e.bd.trim, 0.5, 2);
          return;
        }

        var want = 340;
        var radial = d > want + 40 ? 1 : (d < want - 40 ? -1 : 0);
        var sp = e.speed;
        e.vx = Math.cos(e.ang) * sp * radial + Math.cos(e.ang + Math.PI / 2) * sp * 0.9;
        e.vy = Math.sin(e.ang) * sp * radial + Math.sin(e.ang + Math.PI / 2) * sp * 0.9;

        e.t1 -= dt;
        if (e.t1 > 0) return;
        var mine = Bosses.spearsOf(e);
        if (ph > 0 && mine.length && e.n1 === 0) {
          var best = mine[0], bd2 = 1e12;
          for (var si = 0; si < mine.length; si++) {
            var dd = U.dist2(mine[si].x, mine[si].y, p.x, p.y);
            if (dd < bd2) { bd2 = dd; best = mine[si]; }
          }
          e.t1 = K.jumpCd;
          e.aim = K.jumpTell; e.mode = 1;
          e.m.x = e.x; e.m.y = e.y; e.m.tx = best.x; e.m.ty = best.y; e.m.sp = best;
          Bosses.mark({ k: 'disc', x: best.x, y: best.y, r: K.slamR, t: K.jumpTell + K.jumpT, c: e.bd.trim, o: e });
          Snd.play('leapTell');
          return;
        }
        e.t1 = U.rand(K.cd[0], K.cd[1]);
        var lead = 0.5, sp2 = p.st.speed;
        var tx = p.x + Input.move.x * sp2 * lead, ty = p.y + Input.move.y * sp2 * lead;
        var a = U.angleTo(e.x, e.y, tx, ty), len = Math.min(K.len, U.dist(e.x, e.y, tx, ty) + 120);
        Bosses.throwSpear(e, a, len);
        if (++e.n1 >= 3) {
          e.n1 = 0;
          if (ph === 0) Bosses.open(e, K.tell + K.unarmed, K.unarmedK, 'unarmed');
        }
      }
    },
    {
      id: 'titan', shape: 6, hpMul: 2.2, dmgMul: 2.8, speed: 24, r: 62,
      body: '#3b3b46', trim: '#ffb35c',
      ru: { n: 'ТИТАН', d: 'Бьёт о землю волной, а раненый швыряет глыбы' },
      en: { n: 'TITAN', d: 'Slams shockwaves into the ground, and when hurt hurls boulders' },
      phases: [0.5],
      ai: function (e, dt, d) {
        var K = Bosses.K.titan, ph = e.mech ? 0 : e.ph, p = Game.player;
        if (e.aim > 0) {
          e.vx = e.vy = 0;
          e.aim -= dt;
          if (e.mode === 1) {
            e.lift = 0;
            if (e.aim <= 0) { Bosses.throwRock(e, e.m.tx, e.m.ty); e.mode = 0; }
            return;
          }
          e.lift = (1 - Math.max(0, e.aim) / K.tell) * 30;
          if (e.aim <= 0) {
            e.lift = 0;
            FX.shake(11);
            FX.burst(e.x, e.y, 22, '#c9b08a', 260, 0.6, 4);
            Snd.play('quake');
            Bosses.frost.push({ x: e.x, y: e.y, r: e.r, max: K.max, sp: K.sp, dmg: e.dmg * 0.7, hit: false, o: e, q: true, band: K.band, c: e.bd.trim });
            if (++e.n1 >= K.slams) { e.n1 = 0; Bosses.open(e, K.sit, K.sitK, 'sit'); }
          }
          return;
        }
        Bosses.approach(e, d, 240, 1.1, 0.35);
        e.t1 -= dt;
        if (e.t1 > 0) return;
        if (ph > 0 && e.n2 < K.throws) {
          e.n2++;
          e.t1 = K.throwCd;
          e.mode = 1; e.aim = K.throwTell;
          var lead = 0.6, sp2 = p.st.speed;
          e.m.tx = p.x + Input.move.x * sp2 * lead; e.m.ty = p.y + Input.move.y * sp2 * lead;
          Bosses.mark({ k: 'disc', x: e.m.tx, y: e.m.ty, r: K.rockR, t: K.throwTell + K.fly, c: '#ffb35c', o: e });
          Snd.play('rockTell');
          return;
        }
        e.n2 = 0; e.mode = 0;
        e.t1 = U.rand(K.cd[0], K.cd[1]);
        e.aim = K.tell;
        Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: e.r * 1.9, t: K.tell, c: e.bd.trim, o: e, follow: true });
        Snd.play('titanTell');
      },
      onPhase: function (e) { e.n2 = 0; e.t1 = 0.6; }
    },
    {
      id: 'phantom', shape: 5, hpMul: 1.1, dmgMul: 2.8, speed: 70, r: 38,
      body: '#0d2a2c', trim: '#8ff0e0',
      ru: { n: 'ФАНТОМ', d: 'Прыгает и бьёт веером, делится надвое, а под конец режет шлейфом' },
      en: { n: 'PHANTOM', d: 'Blinks and fans out, splits in two, and at the end slices with its trail' },
      phases: [0.6, 0.25],
      ai: function (e, dt, d) {
        var K = Bosses.K.phantom, ph = e.mech ? 0 : e.ph, p = Game.player;
        if (e.m.echo) Bosses.echoStep(e, dt, K);
        if (!e.trail) e.trail = [];
        e.trailT = (e.trailT || 0) + dt;
        if (e.trailT > 0.06) {
          e.trailT = 0;
          e.trail.push({ x: e.x, y: e.y, a: e.ang });
          if (e.trail.length > 5) e.trail.shift();
        }
        if (ph === 2) { Bosses.rush(e, dt, d, K); return; }
        var tw = e.twin && !e.twin.dead ? e.twin : null;
        if (e.aim > 0) {
          e.vx = e.vy = 0;
          e.aim -= dt;
          if (e.aim > 0) return;
          Bosses.blink(e, e.m.tx, e.m.ty);
          if (tw) Bosses.blink(tw, e.m.ux, e.m.uy, e);
          if (ph === 0 && ++e.n1 >= K.every) { e.n1 = 0; Bosses.open(e, K.solid, K.solidK, 'solid'); }
          return;
        }
        Bosses.approach(e, d, 300, 0.9, 0.2);
        if (ph === 1) {
          if (!tw) {
            if (e.twin) { e.twin = null; e.n2 = K.resplit; }
            e.n2 -= dt;
            if (e.n2 <= 0) Bosses.split(e);
          } else {
            var ta = U.angleTo(tw.x, tw.y, p.x, p.y), td = U.dist(tw.x, tw.y, p.x, p.y);
            var tsp = e.speed * (td > 300 ? 0.9 : 0.2);
            tw.x += Math.cos(ta) * tsp * dt; tw.y += Math.sin(ta) * tsp * dt; tw.ang = ta;
            if (e.m.hp0 - e.hp > e.maxHp * K.breakHp) {
              FX.burst(tw.x, tw.y, 26, e.bd.trim, 260, 0.5, 4);
              FX.ring(tw.x, tw.y, tw.r, tw.r + 120, e.bd.trim, 0.4, 4);
              tw.dead = true; e.twin = null; e.n2 = K.resplit;
              Snd.play('decoyPop');
              Bosses.open(e, K.snap, K.snapK, 'snap');
              return;
            }
          }
        }
        e.t1 -= dt;
        if (e.t1 <= 0) {
          e.t1 = U.rand(K.cd[0], K.cd[1]);
          e.aim = K.tell;
          var a = Math.random() * 6.28, dist = U.rand(170, 260);
          e.m.tx = p.x + Math.cos(a) * dist; e.m.ty = p.y + Math.sin(a) * dist;
          Bosses.mark({ k: 'disc', x: e.m.tx, y: e.m.ty, r: e.r * 1.3, t: K.tell, c: e.bd.trim, o: e });
          Snd.play('blinkTell');
          if (tw) {
            var a2 = a + U.rand(1.6, 4.7), d2 = U.rand(170, 260);
            e.m.ux = p.x + Math.cos(a2) * d2; e.m.uy = p.y + Math.sin(a2) * d2;
            Bosses.mark({ k: 'disc', x: e.m.ux, y: e.m.uy, r: e.r * 1.3, t: K.tell, c: e.bd.trim, o: e });
          }
        }
      },
      onPhase: function (e, ph) {
        if (ph === 1) e.n2 = 0.2;
        e.t1 = ph === 2 ? 0.8 : 1.5;
      }
    }
  ],

  sea: [
    {
      id: 'flagship', map: 'sea', water: true, ship: true, shape: 6, hpMul: 1, dmgMul: 1.1, speed: 72, r: 50, tier: 0,
      body: '#56606a', trim: '#ff6a3a',
      ru: { n: 'ФЛАГМАН', d: 'Броненосец кружит бортом к тебе: пушки бьют по одной, каждый раз в новом порядке. Вспышка у ствола - сейчас выстрел' },
      en: { n: 'FLAGSHIP', d: 'An ironclad circles you broadside: its guns fire one at a time, in a new order every time. A muzzle flash means a shot' },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.flagStep(e, dt, d); },
      onPhase: function (e) { e.m.q = null; },
      onReset: function (e) { if (e.m) e.m.q = null; }
    },
    {
      id: 'crane', map: 'sea', shape: 4, hpMul: 1.1, dmgMul: 1.15, speed: 0, r: 52, tier: 0,
      body: '#c98a2a', trim: '#ffb02e',
      ru: { n: 'КРАН', d: 'Портовый кран на острове-арене: клешня бьёт по меткам, а брошенные контейнеры остаются стенами' },
      en: { n: 'CRANE', d: 'A dock crane in an island arena: its claw slams the marked spots and thrown containers stay as walls' },
      arena: { seed: 4111, wob: 22, look: 'yard', cover: 2 },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.craneStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.8; e.n1 = 0; }
    },
    {
      id: 'leviathan', map: 'sea', water: true, shape: 5, hpMul: 0.8, dmgMul: 1.25, speed: 66, r: 48, tier: 0,
      body: '#2c3a46', trim: '#5ad8ff',
      ru: { n: 'ЛЕВИАФАН', d: 'Подлодка: под водой торчит только рубка, по ней урон слабее. Пускает торпеды и бьёт снизу по метке, всплыл - бей в полную силу' },
      en: { n: 'LEVIATHAN', d: 'A submarine: underwater only its tower shows and takes less damage. Fires torpedoes and strikes from below; surfaced, it takes full damage' },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.levStep(e, dt, d); },
      onPhase: function (e) { e.m.nx = 0; e.t1 = 0.6; }
    },
    {
      id: 'beacon', map: 'sea', shape: 8, hpMul: 1.2, dmgMul: 1.4, speed: 0, r: 46, tier: 1,
      body: '#e8e2d4', trim: '#ffe36a',
      ru: { n: 'МАЯК', d: 'Луч маяка жжёт всё, что в нём: прячься за скалы. Зовёт сторожей - столбы-прожекторы с цепями' },
      en: { n: 'BEACON', d: 'The lighthouse beam burns everything in it: hide behind rocks. Calls watchmen, searchlight posts with chains' },
      arena: { seed: 7393, wob: 38, look: 'basalt', cover: 5 },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.beaconStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.6; }
    },
    {
      id: 'murena', map: 'sea', water: true, fem: true, shape: 3, hpMul: 1.25, dmgMul: 1.4, speed: 120, r: 40, tier: 1,
      body: '#36443f', trim: '#62ffb4',
      ru: { n: 'МУРЕНА', d: 'Железное морское чудище, не стреляет вовсе: бросается по полосе, бьёт хвостом, обвивает кольцом с одним разрывом и бьёт снизу' },
      en: { n: 'MORAY', d: 'An iron sea monster that never shoots: lunges along a lane, whips its tail, coils around you with one gap and strikes from below' },
      phases: [0.6, 0.3],
      ai: function (e, dt, d) { Bosses.murStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.5; },
      onReset: function (e) { e.sub = 0; e.dry = false; if (e.m) e.m.seg = null; }
    }
  ],

  finals: { scrap: 'queen' },
  wins: function (id) {
    var n = (Save.data.bosses && Save.data.bosses[id]) || 0;
    if (id === 'queen') {
      var w = Save.data.wins | 0, m = Save.data.m || {}, k;
      for (k in m) w += (m[k] && m[k].wins) | 0;
      n = Math.max(n, w);
    }
    return n;
  },

  byId: function (id) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i];
    for (i = 0; i < this.sea.length; i++) if (this.sea[i].id === id) return this.sea[i];
    if (id === 'queen') return this.queen;
    return this.list[0];
  },

  order: function (first, rnd) {
    var out = [], T = CFG.finale.tiers;
    rnd = rnd || Math.random;
    for (var t = 0; t < T.length; t++) {
      var tier = T[t].slice();
      for (var i = tier.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = tier[i]; tier[i] = tier[j]; tier[j] = x; }
      if (t === 0 && first) { var k = tier.indexOf(first); if (k > 0) { tier.splice(k, 1); tier.unshift(first); } }
      out = out.concat(tier);
    }
    return out;
  },
  forIndex: function (i) {
    var o = Game.bossOrder;
    return o && o.length ? this.byId(o[i % o.length]) : this.list[i % this.list.length];
  },
  cycle: function (i) { return Math.floor(i / this.list.length); },

  pace: 0,
  eL: null,
  eAtB: 0,
  trace: null,
  start: function () {
    this.pace = 0; this.eL = null; this.eAtB = 0;
    this.trace = this.traceOn ? [] : null;
  },
  startK: function () {
    var p = Game.player, g = p && p.gun, F = CFG.boss.floor;
    if (!g || !g.cd) return 1;
    var nc = Content.char('scav'), ng = Content.gun('pistol');
    var me = p.st.dmg * g.dmg * (g.count || 1) / (g.cd * p.st.rate);
    var nm = nc.dmg * (1 + 0.05 * F.up) * ng.dmg / (ng.cd * (1 / nc.rate) * (1 - 0.03 * F.up));
    return U.clamp(me / nm, 0.5, 2);
  },
  eLog: function () {
    if (this.eL === null) this.eL = 0.5 * Math.log(this.startK());
    return this.eL;
  },
  eNom: function (t) {
    var T = CFG.boss.floor.el[Maps.cur()] || CFG.boss.floor.el.scrap, i = 1;
    if (t <= T[0][0]) return T[0][1];
    while (i < T.length - 1 && T[i][0] < t) i++;
    var a = T[i - 1], b = T[i], k = U.clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
    return a[1] + (b[1] - a[1]) * k;
  },
  eliteDone: function (e) {
    if (e.f0 < 0 || this.fighting) return;
    var F = CFG.boss.floor, l = this.eLog();
    var dps = e.maxHp / Math.max(F.ft, Game.time - e.f0), r = U.clamp(dps / this.eNom(Game.time), F.rMin, F.rMax);
    this.eL = l + F.ea * (Math.log(r) - l);
    if (this.trace) this.trace.push(['e', Math.round(Game.time), +r.toFixed(2), +Math.exp(this.eL).toFixed(2), Math.round(dps)]);
  },
  might: function () {
    var F = CFG.boss.floor, l = this.eLog();
    if (!(this.pace > 0)) return Math.exp(l);
    return this.pace * U.clamp(Math.exp(l - this.eAtB), 1 / F.drift, F.drift);
  },
  nom: function (bd) { var F = CFG.boss.floor; return bd === this.queen ? F.queen : (F.nom[bd.id] || 60); },
  learn: function (e) {
    if (!e.bd || e.f0 < 0) return;
    var F = CFG.boss.floor, s = this.nom(e.bd) * e.flK / Math.max(F.ft, Game.time - e.f0);
    this.pace = this.pace > 0 ? (this.pace + s) / 2 : s;
    this.eAtB = this.eLog();
    if (this.trace) this.trace.push(['b', Math.round(Game.time), e.bd.id, +s.toFixed(2), Math.round(Game.time - e.f0), +e.flK.toFixed(2)]);
  },
  fit: function (e) {
    if (!e.bd) return;
    var F = CFG.boss.floor, s = this.might(), se = Math.exp(this.eLog()), want = 1;
    if (F.f * s > 1) want = Math.min(F.max, F.f * s);
    else if (se < F.lo) want = Math.max(F.min, se / F.lo);
    var again = e.flFit;
    e.flFit = true;
    if (this.trace) this.trace.push(['w', Math.round(Game.time), e.bd.id, +s.toFixed(2), +want.toFixed(2)]);
    if (want === e.flK || (again && want < e.flK)) return;
    var k = want / e.flK;
    e.hp *= k; e.maxHp *= k; if (e.baseHp) e.baseHp *= k; e.flK = want;
  },

  auto: function (bd) {
    var A = CFG.boss.auto, T = CFG.finale.tiers, top = A.queen;
    for (var t = 0; t < T.length; t++) if (T[t].indexOf(bd.id) >= 0) top = A.tiers[Math.min(t, A.tiers.length - 1)];
    if (bd.tier !== undefined) top = A.tiers[Math.min(bd.tier, A.tiers.length - 1)];
    return 1 + top * U.clamp(Save.upTotal() / A.full, 0, 1);
  },

  queen: {
    id: 'queen', shape: 8, hpMul: 1, dmgMul: 1, speed: 46, r: 56, mdl: 0.7,
    body: '#4a2a38', trim: '#ffcf4a',
    ru: { n: 'КОРОЛЕВА ЛОМА', d: 'Берёт приёмы тех, кого ты победил, и обрушивает дождь лома' },
    en: { n: 'SCRAP QUEEN', d: 'Uses the tricks of the bosses you beat and brings down a scrap rain' },
    tr: { n: 'HURDA KRALİÇESİ', d: 'Yendiğin bossların hilelerini kullanır ve hurda yağdırır' },
    de: { n: 'SCHROTTKÖNIGIN', d: 'Nutzt die Tricks der besiegten Bosse und lässt Schrott regnen' },
    es: { n: 'REINA CHATARRA', d: 'Usa los trucos de los jefes que venciste y hace llover chatarra' },
    pt: { n: 'RAINHA DA SUCATA', d: 'Usa os truques dos chefes que você venceu e faz chover sucata' },
    ai: function (e, dt, d) {
      var f = e.hp / e.maxHp, ph = f > 0.66 ? 0 : (f > 0.33 ? 1 : 2);
      if (ph === 2 && f <= CFG.nakal.queen4 && Nakal.has(7)) ph = 3;
      if (ph !== e.qph) { Finale.queenPhase(e, ph); if (e.openT > 0) return; }
      if (Bosses.queenScrap(e, dt, d)) return;
      Bosses.byId(e.mech).ai(e, dt, d);
    }
  },

  defeated: function () {
    var n = 0;
    for (var i = 0; i < this.list.length; i++) if (Save.data.bosses[this.list[i].id]) n++;
    return n;
  },

  hooks: {},
  on: function (ev, fn) { (this.hooks[ev] || (this.hooks[ev] = [])).push(fn); },
  off: function (ev, fn) {
    var h = this.hooks[ev], i = h ? h.indexOf(fn) : -1;
    if (i >= 0) h.splice(i, 1);
  },
  emit: function (ev, e) {
    var h = this.hooks[ev];
    if (h) for (var i = 0; i < h.length; i++) h[i](e);
  },

  headX: 1, headY: 0,
  fighting: false,

  tick: function (dt) {
    var mv = Input.move;
    if (mv.x || mv.y) { this.headX = mv.x; this.headY = mv.y; }
    this.fighting = !!Game.activeBoss();
    if (World.sea) this.arenaTick(dt);
    if (Finale.tick(dt)) return;
    if (Game.time < Game.nextBoss || this.fighting) return;
    if (World.arenas.length && this.arenaWait()) return;
    if (Maps.def().oneLair && this.waiting().length) return;
    Game.nextBoss = Game.time + CFG.boss.every;
    this.newLair(Game.bossIndex++);
    Enemies.newStage();
    Enemies.announceUnlock();
  },

  waiting: function (out) {
    out = out || [];
    out.length = 0;
    var list = Game.enemies;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.boss && e.bd && !e.dead && !e.arena && (e.state === 'sleep' || e.state === 'return')) out.push(e);
    }
    if (out.length > 1) out.sort(function (a, b) { return a.lairT - b.lairT; });
    return out;
  },

  newLair: function (index) {
    var w = this.waiting();
    if (w.length >= Nakal.sleepMax()) this.wake(w[0], true);
    var e = Enemies.spawnBoss(index);
    FX.ring(e.x, e.y, 10, CFG.boss.lair.r, e.bd.trim, 0.9, 4, true);
    Snd.play('boss');
    if (Game.endless) UI.bossBanner(I18N.name(e.bd), true);
    else UI.banner(I18N.t('bossIn') + ' ' + (index + 1) + '/' + this.list.length, I18N.name(e.bd));
    if (e.arena) setTimeout(function () { if (!e.dead && e.zz) UI.toast(I18N.t('arenaNew')); }, 2400);
    this.emit('lair', e);
    return e;
  },

  wetPad: 150,
  spot: function (x, y, dMin, dMax, ang, self, wet) {
    var best = null, head = Math.atan2(this.headY, this.headX);
    var moving = Input.move.x || Input.move.y;
    for (var t = 0; t < (wet ? 40 : 16); t++) {
      var a;
      if (ang !== undefined) a = ang + (Math.random() < 0.5 ? -1 : 1) * U.rand(0.5, 1);
      else {
        a = Math.random() * Math.PI * 2;
        if (moving && t < 12 && Math.abs(Math.atan2(Math.sin(a - head), Math.cos(a - head))) < 0.6) continue;
      }
      var d = U.rand(dMin, dMax);
      best = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
      var ar = World.arenas.length && World.arenaAt(best.x, best.y, 60);
      if (wet && World.land(best.x, best.y, this.wetPad)) continue;
      if (World.outAt(best.x, best.y, 160)) continue;
      if (World.freeAt(best.x, best.y, 110) && !this.crowded(best.x, best.y, self) && !(ar && ar.st < 2)) return best;
    }
    return best;
  },
  crowded: function (x, y, self) {
    var list = Game.enemies, rr = CFG.boss.lair.r * 2.2;
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (!o.boss || !o.bd || o.dead || o === self) continue;
      if (U.dist2(x, y, o.anchorX, o.anchorY) < rr * rr) return true;
    }
    return false;
  },

  wake: function (e, hunt) {
    var L = CFG.boss.lair;
    e.zz = false;
    e.state = 'rise';
    e.riseT = L.rise;
    this.fit(e);
    e.t1 = U.rand(1.5, 2.5); e.t2 = U.rand(4, 6);
    e.aim = 0; e.charge = 0;
    this.reset(e);
    if (hunt && !e.hunt) { e.hunt = true; e.speed *= L.hunt; }
    FX.ring(e.anchorX, e.anchorY, L.r, e.r, e.bd.trim, 0.7, 6, true);
    FX.burst(e.x, e.y, 24, e.bd.trim, 240, 0.6, 4);
    FX.shake(10);
    Snd.play(e.rep ? 'rep' : 'boss');
    var wk = hunt ? 'bossHunt' : 'bossWake';
    if (e.bd.fem && I18N.lang === 'ru') wk += 'F';
    UI.banner(I18N.t(wk), I18N.name(e.bd));
    this.emit('wake', e);
  },

  hit: function (e) {
    if (e.state === 'sleep' && !e.arena) this.wake(e, false);
    else if (e.state === 'return') e.state = 'fight';
  },

  grow: function (e) {
    var L = CFG.boss.lair, m = e.sleepT / 60 * Nakal.lairK();
    var st = L.step, q = function (v, s) { return Math.floor(v / s + 1e-9) * s; };
    var hk = 1 + q(Math.min(L.hpMax, L.hpPerMin * m), st);
    if (hk === e.hk) return;
    var full = e.hp / e.maxHp;
    e.hk = hk;
    e.maxHp = e.baseHp * hk;
    e.hp = e.maxHp * full;
    e.dmg = e.baseDmg * (1 + q(Math.min(L.dmgMax, L.dmgPerMin * m), st / 2));
  },
  power: function (e) { return Math.round((e.hk || 1) * 100); },

  move: function (e) {
    var L = CFG.boss.lair, p = Game.player;
    var s = this.spot(p.x, p.y, L.move, L.moveMax, Math.atan2(this.headY, this.headX), e, e.wb);
    FX.burst(e.x, e.y, 14, e.bd.trim, 200, 0.4, 3);
    e.x = e.anchorX = s.x;
    e.y = e.anchorY = s.y;
    e.farT = 0;
    FX.ring(e.x, e.y, 10, L.r, e.bd.trim, 0.8, 4, true);
    this.emit('move', e);
  },

  step: function (e, dt, d) {
    var L = CFG.boss.lair, st = e.state;
    if ((st === 'sleep' && !e.arena) || (e.hunt && (e.rep || e.bd === this.queen))) {
      if (d > L.far) { e.farT += dt; if (e.farT > L.farT) { this.move(e); return; } }
      else e.farT = 0;
    }
    if (st === 'sleep') {
      e.vx = e.vy = 0;
      e.ang = e.sleepAng;
      e.sleepT += dt;
      this.grow(e);
      if (d < L.r && !e.arena) this.wake(e, false);
      return;
    }
    if (st === 'rise') {
      e.vx = e.vy = 0;
      e.riseT -= dt;
      if (e.riseT <= 0) e.state = 'fight';
      return;
    }
    if (st === 'return') {
      if (d < Math.max(CFG.boss.engage, Game.viewRadius() + 80)) { e.state = 'fight'; }
      else {
        var da = U.dist(e.x, e.y, e.anchorX, e.anchorY);
        if (da > 30) {
          var a = U.angleTo(e.x, e.y, e.anchorX, e.anchorY);
          e.vx = Math.cos(a) * e.speed * 1.6;
          e.vy = Math.sin(a) * e.speed * 1.6;
        } else {
          e.vx = e.vy = 0;
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * CFG.boss.regen * dt);
          if (e.hp >= e.maxHp) { e.state = 'sleep'; e.zz = true; e.sleepAng = e.ang; e.f0 = -1; }
        }
        e.aim = 0; e.charge = 0;
        return;
      }
    }
    if (this.chase(e, dt, d)) { if (e.wb) { this.wetSteer(e); this.murFollow(e); } return; }
    if (e.openT > 0) {
      e.openT -= dt;
      e.vx = e.vy = 0;
      if (e.openT <= 0) { e.openK = 1; e.openW = ''; }
      return;
    }
    var bd = e.bd;
    if (bd.phases && !e.mech) {
      var ph = 0, f = e.hp / e.maxHp;
      for (var i = 0; i < bd.phases.length; i++) if (f < (i ? bd.phases[i] : Nakal.phase(bd.phases[0]))) ph = i + 1;
      if (ph > e.ph) { this.phaseUp(e, ph); return; }
    }
    if (e.wb) this.wetGoal(e, dt);
    bd.ai(e, dt, d);
    if (e.wb) this.wetPoke(e, dt, d);
    if (d > this.K.chase.from && !(e.aim > 0) && !(e.charge > 0) && !(e.openT > 0) && !e.mech && !e.rep && !e.inv && !e.arena && !e.wb) {
      var asp = this.chaseSpeed(e, d);
      if (e.vx * e.vx + e.vy * e.vy < asp * asp) {
        var ca = Math.atan2(Game.player.y - e.y, Game.player.x - e.x);
        e.vx = Math.cos(ca) * asp; e.vy = Math.sin(ca) * asp;
      }
    }
    if (e.wb && !e.dry && !(e.aim > 0) && !bd.ship) this.wetSteer(e);
  },

  chaseSpeed: function (e, d) {
    var C = this.K.chase;
    return Math.min(Math.max(e.speed, C.max), e.speed + Math.max(0, d - C.from) * C.k);
  },
  chase: function (e, dt, d) {
    if (e.rep || e.bd === this.queen || e.arena) return false;
    var C = this.K.chase, p = Game.player;
    if (e.tpW > 0) {
      e.tpW -= dt;
      if (e.tpW <= 0) {
        FX.burst(e.x, e.y, 14, e.bd.trim, 200, 0.4, 3);
        e.x = e.tpX; e.y = e.tpY;
        e.tpT = 0;
        FX.ring(e.x, e.y, e.r, e.r + 240, e.bd.trim, 0.7, 6, true);
        FX.burst(e.x, e.y, 24, e.bd.trim, 260, 0.6, 4);
        FX.shake(8);
        d = U.dist(e.x, e.y, p.x, p.y);
      }
    } else if (d > C.tp) {
      e.tpT += dt;
      if (e.tpT > C.tpT) {
        var s = this.spot(p.x, p.y, C.tpMin, C.tpMax, Math.atan2(this.headY, this.headX), e, e.wb);
        e.tpX = s.x; e.tpY = s.y; e.tpW = C.tpTell;
        this.mark({ k: 'disc', x: s.x, y: s.y, r: e.r * 2.2, t: C.tpTell, c: e.bd.trim, o: e });
        FX.ring(s.x, s.y, 10, e.r * 2.2, e.bd.trim, C.tpTell, 4, true);
        Snd.play('tell');
        this.emit('move', e);
      }
    } else e.tpT = 0;
    if (!e.chase && d > C.on) {
      e.chase = true;
      var tw = e.tpW, keep = e.inv && this.pylonsAlive(e) ? e.pyl : null;
      if (keep) e.pyl = [];
      this.reset(e);
      if (keep) { e.pyl = keep; e.inv = true; }
      if (tw > 0) this.mark({ k: 'disc', x: e.tpX, y: e.tpY, r: e.r * 2.2, t: tw, c: e.bd.trim, o: e });
      e.aim = 0; e.charge = 0;
    } else if (e.chase && d < C.off && !(e.tpW > 0)) {
      e.chase = false;
      e.t1 = U.rand(1.5, 2.5); e.t2 = U.rand(4, 6);
    }
    if (!e.chase) return false;
    var sp = this.chaseSpeed(e, d), a = Math.atan2(p.y - e.y, p.x - e.x);
    e.ang = a;
    e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp;
    return true;
  },

  seenT: 0,
  arenaTick: function (dt) {
    var p = Game.player, W = World, K = CFG.boss.arena, KA = W.K.arena, i, j;
    if ((this.seenT -= dt) <= 0) {
      this.seenT = 0.5;
      W.seen[Math.floor(p.x / W.block) + ':' + Math.floor(p.y / W.block)] = 1;
    }
    for (i = 0; i < W.arenas.length; i++) {
      var a = W.arenas[i], e = a.boss;
      if (a.st === 0) {
        if (!e || e.dead) this.arenaWin(a);
        else if (p.alive && e.state === 'sleep' && U.dist2(p.x, p.y, a.x, a.y) < K.shut * K.shut &&
          !W.inWalls(a.gate, p.x, p.y, p.r + 8)) this.arenaShut(a, e);
        else if (!a.late && Game.time - a.t0 > K.late) {
          a.late = 1;
          UI.toast(I18N.t('arenaLate', { n: I18N.name(e.bd) }));
        }
      } else if (a.st === 1) {
        for (j = 0; j < a.gate.length; j++) a.gate[j].up = Math.min(1, a.gate[j].up + dt / KA.rise);
        if (!e || e.dead) this.arenaWin(a);
      }
      for (j = a.boxes.length - 1; j >= 0; j--) if ((a.boxes[j].life -= dt) <= 0) W.arenaFall(a.boxes.splice(j, 1)[0]);
    }
    for (i = W.falling.length - 1; i >= 0; i--) if ((W.falling[i].fall += dt) > KA.fall) W.falling.splice(i, 1);
  },
  arenaShut: function (a, e) {
    a.st = 1;
    World.shut = a;
    for (var j = 0; j < a.gate.length; j++) {
      var g = a.gate[j];
      g.up = 0;
      FX.burst(g.x + g.w / 2, g.y + g.h / 2, 16, '#c9b08a', 240, 0.8, 6);
    }
    FX.shake(10);
    Snd.play('quake');
    Snd.play('rockLand');
    UI.toast(I18N.t('arenaShut'));
    this.wake(e, false);
  },
  arenaWin: function (a) {
    if (a.st === 2) return;
    World.arenaBreak(a);
    var L = Game.enemies;
    for (var i = 0; i < L.length; i++) {
      var o = L[i];
      if (o.def.lamp && o.owner === a.boss && !o.dead) { o.dead = true; FX.burst(o.x, o.y, 10, o.def.trim, 160, 0.4, 3); }
    }
    Snd.play('quake');
  },
  arenaWait: function () {
    var A = World.arenas;
    for (var i = 0; i < A.length; i++) if (A[i].st < 2 && A[i].boss && !A[i].boss.dead) return A[i].boss;
    return null;
  },
  lateK: function () {
    var K = CFG.boss.arena, A = World.arenas, k = 1;
    for (var i = 0; i < A.length; i++) {
      var t = Game.time - A[i].t0 - K.late;
      if (A[i].st === 0 && t > 0) k = Math.max(k, K.lateK + (K.lateMax - K.lateK) * Math.min(1, t / K.lateRamp));
    }
    return k;
  },

  craneStep: function (e, dt, d) {
    var K = this.K.crane, p = Game.player, m = e.m, ph2 = e.ph > 0, i;
    e.x = e.anchorX; e.y = e.anchorY; e.vx = e.vy = 0;
    if (m.cd === undefined) { m.cd = K.jib * 0.6; m.ch = 1; m.carry = 0; }
    if (e.mode === 1 || e.mode === 2) {
      e.aim -= dt;
      var k = Math.min(1, (1 - e.aim / m.T) * 1.5);
      e.beamA = m.a0 + m.da * k;
      m.cd = m.d0 + (m.td - m.d0) * k;
      if (e.mode === 1) m.ch = e.aim < 0.15 ? Math.max(0, e.aim / 0.15) : 1;
      else if (m.carry && e.aim <= K.fly) {
        m.carry = 0;
        var ox = e.x + Math.cos(e.beamA) * m.cd, oy = e.y + Math.sin(e.beamA) * m.cd;
        for (i = 0; i < m.tg.length; i += 2) this.cargo.push({ x0: ox, y0: oy, x1: m.tg[i], y1: m.tg[i + 1], t: 0, T: K.fly, o: e });
        Snd.play('rockThrow');
      }
      if (e.aim > 0) return;
      e.aim = 0;
      if (e.mode === 1) { this.craneHit(e, m.tg[0], m.tg[1], K.slamR, K.slamK, false); e.mode = 3; e.t2 = K.gap; return; }
      for (i = 0; i < m.tg.length; i += 2) this.craneHit(e, m.tg[i], m.tg[i + 1], K.boxR, K.boxK, true);
      e.mode = 0; e.n1 = 0;
      e.t1 = U.rand(K.cd[0], K.cd[1]);
      this.open(e, K.jam, K.jamK, 'jam');
      return;
    }
    if (e.mode === 3) {
      m.ch = Math.min(1, m.ch + dt / K.gap);
      if ((e.t2 -= dt) > 0) return;
      if (++e.n2 < (ph2 ? K.slams2 : K.slams) && p.alive && d < K.jib + 40) { this.craneAim(e, 1); return; }
      e.mode = 0; e.n2 = 0; e.n1 = 1;
      e.t1 = U.rand(K.cd[0], K.cd[1]);
      return;
    }
    e.beamA = U.turn(e.beamA, Math.atan2(p.y - e.y, p.x - e.x), K.turn * dt);
    m.cd += (U.clamp(d, K.near, K.jib) - m.cd) * Math.min(1, dt * 2);
    m.ch = Math.min(1, m.ch + dt * 2);
    if ((e.t1 -= dt) > 0 || !p.alive) return;
    this.craneAim(e, d < K.jib + 40 && !e.n1 ? 1 : 2);
  },
  craneAim: function (e, mode) {
    var K = this.K.crane, p = Game.player, m = e.m, ph2 = e.ph > 0;
    var pa = Math.atan2(p.y - e.y, p.x - e.x), pd = U.dist(e.x, e.y, p.x, p.y);
    e.mode = mode;
    m.tg = [];
    if (mode === 1) {
      m.td = U.clamp(pd, K.near, K.jib);
      m.tg.push(e.x + Math.cos(pa) * m.td, e.y + Math.sin(pa) * m.td);
      m.T = e.aim = ph2 ? K.slamTell2 : K.slamTell;
      this.mark({ k: 'disc', x: m.tg[0], y: m.tg[1], r: K.slamR, t: m.T, c: e.bd.trim, o: e });
      Snd.play('titanTell');
    } else {
      var hi = (e.arena ? e.arena.ring : World.K.arena.ring) - K.edge;
      for (var i = 0; i < (ph2 ? 2 : 1); i++) {
        var ta = i ? pa + (Math.random() < 0.5 ? -1 : 1) * U.rand(0.5, 0.9) : pa;
        var td = i ? U.rand(K.boxMin, hi) : U.clamp(pd, K.boxMin, hi);
        m.tg.push(e.x + Math.cos(ta) * td, e.y + Math.sin(ta) * td);
        this.mark({ k: 'disc', x: m.tg[i * 2], y: m.tg[i * 2 + 1], r: K.boxR, t: K.boxTell, c: e.bd.trim, o: e });
      }
      m.T = e.aim = K.boxTell;
      m.td = K.jib * 0.7;
      m.carry = 1; m.ch = 1;
      Snd.play('rockTell');
    }
    var ang = Math.atan2(m.tg[1] - e.y, m.tg[0] - e.x);
    m.a0 = e.beamA;
    m.da = Math.atan2(Math.sin(ang - m.a0), Math.cos(ang - m.a0));
    m.d0 = m.cd;
  },
  craneHit: function (e, x, y, R, k, box) {
    var K = this.K.crane, p = Game.player, near = this.tmpA, i;
    FX.ring(x, y, 10, R + 30, e.bd.trim, 0.4, 5);
    FX.burst(x, y, box ? 24 : 16, '#c9b08a', 240, 0.7, 5);
    FX.shake(box ? 9 : 6);
    Snd.play('rockLand');
    if (p.alive && p.dashT <= 0 && U.dist2(x, y, p.x, p.y) < (R + p.r * 0.5) * (R + p.r * 0.5)) {
      p.hurt(e.dmg * k);
      Enemies.shove(U.angleTo(x, y, p.x, p.y), K.knock, 0.25);
    }
    Game.grid.query(x, y, R + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || U.dist2(x, y, o.x, o.y) > (R + o.r) * (R + o.r)) continue;
      Enemies.damage(o, e.dmg * K.foeK, false, x, y, 30);
    }
    if (box && e.arena) World.arenaBox(e.arena, x, y, K.life);
  },

  beaconStep: function (e, dt, d) {
    var K = this.K.beacon, p = Game.player, m = e.m, n = e.ph > 0 ? 2 : 1, i, j;
    e.x = e.anchorX; e.y = e.anchorY; e.vx = e.vy = 0;
    if (!m.dir) {
      m.dir = 1; m.warm = K.warm; m.foeT = 0; m.L = [K.len, K.len]; m.pq = [];
      m.heat = U.rand(K.heat[0], K.heat[1]);
      e.t1 = K.postFirst; e.t2 = U.rand(K.revCd[0], K.revCd[1]);
    }
    e.beams = n;
    for (i = m.pq.length - 1; i >= 0; i--) {
      var q = m.pq[i];
      if ((q.t -= dt) > 0) continue;
      m.pq.splice(i, 1);
      var s = Enemies.summon('lamp', q.x, q.y);
      if (s) { s.owner = e; s.spin = Math.random() * 6.28; FX.burst(q.x, q.y, 14, e.bd.trim, 200, 0.5, 4); }
    }
    if ((e.t1 -= dt) <= 0) { e.t1 = K.postCd; this.beaconPosts(e, n > 1 ? 3 : 2); }
    if ((m.heat -= dt) <= 0) { m.heat = U.rand(K.heat[0], K.heat[1]); this.open(e, K.heatT, K.heatK, 'heat'); return; }
    if (e.aim > 0) {
      e.aim -= dt;
      if (e.aim <= 0) { m.dir = -m.dir; e.t2 = m.dir < 0 ? U.rand(K.revBack[0], K.revBack[1]) : U.rand(K.revCd[0], K.revCd[1]); }
    } else if ((e.t2 -= dt) <= 0) { e.aim = K.revTell; Snd.play('wardRev'); }
    e.beamA += dt * K.spin * (n > 1 ? K.spin2 : 1) * m.dir * (e.aim > 0 ? 0.3 : 1);
    for (i = 0; i < n; i++) {
      var ba = e.beamA + i * Math.PI;
      m.L[i] = e.r + this.ray(e.x + Math.cos(ba) * e.r, e.y + Math.sin(ba) * e.r, ba, K.len - e.r).d;
    }
    if (m.warm > 0) { m.warm -= dt; return; }
    var foe = (m.foeT -= dt) <= 0, L = Game.enemies, hw = K.w / 2;
    if (foe) m.foeT = K.foeTick;
    for (i = 0; i < n; i++) {
      var ca = Math.cos(e.beamA + i * Math.PI), sa = Math.sin(e.beamA + i * Math.PI), len = m.L[i];
      var px = p.x - e.x, py = p.y - e.y, pr = px * ca + py * sa;
      if (p.alive && pr > e.r && pr < len && Math.abs(px * sa - py * ca) < hw + p.r * 0.5) p.hurt(e.dmg * K.k);
      if (!foe) continue;
      for (j = 0; j < L.length; j++) {
        var o = L[j];
        if (o.dead || o.boss || o.def.lamp || o.sub) continue;
        var ox = o.x - e.x, oy = o.y - e.y, opr = ox * ca + oy * sa;
        if (opr > e.r && opr < len && Math.abs(ox * sa - oy * ca) < hw + o.r * 0.5) Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 0);
      }
    }
  },
  beaconPosts: function (e, n) {
    var K = this.K.beacon, p = Game.player, L = Game.enemies, alive = 0, i;
    for (i = 0; i < L.length; i++) if (L[i].owner === e && !L[i].dead) alive++;
    n = Math.min(n, K.posts - alive - e.m.pq.length);
    for (i = 0; i < 12 && n > 0; i++) {
      var a = Math.random() * 6.28, r = U.rand(K.postMin, K.postMax), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      if (!World.freeAt(x, y, 40) || U.dist2(x, y, p.x, p.y) < 160 * 160) continue;
      e.m.pq.push({ x: x, y: y, t: K.postTell });
      this.mark({ k: 'disc', x: x, y: y, r: 46, t: K.postTell, c: e.bd.trim, o: e });
      n--;
    }
    if (e.m.pq.length) Snd.play('tell');
  },

  wetGoal: function (e, dt) {
    var p = Game.player, P = this.K.poke, g = e.m.goal || (e.m.goal = { x: p.x, y: p.y, d: 1, dry: false, t: 0 });
    if (!p.alive || !World.land(p.x, p.y, 0)) { g.dry = false; g.x = p.x; g.y = p.y; }
    else if (!g.dry || (g.t -= dt) <= 0) {
      g.t = P.every;
      var w = this.waterNear(p.x, p.y, P.look, e.r * 0.8, Math.atan2(e.y - p.y, e.x - p.x));
      g.x = w ? w.x : e.x; g.y = w ? w.y : e.y;
      if (!g.dry) e.m.pkT = Math.max(e.m.pkT || 0, P.first);
      g.dry = true;
    }
    g.d = Math.max(1, U.dist(e.x, e.y, g.x, g.y));
    return g;
  },
  wetPoke: function (e, dt, d) {
    var P = this.K.poke, Q = P[e.bd.id], m = e.m, p = Game.player;
    if (!Q || !m.goal || !m.goal.dry || !p.alive || d > P.reach) return;
    if (U.dist2(p.x, p.y, m.goal.x, m.goal.y) < Q.min * Q.min) return;
    if ((m.pkT = (m.pkT || 0) - dt) > 0) return;
    var ph = e.ph > 0;
    m.pkT = U.rand(Q.cd[0], Q.cd[1]) * (ph ? P.ph2 : 1);
    var n = ph ? Q.n2 : Q.n, mv = Input.move, vs = p.st.speed;
    var x0 = e.x, y0 = e.y;
    for (var i = 0; i < n; i++) {
      var lk = Q.lead + (Q.walk ? i * Q.walk : 0), x = p.x + mv.x * vs * lk, y = p.y + mv.y * vs * lk, w = i * Q.gap;
      if (i && Q.spread) { var a = Math.random() * 6.28, r = U.rand(Q.spread * 0.5, Q.spread); x += Math.cos(a) * r; y += Math.sin(a) * r; }
      var mk = this.mark({ k: 'disc', x: x, y: y, r: Q.r, t: w + Q.fly, c: Q.c, o: null });
      Enemies.shells.push({ x0: x0, y0: y0, x: x0, y: y0, tx: x, ty: y, k: 0, h: 0, w: w, dmg: e.dmg * Q.k, mk: mk,
        r: Q.r, fly: Q.fly, arc: Q.arc, c: Q.c, sz: Q.sz, snd: Q.land });
    }
    FX.burst(x0, y0, 12, Q.c, 170, 0.45, 4);
    Snd.play(Q.snd);
  },
  wetSteer: function (e) {
    var v2 = e.vx * e.vx + e.vy * e.vy;
    if (v2 < 100 || World.land(e.x, e.y, 0)) return;
    var v = Math.sqrt(v2), a = Math.atan2(e.vy, e.vx), look = e.r + 50 + v * 0.3;
    if (this.landRay(e.x, e.y, a, look) >= look) { e.wsd = 0; return; }
    var sd = e.wsd || (this.landRay(e.x, e.y, a + 0.8, look) >= this.landRay(e.x, e.y, a - 0.8, look) ? 1 : -1);
    e.wsd = sd;
    for (var k = 1; k <= 4; k++) {
      var na = a + sd * k * 0.45;
      if (k === 4 || this.landRay(e.x, e.y, na, look) >= look) { e.vx = Math.cos(na) * v; e.vy = Math.sin(na) * v; return; }
    }
  },
  landRay: function (x, y, a, max) {
    var cx = Math.cos(a), cy = Math.sin(a);
    for (var s = 24; s < max; s += 24) if (World.land(x + cx * s, y + cy * s, 0)) return s;
    return max;
  },
  wetPt: { x: 0, y: 0 },
  waterNear: function (x, y, max, pad, fa) {
    var o = this.wetPt;
    o.x = x; o.y = y;
    if (!World.land(x, y, pad)) return o;
    for (var r = 24; r <= max; r += 24) {
      for (var i = 0; i < 12; i++) {
        var a = fa + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (!World.land(px, py, pad) && !World.blocked(px, py)) { o.x = px; o.y = py; return o; }
      }
    }
    return null;
  },
  wetSpeed: function (e, d, k) {
    return d > this.K.chase.from ? Math.max(e.speed * k, this.chaseSpeed(e, d)) : e.speed * k;
  },
  wetHit: function (e, R, k, knock, foeK) {
    var p = Game.player, near = this.tmpA, i;
    FX.ring(e.x, e.y, 10, R + 40, '#e8fbff', 0.45, 6);
    FX.burst(e.x, e.y, 28, '#e8fbff', 300, 0.7, 5);
    FX.burst(e.x, e.y, 12, e.bd.trim, 220, 0.5, 4);
    FX.shake(9);
    Snd.play('boom');
    if (p.alive && p.dashT <= 0 && U.dist2(e.x, e.y, p.x, p.y) < (R + p.r * 0.5) * (R + p.r * 0.5)) {
      p.hurt(e.dmg * k);
      Enemies.shove(U.angleTo(e.x, e.y, p.x, p.y), knock, 0.3);
    }
    Game.grid.query(e.x, e.y, R + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || U.dist2(e.x, e.y, o.x, o.y) > (R + o.r) * (R + o.r)) continue;
      Enemies.damage(o, e.dmg * foeK, false, e.x, e.y, 40);
    }
    e.atkCd = Math.max(e.atkCd, 1);
  },

  flagStep: function (e, dt, d) {
    var K = this.K.flagship, p = Game.player, m = e.m, ph2 = e.ph > 0, i;
    if (!m.q) {
      m.q = []; m.sh = []; m.vol = m.vol || 0;
      if (e.castA === undefined) e.castA = e.ang;
      e.castX = 0;
      e.castM = e.castM || (Math.random() < 0.5 ? 1 : -1);
      e.t1 = U.rand(0.8, 1.2); e.t2 = U.rand(K.mineCd[0], K.mineCd[1]);
    }
    var gl = m.goal, gk = gl.dry ? this.K.poke.keep : K.keep;
    var th = Math.atan2(e.y - gl.y, e.x - gl.x);
    this.flagSteer(e, dt, th + e.castM * (Math.PI / 2 + U.clamp((gl.d - gk) / gk, -0.8, 0.8)), this.wetSpeed(e, d, 1));
    for (i = m.sh.length - 1; i >= 0; i--) {
      var s = m.sh[i];
      if ((s.t -= dt) > 0) continue;
      m.sh.splice(i, 1);
      var g = this.flagGun(e, s.g, s.s);
      Game.spawnEnemyBullet(g.x, g.y, s.a, K.sp, e.dmg * K.k, K.c, { r: K.r, life: K.len / K.sp });
      FX.burst(g.x, g.y, 8, '#d8d2c8', 150, 0.4, 4);
      Snd.play('shotBig');
    }
    if (ph2 && (e.t2 -= dt) <= 0) { e.t2 = U.rand(K.mineCd[0], K.mineCd[1]); this.flagMines(e); }
    if (m.q.length) {
      if ((e.t1 -= dt) > 0) return;
      this.flagAim(e, m.q.pop());
      if (m.q.length) e.t1 = ph2 ? U.rand(K.gap2[0], K.gap2[1]) : U.rand(K.gap[0], K.gap[1]);
      else e.t1 = ph2 ? U.rand(K.pause2[0], K.pause2[1]) : U.rand(K.pause[0], K.pause[1]);
      return;
    }
    if ((e.t1 -= dt) > 0 || m.sh.length || !p.alive || d > K.keep + 420) return;
    if (m.vol >= K.heatN) { m.vol = 0; e.t1 = 0.5; this.open(e, K.heatT, K.heatK, 'heat'); return; }
    m.vol++;
    if (Math.random() < 0.3) e.castM = -e.castM;
    var n = ph2 ? U.irand(K.shots2[0], K.shots2[1]) : U.irand(K.shots[0], K.shots[1]);
    for (i = 0; i < n; i++) {
      var gi = U.irand(0, K.guns - 1);
      if (i && gi === m.q[i - 1]) gi = (gi + U.irand(1, K.guns - 1)) % K.guns;
      m.q.push(gi);
    }
    e.t1 = 0;
  },
  flagSteer: function (e, dt, want, sp) {
    var K = this.K.flagship;
    if (e.avT > 0) e.avT -= dt;
    if (this.landRay(e.x, e.y, e.castA, K.look) < K.look) {
      if (!e.castX) e.castX = this.landRay(e.x, e.y, e.castA + 0.7, K.look) >= this.landRay(e.x, e.y, e.castA - 0.7, K.look) ? 1 : -1;
      e.avT = K.avoid;
    }
    if (e.avT > 0) want = e.castA + e.castX * 1.2;
    else e.castX = 0;
    e.castA = U.turn(e.castA, want, K.turn * dt);
    e.castA = Math.atan2(Math.sin(e.castA), Math.cos(e.castA));
    e.ang = e.castA;
    e.vx = Math.cos(e.castA) * sp; e.vy = Math.sin(e.castA) * sp;
  },
  gunPt: { x: 0, y: 0 },
  flagGun: function (e, i, s) {
    var K = this.K.flagship, a = e.castA !== undefined ? e.castA : e.ang, ca = Math.cos(a), sa = Math.sin(a), o = this.gunPt;
    var al = (K.bow - (K.bow - K.stern) * i / (K.guns - 1)) * e.r, lat = K.side * e.r * s;
    o.x = e.x + ca * al - sa * lat; o.y = e.y + sa * al + ca * lat;
    return o;
  },
  flagAim: function (e, gi) {
    var K = this.K.flagship, p = Game.player, a = e.castA, ca = Math.cos(a), sa = Math.sin(a);
    var s = ca * (p.y - e.y) - sa * (p.x - e.x) > 0 ? 1 : -1;
    var g = this.flagGun(e, gi, s), tx = p.x, ty = p.y, r = Math.random(), mv = Input.move;
    if (r < 0.45) {
      var ld = U.rand(K.lead[0], K.lead[1]) * (K.tell + U.dist(g.x, g.y, p.x, p.y) / K.sp);
      tx += mv.x * p.st.speed * ld; ty += mv.y * p.st.speed * ld;
    } else if (r < 0.65) {
      var fa = Math.atan2(ty - g.y, tx - g.x) + Math.PI / 2, fo = (Math.random() < 0.5 ? -1 : 1) * K.fork;
      tx += Math.cos(fa) * fo; ty += Math.sin(fa) * fo;
    }
    var ap = a + s * Math.PI / 2, ga = Math.atan2(ty - g.y, tx - g.x);
    ga = ap + U.clamp(Math.atan2(Math.sin(ga - ap), Math.cos(ga - ap)), -K.cone, K.cone);
    e.m.sh.push({ g: gi, s: s, a: ga, t: K.tell });
    this.mark({ k: 'line', x: g.x, y: g.y, a: ga, len: K.tail, w: K.r * 2, t: K.tell, c: K.c, o: e, fade: true, pale: true });
    Snd.play('tell');
  },
  flagMines: function (e) {
    var K = this.K.flagship, a = e.castA, ca = Math.cos(a), sa = Math.sin(a), L = Enemies.lays, p = Game.player, i;
    for (i = L.length - 1; i >= 0; i--) if (L[i].dead || U.dist2(L[i].x, L[i].y, p.x, p.y) > 2500 * 2500) L.splice(i, 1);
    for (i = 0; i < K.mines && L.length < Enemies.K.sea.diver.mines; i++) {
      var lat = (i - (K.mines - 1) / 2) * 56, x = e.x - ca * e.r * 1.35 - sa * lat, y = e.y - sa * e.r * 1.35 + ca * lat;
      if (World.land(x, y, 24) || World.blocked(x, y)) continue;
      var c = { x: x, y: y, r: 11, hp: 12, dead: false, hit: 0, ex: true, tw: e, foe: true };
      World.chunk(Math.floor(x / World.block), Math.floor(y / World.block)).crates.push(c);
      World.crates.push(c);
      L.push(c);
      FX.ring(x, y, 6, 40, K.c, 0.35, 3);
    }
    Snd.play('mine');
  },

  levStep: function (e, dt, d) {
    var K = this.K.leviathan, p = Game.player, m = e.m, ph2 = e.ph > 0, i;
    if (m.nx === undefined) { m.nx = 0; e.t1 = U.rand(0.8, 1.2); e.castM = Math.random() < 0.5 ? 1 : -1; }
    if (e.dv) e.atkCd = Math.max(e.atkCd, 0.2);
    if (e.mode === 1) {
      e.vx = e.vy = 0; e.ang = m.a;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0;
      for (i = 0; i < m.L.length; i++) {
        var q = m.L[i];
        Enemies.torps.push({ x: q.x, y: q.y, a: q.a, left: q.len, dmg: e.dmg * K.k, t: 0, mk: q.mk });
        q.mk.o = null;
      }
      var bx = e.x + Math.cos(m.a) * e.r, by = e.y + Math.sin(m.a) * e.r;
      if (ph2) Enemies.torps.push({ x: bx, y: by, a: m.a, left: K.homeSp * K.homeT, dmg: e.dmg * K.k, t: 0, sp: K.homeSp, home: K.homeTurn });
      FX.burst(bx, by, 12, '#e8fbff', 160, 0.45, 3);
      Snd.play('splash');
      e.mode = 0; e.t1 = ph2 ? U.rand(K.cruise2[0], K.cruise2[1]) : U.rand(K.cruise[0], K.cruise[1]);
      return;
    }
    if (e.mode === 2) {
      e.aim -= dt;
      var tx = m.tx - e.x, ty = m.ty - e.y, td = Math.sqrt(tx * tx + ty * ty);
      if (td > 2) {
        var sp = Math.min(K.dash, td / Math.max(0.08, e.aim - 0.08), td / dt);
        e.vx = tx / td * sp; e.vy = ty / td * sp; e.ang = Math.atan2(ty, tx);
      } else e.vx = e.vy = 0;
      if (e.aim > 0) return;
      e.aim = 0;
      this.levErupt(e);
      return;
    }
    if (e.mode === 3) { e.vx = e.vy = 0; e.mode = 4; e.aim = K.dive; Snd.play('bubble'); return; }
    if (e.mode === 4) {
      e.vx = e.vy = 0;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0;
      this.levDive(e);
      e.mode = 0; e.t1 = ph2 ? U.rand(K.cruise2[0], K.cruise2[1]) : U.rand(K.cruise[0], K.cruise[1]);
      return;
    }
    if (!e.dv) this.levDive(e);
    var gl = m.goal;
    Enemies.orbitMove(e, gl.d, gl.x - e.x, gl.y - e.y, this.wetSpeed(e, d, K.cruiseK), gl.dry ? this.K.poke.near : K.orbit, e.castM);
    e.ang = Math.atan2(e.vy, e.vx);
    if (Math.random() < dt * 0.1) e.castM = -e.castM;
    if ((e.t1 -= dt) > 0 || !p.alive || d > K.reach) return;
    if (m.nx === 0) this.levTorps(e); else this.levStrike(e);
    m.nx = 1 - m.nx;
  },
  levTorps: function (e) {
    var K = this.K.leviathan, p = Game.player, m = e.m, n = e.ph > 0 ? K.n2 : K.n, TS = Enemies.K.sea.torp.sp;
    var pa = Math.atan2(p.y - e.y, p.x - e.x);
    e.mode = 1; e.aim = K.tell; e.vx = e.vy = 0;
    m.a = e.ang = pa; m.L = [];
    for (var i = 0; i < n; i++) {
      var a = pa + (i - (n - 1) / 2) * K.spread, sx = e.x + Math.cos(a) * e.r, sy = e.y + Math.sin(a) * e.r;
      var len = Enemies.seaRay(sx, sy, a, K.len);
      m.L.push({ x: sx, y: sy, a: a, len: len,
        mk: this.mark({ k: 'line', x: sx, y: sy, a: a, len: len, w: K.w, t: K.tell + len / TS + 0.1, c: K.c, o: e, fade: true, out: 0.3 }) });
    }
    Snd.play('rollTell');
  },
  levStrike: function (e) {
    var K = this.K.leviathan, p = Game.player, m = e.m, T = e.ph > 0 ? K.strikeT2 : K.strikeT;
    var w = this.waterNear(p.x, p.y, K.shore, K.strikeR * 0.5, Math.atan2(e.y - p.y, e.x - p.x));
    if (!w) { this.levTorps(e); return; }
    m.tx = w.x; m.ty = w.y;
    e.mode = 2; e.aim = T;
    this.mark({ k: 'disc', x: w.x, y: w.y, r: K.strikeR, t: T, c: K.c, o: e });
    Snd.play('titanTell');
  },
  levErupt: function (e) {
    var K = this.K.leviathan, m = e.m;
    e.x = m.tx; e.y = m.ty; e.vx = e.vy = 0;
    e.dv = 0;
    Snd.play('splash');
    this.wetHit(e, K.strikeR, K.strikeK, K.knock, K.foeK);
    e.mode = 3;
    this.open(e, e.ph > 0 ? K.stay2 : K.stay, K.surfK, 'surf');
  },
  levDive: function (e) {
    e.dv = 1;
    FX.ring(e.x, e.y, e.r, e.r + 50, '#e8fbff', 0.45, 3);
    FX.burst(e.x, e.y, 14, '#e8fbff', 150, 0.5, 3);
    Snd.play('bubble');
  },

  murStep: function (e, dt, d) {
    var K = this.K.murena, p = Game.player, m = e.m;
    if (!m.seg) this.murBody(e);
    if (m.ha === undefined) { m.ha = e.ang; m.wig = 0; m.coilCd = K.coilFirst; m.last = ''; m.id = 0; e.castM = Math.random() < 0.5 ? 1 : -1; }
    m.coilCd -= dt;
    e.dry = false;
    if (e.mode === 5) { this.murCoilStep(e, dt); return; }
    if (e.mode === 3) { this.murTailStep(e, dt); return; }
    if (e.mode === 4) { this.murDiveStep(e, dt); return; }
    if (e.mode === 1) {
      e.vx = e.vy = 0; e.ang = m.ha = m.a;
      this.murFollow(e);
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = 2; m.go = m.len; m.bit = false; m.id++;
      Snd.play('roll');
    }
    if (e.mode === 2) { this.murDash(e, dt); return; }
    if (e.mode === 6) {
      e.vx = e.vy = 0;
      this.murFollow(e);
      if ((m.rest -= dt) > 0) return;
      e.mode = 0; e.t1 = this.murCd(e);
      return;
    }
    var gl = m.goal, gw = gl.dry ? this.K.poke.near : K.want;
    var ux = (gl.x - e.x) / gl.d, uy = (gl.y - e.y) / gl.d, k = U.clamp((gl.d - gw) / 160, -1, 1), t = 1 - Math.abs(k) * 0.5, mk = e.castM;
    m.wig += dt * K.wig;
    var a = Math.atan2(uy * k + ux * mk * t, ux * k - uy * mk * t) + Math.sin(m.wig) * 0.45;
    if (World.land(e.x, e.y, 0)) {
      if ((m.wT = (m.wT || 0) - dt) <= 0) { m.wT = 0.3; var w = this.waterNear(e.x, e.y, 420, e.r * 0.6, a); m.wa = w ? Math.atan2(w.y - e.y, w.x - e.x) : a; }
      a = m.wa;
    }
    m.ha = U.turn(m.ha, a, K.turnR * dt);
    var sp = this.wetSpeed(e, d, 1);
    e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
    if (Math.random() < dt * 0.15) e.castM = -e.castM;
    this.murFollow(e);
    if ((e.t1 -= dt) > 0 || !p.alive || d > K.reach) return;
    this.murPick(e, d);
  },
  murCd: function (e) { var K = this.K.murena; return e.ph > 0 ? U.rand(K.cd2[0], K.cd2[1]) : U.rand(K.cd[0], K.cd[1]); },
  tmpB: [],
  murPick: function (e, d) {
    var K = this.K.murena, p = Game.player, m = e.m, A = this.tmpB, k;
    A.length = 0;
    if (d < K.tailD) A.push('tail', 'tail');
    A.push('lunge');
    if (m.coilCd <= 0 && d < K.coilD && !World.land(p.x, p.y, K.coilR + 60)) A.push('coil', 'coil');
    if (e.ph > 0 && !World.land(p.x, p.y, K.diveR)) A.push('dive');
    k = A[Math.floor(Math.random() * A.length)];
    if (k === m.last && A.length > 1) k = A[Math.floor(Math.random() * A.length)];
    m.last = k;
    if (k === 'tail') this.murTail(e);
    else if (k === 'coil') this.murCoil(e);
    else if (k === 'dive') this.murDive(e);
    else { m.ser = e.ph > 1; m.left = m.ser ? K.series - 1 : 0; this.murAim(e, m.ser ? K.tellS : K.tell); }
  },
  murAim: function (e, T) {
    var K = this.K.murena, p = Game.player, m = e.m;
    var a = Math.atan2(p.y - e.y, p.x - e.x), len = Math.min(K.lunge, U.dist(e.x, e.y, p.x, p.y) + K.over);
    var wl = this.landRay(e.x, e.y, a, len);
    if (wl < len) len = Math.min(len, wl + K.beach);
    m.a = m.ha = e.ang = a; m.len = len;
    e.mode = 1; e.aim = T; e.vx = e.vy = 0;
    this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: len + e.r, w: e.r * 2 * K.laneK, t: T, c: K.c, o: e });
    Snd.play('rollTell');
  },
  murDash: function (e, dt) {
    var K = this.K.murena, p = Game.player, m = e.m, near = this.tmpA, i;
    e.dry = true;
    e.atkCd = Math.max(e.atkCd, 0.3);
    var st = Math.min(m.go, K.dash * dt), ca = Math.cos(m.a), sa = Math.sin(m.a), nx = e.x + ca * st, ny = e.y + sa * st;
    m.go -= st;
    e.vx = ca * st / dt; e.vy = sa * st / dt; e.ang = m.a;
    var br = e.r + p.r * 0.6;
    if (!m.bit && p.alive && p.dashT <= 0 && U.dist2(nx, ny, p.x, p.y) < br * br) {
      m.bit = true;
      p.hurt(e.dmg * K.biteK);
      Enemies.shove(U.angleTo(nx, ny, p.x, p.y), K.knock, 0.25);
      FX.burst(p.x, p.y, 14, e.bd.trim, 220, 0.4, 4);
      FX.shake(6);
    }
    Game.grid.query(nx, ny, e.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.mbt === m.id || U.dist2(nx, ny, o.x, o.y) > (e.r + o.r) * (e.r + o.r)) continue;
      o.mbt = m.id;
      Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 40);
    }
    this.murFollow(e);
    if (m.go > 0.5) return;
    if (m.left > 0) { m.left--; this.murAim(e, K.tellS); return; }
    if (m.ser) { m.ser = false; e.mode = 0; e.t1 = this.murCd(e); this.open(e, K.tired, K.tiredK, 'tired'); return; }
    e.mode = 6; m.rest = K.rest;
  },
  murTail: function (e) {
    var K = this.K.murena, p = Game.player, m = e.m, S = m.seg, tl = S[S.length >> 1];
    var a = Math.atan2(p.y - e.y, p.x - e.x);
    m.a = a; m.sw = Math.random() < 0.5 ? 1 : -1; m.hit = false;
    m.t0 = Math.atan2(tl.y - e.y, tl.x - e.x);
    m.th0 = a - m.sw * (K.tailHw + 0.2); m.th1 = a + m.sw * (K.tailHw + 0.2);
    e.mode = 3; e.aim = K.tailTell; e.vx = e.vy = 0;
    this.mark({ k: 'fan', x: e.x, y: e.y, a: a, hw: K.tailHw, r: K.tailR, t: K.tailTell, c: K.c, o: e });
    Snd.play('titanTell');
  },
  murTailStep: function (e, dt) {
    var K = this.K.murena, p = Game.player, m = e.m, S = m.seg, near = this.tmpA, th, i;
    e.vx = e.vy = 0;
    if (e.aim > 0) {
      e.aim -= dt;
      var k = Math.min(1, (1 - Math.max(0, e.aim) / K.tailTell) * 1.6);
      th = m.t0 + Math.atan2(Math.sin(m.th0 - m.t0), Math.cos(m.th0 - m.t0)) * k;
      if (e.aim <= 0) {
        e.aim = 0; m.sT = K.swing;
        Snd.play('rockThrow');
        Game.grid.query(e.x, e.y, K.tailR + 40, near);
        for (i = 0; i < near.length; i++) {
          var o = near[i];
          if (o.dead || o.boss || U.dist2(e.x, e.y, o.x, o.y) > (K.tailR + o.r) * (K.tailR + o.r)) continue;
          var oa = Math.atan2(o.y - e.y, o.x - e.x) - m.a;
          if (Math.abs(Math.atan2(Math.sin(oa), Math.cos(oa))) < K.tailHw + 0.15) Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 60);
        }
      }
    } else {
      m.sT -= dt;
      th = m.th0 + (m.th1 - m.th0) * (1 - Math.max(0, m.sT) / K.swing);
      var px = p.x - e.x, py = p.y - e.y, pr = K.tailR + p.r * 0.5;
      if (!m.hit && p.alive && p.dashT <= 0 && px * px + py * py < pr * pr) {
        var da = Math.atan2(py, px) - th;
        if (Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < 0.35) {
          m.hit = true;
          p.hurt(e.dmg * K.tailK);
          Enemies.shove(th + m.sw * Math.PI / 2, K.tailKnock, 0.3);
          FX.shake(7);
        }
      }
      if (m.sT <= 0) { e.mode = 0; e.t1 = this.murCd(e); }
    }
    e.ang = m.ha = th + Math.PI;
    var L = K.tailR / S.length;
    for (i = 0; i < S.length; i++) {
      var b = th - m.sw * 0.35 * (i / S.length);
      S[i].x = e.x + Math.cos(b) * (i + 1) * L; S[i].y = e.y + Math.sin(b) * (i + 1) * L;
    }
  },
  murDive: function (e) {
    var K = this.K.murena, p = Game.player, m = e.m;
    e.mode = 4; e.aim = K.diveTell;
    Enemies.dive(e);
    m.mk = this.mark({ k: 'disc', x: p.x, y: p.y, r: K.diveR, t: K.diveTell, c: K.c, o: e });
    Snd.play('titanTell');
  },
  murDiveStep: function (e, dt) {
    var K = this.K.murena, p = Game.player, m = e.m, mk = m.mk;
    e.aim -= dt;
    if (K.diveTell - e.aim < K.diveTrack && p.alive) {
      var w = this.waterNear(p.x, p.y, 300, K.diveR * 0.4, Math.atan2(e.y - p.y, e.x - p.x));
      if (w) { mk.x = w.x; mk.y = w.y; }
    }
    var tx = mk.x - e.x, ty = mk.y - e.y, td = Math.sqrt(tx * tx + ty * ty) || 1;
    var sp = Math.min(K.diveSp, td / Math.max(0.08, e.aim), td / dt);
    e.vx = tx / td * sp; e.vy = ty / td * sp; e.ang = m.ha = Math.atan2(ty, tx);
    this.murFollow(e);
    if (e.aim > 0) return;
    e.aim = 0;
    e.x = mk.x; e.y = mk.y; e.vx = e.vy = 0;
    Enemies.surface(e);
    this.wetHit(e, K.diveR, K.diveK, K.diveKnock, K.foeK);
    e.mode = 0; e.t1 = this.murCd(e);
    this.open(e, K.up, K.upK, 'surf');
  },
  murCoil: function (e) {
    var K = this.K.murena, p = Game.player, m = e.m;
    m.cx = p.x; m.cy = p.y; m.R = K.coilR;
    m.f0 = Math.atan2(e.y - p.y, e.x - p.x);
    m.dir = Math.random() < 0.5 ? 1 : -1;
    m.wrap = 0; m.arc = 0; m.cT = 0; m.tick = 0; m.hx = e.x; m.hy = e.y;
    m.coilCd = K.coilCd;
    e.mode = 5; e.aim = K.wind; e.vx = e.vy = 0;
    Snd.play('titanTell');
  },
  murCoilStep: function (e, dt) {
    var K = this.K.murena, p = Game.player, m = e.m, near = this.tmpA, i;
    e.vx = e.vy = 0;
    m.f0 += m.dir * (e.ph > 1 ? K.spin2 : e.ph > 0 ? K.spin : 0) * dt;
    if (e.aim > 0) { e.aim = Math.max(0, e.aim - dt); m.wrap = 1 - e.aim / K.wind; }
    else { m.cT += dt; m.R = K.coilR + (K.coilMin - K.coilR) * Math.min(1, m.cT / K.coilT); }
    m.arc = m.wrap * (Math.PI * 2 - K.gapW / m.R);
    var ha = m.f0 + m.dir * m.arc, hx = m.cx + Math.cos(ha) * m.R, hy = m.cy + Math.sin(ha) * m.R;
    var pull = Math.min(1, m.wrap * K.wind / 0.2);
    e.x = m.hx + (hx - m.hx) * pull; e.y = m.hy + (hy - m.hy) * pull;
    e.ang = m.ha = ha + m.dir * Math.PI / 2;
    var px = p.x - m.cx, py = p.y - m.cy, pd = Math.sqrt(px * px + py * py) || 1;
    if (p.alive && p.dashT <= 0 && m.arc > 0.2) {
      var rel = ((Math.atan2(py, px) - m.f0) * m.dir) % (Math.PI * 2), hb = K.band / 2 + p.r * 0.5;
      if (rel < 0) rel += Math.PI * 2;
      if (rel < m.arc && Math.abs(pd - m.R) < hb) {
        var nd = pd < m.R ? m.R - hb : m.R + hb;
        p.x = m.cx + px / pd * nd; p.y = m.cy + py / pd * nd;
        World.resolve(p);
        if ((m.tick -= dt) <= 0) { m.tick = K.tick; p.hurt(e.dmg * K.ringK); }
      }
    }
    if (m.wrap < 1) return;
    var out = !p.alive || pd > m.R + K.band + 60;
    if (m.cT < K.coilT && !out) return;
    if (!out) {
      FX.ring(m.cx, m.cy, m.R, 10, e.bd.trim, 0.4, 6);
      FX.shake(10);
      Snd.play('boom');
      if (p.dashT <= 0 && pd < m.R + K.band / 2) {
        p.hurt(e.dmg * K.crushK);
        Enemies.shove(Math.atan2(py, px), K.knock, 0.3);
      }
      Game.grid.query(m.cx, m.cy, m.R + K.band, near);
      for (i = 0; i < near.length; i++) {
        var o = near[i];
        if (!o.dead && !o.boss && U.dist2(m.cx, m.cy, o.x, o.y) < (m.R + K.band / 2) * (m.R + K.band / 2)) Enemies.damage(o, e.dmg * K.foeK, false, m.cx, m.cy, 40);
      }
    }
    var S = m.seg, L = K.gap * e.r;
    for (i = 0; i < S.length; i++) {
      var b = ha - m.dir * (i + 1) * L / m.R;
      S[i].x = m.cx + Math.cos(b) * m.R; S[i].y = m.cy + Math.sin(b) * m.R;
    }
    e.mode = 0; e.t1 = this.murCd(e);
    this.open(e, K.unwind, K.unwindK, 'tired');
  },
  murFollow: function (e) {
    var S = e.m.seg, L = this.K.murena.gap * e.r, px = e.x, py = e.y;
    if (!S) return;
    for (var i = 0; i < S.length; i++) {
      var s = S[i], dx = s.x - px, dy = s.y - py, dd = Math.sqrt(dx * dx + dy * dy);
      if (dd > L) { s.x = px + dx / dd * L; s.y = py + dy / dd * L; }
      px = s.x; py = s.y;
    }
  },
  murBody: function (e) {
    var K = this.K.murena, L = K.gap * e.r, S = e.m.seg = [], a = e.ang + Math.PI;
    for (var i = 0; i < K.segs; i++) {
      var b = e.zz ? a + i * 0.62 : a, r = e.zz ? e.r * 0.95 + i * e.r * 0.07 : (i + 1) * L;
      S.push({ x: e.x + Math.cos(b) * r, y: e.y + Math.sin(b) * r });
    }
    return S;
  },

  beamW: 36,

  K: {
    chase: { from: 650, k: 0.9, max: 720, on: 950, off: 700, tp: 2400, tpT: 3, tpTell: 1.1, tpMin: 1120, tpMax: 1440 },
    crusher: { n: 20, gap: 1.05, sp: 200, tell: 0.8, cd: [2.2, 2.8], off: [0.65, 1.15], back: 0.25, salvos: 3, heat: 3, heatK: 2 },
    driller: { sp: 900, time: 1.0, stuck: 3, stuckK: 2, dig: 1.0, digK: 1.3 },
    sapper: { stun: 2, stunK: 1.5, self: 0.02, chain: 0.12, fuseK: 1.1 },
    frostmaw: { tell: 0.75, cd: [4, 5], sp: 150, max: 560, band: 34, frz: 1, tired: 2, tiredK: 1.5 },
    weaver: { pylons: 3, pylonR: 200, pylonSea: 130, stay: 110, lost: 600, maxPyl: 9, pylonHp: 0.03, bare: 10, pull: 120, tieT: 4, tieTell: 0.6, tieCd: [4, 6], snap: 2, snapK: 1.5 },
    lancer: { tell: 0.8, cd: [1.6, 2.2], len: 620, w: 34, fly: 1500, stand: 6, wall: 150, max: 4, unarmed: 2.5, unarmedK: 1.5,
      jumpCd: 1.4, jumpTell: 0.7, jumpT: 0.5, slamR: 130, dizzy: 2, dizzyK: 1.6 },
    warden: { safe: 58, len: 540, spin: 0.9, walk: 320, revCd: [8, 11], revTell: 0.7, inMax: 2.4, pulseTell: 0.9, push: 80, cool: 2.2, coolK: 1.6 },
    titan: { tell: 0.7, cd: [2.4, 3.2], sp: 230, max: 560, band: 40, slams: 3, sit: 3, sitK: 2,
      throws: 2, throwTell: 0.6, throwCd: 1.3, fly: 1.0, arc: 220, rockR: 95, wallR: 55, stand: 8, rocks: 4 },
    hive: { tell: 0.8, cd: [3.2, 4.2], brood: 9, broods: 3, empty: 2.5, emptyK: 1.6,
      combs: 3, combR: 230, combHp: 0.05, replant: 10, cd2: [5.5, 7], brood2: 5,
      spitCd: [3.2, 4.4], spitT: 0.9, acidR: 80, acidT: 4, snap: 1.5, snapK: 1.5,
      larvae: 9, larvaCd: [5.5, 7], fuseD: 75, fuse: 0.55, popR: 85, popK: 0.7, spent: 2, spentK: 1.5 },
    phantom: { cd: [2.6, 3.6], tell: 0.45, every: 3, solid: 1.6, solidK: 1.5, breakHp: 0.08, snap: 1.6, snapK: 1.5, resplit: 3,
      rushCd: [1.0, 1.5], rushTell: 0.5, rushSp: 950, over: 260, cutW: 30, cutT: 1.4, rushes: 3, tired: 2, tiredK: 1.6,
      echoT: 0.6, echoK: 0.25, echoTell: 0.45, echoSp: 1100, echoHit: 0.5 },
    queen: { first: 5, cd: [8, 10], again: 2.5, rainT: 1.1, n: [5, 6, 8, 7], r: 70, lie: 0.9, back: 760, dmg: 0.8, over: 2.6, overK: 1.8,
      cd4: [2.6, 3.4], wallT: 8, walls: 8, wallR: 46, over4: 1.8, wallC: '#ff8a3a' },
    crane: { turn: 0.9, jib: 300, near: 110, slamTell: 0.95, slamTell2: 0.75, slamR: 72, slamK: 1, knock: 420, slams: 2, slams2: 3, gap: 0.35,
      boxTell: 1.3, fly: 0.6, boxR: 78, boxK: 1.3, life: 9, boxMin: 170, edge: 130, jam: 2.4, jamK: 1.6, cd: [1.1, 1.6], foeK: 3 },
    beacon: { len: 560, w: 40, spin: 0.7, spin2: 1.15, k: 0.55, foeK: 0.8, foeTick: 0.3, warm: 1.2, revCd: [7, 10], revBack: [2.5, 4], revTell: 0.8,
      heat: [15, 19], heatT: 3, heatK: 1.7, postCd: 12, postFirst: 4, postTell: 1.1, posts: 4, postMin: 190, postMax: 330 },
    poke: { look: 1400, every: 0.5, near: 50, keep: 170, reach: 1300, first: 1.2, ph2: 0.8,
      leviathan: { cd: [3.2, 4.0], n: 2, n2: 3, gap: 0.15, lead: 0.5, spread: 120, min: 110, r: 80, fly: 1.25, arc: 340, k: 0.6, sz: 1, c: '#5ad8ff', snd: 'rocket', land: 'boom' },
      murena: { cd: [2.6, 3.3], n: 3, n2: 4, gap: 0.22, lead: 0.4, walk: 0.3, min: 170, r: 55, fly: 0.85, arc: 170, k: 0.4, sz: 0.7, c: '#62ffb4', snd: 'spit', land: 'acid' },
      flagship: { cd: [4.0, 5.0], n: 1, n2: 2, gap: 0.35, lead: 0.6, spread: 150, min: 0, r: 115, fly: 1.6, arc: 420, k: 0.9, sz: 1.5, c: '#ff6a3a', snd: 'shotBig', land: 'rockLand' } },
    flagship: { keep: 330, turn: 0.75, look: 220, avoid: 0.8, guns: 6, bow: 0.6, stern: -0.85, side: 0.71, shots: [6, 8], shots2: [9, 11],
      gap: [0.13, 0.24], gap2: [0.09, 0.17], pause: [1.6, 2.2], pause2: [1.1, 1.5], tell: 0.32, tail: 80,
      sp: 430, k: 0.45, r: 10, len: 700, lead: [0.75, 1.1], fork: 80, cone: 0.75, heatN: 3, heatT: 2.6, heatK: 1.6,
      mines: 2, mineCd: [6, 8], c: '#ff6a3a' },
    leviathan: { subK: 0.4, orbit: 300, cruiseK: 1.3, cruise: [1.0, 1.5], cruise2: [0.7, 1.1], reach: 600,
      n: 3, n2: 4, spread: 0.42, w: 40, len: 640, tell: 0.75, k: 0.75, homeSp: 300, homeTurn: 1.1, homeT: 4.5,
      strikeR: 110, strikeT: 1.0, strikeT2: 0.85, dash: 700, strikeK: 1.3, knock: 460, foeK: 2, shore: 420,
      stay: 3, stay2: 2.2, surfK: 1.2, dive: 0.6, c: '#5ad8ff' },
    murena: { want: 220, wig: 4, turnR: 3.2, reach: 560, cd: [0.9, 1.4], cd2: [0.6, 1.0],
      tell: 0.6, tellS: 0.42, lunge: 560, over: 150, beach: 140, dash: 1000, laneK: 1.25, biteK: 1.2, knock: 380, rest: 0.4,
      series: 3, tired: 1.8, tiredK: 1.6,
      tailD: 230, tailHw: 0.9, tailR: 270, tailTell: 0.65, swing: 0.22, tailK: 1, tailKnock: 520,
      diveR: 95, diveTell: 1.15, diveTrack: 0.5, diveSp: 900, diveK: 1.35, diveKnock: 460, up: 1.2, upK: 1.4,
      coilD: 420, coilFirst: 4, coilCd: 9, coilR: 240, coilMin: 95, coilT: 3, wind: 0.8, gapW: 150, band: 44,
      spin: 0.5, spin2: 0.8, ringK: 0.45, tick: 0.4, crushK: 1.7, unwind: 1.4, unwindK: 1.5,
      foeK: 2, segs: 12, gap: 0.62, c: '#62ffb4' }
  },
  marks: [],
  still: { x: 0, y: 0 },
  frost: [],
  spears: [],
  zones: [],
  rocks: [],
  globs: [],
  scrap: [],
  cargo: [],
  tmpA: [],

  clear: function () {
    this.marks.length = 0; this.frost.length = 0; this.spears.length = 0;
    this.zones.length = 0; this.rocks.length = 0; this.globs.length = 0; this.scrap.length = 0;
    this.cargo.length = 0;
  },

  mark: function (m) { m.T = m.t; this.marks.push(m); return m; },
  shrinkK: 0.8,
  zone: function (z) { z.T = z.t; this.zones.push(z); return z; },

  open: function (e, sec, k, kind) {
    e.openT = sec; e.openK = k; e.openW = kind;
    e.aim = 0; e.charge = 0; e.tie = 0; e.lift = 0;
    if (k > 1) {
      FX.ring(e.x, e.y, e.r, e.r + 70, '#ffd27d', 0.5, 4);
      Snd.play('open');
    }
  },

  reset: function (e) {
    e.openT = 0; e.openK = 1; e.openW = '';
    e.inv = false; e.n1 = 0; e.n2 = 0; e.mode = 0; e.tie = 0; e.jump = 0; e.lift = 0;
    e.ph = e.ph || 0;
    e.m = e.m || {};
    e.m.safe = 0; e.m.inT = 0;
    if (e.twin) { e.twin.dead = true; e.twin = null; }
    if (e.qs) e.qs = 0;
    if (e.bd && e.bd.onReset) e.bd.onReset(e);
    this.dropPylons(e);
    var A = [this.spears, this.frost, this.marks, this.zones, this.rocks, this.globs, this.scrap, this.cargo];
    for (var a = 0; a < A.length; a++) {
      var L = A[a];
      for (var i = L.length - 1; i >= 0; i--) if (L[i].o === e) L.splice(i, 1);
    }
  },

  phaseUp: function (e, ph) {
    e.ph = ph;
    this.reset(e);
    e.ph = ph;
    FX.ring(e.x, e.y, e.r, e.r + 260, e.bd.trim, 0.8, 7, true);
    FX.burst(e.x, e.y, 30, e.bd.trim, 280, 0.6, 4);
    FX.shake(12);
    Snd.play('phase');
    if (e.bd.onPhase) e.bd.onPhase(e, ph);
    this.open(e, 1.2, 1, 'phase');
  },

  rayOut: { d: 0, hit: false },
  ray: function (x, y, a, max) {
    var cx = Math.cos(a), cy = Math.sin(a), o = this.rayOut;
    for (var s = 16; s < max; s += 16) {
      if (World.blocked(x + cx * s, y + cy * s)) { o.d = s; o.hit = true; return o; }
    }
    o.d = max; o.hit = false;
    return o;
  },

  plant: function (e, more) {
    var K = this.K.weaver, n = K.pylons, a0 = Math.random() * 6.28, had = 0;
    e.pyl = e.pyl || [];
    if (more) {
      for (var j = e.pyl.length - 1; j >= 0; j--) if (e.pyl[j].dead) e.pyl.splice(j, 1);
      had = e.pyl.length;
      n = Math.min(n, K.maxPyl - had);
    } else e.pyl.length = 0;
    e.m.px = e.x; e.m.py = e.y;
    var OFF = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05], RK = [1, 0.65];
    for (var i = 0; i < n; i++) {
      var x = 0, y = 0, ok = false;
      for (var t = 0; t < OFF.length * RK.length && !ok; t++) {
        var a = a0 + i / K.pylons * Math.PI * 2 + OFF[t % OFF.length], rr = (World.sea ? K.pylonSea : K.pylonR) * RK[Math.floor(t / OFF.length)];
        x = e.x + Math.cos(a) * rr; y = e.y + Math.sin(a) * rr;
        ok = World.freeAt(x, y, 30);
      }
      if (!ok) continue;
      var s = Enemies.summon('pylon', x, y);
      if (!s) continue;
      s.hp = s.maxHp = e.maxHp * K.pylonHp;
      s.owner = e;
      e.pyl.push(s);
      FX.ring(x, y, 6, 60, e.bd.trim, 0.4, 3);
    }
    e.inv = e.pyl.length > 0;
    if (!e.inv) { e.n1 = 2; return; }
    if (e.pyl.length > had) Snd.play('tell');
  },
  pylonsAlive: function (e) {
    var n = 0, P = e.pyl;
    if (P) for (var i = 0; i < P.length; i++) if (!P[i].dead) n++;
    return n;
  },
  dropPylons: function (e) {
    var P = e.pyl;
    if (!P) return;
    for (var i = 0; i < P.length; i++) {
      if (P[i].dead) continue;
      P[i].dead = true;
      FX.burst(P[i].x, P[i].y, 10, e.bd.trim, 160, 0.4, 3);
    }
    P.length = 0;
  },

  throwSpear: function (e, a, len) {
    var K = this.K.lancer;
    this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: len, w: K.w, t: K.tell, c: '#ff4d6d', o: e });
    this.spears.push({ x0: e.x, y0: e.y, x: e.x, y: e.y, a: a, len: len, fly: -K.tell, t: K.stand, hit: false, o: e });
    Snd.play('tell');
    var mine = this.spearsOf(e);
    if (mine.length > K.max) this.dropSpear(mine[0]);
  },
  spearsOf: function (e) {
    var out = this.tmpA;
    out.length = 0;
    for (var i = 0; i < this.spears.length; i++) { var s = this.spears[i]; if (s.o === e && s.fly >= 1) out.push(s); }
    return out;
  },
  dropSpear: function (s) {
    var i = this.spears.indexOf(s);
    if (i >= 0) this.spears.splice(i, 1);
    FX.burst(s.x, s.y, 10, '#c0a8ff', 160, 0.4, 3);
  },

  combs: function (e) {
    var K = this.K.hive, a0 = Math.random() * 6.28;
    e.pyl = e.pyl || [];
    e.pyl.length = 0;
    for (var i = 0; i < K.combs; i++) {
      var a = a0 + i / K.combs * Math.PI * 2, x = e.x + Math.cos(a) * K.combR, y = e.y + Math.sin(a) * K.combR;
      for (var t = 0; t < 4 && !World.freeAt(x, y, 30); t++) { a += 0.5; x = e.x + Math.cos(a) * K.combR; y = e.y + Math.sin(a) * K.combR; }
      var s = Enemies.summon('comb', x, y);
      if (!s) continue;
      s.hp = s.maxHp = e.maxHp * K.combHp;
      s.owner = e;
      s.shootCd = U.rand(1.2, 2.6);
      e.pyl.push(s);
      FX.burst(e.x, e.y, 10, e.bd.trim, 200, 0.4, 3);
      FX.ring(x, y, 6, 60, e.bd.trim, 0.4, 3);
    }
    e.m.cn = e.pyl.length;
    Snd.play('shotBig');
  },
  combStep: function (s, dt) {
    var o = s.owner, K = this.K.hive, p = Game.player;
    if (!o || o.state !== 'fight' || o.openT > 0) return;
    s.shootCd = Math.max(0, s.shootCd - dt);
    if (s.shootCd > 0 || U.dist2(s.x, s.y, p.x, p.y) > 700 * 700) return;
    s.shootCd = U.rand(K.spitCd[0], K.spitCd[1]);
    var tx = p.x + Input.move.x * p.st.speed * 0.4, ty = p.y + Input.move.y * p.st.speed * 0.4;
    this.mark({ k: 'disc', x: tx, y: ty, r: K.acidR, t: K.spitT, c: '#9fe05a', o: s });
    this.globs.push({ x0: s.x, y0: s.y, x: s.x, y: s.y, tx: tx, ty: ty, k: 0, h: 0, T: K.spitT, dmg: o.dmg * 0.45, o: o });
    Snd.play('spit');
  },
  larvae: function (e) {
    var K = this.K.hive;
    for (var i = 0; i < K.larvae; i++) {
      var a = e.ang + (i / (K.larvae - 1) - 0.5) * 2.4, rr = e.r + 20;
      var s = Enemies.summon('larva', e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr);
      if (!s) continue;
      s.owner = e;
      s.speed *= U.rand(0.85, 1.15);
    }
    FX.ring(e.x, e.y, e.r, e.r + 140, '#ff9a4a', 0.6, 5);
    FX.shake(5);
    Snd.play('larvae');
  },
  larvaStep: function (s, dt, d, sp) {
    var K = this.K.hive, o = s.owner;
    if (!o || o.dead || o.state !== 'fight') { s.dead = true; return; }
    if (s.aim > 0) {
      s.vx = s.vy = 0;
      s.aim -= dt;
      if (s.aim <= 0) {
        var p = Game.player;
        s.dead = true;
        FX.burst(s.x, s.y, 16, '#ff9a4a', 220, 0.45, 4);
        FX.ring(s.x, s.y, 10, K.popR, '#ff9a4a', 0.3, 4);
        Snd.play('pop');
        if (U.dist2(s.x, s.y, p.x, p.y) < (K.popR + p.r * 0.5) * (K.popR + p.r * 0.5) && p.dashT <= 0) p.hurt(o.dmg * K.popK);
      }
      return;
    }
    s.vx = Math.cos(s.ang) * sp; s.vy = Math.sin(s.ang) * sp;
    if (d < K.fuseD) {
      s.aim = K.fuse;
      this.mark({ k: 'disc', x: s.x, y: s.y, r: K.popR, t: K.fuse, c: '#ff7a3a', o: s });
      Snd.play('larvaFuse');
    }
  },

  blink: function (e, x, y, owner) {
    var o = owner || e, p = Game.player;
    if (!owner && e.bd && e.bd.id === 'phantom' && e.ph < 2) e.m.echo = { x: e.x, y: e.y, ang: e.ang, st: 0, t: this.K.phantom.echoT, hit: false };
    FX.ring(e.x, e.y, e.r, 10, o.bd.trim, 0.3, 3);
    FX.burst(e.x, e.y, 14, o.bd.trim, 200, 0.4, 3);
    e.x = x; e.y = y;
    e.ang = U.angleTo(e.x, e.y, p.x, p.y);
    FX.ring(e.x, e.y, 10, e.r + 40, o.bd.trim, 0.35, 3);
    for (var i = -2; i <= 2; i++) {
      Game.spawnEnemyBullet(e.x, e.y, e.ang + i * 0.16, 300, o.dmg * 0.45, CFG.col.enemyShot);
    }
    if (!owner) Snd.play('blink');
  },
  split: function (e) {
    var p = Game.player, a = U.angleTo(p.x, p.y, e.x, e.y) + (Math.random() < 0.5 ? 1 : -1) * U.rand(1.2, 2.2);
    var d = U.dist(p.x, p.y, e.x, e.y);
    var tw = Enemies.summon('decoy', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
    if (!tw) { e.n2 = 1; return; }
    tw.owner = e; tw.r = e.r; tw.ang = e.ang;
    e.twin = tw;
    e.m.hp0 = e.hp;
    FX.burst(e.x, e.y, 24, e.bd.trim, 260, 0.5, 4);
    FX.ring(tw.x, tw.y, 10, tw.r + 60, e.bd.trim, 0.4, 4);
    FX.ring(e.x, e.y, 10, e.r + 60, e.bd.trim, 0.4, 4);
    Snd.play('decoy');
  },
  echoStep: function (e, dt, K) {
    var c = e.m.echo, p = Game.player;
    if (c.st === 0) {
      if ((c.t -= dt) > 0) return;
      c.ang = U.angleTo(c.x, c.y, p.x, p.y);
      for (var i = -1; i <= 1; i++) Game.spawnEnemyBullet(c.x, c.y, c.ang + i * 0.2, 300, e.dmg * K.echoK, CFG.col.enemyShot);
      FX.ring(c.x, c.y, 10, e.r + 30, e.bd.trim, 0.3, 3);
      c.tx = e.x; c.ty = e.y; c.st = 1; c.t = K.echoTell;
      var a = U.angleTo(c.x, c.y, c.tx, c.ty), len = U.dist(c.x, c.y, c.tx, c.ty);
      if (len > 20) this.mark({ k: 'line', x: c.x, y: c.y, a: a, len: len, w: e.r * 1.1, t: K.echoTell, c: e.bd.trim, o: e });
      Snd.play('blinkTell');
      return;
    }
    if (c.st === 1) {
      if ((c.t -= dt) > 0) return;
      c.st = 2;
      Snd.play('blink');
    }
    var dx = c.tx - c.x, dy = c.ty - c.y, dl = Math.sqrt(dx * dx + dy * dy), step = K.echoSp * dt;
    c.ang = Math.atan2(dy, dx);
    if (dl <= step) { FX.burst(c.tx, c.ty, 12, e.bd.trim, 200, 0.4, 3); e.m.echo = null; return; }
    c.x += dx / dl * step; c.y += dy / dl * step;
    if (!c.hit && p.alive && p.dashT <= 0 && U.dist2(c.x, c.y, p.x, p.y) < (e.r + p.r) * (e.r + p.r)) { c.hit = true; p.hurt(e.dmg * K.echoHit); }
  },
  rush: function (e, dt, d, K) {
    var p = Game.player;
    if (e.charge > 0) {
      e.charge -= dt;
      e.vx = e.vy = 0;
      e.x += Math.cos(e.chargeAng) * K.rushSp * dt;
      e.y += Math.sin(e.chargeAng) * K.rushSp * dt;
      var sl = U.dist(e.m.cx, e.m.cy, e.x, e.y);
      if (sl > 60 || e.charge <= 0) {
        this.zone({ k: 'line', x: e.m.cx, y: e.m.cy, a: e.chargeAng, len: sl + 4, w: K.cutW, t: K.cutT, dmg: e.dmg * 0.4, c: e.bd.trim, o: e });
        e.m.cx = e.x; e.m.cy = e.y;
      }
      if (U.dist2(e.x, e.y, p.x, p.y) < (e.r + p.r) * (e.r + p.r) && p.dashT <= 0) p.hurt(e.dmg * 0.6);
      if (e.charge <= 0) {
        for (var i = -1; i <= 1; i++) Game.spawnEnemyBullet(e.x, e.y, e.ang + i * 0.2, 300, e.dmg * 0.4, CFG.col.enemyShot);
        if (++e.n1 >= K.rushes) { e.n1 = 0; this.open(e, K.tired, K.tiredK, 'tired'); }
      }
      return;
    }
    if (e.aim > 0) {
      e.vx = e.vy = 0;
      e.aim -= dt;
      if (e.aim <= 0) { e.charge = e.m.len / K.rushSp; e.m.cx = e.x; e.m.cy = e.y; Snd.play('slash'); }
      return;
    }
    this.approach(e, d, 280, 1.6, 0.6);
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = U.rand(K.rushCd[0], K.rushCd[1]);
      e.chargeAng = e.ang;
      e.m.len = Math.min(900, d + K.over);
      e.aim = K.rushTell;
      this.mark({ k: 'line', x: e.x, y: e.y, a: e.chargeAng, len: e.m.len, w: e.r * 1.4, t: K.rushTell, c: e.bd.trim, o: e });
      Snd.play('rushTell');
    }
  },

  throwRock: function (e, tx, ty) {
    var K = this.K.titan, n = 0, first = -1;
    for (var i = 0; i < this.rocks.length; i++) if (this.rocks[i].o === e) { n++; if (first < 0) first = i; }
    if (n >= K.rocks) this.rocks.splice(first, 1);
    this.rocks.push({ x0: e.x, y0: e.y, x: e.x, y: e.y, tx: tx, ty: ty, k: 0, h: 0, t: K.stand, dmg: e.dmg * 0.8, o: e });
    FX.burst(e.x, e.y, 16, '#c9b08a', 220, 0.5, 4);
    Snd.play('rockThrow');
  },

  scrapOf: function (e) {
    for (var i = 0; i < this.scrap.length; i++) if (this.scrap[i].o === e && this.scrap[i].st !== 3) return true;
    return false;
  },
  wallCap: function (q) {
    var n = 0, old = -1, ot = 1e9, SC = this.scrap;
    for (var i = 0; i < SC.length; i++) {
      if (SC[i].o !== q || SC[i].st !== 3) continue;
      n++;
      if (SC[i].t < ot) { ot = SC[i].t; old = i; }
    }
    if (n > this.K.queen.walls && old >= 0) SC[old].t = 0.01;
  },
  queenScrap: function (e, dt, d) {
    var K = this.K.queen, p = Game.player;
    if (e.qs) {
      e.vx = e.vy = 0;
      if (!this.scrapOf(e)) {
        e.qs = 0;
        var four = e.qph === 3;
        e.q1 = four ? U.rand(K.cd4[0], K.cd4[1]) : U.rand(K.cd[0], K.cd[1]);
        this.open(e, four ? K.over4 : K.over, K.overK, 'heat');
      }
      return true;
    }
    e.q1 -= dt;
    if (e.q1 > 0 || e.aim > 0 || e.charge > 0 || e.jump > 0 || e.tie > 0 || e.mode === 2) return false;
    e.qs = 1;
    var n = K.n[Math.max(0, e.qph)] || K.n[0];
    for (var i = 0; i < n; i++) {
      var x = p.x + Input.move.x * p.st.speed * 0.5, y = p.y + Input.move.y * p.st.speed * 0.5;
      if (i > 0) { var a = i / (n - 1) * Math.PI * 2 + Math.random(), rr = U.rand(100, 270); x += Math.cos(a) * rr; y += Math.sin(a) * rr; }
      var t = K.rainT + i * 0.07, wall = e.qph === 3 && i % 2 === 1;
      this.scrap.push({ x: x, y: y, st: 0, t: t, T: t, hit: false, o: e, wall: wall });
      this.mark({ k: 'disc', x: x, y: y, r: K.r, t: t, c: wall ? K.wallC : '#ffcf4a', o: e });
    }
    FX.ring(e.x, e.y, e.r, e.r + 160, '#ffcf4a', 0.6, 5);
    Snd.play('rainTell');
    return true;
  },

  update: function (dt) {
    var p = Game.player, i, M = this.marks;
    for (i = M.length - 1; i >= 0; i--) {
      var m = M[i];
      m.t -= dt;
      if (m.follow) { m.x = m.o.x; m.y = m.o.y; }
      if (m.t <= 0 || (m.o && (m.o.dead || (m.o.boss && m.o.state !== 'fight')))) M.splice(i, 1);
    }
    for (i = this.cargo.length - 1; i >= 0; i--) if ((this.cargo[i].t += dt) >= this.cargo[i].T) this.cargo.splice(i, 1);
    var F = this.frost, KF = this.K.frostmaw;
    for (i = F.length - 1; i >= 0; i--) {
      var w = F[i];
      w.r += w.sp * dt;
      if (!w.hit && p.alive) {
        var d = U.dist(w.x, w.y, p.x, p.y);
        if (Math.abs(d - w.r) < (w.band || KF.band) / 2 + p.r * 0.5 && p.dashT <= 0 && p.inv <= 0) {
          w.hit = true;
          p.hurt(w.dmg);
          if (!w.q) { p.frzT = KF.frz; Player.debuffText(p, 'frz'); FX.burst(p.x, p.y, 14, '#bfe8ff', 160, 0.5, 3); Snd.play('freeze'); }
        }
      }
      if (w.r >= w.max || w.o.dead) F.splice(i, 1);
    }
    var Z = this.zones;
    for (i = Z.length - 1; i >= 0; i--) {
      var z = Z[i];
      z.t -= dt;
      if (z.t <= 0 || z.o.dead || z.o.state !== 'fight') { Z.splice(i, 1); continue; }
      if (p.alive && p.dashT <= 0 && p.inv <= 0 && this.inZone(z, p.x, p.y, p.r * 0.5)) p.hurt(z.dmg);
    }
    var G = this.globs, KH = this.K.hive;
    for (i = G.length - 1; i >= 0; i--) {
      var g = G[i];
      if (g.o.dead || g.o.state !== 'fight') { G.splice(i, 1); continue; }
      g.k = Math.min(1, g.k + dt / g.T);
      g.x = g.x0 + (g.tx - g.x0) * g.k; g.y = g.y0 + (g.ty - g.y0) * g.k;
      g.h = Math.sin(Math.PI * g.k) * 150;
      if (g.k >= 1) {
        G.splice(i, 1);
        FX.burst(g.x, g.y, 12, '#9fe05a', 160, 0.4, 3);
        Snd.play('acid');
        this.zone({ k: 'disc', x: g.x, y: g.y, r: KH.acidR, t: KH.acidT, dmg: g.dmg, c: '#9fe05a', o: g.o });
      }
    }
    var R = this.rocks, KT = this.K.titan;
    for (i = R.length - 1; i >= 0; i--) {
      var rk = R[i];
      if (rk.o.dead || rk.o.state !== 'fight') { R.splice(i, 1); continue; }
      if (rk.k < 1) {
        rk.k = Math.min(1, rk.k + dt / KT.fly);
        rk.x = rk.x0 + (rk.tx - rk.x0) * rk.k; rk.y = rk.y0 + (rk.ty - rk.y0) * rk.k;
        rk.h = Math.sin(Math.PI * rk.k) * KT.arc;
        if (rk.k >= 1) {
          rk.h = 0;
          FX.burst(rk.x, rk.y, 22, '#c9b08a', 260, 0.6, 4);
          FX.ring(rk.x, rk.y, 20, KT.rockR, '#ffb35c', 0.35, 4);
          FX.shake(8);
          Snd.play('rockLand');
          if (p.alive && p.dashT <= 0 && U.dist2(rk.x, rk.y, p.x, p.y) < (KT.rockR + p.r * 0.5) * (KT.rockR + p.r * 0.5)) p.hurt(rk.dmg);
        }
        continue;
      }
      rk.t -= dt;
      if (rk.t <= 0) { FX.burst(rk.x, rk.y, 14, '#c9b08a', 180, 0.5, 3); R.splice(i, 1); continue; }
      this.pushRound(p, rk.x, rk.y, KT.wallR);
    }
    var SC = this.scrap, KQ = this.K.queen;
    for (i = SC.length - 1; i >= 0; i--) {
      var c = SC[i], q = c.o;
      if (q.dead || q.state !== 'fight') { SC.splice(i, 1); continue; }
      if (c.st === 0) {
        c.t -= dt;
        if (c.t <= 0) {
          c.st = 1; c.t = KQ.lie;
          FX.burst(c.x, c.y, 14, '#ffcf4a', 220, 0.45, 3);
          FX.ring(c.x, c.y, 10, KQ.r, '#ffcf4a', 0.3, 3);
          Snd.play(c.wall ? 'scrapWall' : 'scrapLand');
          if (p.alive && p.dashT <= 0 && U.dist2(c.x, c.y, p.x, p.y) < (KQ.r + p.r * 0.5) * (KQ.r + p.r * 0.5)) p.hurt(q.dmg * KQ.dmg);
          if (c.wall) { c.st = 3; c.t = KQ.wallT; this.wallCap(q); FX.shake(6); continue; }
          var dq = U.dist(c.x, c.y, q.x, q.y);
          this.mark({ k: 'line', x: c.x, y: c.y, a: U.angleTo(c.x, c.y, q.x, q.y), len: dq, w: 30, t: KQ.lie, c: '#ffcf4a', o: q });
        }
      } else if (c.st === 1) {
        c.t -= dt;
        if (c.t <= 0) { c.st = 2; Snd.play('scrapBack'); }
      } else if (c.st === 3) {
        c.t -= dt;
        if (c.t <= 0) { FX.burst(c.x, c.y, 14, '#c9b08a', 180, 0.5, 3); SC.splice(i, 1); continue; }
        this.pushRound(p, c.x, c.y, KQ.wallR);
      } else {
        var ca = U.angleTo(c.x, c.y, q.x, q.y);
        c.x += Math.cos(ca) * KQ.back * dt; c.y += Math.sin(ca) * KQ.back * dt;
        if (!c.hit && p.alive && p.dashT <= 0 && U.dist2(c.x, c.y, p.x, p.y) < (p.r + 22) * (p.r + 22)) { c.hit = true; p.hurt(q.dmg * KQ.dmg); }
        if (U.dist2(c.x, c.y, q.x, q.y) < q.r * q.r) { FX.burst(q.x, q.y, 8, '#ffcf4a', 160, 0.3, 3); SC.splice(i, 1); }
      }
    }
    var S = this.spears, KL = this.K.lancer;
    for (i = S.length - 1; i >= 0; i--) {
      var s = S[i];
      if (s.o.dead || s.o.state !== 'fight') { S.splice(i, 1); continue; }
      if (s.fly < 0) { s.fly += dt; if (s.fly >= 0) { s.fly = 0.0001; Snd.play('shot'); } continue; }
      if (s.fly < 1) {
        s.fly = Math.min(1, s.fly + KL.fly * dt / s.len);
        s.x = s.x0 + Math.cos(s.a) * s.len * s.fly;
        s.y = s.y0 + Math.sin(s.a) * s.len * s.fly;
        if (!s.hit && U.dist2(s.x, s.y, p.x, p.y) < (p.r + 14) * (p.r + 14)) { s.hit = true; p.hurt(s.o.dmg * 0.6); }
        if (s.fly >= 1) { FX.burst(s.x, s.y, 12, '#c9b08a', 180, 0.4, 3); FX.shake(4); }
        continue;
      }
      s.t -= dt;
      if (s.t <= 0) { S.splice(i, 1); continue; }
      this.pushOut(p, s, KL.wall / 2);
    }
  },

  inZone: function (z, x, y, pad) {
    var dx = x - z.x, dy = y - z.y;
    if (z.k === 'disc') return dx * dx + dy * dy < (z.r + pad) * (z.r + pad);
    var ca = Math.cos(z.a), sa = Math.sin(z.a), al = dx * ca + dy * sa;
    return al > -pad && al < z.len + pad && Math.abs(-dx * sa + dy * ca) < z.w / 2 + pad;
  },
  pushRound: function (o, x, y, R) {
    var dx = o.x - x, dy = o.y - y, d2 = dx * dx + dy * dy, rr = R + o.r;
    if (d2 >= rr * rr) return;
    var d = Math.sqrt(d2) || 0.01;
    if (d2 < 0.0001) { dx = 1; dy = 0; d = 1; }
    o.x = x + dx / d * rr;
    o.y = y + dy / d * rr;
  },

  pushOut: function (o, s, half) {
    var nx = -Math.sin(s.a), ny = Math.cos(s.a);
    var dx = o.x - s.x, dy = o.y - s.y;
    var along = U.clamp(dx * nx + dy * ny, -half, half);
    var cx = s.x + nx * along, cy = s.y + ny * along;
    var ex = o.x - cx, ey = o.y - cy, d2 = ex * ex + ey * ey, rr = o.r + 8;
    if (d2 >= rr * rr) return;
    var d = Math.sqrt(d2) || 0.01;
    if (d2 < 0.0001) { ex = Math.cos(s.a); ey = Math.sin(s.a); d = 1; }
    o.x = cx + ex / d * rr;
    o.y = cy + ey / d * rr;
  },

  mineBlast: function (m) {
    var list = Game.enemies, K = this.K.sapper;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e.boss || e.dead || e.state !== 'fight' || (e.mech || e.bd.id) !== 'sapper') continue;
      if (U.dist2(e.x, e.y, m.x, m.y) > m.r * m.r) continue;
      if (e.openT > 0) continue;
      Enemies.damage(e, e.maxHp * K.self * (e.mech ? 0.35 : 1), true, m.x, m.y, 0);
      if (!e.dead) this.open(e, K.stun, K.stunK, 'stun');
    }
  },

  drawMarks: function (ctx) {
    var i, M = this.marks;
    ctx.save();
    for (i = 0; i < this.cargo.length; i++) {
      var cg = this.cargo[i], ck = Math.min(1, cg.t / cg.T), cx = cg.x0 + (cg.x1 - cg.x0) * ck, cy = cg.y0 + (cg.y1 - cg.y0) * ck;
      var ch = Math.sin(ck * Math.PI) * 90 + (1 - ck) * 60;
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#000';
      ctx.fillRect(cx - 26, cy - 14, 52, 28);
      ctx.globalAlpha = 1; ctx.fillStyle = '#7a3424'; ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 2;
      ctx.fillRect(cx - 30, cy - 16 - ch, 60, 32); ctx.strokeRect(cx - 30, cy - 16 - ch, 60, 32);
    }
    for (i = 0; i < M.length; i++) {
      var m = M[i], k = 1 - m.t / m.T;
      ctx.globalAlpha = (0.18 + 0.3 * k) * (m.pale ? 0.6 : 1);
      ctx.fillStyle = ctx.strokeStyle = m.c;
      ctx.beginPath();
      if (m.k === 'line') {
        ctx.lineWidth = m.w;
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + Math.cos(m.a) * m.len, m.y + Math.sin(m.a) * m.len);
        ctx.stroke();
      } else if (m.k === 'disc' && m.shrink) {
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.55 + 0.4 * k;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (1 + this.shrinkK * (1 - k)), 0, Math.PI * 2);
        ctx.stroke();
      } else if (m.k === 'disc') {
        ctx.arc(m.x, m.y, m.r * Math.max(0.15, k), 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (m.k === 'fan') {
        if (!m.ring) {
          ctx.moveTo(m.x, m.y);
          ctx.arc(m.x, m.y, m.r, m.a - m.hw, m.a + m.hw);
          ctx.closePath();
          ctx.fill();
        }
        if (m.ring) {
          ctx.strokeStyle = m.rc; ctx.lineWidth = 6;
          ctx.beginPath();
          for (var ri = 0; ri < m.ring; ri++) {
            var ra = m.a + m.hw + (ri + 0.5) / m.ring * (Math.PI * 2 - m.hw * 2), rl = m.rin + 70 + 200 * k;
            ctx.moveTo(m.x + Math.cos(ra) * m.rin, m.y + Math.sin(ra) * m.rin);
            ctx.lineTo(m.x + Math.cos(ra) * rl, m.y + Math.sin(ra) * rl);
          }
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < this.zones.length; i++) {
      var z = this.zones[i];
      ctx.globalAlpha = 0.45 * Math.min(1, z.t / 0.4);
      ctx.fillStyle = ctx.strokeStyle = z.c;
      ctx.beginPath();
      if (z.k === 'disc') { ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.lineWidth = z.w; ctx.moveTo(z.x, z.y); ctx.lineTo(z.x + Math.cos(z.a) * z.len, z.y + Math.sin(z.a) * z.len); ctx.stroke(); }
    }
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#8a7a66';
    for (i = 0; i < this.rocks.length; i++) {
      var rk = this.rocks[i], rr = rk.k < 1 ? 28 + rk.h * 0.08 : this.K.titan.wallR;
      ctx.beginPath(); ctx.arc(rk.x, rk.y - rk.h * 0.5, rr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#9fe05a';
    for (i = 0; i < this.globs.length; i++) { var g = this.globs[i]; ctx.beginPath(); ctx.arc(g.x, g.y - g.h * 0.5, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffcf4a';
    for (i = 0; i < this.scrap.length; i++) {
      var c = this.scrap[i];
      if (c.st === 0) continue;
      if (c.st === 3) { ctx.fillStyle = '#8a7a60'; ctx.fillRect(c.x - 40, c.y - 30, 80, 60); ctx.fillStyle = '#ffcf4a'; continue; }
      ctx.fillRect(c.x - 12, c.y - 8, 24, 16);
    }
    ctx.globalAlpha = 0.8;
    for (i = 0; i < this.frost.length; i++) {
      var w = this.frost[i];
      ctx.strokeStyle = w.q ? w.c : '#bfe8ff';
      ctx.lineWidth = w.band || this.K.frostmaw.band;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#c0a8ff';
    for (i = 0; i < this.spears.length; i++) {
      var s = this.spears[i];
      if (s.fly < 0) continue;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(s.x - Math.cos(s.a) * 60, s.y - Math.sin(s.a) * 60);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      if (s.fly >= 1) {
        var h = this.K.lancer.wall / 2, nx = -Math.sin(s.a), ny = Math.cos(s.a);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(s.x - nx * h, s.y - ny * h);
        ctx.lineTo(s.x + nx * h, s.y + ny * h);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  approach: function (e, d, want, farMul, nearMul) {
    var sp = e.speed * (d > want ? farMul : nearMul);
    e.vx = Math.cos(e.ang) * sp;
    e.vy = Math.sin(e.ang) * sp;
  },

  body: function (ctx, e, bd, x, y, ang, alpha, noShadow) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(ang);

    ctx.globalAlpha = noShadow ? 0 : alpha * 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(0, e.r * 0.3, e.r, e.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;

    var charging = (e.aim > 0) || (e.shield > 0);
    ctx.fillStyle = e.flash > 0 ? '#ffffff' : (charging ? '#8a97a4' : bd.body);
    ctx.strokeStyle = bd.trim;
    ctx.lineWidth = 3;

    if (bd.id === 'lancer') {
      ctx.beginPath();
      ctx.moveTo(e.r * 2.1, 0);
      ctx.lineTo(e.r * 0.5, -e.r * 0.62);
      ctx.lineTo(-e.r * 1.5, -e.r * 0.5);
      ctx.lineTo(-e.r * 1.9, 0);
      ctx.lineTo(-e.r * 1.5, e.r * 0.5);
      ctx.lineTo(e.r * 0.5, e.r * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = bd.trim;
      ctx.fillRect(-e.r * 1.2, -e.r * 0.16, e.r * 2.2, e.r * 0.32);
    } else if (bd.id === 'flagship') {
      var R = e.r;
      ctx.beginPath();
      ctx.moveTo(R * 1.25, 0); ctx.lineTo(R * 0.75, -R * 0.52); ctx.lineTo(-R * 1.05, -R * 0.5);
      ctx.lineTo(-R * 1.15, 0); ctx.lineTo(-R * 1.05, R * 0.5); ctx.lineTo(R * 0.75, R * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a4048';
      ctx.fillRect(-R * 0.45, -R * 0.26, R * 0.8, R * 0.52);
      ctx.fillStyle = bd.trim;
      ctx.beginPath(); ctx.arc(-R * 0.15, 0, R * 0.13, 0, Math.PI * 2); ctx.fill();
    } else if (bd.id === 'leviathan') {
      var R2 = e.r;
      if (e.dv) ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath(); ctx.ellipse(0, 0, R2 * 1.35, R2 * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#3d4d5a';
      ctx.beginPath(); ctx.ellipse(R2 * 0.25, 0, R2 * 0.38, R2 * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = bd.trim;
      ctx.beginPath(); ctx.arc(R2 * 0.45, 0, R2 * 0.08, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      var sides = bd.shape;
      for (var i = 0; i < sides; i++) {
        var a = i / sides * Math.PI * 2 + Math.PI / sides;
        var px = Math.cos(a) * e.r, py = Math.sin(a) * e.r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = bd.trim;
      ctx.beginPath();
      ctx.arc(e.r * 0.3, 0, e.r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  murDraw: function (ctx, e, al) {
    var K = this.K.murena, m = e.m, bd = e.bd, i, rr;
    ctx.save();
    ctx.globalAlpha = al * (e.sub ? 0.25 : 1);
    ctx.fillStyle = e.flash > 0 ? '#ffffff' : bd.body;
    ctx.strokeStyle = bd.trim;
    ctx.lineWidth = 2;
    if (e.mode === 5 && m.arc > 0) {
      var n = Math.max(2, Math.ceil(m.arc * m.R / 24));
      for (i = n; i >= 0; i--) {
        var a = m.f0 + m.dir * m.arc * i / n;
        rr = K.band / 2 * (0.55 + 0.45 * i / n);
        ctx.beginPath(); ctx.arc(m.cx + Math.cos(a) * m.R, m.cy + Math.sin(a) * m.R, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else {
      var S = m.seg || this.murBody(e);
      for (i = S.length - 1; i >= 0; i--) {
        rr = e.r * (0.72 - 0.42 * i / S.length);
        ctx.beginPath(); ctx.arc(S[i].x, S[i].y, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  },

  draw: function (ctx, e) {
    var bd = e.bd, st = e.state, mid = e.mech || bd.id;
    if (st === 'sleep' || st === 'rise' || st === 'return') {
      var k = st === 'rise' ? e.riseT / CFG.boss.lair.rise : 1;
      ctx.save();
      ctx.globalAlpha = (0.35 + 0.15 * Math.sin(Game.time * 2.2 + e.phase)) * k;
      ctx.strokeStyle = bd.trim;
      ctx.lineWidth = 4;
      ctx.setLineDash([20, 14]);
      ctx.beginPath();
      ctx.arc(e.anchorX, e.anchorY, CFG.boss.lair.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.setLineDash([]);
    }
    if (st === 'sleep') {
      if (mid === 'murena') this.murDraw(ctx, e, 0.55);
      this.body(ctx, e, bd, e.x, e.y, e.ang, 0.55);
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#e8d5bd';
      ctx.font = '700 16px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('z z', e.x, e.y - e.r - 12);
      ctx.globalAlpha = 1;
      return;
    }
    if (e.m && e.m.echo) {
      GlowCache.draw(ctx, 'rgba(143,240,224,.4)', e.m.echo.x, e.m.echo.y, e.r * 2.2, 1);
      this.body(ctx, e, bd, e.m.echo.x, e.m.echo.y, e.m.echo.ang, 0.4, true);
    }
    GlowCache.draw(ctx, 'rgba(240,162,74,.22)', e.x, e.y, e.r * 2.4, 1);
    ctx.save();
    ctx.strokeStyle = bd.trim;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 3;
    if (e.pyl && mid === 'weaver') for (var pi = 0; pi < e.pyl.length; pi++) {
      if (e.pyl[pi].dead) continue;
      ctx.beginPath(); ctx.moveTo(e.pyl[pi].x, e.pyl[pi].y); ctx.lineTo(e.x, e.y); ctx.stroke();
    }
    if (e.tie > 0) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(Game.player.x, Game.player.y); ctx.stroke(); }
    if (e.openT > 0 && e.openK > 1) {
      ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 4; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 18 + 5 * Math.sin(Game.time * 10), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    var bcn = mid === 'beacon' && e.m && e.m.L;
    if ((mid === 'warden' || bcn) && e.beamA !== undefined && !(e.openT > 0)) {
      var rin = bcn ? e.r : (e.m && e.m.safe || 0);
      ctx.save();
      ctx.globalAlpha = bcn && e.m.warm > 0 ? 0.15 + 0.3 * (Math.sin(Game.time * 40) > 0 ? 1 : 0) : 0.5;
      ctx.strokeStyle = bd.trim;
      ctx.lineWidth = bcn ? this.K.beacon.w : Bosses.beamW;
      for (var bi = 0; bi < (e.beams || 1); bi++) {
        var ba = e.beamA + bi * Math.PI, bl = bcn ? e.m.L[bi] : e.beamLen;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(ba) * rin, e.y + Math.sin(ba) * rin);
        ctx.lineTo(e.x + Math.cos(ba) * bl, e.y + Math.sin(ba) * bl);
        ctx.stroke();
      }
      if (rin) { ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, rin, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    if (mid === 'phantom' && e.trail) {
      for (var t = 0; t < e.trail.length; t++) {
        this.body(ctx, e, bd, e.trail[t].x, e.trail[t].y, e.trail[t].a, 0.06 + t * 0.05);
      }
    }
    if (mid === 'murena') this.murDraw(ctx, e, 1);
    this.body(ctx, e, bd, e.x, e.y, e.ang, bd.id === 'phantom' ? 0.72 : (e.sub ? 0.3 : 1));
    if (mid === 'flagship' && e.m && e.m.sh) {
      ctx.save();
      for (var gs = 0; gs < e.m.sh.length; gs++) {
        var sh = e.m.sh[gs], gp = this.flagGun(e, sh.g, sh.s), gk = 1 - sh.t / this.K.flagship.tell;
        ctx.globalAlpha = 0.5 + 0.5 * gk;
        ctx.fillStyle = Math.sin(Game.time * (20 + 30 * gk)) > -0.2 ? '#fff0c8' : bd.trim;
        ctx.beginPath(); ctx.arc(gp.x, gp.y, 5 + 9 * gk, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (mid === 'crane' && e.m && e.m.cd !== undefined) {
      var jc = Math.cos(e.beamA), js = Math.sin(e.beamA), jx = e.x + jc * e.m.cd, jy = e.y + js * e.m.cd;
      ctx.save();
      ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(e.x - jc * e.r * 0.8, e.y - js * e.r * 0.8); ctx.lineTo(jx, jy); ctx.stroke();
      ctx.strokeStyle = bd.trim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(jx, jy); ctx.stroke();
      ctx.translate(jx, jy); ctx.rotate(e.beamA);
      if (e.m.carry) { ctx.fillStyle = '#7a3424'; ctx.fillRect(-26, -50, 52, 100); }
      ctx.fillStyle = e.m.ch < 0.5 ? bd.trim : '#5d5752';
      ctx.fillRect(-12, -12, 24, 24);
      ctx.restore();
    }

    if (e.aim > 0 && mid !== 'crane' && mid !== 'beacon' && !bd.water) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = bd.trim;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.chargeAng) * 700, e.y + Math.sin(e.chargeAng) * 700);
      ctx.stroke();
      ctx.restore();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    if (e.shield > 0) {
      ctx.strokeStyle = 'rgba(183,154,214,.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.state === 'return') {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#7e9aa0';
      ctx.font = '700 13px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('...', e.x, e.y - e.r - 14);
      ctx.globalAlpha = 1;
    }
  }
};
