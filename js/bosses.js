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
      ru: { n: 'ПОДРЫВНИК', d: 'Сыплет минами, а мины взрываются цепью' },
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
      ru: { n: 'КРАН', d: 'Портовый кран на острове-арене: клешня и контейнеры бьют по меткам и ломают турели под ними, а контейнеры остаются стенами' },
      en: { n: 'CRANE', d: 'A dock crane in an island arena: its claw and containers slam the marked spots and smash turrets there, containers stay as walls' },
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
    },
    {
      id: 'cachalot', map: 'sea', water: true, shape: 4, hpMul: 0.44, dmgMul: 1.2, speed: 92, r: 52, tier: 1,
      body: '#4b5560', trim: '#ff5ad1',
      ru: { n: 'КАШАЛОТ', d: 'Железный кит слышит, где ты был: эхо оставляет метку, через секунду туда удар - не стой. Пасть глотает: изнутри бей, урон x2.5' },
      en: { n: 'CACHALOT', d: 'An iron whale hears where you were: its echo leaves a mark that gets struck a second later - keep moving. Its maw swallows you: shoot from inside for x2.5 damage' },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.cachStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.6; if (e.m) e.m.mawCd = Math.min(e.m.mawCd || 0, 1.5); },
      onReset: function (e) { e.dry = false; if (e.m) { e.m.pn = 0; e.m.left = 0; e.m.two = false; } }
    },
    {
      id: 'hermit', map: 'sea', shape: 6, hpMul: 0.55, dmgMul: 1.15, speed: 74, r: 50, tier: 2,
      body: '#c0562e', trim: '#7dff5a',
      ru: { n: 'ОТШЕЛЬНИК', d: 'Рак-робот в ржавой бочке на атолле: пока он в панцире, урон уходит в панцирь. Сбил - рак бежит в запасной, бей голого, пока залезает. Запасные можно разбить заранее, но это долго' },
      en: { n: 'HERMIT', d: 'A robot hermit crab in a rusty barrel on an atoll: while it wears a shell, the shell takes the damage. Break it and the crab runs to a spare - hit it bare while it climbs in. Spares can be broken in advance, but it takes a while' },
      arena: { seed: 5281, wob: 26, look: 'atoll', cover: 2 },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.hermStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.8; if (e.m) { e.m.top = true; if (e.m.sh && !e.m.sh2) Bosses.hermTop(e); } },
      onReset: function (e) { Bosses.hermReset(e); }
    },
    {
      id: 'squall', map: 'sea', water: true, shape: 3, hpMul: 0.34, dmgMul: 1.15, speed: 150, r: 48, tier: 2,
      body: '#e6e1d3', trim: '#3fa9ff',
      ru: { n: 'ТАЙФУН', d: 'Глиссер на воздушной подушке: разворачивается кормой и дует - машину сносит, пули гнёт мимо него. Выйди из ветра вбок и бей по вентиляторам: урон x1.6. Режет таран-глиссером по полосе, гонит вал воды - проходи рывком' },
      en: { n: 'TYPHOON', d: 'An air-cushion glider: it turns its stern and blows - your car drifts and your bullets bend around it. Step out of the wind sideways and hit the fans: x1.6 damage. It cuts along a lane with its ram and sends a wall of water - dash through it' },
      phases: [0.6, 0.3],
      ai: function (e, dt, d) { Bosses.sqStep(e, dt, d); },
      onPhase: function (e, ph) {
        e.t1 = 0.6;
        if (e.m && e.m.ha !== undefined) { var K = Bosses.K.squall; if (ph === 1) e.m.valCd = Math.min(e.m.valCd, K.valFirst); else e.m.swCd = K.swFirst; }
      },
      onReset: function (e) { e.blow = false; e.dry = false; e.aim = 0; if (e.m) e.m.w = null; }
    },
    {
      id: 'tanker', map: 'sea', water: true, ship: true, shape: 6, hpMul: 0.81, dmgMul: 1.05, speed: 40, r: 66, mdl: 0.72, tier: 3,
      body: '#7a2e26', trim: '#ffa21c',
      ru: { n: 'ТАНКЕР', d: 'Танкер льёт нефть: в луже машина вязнет - медленнее едет и хуже поворачивает. Кидает нефть навесом, факел бьёт струёй огня в лужу, огонь бежит по соседним. Его след горит и по нему самому, твои взрывы поджигают нефть' },
      en: { n: 'TANKER', d: 'A tanker leaks oil: in a slick your car bogs down - slower and with sluggish steering. It lobs oil at you, its flare stack shoots a jet of fire into a slick, and the fire runs across touching ones. Its own wake burns it too, and your explosions set oil alight' },
      phases: [0.5],
      ai: function (e, dt, d) { Bosses.tankStep(e, dt, d); },
      onPhase: function (e) { e.t1 = 0.6; if (e.m && e.m.ha !== undefined) e.m.torchCd = Math.min(e.m.torchCd, 2); },
      onReset: function (e) { e.dry = false; e.aim = 0; }
    },
    {
      id: 'stormer', map: 'sea', shape: 4, hpMul: 0.45, dmgMul: 1.0, speed: 0, r: 58, tier: 4,
      body: '#3c4450', trim: '#9a84ff',
      ru: { n: 'ГРОЗОВИК', d: 'Подстанция на острове, где вода и суша вперемешку: ток бьёт то по всей воде, то по всей суше - пока трещит, уходи на другое. Между громоотводами бьют молнии. Каждые три разряда тор выгорает - бей. На последней трети стой на резиновых ковриках' },
      en: { n: 'STORMER', d: 'A substation on an island of mixed water and land: current hits all the water, then all the land - while it crackles, move to the other one. Lightning strikes between the rods. Every third discharge burns out its coil - hit it then. In the last third, stand on the rubber mats' },
      arena: { seed: 6607, wob: 30, look: 'grid', cover: 4, ring: 620, R: 860, shut: 430 },
      phases: [0.6, 0.3],
      ai: function (e, dt, d) { Bosses.stormStep(e, dt, d); },
      onPhase: function (e, ph) { e.t1 = 0.6; if (e.m && e.m.hi) { e.m.ac = Math.min(e.m.ac, 1.2); e.m.zc = Math.min(e.m.zc, 1); } },
      onReset: function (e) { e.aim = 0; }
    }
  ],

  finals: { scrap: 'queen', sea: 'kraken' },
  wins: function (id) {
    var B = Save.data.bosses || {}, n = B[id] || 0;
    if (id === 'queen') {
      var w = Save.data.wins | 0, m = Save.data.m || {}, k, f, mw;
      for (k in m) {
        mw = (m[k] && m[k].wins) | 0;
        f = this.finals[k];
        w += f && f !== 'queen' ? Math.max(0, mw - (B[f] | 0)) : mw;
      }
      n = Math.max(n, w);
    }
    return n;
  },

  byId: function (id) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i];
    for (i = 0; i < this.sea.length; i++) if (this.sea[i].id === id) return this.sea[i];
    if (id === 'queen') return this.queen;
    if (id === 'kraken') return this.kraken;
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
    if (this.pace > 0 && F.solo[e.bd.id]) s *= F.solo[e.bd.id];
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

  kraken: {
    id: 'kraken', map: 'sea', shape: 8, hpMul: 0.42, dmgMul: 0.7, speed: 46, r: 64, mdl: 0.62, tier: 4,
    body: '#5a3446', trim: '#ff3b5c',
    ru: { n: 'КРАКЕН', d: 'Финальный босс. Железный спрут в лагуне из рифа: голова под водой почти не берёт урон - режь щупальца, у каждого своё здоровье. Срезал все - всплывает. Щупальце бьёт по полосе и хватает: вырвись рывками, пока не дотащило до клюва. Вдох тянет водоворотом к пасти, маленькие водовороты тянут и бьют в середине' },
    en: { n: 'KRAKEN', d: 'Final boss. An iron squid in a reef lagoon: its head stays underwater and barely takes damage - cut the tentacles, each has its own health. Cut them all and it surfaces. A tentacle slams along a lane and grabs: dash to break free before it drags you to the beak. Its inhale pulls you in with a whirlpool; small whirlpools pull and hurt in the middle' },
    tr: { n: 'KRAKEN', d: 'Final boss. Resif lagününde demir bir ahtapot: başı su altında, neredeyse hasar almaz - dokunaçları kes, her birinin kendi canı var. Hepsini kesince yüzeye çıkar. Dokunaç bir şerit boyunca vurur ve yakalar: gagaya sürüklenmeden atılarak kurtul. Nefesi girdapla seni çeker; küçük girdaplar çeker ve ortada vurur' },
    de: { n: 'KRAKEN', d: 'Endboss. Ein eiserner Krake in einer Riff-Lagune: Sein Kopf bleibt unter Wasser und nimmt kaum Schaden - schneide die Tentakel ab, jeder hat eigene Lebenspunkte. Sind alle ab, taucht er auf. Ein Tentakel schlägt entlang einer Spur und packt zu: Reiß dich mit Dashes los, bevor er dich zum Schnabel zieht. Sein Einatmen zieht dich mit einem Strudel heran; kleine Strudel ziehen und treffen in der Mitte' },
    es: { n: 'KRAKEN', d: 'Jefe final. Un calamar de hierro en una laguna de arrecife: su cabeza sigue bajo el agua y apenas recibe daño - corta los tentáculos, cada uno tiene su propia vida. Córtalos todos y sale a la superficie. Un tentáculo golpea a lo largo de un carril y agarra: libérate con impulsos antes de que te arrastre al pico. Su inhalación te atrae con un remolino; los remolinos pequeños atraen y golpean en el centro' },
    pt: { n: 'KRAKEN', d: 'Chefe final. Uma lula de ferro numa lagoa de recife: a cabeça fica debaixo d\'água e quase não sofre dano - corte os tentáculos, cada um tem sua própria vida. Corte todos e ela emerge. Um tentáculo golpeia ao longo de uma faixa e agarra: liberte-se com impulsos antes que ele te arraste até o bico. A inspiração puxa você num redemoinho; redemoinhos pequenos puxam e ferem no centro' },
    ai: function (e, dt, d) { Bosses.krStep(e, dt, d); },
    onReset: function (e) { if (e.dead) Bosses.krDrop(e); }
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
        else if (p.alive && e.state === 'sleep' && U.dist2(p.x, p.y, a.x, a.y) < (a.shut || K.shut) * (a.shut || K.shut) &&
          !W.inWalls(a.gate, p.x, p.y, p.r + 8)) this.arenaShut(a, e);
        else if (!a.late && Game.time - a.t0 > K.late) {
          a.late = 1;
          UI.toast(I18N.t('arenaLate', { n: I18N.name(e.bd) }));
        }
      } else if (a.st === 1) {
        for (j = 0; j < a.gate.length; j++) a.gate[j].up = Math.min(1, a.gate[j].up + dt / (a.rise || KA.rise));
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
    var K = this.K.crane, p = Game.player, near = this.tmpA, T = Game.turrets, i;
    for (i = T.length - 1; i >= 0; i--) {
      var t = T[i], tr = R + (t.r || K.turR);
      if (U.dist2(x, y, t.x, t.y) > tr * tr) continue;
      FX.burst(t.x, t.y, 14, CFG.col.tech, 220, 0.5, 4);
      FX.burst(t.x, t.y, 10, '#c9b08a', 260, 0.6, 3);
      FX.ring(t.x, t.y, 6, 46, CFG.col.tech, 0.35, 3);
      T.splice(i, 1);
      this.turBroke = (this.turBroke || 0) + 1;
    }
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
      var mk = this.mark({ k: 'disc', x: x, y: y, r: Q.r, t: w + Q.fly, c: Q.c, o: null, oil: Q.oil });
      var sh = { x0: x0, y0: y0, x: x0, y: y0, tx: x, ty: y, k: 0, h: 0, w: w, dmg: e.dmg * Q.k, mk: mk,
        r: Q.r, fly: Q.fly, arc: Q.arc, c: Q.c, sz: Q.sz, snd: Q.land };
      if (Q.oil) sh.oil = e;
      Enemies.shells.push(sh);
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

  cachStep: function (e, dt, d) {
    var K = this.K.cachalot, p = Game.player, m = e.m, gl = m.goal, sp;
    if (m.ha === undefined) { m.ha = e.ang; m.mawCd = U.rand(K.mawFirst[0], K.mawFirst[1]); m.pn = 0; m.id = 0; e.castM = Math.random() < 0.5 ? 1 : -1; }
    m.mawCd -= dt;
    if (m.pn > 0 && (m.pt -= dt) <= 0) { m.pn--; this.cachPing(e); Snd.play('sonar'); }
    if (e.mode === 3) {
      e.vx = e.vy = 0; e.ang = m.ha = m.a;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = 4; m.go = m.len; m.bit = false; m.id++;
      Snd.play('roll');
    }
    if (e.mode === 4) { this.cachLunge(e, dt); return; }
    if (e.mode === 2) {
      var pa = Math.atan2(p.y - e.y, p.x - e.x);
      m.ha = U.turn(m.ha, pa, K.turnFast * dt);
      sp = e.speed * 0.45;
      e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
      m.tt -= dt;
      if (Math.abs(Math.atan2(Math.sin(pa - m.ha), Math.cos(pa - m.ha))) < 0.3 && d < K.mawD && !World.land(p.x, p.y, 0)) {
        m.ate = false; m.two = e.ph > 0; m.left = m.two ? 1 : 0;
        this.cachAim(e, K.mawTell);
        return;
      }
      if (m.tt <= 0 || d > K.mawD * 1.6 || !p.alive || gl.dry) { e.mode = 0; m.mawCd = 1.5; e.t1 = 0.4; }
      return;
    }
    if (e.mode === 5) {
      sp = e.speed * 0.35;
      e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
      if (p.gulp !== e) { e.mode = 0; e.t1 = 0.8; }
      return;
    }
    Enemies.orbitMove(e, gl.d, gl.x - e.x, gl.y - e.y, this.wetSpeed(e, d, e.mode === 1 ? 0.5 : 1), gl.dry ? this.K.poke.near : K.orbit, e.castM);
    sp = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
    m.ha = U.turn(m.ha, Math.atan2(e.vy, e.vx), K.turnR * dt);
    e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
    if (Math.random() < dt * 0.12) e.castM = -e.castM;
    if (e.mode === 1) {
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = 0;
      this.cachPing(e);
      if (e.ph > 0) { m.pn = 1; m.pt = K.gap2; }
      e.t1 = this.cachCd(e);
      return;
    }
    if ((e.t1 -= dt) > 0 || !p.alive || d > K.reach || p.gulp) return;
    if (m.mawCd <= 0 && d < K.mawD * 1.4 && !gl.dry) { e.mode = 2; m.tt = K.turnT; return; }
    e.mode = 1; e.aim = K.pingTell;
    Snd.play('sonar');
  },
  cachCd: function (e) { var K = this.K.cachalot; return e.ph > 0 ? U.rand(K.cd2[0], K.cd2[1]) : U.rand(K.cd[0], K.cd[1]); },
  cachLens: function (e) { var o = this.wetPt; o.x = e.x + Math.cos(e.ang) * e.r * 0.9; o.y = e.y + Math.sin(e.ang) * e.r * 0.9; return o; },
  cachPing: function (e) {
    var K = this.K.cachalot, L = this.cachLens(e);
    this.pings.push({ x: L.x, y: L.y, r: 10, max: K.max, sp: K.sp, hit: false, o: e, c: e.bd.trim });
    FX.ring(L.x, L.y, 6, 60, e.bd.trim, 0.35, 3);
  },
  cachAim: function (e, T) {
    var K = this.K.cachalot, p = Game.player, m = e.m;
    var a = Math.atan2(p.y - e.y, p.x - e.x), len = K.lunge, wl = this.landRay(e.x, e.y, a, len);
    if (wl < len) len = Math.max(60, wl + K.beach);
    m.a = m.ha = e.ang = a; m.len = len;
    e.mode = 3; e.aim = T; e.vx = e.vy = 0;
    this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: len + e.r * 1.2, w: e.r * 2 * K.laneK, t: T, c: K.mawC, o: e, edge: true });
    Snd.play('rollTell');
  },
  cachLunge: function (e, dt) {
    var K = this.K.cachalot, p = Game.player, m = e.m, near = this.tmpA, i;
    e.dry = true;
    e.atkCd = Math.max(e.atkCd, 0.3);
    var st = Math.min(m.go, K.lunge / K.lungeT * dt), ca = Math.cos(m.a), sa = Math.sin(m.a), nx = e.x + ca * st, ny = e.y + sa * st;
    m.go -= st;
    e.vx = ca * st / dt; e.vy = sa * st / dt; e.ang = m.a;
    if (!m.bit && p.alive && !p.gulp && p.dashT <= 0) {
      var mx = nx + ca * e.r * 0.85, my = ny + sa * e.r * 0.85, mr = e.r * 0.6 + p.r;
      if (U.dist2(mx, my, p.x, p.y) < mr * mr) { m.bit = true; m.ate = true; this.gulp(e); }
      else if (U.dist2(nx, ny, p.x, p.y) < (e.r + p.r * 0.6) * (e.r + p.r * 0.6)) {
        m.bit = true;
        p.hurt(e.dmg * K.sideK);
        Enemies.shove(U.angleTo(nx, ny, p.x, p.y), K.knock, 0.25);
        FX.burst(p.x, p.y, 12, e.bd.trim, 200, 0.4, 4);
      }
    }
    Game.grid.query(nx, ny, e.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.mbt === m.id || U.dist2(nx, ny, o.x, o.y) > (e.r + o.r) * (e.r + o.r)) continue;
      o.mbt = m.id;
      Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 40);
    }
    if (m.go > 0.5) return;
    m.mawCd = U.rand(K.mawCd[0], K.mawCd[1]);
    if (p.gulp === e) { e.mode = 5; m.left = 0; m.two = false; return; }
    if (m.left > 0) { m.left--; this.cachAim(e, K.tell2); return; }
    e.mode = 0; e.t1 = this.cachCd(e);
    if (m.two) { m.two = false; this.open(e, K.tired, K.tiredK, 'tired'); return; }
    if (!m.ate) this.open(e, K.miss, K.missK, 'maw');
  },
  gulp: function (e) {
    var p = Game.player, K = this.K.cachalot;
    if (p.hook) Enemies.unhook(p);
    p.gulp = e; p.gT = K['in']; p.gTk = K.tick;
    FX.text(e.x, e.y - e.r - 26, 'x' + K.eatK, '#ffd27d', 24);
    FX.burst(p.x, p.y, 18, '#e8fbff', 240, 0.5, 4);
    FX.shake(9);
    Snd.play('gulp');
  },
  gulpTick: function (p, dt) {
    var e = p.gulp, K = this.K.cachalot;
    if (!e) return false;
    if (e.dead || e.state !== 'fight' || !p.alive) { this.spit(p, e); return false; }
    p.inv = Math.max(p.inv, 0.05);
    p.x = e.x + Math.cos(e.ang) * e.r * 0.3; p.y = e.y + Math.sin(e.ang) * e.r * 0.3;
    if ((p.gTk -= dt) <= 0) { p.gTk += K.tick; p.hurt(e.dmg * K.inK * K.tick / K['in'], true); }
    if ((p.gT -= dt) <= 0) this.spit(p, e);
    return true;
  },
  spit: function (p, e) {
    var K = this.K.cachalot, a = e.ang;
    p.gulp = null;
    p.x = e.x + Math.cos(a) * (e.r + p.r + 24); p.y = e.y + Math.sin(a) * (e.r + p.r + 24);
    World.resolve(p);
    p.inv = Math.max(p.inv, K.inv);
    if (p.alive) Enemies.shove(a, K.spitKnock, 0.3);
    FX.burst(p.x, p.y, 22, '#e8fbff', 280, 0.6, 5);
    FX.ring(p.x, p.y, 10, 90, e.bd.trim, 0.4, 4);
    Snd.play('splash');
    if (e.mode === 5) { e.mode = 0; e.t1 = 0.8; }
  },
  cachBoom: function (e, x, y) {
    var K = this.K.cachalot, p = Game.player, near = this.tmpA, i;
    FX.ring(x, y, 10, K.r + 30, '#e8fbff', 0.4, 5);
    FX.burst(x, y, 24, '#e8fbff', 280, 0.65, 5);
    FX.burst(x, y, 10, e.bd.trim, 200, 0.45, 4);
    FX.shake(5);
    Snd.play('splash');
    if (p.alive && !p.gulp && p.dashT <= 0 && U.dist2(x, y, p.x, p.y) < (K.r + p.r * 0.5) * (K.r + p.r * 0.5)) p.hurt(e.dmg * K.k);
    Game.grid.query(x, y, K.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || U.dist2(x, y, o.x, o.y) > (K.r + o.r) * (K.r + o.r)) continue;
      Enemies.damage(o, e.dmg * K.foeK, false, x, y, 30);
    }
  },

  hermReset: function (e) {
    var m = e.m, K = this.K.hermit;
    e.hs = true;
    m.arc = null; m.mk = null; m.q = null; m.p2 = 0;
    if (e.dead) { this.hermDrop(e); return; }
    if ((e.state === 'sleep' || e.state === 'rise') && !m.sp) {
      m.sh = 'barrel'; m.shHp = m.shMax = e.maxHp * K.shell; m.sh2 = null; m.sh2Hp = m.sh2Max = 0;
      if (e.state === 'rise') this.hermSpares(e);
    }
    if (m.sp && !m.sh && !m.climb && m.tgt && !m.tgt.dead) e.mode = 7;
  },
  hermDrop: function (e) {
    var sp = e.m.sp, K = this.K.hermit;
    for (var i = 0; sp && i < sp.length; i++) {
      var s = sp[i];
      if (s.dead) continue;
      s.dead = true; s.used = true; s.gone = true;
      FX.burst(s.x, s.y, 14, K.col[s.def.hshell], 220, 0.5, 4);
    }
  },
  hermSpares: function (e) {
    var K = this.K.hermit, m = e.m, a = e.arena, ga = a ? a.gateA : e.ang, cx = a ? a.x : e.x, cy = a ? a.y : e.y;
    var T = ['hsbarrel', 'hsbell', 'hsmine'], i, j;
    for (i = T.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); var t0 = T[i]; T[i] = T[j]; T[j] = t0; }
    m.sp = [];
    for (i = 0; i < T.length; i++) {
      var x = cx, y = cy;
      for (j = 0; j < 9; j++) {
        var an = ga + K.spA[i] + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.16;
        x = cx + Math.cos(an) * K.spD[i]; y = cy + Math.sin(an) * K.spD[i];
        if (World.freeAt(x, y, 70)) break;
      }
      var s = Enemies.summon(T[i], x, y);
      if (!s) continue;
      s.hp = s.maxHp = e.maxHp * K.spare;
      s.owner = e;
      m.sp.push(s);
      FX.burst(x, y, 16, '#d9c08a', 220, 0.6, 5);
      FX.ring(x, y, 10, 70, e.bd.trim, 0.5, 3);
    }
  },
  hermStep: function (e, dt, d) {
    var K = this.K.hermit, p = Game.player, m = e.m, sp;
    if (!m.hi) {
      m.hi = 1; m.ha = e.ang; m.id = 0;
      m.pc = U.rand(K.pinchFirst[0], K.pinchFirst[1]);
      e.t1 = U.rand(K.first[0], K.first[1]);
      e.castM = Math.random() < 0.5 ? 1 : -1;
      if (!m.sp) { m.sh = 'barrel'; m.shHp = m.shMax = e.maxHp * K.shell; this.hermSpares(e); }
    }
    this.hermKeep(e);
    this.hermCheck(e);
    if (m.climb) { this.hermWear(e); return; }
    m.pc -= dt;
    var md = e.mode;
    if (md === 1) {
      e.vx = e.vy = 0;
      if ((e.aim -= dt) <= 0) this.hermSnap(e);
      return;
    }
    if (md === 2 || md === 5) {
      e.vx = e.vy = 0;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = md + 1; m.hit = false; m.id++;
      Snd.play('roll');
      return;
    }
    if (md === 3) { this.hermRoll(e, dt); return; }
    if (md === 6) { this.hermDash(e, dt); return; }
    if (md === 4) {
      e.vx = e.vy = 0;
      if ((m.bt -= dt) <= 0) this.hermNext(e);
      return;
    }
    if (md === 7) { this.hermRun(e, dt); return; }
    sp = e.speed * (m.rage ? K.rageSp : 1);
    Enemies.orbitMove(e, Math.max(1, d), p.x - e.x, p.y - e.y, sp, m.rage ? K.keepRage : K.keep, e.castM);
    if (Math.random() < dt * 0.15) e.castM = -e.castM;
    m.ha = U.turn(m.ha, Math.atan2(p.y - e.y, p.x - e.x), K.turn * dt);
    e.ang = m.ha;
    if (!p.alive) return;
    if (m.p2 > 0) {
      if ((m.p2 -= dt) > 0) return;
      m.p2 = 0;
      if (d < K.pinchD * 1.3) { this.hermPinch(e, true); return; }
    }
    if (m.pc <= 0 && d < K.pinchD) { this.hermPinch(e, false); return; }
    if (m.top && m.sh && !m.sh2 && !(m.topT > 0)) this.hermTop(e);
    if ((e.t1 -= dt) > 0 || !m.sh) return;
    var k1 = m.q && m.q.length ? m.q.shift() : null;
    if (k1 !== m.sh && k1 !== m.sh2) k1 = null;
    if (!k1) { k1 = m.sh2 || m.sh; m.q = m.sh2 ? [m.sh] : null; }
    if (k1 === 'barrel') this.hermRollAim(e);
    else if (k1 === 'bell') this.hermBell(e);
    else this.hermDashAim(e);
  },
  hermKeep: function (e) {
    var a = e.arena, K = this.K.hermit;
    if (!a) return;
    var dx = e.x - a.x, dy = e.y - a.y, dd = Math.sqrt(dx * dx + dy * dy) || 1, lim = a.ring - K.edge;
    if (dd > lim) { e.x = a.x + dx / dd * lim; e.y = a.y + dy / dd * lim; }
    if (e.mode !== 3 && e.mode !== 6) World.resolve(e);
  },
  hermWall: function (a, x, y, pad) {
    if (!a) return World.blocked(x, y);
    var lim = a.ring - this.K.hermit.edge;
    return World.inWalls(a.walls, x, y, pad) || World.inWalls(a.cover, x, y, pad) ||
      (a.st === 1 && World.inWalls(a.gate, x, y, pad)) || U.dist2(x, y, a.x, a.y) > lim * lim;
  },
  hermCheck: function (e) {
    var m = e.m, sp = m.sp, K = this.K.hermit, i;
    if (!sp) return;
    for (i = 0; i < sp.length; i++) {
      var s = sp[i];
      if (!s.dead || s.gone) continue;
      s.gone = true;
      if (s.used) continue;
      FX.burst(s.x, s.y, 20, K.col[s.def.hshell], 260, 0.6, 5);
      Snd.play('crack');
      if (s.def.hshell === 'mine') this.hermBoom(e, s.x, s.y);
      if (m.tgt === s) this.hermNaked(e);
    }
    if (!m.sh && !m.climb && !m.rage && e.mode !== 7 && !(m.topT > 0)) this.hermNaked(e);
  },
  hermHit: function (e, amount) {
    var K = this.K.hermit, m = e.m;
    if (!m.sh) {
      m.hsShow = amount * (e.openT > 0 && e.openK > 1 ? Math.max(1, K.nakedK / e.openK) : K.nakedK);
      return m.hsShow;
    }
    m.hsShow = amount;
    if (m.sh2) { if ((m.sh2Hp -= amount) <= 0) this.hermBreak(e, true); }
    else if ((m.shHp -= amount) <= 0) this.hermBreak(e, false);
    return amount * K.inK;
  },
  hermBreak: function (e, top) {
    var K = this.K.hermit, m = e.m, k, md = e.mode, i;
    if (top) { k = m.sh2; m.sh2 = null; m.sh2Hp = 0; }
    else { k = m.sh; m.sh = null; m.shHp = 0; }
    FX.burst(e.x, e.y, 28, K.col[k], 320, 0.7, 5);
    FX.burst(e.x, e.y, 10, '#d8d2c0', 240, 0.5, 4);
    FX.ring(e.x, e.y, e.r, e.r + 90, K.col[k], 0.4, 5);
    FX.shake(7);
    Snd.play('crack');
    if (k === 'mine') this.hermBoom(e, e.x, e.y);
    if ((k === 'barrel' && (md === 2 || md === 3)) || (k === 'mine' && (md === 5 || md === 6))) { this.hermUnmark(e); this.hermNext(e); }
    else if (k === 'bell' && md === 4) {
      for (i = this.hq.length - 1; i >= 0; i--) if (this.hq[i].o === e && this.hq[i].pre > 0) this.hq.splice(i, 1);
      this.hermNext(e);
    }
    m.q = null;
    if (m.sh) return;
    FX.text(e.x, e.y - e.r - 30, 'x' + K.nakedK, '#ffd27d', 24);
    this.hermNaked(e);
  },
  hermNaked: function (e) {
    var m = e.m, best = null, bd = 1e12, i;
    this.hermUnmark(e);
    m.q = null; m.p2 = 0;
    for (i = 0; m.sp && i < m.sp.length; i++) {
      var s = m.sp[i];
      if (s.dead) continue;
      var dd = U.dist2(e.x, e.y, s.x, s.y);
      if (dd < bd) { bd = dd; best = s; }
    }
    m.tgt = best;
    e.aim = 0;
    if (best) { e.mode = 7; return; }
    e.mode = 0; e.t1 = 0.8;
    if (m.rage) return;
    m.rage = true;
    FX.ring(e.x, e.y, e.r, e.r + 200, '#ff3b3b', 0.7, 6, true);
    FX.shake(8);
    Snd.play('phase');
  },
  hermRun: function (e, dt) {
    var K = this.K.hermit, m = e.m, s = m.tgt;
    if (!s || s.dead) { this.hermNaked(e); return; }
    var dx = s.x - e.x, dy = s.y - e.y, dd = Math.sqrt(dx * dx + dy * dy) || 1;
    e.ang = m.ha = Math.atan2(dy, dx);
    if (dd > e.r + s.r * 0.5 + 8) { e.vx = dx / dd * K.run; e.vy = dy / dd * K.run; return; }
    m.climb = this.hermOn(e, s);
    m.climb.x = s.x; m.climb.y = s.y;
    s.used = true; s.dead = true;
    m.tgt = null;
    e.mode = 0; e.vx = e.vy = 0;
    FX.burst(s.x, s.y, 12, '#d9c08a', 180, 0.5, 4);
    Snd.play('lockClick');
    this.open(e, K.climb, K.climbK, 'climb');
  },
  hermOn: function (e, s) {
    var mx = e.maxHp * this.K.hermit.shell;
    return { k: s.def.hshell, hp: mx * Math.max(0.05, s.hp / s.maxHp), max: mx };
  },
  hermWear: function (e) {
    var K = this.K.hermit, m = e.m, c = m.climb;
    m.climb = null;
    if (!m.sh) { m.sh = c.k; m.shHp = c.hp; m.shMax = c.max; }
    else if (!m.sh2) { m.sh2 = c.k; m.sh2Hp = c.hp; m.sh2Max = c.max; }
    e.mode = 0; e.t1 = K.after; m.q = null;
    FX.ring(e.x, e.y, e.r, e.r + 60, K.col[c.k], 0.4, 4);
    Snd.play('rockLand');
    m.worn = (m.worn || 0) + 1;
    if (m.worn >= K.wornPh && !e.ph && !e.mech) this.phaseUp(e, 1);
  },
  hermTop: function (e) {
    var K = this.K.hermit, m = e.m, best = null, bd = 1e12, i;
    m.top = false;
    for (i = 0; m.sp && i < m.sp.length; i++) {
      var s = m.sp[i];
      if (s.dead) continue;
      var dd = U.dist2(e.x, e.y, s.x, s.y);
      if (dd < bd) { bd = dd; best = s; }
    }
    if (!best) return;
    m.topK = this.hermOn(e, best);
    m.topT = K.hop;
    best.used = true; best.dead = true;
    this.hops.push({ x0: best.x, y0: best.y, t: 0, T: K.hop, k: m.topK.k, o: e, keep: true });
    FX.burst(best.x, best.y, 12, '#d9c08a', 200, 0.5, 4);
    Snd.play('rockThrow');
  },
  hermTopOn: function (e) {
    var K = this.K.hermit, m = e.m, c = m.topK;
    m.topK = null; m.topT = 0;
    if (e.dead) return;
    if (!c) return;
    if (!m.sh) { m.sh = c.k; m.shHp = c.hp; m.shMax = c.max; if (e.mode === 7) { e.mode = 0; m.tgt = null; } }
    else { m.sh2 = c.k; m.sh2Hp = c.hp; m.sh2Max = c.max; }
    FX.ring(e.x, e.y, e.r, e.r + 70, K.col[c.k], 0.4, 4);
    FX.shake(5);
    Snd.play('rockLand');
  },
  hermNext: function (e) {
    var K = this.K.hermit, m = e.m;
    e.mode = 0; e.aim = 0; m.mk = null;
    e.t1 = m.q && m.q.length ? K.combo : (e.ph > 0 ? U.rand(K.cd2[0], K.cd2[1]) : U.rand(K.cd[0], K.cd[1]));
  },
  hermUnmark: function (e) {
    var mk = e.m.mk, i = mk ? this.marks.indexOf(mk) : -1;
    if (i >= 0) this.marks.splice(i, 1);
    e.m.mk = null;
  },
  hermPinch: function (e, second) {
    var K = this.K.hermit, p = Game.player, m = e.m, a = Math.atan2(p.y - e.y, p.x - e.x);
    m.px = p.x; m.py = p.y;
    m.two = !second && (e.ph > 0 || !!m.rage);
    e.mode = 1; e.aim = second ? K.pinchTell2 : K.pinchTell; e.vx = e.vy = 0;
    e.ang = m.ha = a;
    m.mk = this.mark({ k: 'disc', x: m.px, y: m.py, r: K.pinchR, t: e.aim, c: K.pinchC, o: e, pinch: a });
    Snd.play('tell');
  },
  hermSnap: function (e) {
    var K = this.K.hermit, p = Game.player, m = e.m, near = this.tmpA, R = K.pinchR, i;
    e.aim = 0; e.mode = 0; m.mk = null;
    FX.burst(m.px, m.py, 12, K.pinchC, 220, 0.4, 4);
    Snd.play('pinch');
    var hit = p.alive && p.dashT <= 0 && U.dist2(m.px, m.py, p.x, p.y) < (R + p.r * 0.5) * (R + p.r * 0.5);
    if (hit) {
      p.hurt(e.dmg * K.pinchK);
      p.pinchT = K.hold;
      FX.ring(p.x, p.y, p.r, p.r + 30, K.pinchC, 0.5, 4);
    }
    Game.grid.query(m.px, m.py, R + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.def.hshell || U.dist2(m.px, m.py, o.x, o.y) > (R + o.r) * (R + o.r)) continue;
      Enemies.damage(o, e.dmg * K.foeK, false, m.px, m.py, 30);
    }
    m.pc = U.rand(K.pinchCd[0], K.pinchCd[1]) * (m.rage ? K.rageCd : 1);
    if (m.two) { m.two = false; m.p2 = hit ? K.hold + 0.05 : K.gap2; }
    e.t1 = Math.max(e.t1, 0.5);
  },
  hermRollAim: function (e) {
    var K = this.K.hermit, p = Game.player, m = e.m;
    var sd = Math.random() < 0.5 ? 1 : -1, R = U.rand(K.arcR[0], K.arcR[1]);
    var A = this.hermArc(e, p, sd, R);
    if (A.go < K.rollMin) { var B = this.hermArc(e, p, -sd, R); if (B.go > A.go) A = B; }
    sd = A.sd; R = A.R;
    var th = A.al + sd * Math.PI / 2, al = A.al, cx = A.cx, cy = A.cy, len = A.go;
    m.arc = A;
    e.mode = 2; e.aim = K.rollTell; e.vx = e.vy = 0;
    e.ang = m.ha = th;
    m.mk = this.mark({ k: 'ring', x: cx, y: cy, r: R, w: K.laneW, a0: al, da: sd * (len + e.r * 0.6) / R,
      t: K.rollTell + len / K.rollSp, tell: K.rollTell, c: K.rollC, o: e });
    Snd.play('rollTell');
  },
  hermArc: function (e, p, sd, R) {
    var K = this.K.hermit, a = e.arena;
    var L = Math.max(120, U.dist(e.x, e.y, p.x, p.y)), phi = Math.atan2(p.y - e.y, p.x - e.x);
    if (L > R * 1.8) R = L / 1.8;
    var dl = Math.asin(Math.min(1, L / (2 * R))), al = phi - sd * dl - sd * Math.PI / 2;
    var cx = e.x - Math.cos(al) * R, cy = e.y - Math.sin(al) * R;
    var len = Math.min(K.rollMax, 2 * R * dl + K.over), crash = false;
    for (var s = 16; s <= len; s += 16) {
      var aa = al + sd * s / R;
      if (this.hermWall(a, cx + Math.cos(aa) * R, cy + Math.sin(aa) * R, e.r * 0.7)) { len = Math.max(30, s - 16); crash = true; break; }
    }
    return { cx: cx, cy: cy, R: R, al: al, sd: sd, go: len, crash: crash };
  },
  hermRoll: function (e, dt) {
    var K = this.K.hermit, m = e.m, A = m.arc;
    var st = Math.min(A.go, K.rollSp * dt);
    A.go -= st; A.al += A.sd * st / A.R;
    var nx = A.cx + Math.cos(A.al) * A.R, ny = A.cy + Math.sin(A.al) * A.R;
    e.vx = (nx - e.x) / dt; e.vy = (ny - e.y) / dt;
    e.ang = m.ha = A.al + A.sd * Math.PI / 2;
    this.hermRam(e, nx, ny, K.rollK);
    if (A.go > 0.5) return;
    m.arc = null;
    this.hermNext(e);
    if (!A.crash) return;
    FX.burst(nx, ny, 20, '#c9b08a', 240, 0.7, 5);
    FX.shake(9);
    Snd.play('rollCrash');
    this.open(e, K.stun, K.stunK, 'stun');
  },
  hermRam: function (e, nx, ny, k) {
    var K = this.K.hermit, p = Game.player, m = e.m, near = this.tmpA, i, rr = e.r * 0.8 + p.r;
    if (!m.hit && p.alive && p.dashT <= 0 && U.dist2(nx, ny, p.x, p.y) < rr * rr) {
      m.hit = true;
      p.hurt(e.dmg * k);
      Enemies.shove(U.angleTo(nx, ny, p.x, p.y), K.knock, 0.25);
      FX.burst(p.x, p.y, 12, e.bd.trim, 200, 0.4, 4);
    }
    Game.grid.query(nx, ny, e.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.def.hshell || o.hrt === m.id || U.dist2(nx, ny, o.x, o.y) > (e.r + o.r) * (e.r + o.r)) continue;
      o.hrt = m.id;
      Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 40);
    }
  },
  hermBell: function (e) {
    var K = this.K.hermit, m = e.m, n = K.bellR.length;
    e.mode = 4; e.vx = e.vy = 0;
    m.bt = K.bellSit + (n - 1) * K.bellGap + K.bellTell + K.bellLive;
    for (var i = 0; i < n; i++) {
      this.hq.push({ k: 'ring', x: e.x, y: e.y, r: K.bellR[i], w: K.bellW, pre: K.bellSit + i * K.bellGap, tell: K.bellTell, live: K.bellLive,
        dmg: e.dmg * K.bellK, hit: false, on: false, o: e, c: K.bellC, snd: 'bell', boom: false, mk: null });
    }
  },
  hermDashAim: function (e) {
    var K = this.K.hermit, p = Game.player, m = e.m, a = Math.atan2(p.y - e.y, p.x - e.x), len = K.dash;
    for (var s = 16; s <= K.dash; s += 16) {
      if (this.hermWall(e.arena, e.x + Math.cos(a) * s, e.y + Math.sin(a) * s, e.r * 0.7)) { len = Math.max(20, s - 16); break; }
    }
    m.da = a; m.go = len;
    e.mode = 5; e.aim = K.dashTell; e.vx = e.vy = 0;
    e.ang = m.ha = a;
    m.mk = this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: len + e.r, w: e.r * 1.8, t: K.dashTell, c: K.dashC, o: e, edge: true });
    Snd.play('rollTell');
  },
  hermDash: function (e, dt) {
    var K = this.K.hermit, m = e.m, st = Math.min(m.go, K.dash / K.dashT * dt), ca = Math.cos(m.da), sa = Math.sin(m.da);
    m.go -= st;
    e.vx = ca * st / dt; e.vy = sa * st / dt; e.ang = m.ha = m.da;
    this.hermRam(e, e.x + ca * st, e.y + sa * st, K.dashK);
    if (m.go <= 0.5) this.hermNext(e);
  },
  hermBoom: function (e, x, y) {
    var K = this.K.hermit;
    this.hq.push({ k: 'disc', x: x, y: y, r: K.boomR, w: 0, pre: 0, tell: K.fuse, live: 0.05, dmg: e.dmg * K.boomK,
      hit: false, on: false, o: e, c: K.boomC, snd: 'fuse', boom: true, mk: null, keep: true });
  },
  hermTick: function (dt) {
    var p = Game.player, HQ = this.hq, K = this.K.hermit, near = this.tmpA, i, j;
    for (i = HQ.length - 1; i >= 0; i--) {
      var h = HQ[i], e = h.o;
      if (e.dead || e.state !== 'fight') { HQ.splice(i, 1); continue; }
      if (h.pre > 0 && (h.pre -= dt) > 0) continue;
      if (!h.mk) {
        h.mk = h.k === 'ring' ? this.mark({ k: 'ring', x: h.x, y: h.y, r: h.r, w: h.w, t: h.tell + h.live, tell: h.tell, c: h.c, o: e })
          : this.mark({ k: 'disc', x: h.x, y: h.y, r: h.r, t: h.tell, c: h.c, o: e, keep: h.keep });
        if (h.snd) Snd.play(h.snd);
        if (h.k === 'ring') FX.ring(h.x, h.y, e.r, h.r, h.c, 0.3, 3);
        continue;
      }
      if (h.tell > 0 && (h.tell -= dt) > 0) continue;
      if (!h.on) {
        h.on = true;
        if (h.boom) {
          FX.blast(h.x, h.y, h.r, '#ffb35c');
          FX.burst(h.x, h.y, 30, K.boomC, 320, 0.7, 6);
          FX.shake(12);
          Snd.play('boom');
        } else {
          FX.ring(h.x, h.y, h.r - h.w / 2, h.r + h.w / 2, '#fff6cc', 0.3, 6);
          FX.shake(3);
        }
        Game.grid.query(h.x, h.y, h.r + h.w + 40, near);
        for (j = 0; j < near.length; j++) {
          var o = near[j];
          if (o.dead || o.boss || o.def.hshell || !this.hermIn(h, o.x, o.y, o.r)) continue;
          Enemies.damage(o, h.dmg * K.foeK, false, h.x, h.y, 30);
        }
        if (h.boom && !e.dead) {
          var cd = e.maxHp * K.boomCrab;
          e.hp -= cd; e.flash = 0.08;
          FX.text(e.x, e.y - e.r - 8, Math.round(cd), '#ffd27d', 18);
          if (e.hp <= 0) { HQ.splice(i, 1); Enemies.kill(e); return; }
        }
      }
      if (!h.hit && p.alive && p.dashT <= 0 && this.hermIn(h, p.x, p.y, p.r * 0.5)) { h.hit = true; p.hurt(h.dmg); }
      if ((h.live -= dt) <= 0) HQ.splice(i, 1);
    }
  },
  hermIn: function (h, x, y, pad) {
    var d = U.dist(h.x, h.y, x, y);
    return h.k === 'ring' ? Math.abs(d - h.r) < h.w / 2 + pad : d < h.r + pad;
  },
  hermDraw: function (ctx, e) {
    var K = this.K.hermit, m = e.m, i;
    ctx.save();
    var ks = [m.sh, m.sh2];
    if (!m.sh && m.climb) ks[0] = m.climb.k;
    for (i = 0; i < 2; i++) {
      var k = ks[i];
      if (!k) continue;
      ctx.globalAlpha = m.sh || i ? 1 : 0.35 + 0.5 * (1 - Math.max(0, e.openT) / K.climb);
      ctx.strokeStyle = K.col[k]; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 6 + i * 10, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.globalAlpha *= 0.6;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 10 + i * 10, 0, Math.PI * 2); ctx.stroke();
    }
    if (m.sh) {
      var sw = e.r * 2.2, sk = m.sh2 || m.sh, sf = m.sh2 ? m.sh2Hp / m.sh2Max : m.shHp / m.shMax;
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(e.x - sw / 2, e.y - e.r - 22, sw, 6);
      ctx.fillStyle = Enemies.defs['hs' + sk].trim;
      ctx.fillRect(e.x - sw / 2, e.y - e.r - 22, sw * U.clamp(sf, 0, 1), 6);
    }
    var t = m.tgt;
    if (t && !t.dead) {
      var by = t.y - t.r - 30 - 7 * Math.abs(Math.sin(Game.time * 6));
      ctx.globalAlpha = 1; ctx.fillStyle = K.arrowC; ctx.strokeStyle = '#1b2a10'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(t.x, by + 18); ctx.lineTo(t.x - 15, by); ctx.lineTo(t.x - 6, by); ctx.lineTo(t.x - 6, by - 16);
      ctx.lineTo(t.x + 6, by - 16); ctx.lineTo(t.x + 6, by); ctx.lineTo(t.x + 15, by);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    for (i = 0; i < this.hops.length; i++) {
      var h = this.hops[i];
      if (h.o !== e) continue;
      var hk = h.t / h.T;
      ctx.globalAlpha = 1; ctx.fillStyle = K.col[h.k];
      ctx.beginPath(); ctx.arc(h.x0 + (e.x - h.x0) * hk, h.y0 + (e.y - h.y0) * hk - Math.sin(hk * Math.PI) * 90, 26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  sqStep: function (e, dt, d) {
    var K = this.K.squall, p = Game.player, m = e.m, gl = m.goal, sp, w = m.w;
    if (m.ha === undefined) {
      m.ha = e.ang; m.fan = 0.12; m.id = 0; e.castM = Math.random() < 0.5 ? 1 : -1;
      m.windCd = U.rand(K.windFirst[0], K.windFirst[1]); m.valCd = K.valFirst; m.swCd = K.swFirst;
    }
    m.windCd -= dt; m.valCd -= dt; m.swCd -= dt;
    var fw = e.mode === 2 || e.mode === 7 ? 1 : (e.mode === 1 || e.mode === 6 ? 0.55 : 0.12);
    m.fan += (fw - m.fan) * Math.min(1, dt * 3);
    var live = w && this.winds.indexOf(w) >= 0;
    e.blow = (e.mode === 2 || e.mode === 7) && live && w.t <= 0;
    if (e.mode === 1 || e.mode === 2) {
      e.vx = e.vy = 0;
      if (!live) { this.sqDone(e, false); return; }
      m.ha = U.turn(m.ha, w.a + Math.PI, K.turnFast * dt); e.ang = m.ha;
      if (e.mode === 1) {
        e.aim = Math.max(0, w.t);
        if (w.t > 0) return;
        e.aim = 0; e.mode = 2; m.side = false;
        this.sqKegs(e, w);
        Snd.play('gust');
      }
      return;
    }
    if (e.mode === 3) { this.sqArc(e, dt); return; }
    if (e.mode === 4) { this.sqRam(e, dt); return; }
    if (e.mode === 5) {
      e.vx = e.vy = 0;
      m.ha = U.turn(m.ha, m.va, K.turnFast * dt); e.ang = m.ha;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = 0; e.t1 = this.sqCd(e); m.valCd = U.rand(K.valCd[0], K.valCd[1]);
      return;
    }
    if (e.mode === 6 || e.mode === 7) {
      e.vx = e.vy = 0;
      if (!live) { this.sqDone(e, true); return; }
      if (e.mode === 6) {
        e.aim = Math.max(0, w.t);
        if (w.t > 0) return;
        e.aim = 0; e.mode = 7; m.side = false;
        this.sqKegs(e, w);
        Snd.play('gust');
      }
      m.ha += w.spin * K.swSpin * dt; e.ang = m.ha;
      return;
    }
    if (e.mode === 8) {
      sp = e.speed * 0.4;
      e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
      if ((m.rest -= dt) > 0) return;
      e.mode = 0; e.t1 = this.sqCd(e);
      return;
    }
    Enemies.orbitMove(e, gl.d, gl.x - e.x, gl.y - e.y, this.wetSpeed(e, d, 1), gl.dry ? this.K.poke.near : K.orbit, e.castM);
    if (World.land(e.x, e.y, 0)) {
      if ((m.wT = (m.wT || 0) - dt) <= 0) { m.wT = 0.3; var wn = this.waterNear(e.x, e.y, 420, e.r * 0.6, m.ha); m.wa = wn ? Math.atan2(wn.y - e.y, wn.x - e.x) : m.ha; }
      sp = this.wetSpeed(e, d, 1);
      e.vx = Math.cos(m.wa) * sp; e.vy = Math.sin(m.wa) * sp;
    }
    sp = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
    m.ha = U.turn(m.ha, Math.atan2(e.vy, e.vx), K.turnR * dt);
    e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
    if (Math.random() < dt * 0.15) e.castM = -e.castM;
    if ((e.t1 -= dt) > 0 || !p.alive || d > K.reach || gl.dry || p.gulp) return;
    var a = Math.atan2(p.y - e.y, p.x - e.x);
    if (e.ph >= 2 && m.swCd <= 0 && d < K.swR + 120) this.sqSwirl(e);
    else if (e.ph < 2 && m.windCd <= 0 && d < K.windD) this.sqWind(e, a);
    else if (e.ph >= 1 && m.valCd <= 0 && d < K.valD) this.sqVal(e, a);
    else if (d < K.ramD) this.sqArcAim(e, d);
  },
  sqCd: function (e) { var K = this.K.squall; return e.ph > 0 ? U.rand(K.cd2[0], K.cd2[1]) : U.rand(K.cd[0], K.cd[1]); },
  sqDone: function (e, sw) {
    var K = this.K.squall, m = e.m;
    e.mode = 0; e.aim = 0; e.blow = false; e.t1 = this.sqCd(e);
    if (sw) m.swCd = U.rand(K.swCd[0], K.swCd[1]); else m.windCd = U.rand(K.windCd[0], K.windCd[1]);
    if (m.w && m.w.mk) m.w.mk.t = 0;
    m.w = null;
  },
  sqWind: function (e, a) {
    var K = this.K.squall, m = e.m;
    var w = { x: e.x, y: e.y, a: a, w: K.laneW, len: K.laneL, t: K.windTell, live: K.blow, o: e, n: ++this.windN, sw: false, spin: 0 };
    w.mk = this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: K.laneL, w: K.laneW, t: K.windTell + K.blow, c: K.c, o: e, wind: true });
    this.winds.push(w);
    m.w = w; e.mode = 1; e.aim = K.windTell; e.vx = e.vy = 0;
    Snd.play('fanUp');
  },
  sqSwirl: function (e) {
    var K = this.K.squall, m = e.m;
    var w = { x: e.x, y: e.y, a: 0, r: K.swR, t: K.swTell, live: K.swT, o: e, n: ++this.windN, sw: true, spin: Math.random() < 0.5 ? 1 : -1 };
    this.winds.push(w);
    m.w = w; e.mode = 6; e.aim = K.swTell; e.vx = e.vy = 0;
    Snd.play('fanUp');
  },
  sqKegs: function (e, w) {
    var K = this.K.squall, p = Game.player, n = w.sw ? K.swKegs : (e.ph > 0 ? K.kegs2 : K.kegs), i;
    var ca = Math.cos(w.a), sa = Math.sin(w.a), pp = U.clamp(-(p.x - w.x) * sa + (p.y - w.y) * ca, -w.w * 0.35, w.w * 0.35);
    for (i = 0; i < n; i++) {
      var k = { x: 0, y: 0, vx: 0, vy: 0, t: w.live + K.kegLife, o: e, w: w, keep: true, dead: false, fuse: 0, R: 0, ang: 0 };
      if (w.sw) {
        k.R = U.rand(K.swR * 0.45, K.swR * 0.8); k.ang = i / n * Math.PI * 2 + Math.random() * 0.6;
        k.x = e.x + Math.cos(k.ang) * k.R; k.y = e.y + Math.sin(k.ang) * k.R;
      } else {
        var off = U.clamp(pp + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 85 : 0), -w.w * 0.42, w.w * 0.42), al = e.r * 1.3 + i * 40;
        k.x = w.x + ca * al - sa * off; k.y = w.y + sa * al + ca * off;
      }
      if (World.land(k.x, k.y, 0) || World.blocked(k.x, k.y)) continue;
      k.mk = this.mark({ k: 'disc', x: k.x, y: k.y, r: K.kegWarn, t: k.t + 0.5, c: K.c, o: e, keg: true, keep: true });
      this.kegs.push(k);
      FX.burst(k.x, k.y, 8, K.foam, 140, 0.35, 3);
    }
    Snd.play('splash');
  },
  sqArcAim: function (e, d) {
    var K = this.K.squall, p = Game.player, m = e.m, cx = p.x, cy = p.y, R = d, a0 = Math.atan2(e.y - cy, e.x - cx);
    var da = U.rand(K.arcA[0], K.arcA[1]), pick = 0, ex = e.x, ey = e.y;
    if (d > K.arcMinD) {
      for (var tr = 0; tr < 2 && !pick; tr++) {
        var dd = e.castM * da * (tr ? -1 : 1), a1 = a0 + dd, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
        if (World.land(x1, y1, e.r * 0.6) || World.land(cx + Math.cos(a0 + dd / 2) * R, cy + Math.sin(a0 + dd / 2) * R, e.r * 0.6)) continue;
        pick = dd; ex = x1; ey = y1;
      }
    }
    m.cx = cx; m.cy = cy; m.R = R; m.a0 = a0; m.da = pick; m.ex = ex; m.ey = ey; m.at = 0;
    var la = Math.atan2(cy - ey, cx - ex), len = Math.min(K.ramMax, U.dist(ex, ey, cx, cy) + K.ramOver), wl = this.landRay(ex, ey, la, len);
    if (wl < len) len = Math.max(80, wl + K.beach);
    m.la = la; m.len = len; m.id++;
    e.mode = 3; e.aim = K.ramTell;
    if (pick) this.mark({ k: 'ring', x: cx, y: cy, r: R, a0: a0, da: pick, w: K.arcW, t: K.ramTell, c: K.foam, o: e });
    this.mark({ k: 'line', x: ex, y: ey, a: la, len: len + e.r, w: K.ramW, t: K.ramTell, c: K.c, o: e, edge: true });
    Snd.play('rollTell');
  },
  sqArc: function (e, dt) {
    var K = this.K.squall, m = e.m;
    m.at += dt;
    var k = Math.min(1, m.at / K.ramTell), a = m.a0 + m.da * k;
    var nx = m.da ? m.cx + Math.cos(a) * m.R : m.ex, ny = m.da ? m.cy + Math.sin(a) * m.R : m.ey;
    e.vx = (nx - e.x) / dt; e.vy = (ny - e.y) / dt;
    var th = m.da && k < 0.75 ? a + (m.da > 0 ? Math.PI / 2 : -Math.PI / 2) : m.la;
    m.ha = U.turn(m.ha, th, K.turnFast * dt); e.ang = m.ha;
    e.aim = Math.max(0.01, K.ramTell - m.at);
    if (m.at < K.ramTell) return;
    e.aim = 0; e.mode = 4; m.go = m.len; m.bit = false;
    Snd.play('roll');
  },
  sqRam: function (e, dt) {
    var K = this.K.squall, p = Game.player, m = e.m, near = this.tmpA, i;
    e.dry = true;
    e.atkCd = Math.max(e.atkCd, 0.3);
    var st = Math.min(m.go, K.ramSp * dt), ca = Math.cos(m.la), sa = Math.sin(m.la), ox = e.x, oy = e.y, nx = ox + ca * st, ny = oy + sa * st;
    m.go -= st;
    e.vx = ca * st / dt; e.vy = sa * st / dt; e.ang = m.ha = m.la;
    if (!m.bit && p.alive && p.dashT <= 0 && !p.gulp) {
      var qx = p.x - ox, qy = p.y - oy, al = U.clamp(qx * ca + qy * sa, 0, st + e.r * 0.6), rx = qx - ca * al, ry = qy - sa * al, hr = K.ramW / 2 + p.r * 0.5;
      if (rx * rx + ry * ry < hr * hr) {
        m.bit = true;
        var sg = -qx * sa + qy * ca >= 0 ? 1 : -1;
        p.hurt(e.dmg * K.ramK);
        Enemies.shove(Math.atan2(sa * 0.7 + ca * sg, ca * 0.7 - sa * sg), K.ramKnock, 0.3);
        FX.burst(p.x, p.y, 16, K.foam, 240, 0.45, 4);
        FX.shake(8);
      }
    }
    Game.grid.query(nx, ny, e.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.mbt === m.id || U.dist2(nx, ny, o.x, o.y) > (e.r + o.r) * (e.r + o.r)) continue;
      o.mbt = m.id;
      Enemies.damage(o, e.dmg * K.foeK, false, e.x, e.y, 40);
    }
    if (m.go > 0.5) return;
    e.dry = false; e.mode = 8; m.rest = K.ramRest;
  },
  sqVal: function (e, a) {
    var K = this.K.squall, m = e.m, r0 = e.r + 30;
    m.va = a; e.mode = 5; e.aim = K.valTell; e.vx = e.vy = 0;
    this.surges.push({ x: e.x + Math.cos(a) * r0, y: e.y + Math.sin(a) * r0, a: a, half: K.valW / 2, band: K.valBand, d: 0, pre: K.valTell, hit: false, o: e, keep: true });
    Snd.play('rollTell');
  },
  inWind: function (w, x, y, pad) {
    var dx = x - w.x, dy = y - w.y;
    if (w.sw) { var d2 = dx * dx + dy * dy; return d2 < (w.r + pad) * (w.r + pad) && d2 > w.o.r * w.o.r; }
    var ca = Math.cos(w.a), sa = Math.sin(w.a), al = dx * ca + dy * sa;
    return al > w.o.r * 0.5 && al < w.len + pad && Math.abs(-dx * sa + dy * ca) < w.w / 2 + pad;
  },
  wdir: { x: 0, y: 0 },
  windDir: function (w, x, y) {
    var o = this.wdir;
    if (w.sw) { var dx = x - w.x, dy = y - w.y, d = Math.sqrt(dx * dx + dy * dy) || 1; o.x = -dy / d * w.spin; o.y = dx / d * w.spin; }
    else { o.x = Math.cos(w.a); o.y = Math.sin(w.a); }
    return o;
  },
  windShot: function (b, dt) {
    var W = this.winds, K = this.K.squall;
    for (var i = 0; i < W.length; i++) {
      var w = W[i], e = w.o;
      if (w.t > 0) continue;
      var dx = e.x - b.x, dy = e.y - b.y, v = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1, ux = b.vx / v, uy = b.vy / v;
      if (ux * dx + uy * dy <= 0 || !this.inWind(w, b.x, b.y, 0)) continue;
      if (!w.sw && ux * Math.cos(w.a) + uy * Math.sin(w.a) > -0.2) continue;
      if (b.wn !== w.n) {
        b.wn = w.n; b.wa = 0;
        var p = Game.player, s = U.clamp((U.dist(p.x, p.y, e.x, e.y) - K.calm) / (K.full - K.calm), 0, 1);
        if (s <= 0) return;
        var c = ux * dy - uy * dx, lo = U.rand(K.shotMin[0], K.shotMin[1]), q = Math.min(1, Math.abs(c) / K.shotRef);
        var side = w.sw ? -w.spin : (Math.abs(c) < 2 ? (Math.random() < 0.5 ? 1 : -1) : (c > 0 ? -1 : 1));
        b.wa = K.shotA * s * (lo + (1 - lo) * q * q) * side;
        b.ws = s;
      }
      if (!b.wa) return;
      var f = 1 - K.shotNear + 2 * K.shotNear * Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / K.nearR), fa = b.wa * f * dt;
      var nv = v * (1 - K.drag * b.ws * dt), vx = b.vx - uy * fa, vy = b.vy + ux * fa, vl = Math.sqrt(vx * vx + vy * vy) || 1;
      b.vx = vx / vl * nv; b.vy = vy / vl * nv;
      if (!b.wp) { b.wp = [b.x, b.y]; b.wq = 0; }
      if ((b.wq += dt) >= 0.04) { b.wq = 0; b.wp.push(b.x, b.y); if (b.wp.length > 12) b.wp.splice(0, 2); }
      b.wT = Game.time;
      return;
    }
  },
  sqSide: function (e, x, y) {
    var K = this.K.squall, p = Game.player;
    if (p && p.alive) { x = p.x; y = p.y; }
    if (Math.abs(Math.sin(Math.atan2(y - e.y, x - e.x) - e.ang)) < K.side) return false;
    if (e.m && !e.m.side) { e.m.side = true; FX.text(e.x, e.y - e.r - 30, 'x' + K.fanK, '#ffd27d', 22); }
    return true;
  },
  sqTick: function (dt) {
    var K = this.K.squall, p = Game.player, i, j, W = this.winds;
    for (i = W.length - 1; i >= 0; i--) {
      var w = W[i], e = w.o;
      if (e.dead || e.state !== 'fight') { W.splice(i, 1); continue; }
      w.x = e.x; w.y = e.y;
      if (w.mk) { w.mk.x = e.x; w.mk.y = e.y; }
      if (w.t > 0) { w.t -= dt; continue; }
      if ((w.live -= dt) <= 0) { W.splice(i, 1); continue; }
      if (p.alive && p.dashT <= 0 && !p.gulp && this.inWind(w, p.x, p.y, p.r * 0.5)) {
        var v = this.windDir(w, p.x, p.y), pw = w.sw ? K.swPush : K.push;
        p.x += v.x * pw * dt; p.y += v.y * pw * dt;
        World.resolve(p);
      }
      if (!w.sw) {
        var L = World.crates;
        for (j = 0; j < L.length; j++) {
          var c = L[j];
          if (!c.ex || c.dead || c.foe || World.land(c.x, c.y) || !this.inWind(w, c.x, c.y, 0)) continue;
          c.x += Math.cos(w.a) * K.mineSp * dt; c.y += Math.sin(w.a) * K.mineSp * dt;
        }
      }
    }
    var KG = this.kegs, BL = Game.bullets;
    for (i = KG.length - 1; i >= 0; i--) {
      var k = KG[i];
      if (k.dead) { KG.splice(i, 1); continue; }
      if (k.o.dead || k.o.state !== 'fight') { this.kegGone(k); KG.splice(i, 1); continue; }
      if (k.fuse > 0 && (k.fuse -= dt) <= 0) { this.kegBoom(k); KG.splice(i, 1); continue; }
      k.t -= dt;
      var on = W.indexOf(k.w) >= 0 && k.w.t <= 0;
      if (k.w.sw) {
        if (on) {
          k.R = Math.max(K.swMin, k.R - K.swIn * dt); k.ang += k.w.spin * K.swKegSp / k.R * dt;
          k.x = k.o.x + Math.cos(k.ang) * k.R; k.y = k.o.y + Math.sin(k.ang) * k.R;
        }
      } else {
        if (on) { k.vx = Math.cos(k.w.a) * K.kegSp; k.vy = Math.sin(k.w.a) * K.kegSp; }
        else { var dk = Math.max(0, 1 - 2.5 * dt); k.vx *= dk; k.vy *= dk; }
        k.x += k.vx * dt; k.y += k.vy * dt;
      }
      if (k.mk) { k.mk.x = k.x; k.mk.y = k.y; }
      if (k.t <= 0 || World.land(k.x, k.y, 0) || World.blocked(k.x, k.y)) { this.kegGone(k); KG.splice(i, 1); continue; }
      var tr = K.kegR + p.r + 6;
      if (p.alive && !p.gulp && U.dist2(p.x, p.y, k.x, k.y) < tr * tr) { this.kegBoom(k); KG.splice(i, 1); continue; }
      for (j = 0; j < BL.length; j++) {
        var b = BL[j], rb = K.kegR + b.r + 2;
        if (!b.dead && U.dist2(b.x, b.y, k.x, k.y) < rb * rb) { b.dead = true; break; }
      }
      if (j < BL.length) { this.kegBoom(k); KG.splice(i, 1); }
    }
    var SG = this.surges;
    for (i = SG.length - 1; i >= 0; i--) {
      var s = SG[i];
      if (s.o.dead || s.o.state !== 'fight') { SG.splice(i, 1); continue; }
      if (s.pre > 0) { if ((s.pre -= dt) <= 0) Snd.play('surge'); continue; }
      s.d += K.valSp * dt;
      var ca = Math.cos(s.a), sa = Math.sin(s.a), cx = s.x + ca * s.d, cy = s.y + sa * s.d;
      if (s.d >= K.valMax || World.land(cx, cy, 0)) { FX.burst(cx, cy, 18, K.foam, 200, 0.5, 4); SG.splice(i, 1); continue; }
      if (!s.hit && p.alive && p.dashT <= 0 && !p.gulp) {
        var qx = p.x - s.x, qy = p.y - s.y, al = qx * ca + qy * sa - s.d, pp = -qx * sa + qy * ca;
        if (Math.abs(al) < s.band / 2 + p.r * 0.5 && Math.abs(pp) < s.half + p.r * 0.5) {
          s.hit = true;
          p.hurt(s.o.dmg * K.valK);
          Enemies.shove(s.a, K.valKnock, 0.35);
          FX.burst(p.x, p.y, 20, K.foam, 260, 0.5, 4);
          FX.shake(8);
          Snd.play('splash');
        }
      }
    }
  },
  kegBoom: function (k) {
    var K = this.K.squall, p = Game.player, e = k.o, near = this.tmpA, i, R = K.kegBoom;
    k.dead = true;
    if (k.mk) k.mk.t = 0;
    FX.blast(k.x, k.y, R, '#ff8a3c');
    FX.ring(k.x, k.y, 8, R, '#ff8a3c', 0.35, 4);
    FX.burst(k.x, k.y, 16, '#ff7a2c', 240, 0.55, 4);
    FX.burst(k.x, k.y, 10, K.foam, 200, 0.5, 4);
    FX.shake(4);
    Snd.play('barrel');
    if (p.alive && p.dashT <= 0 && !p.gulp && U.dist2(k.x, k.y, p.x, p.y) < (R + p.r * 0.5) * (R + p.r * 0.5)) {
      p.hurt(e.dmg * K.kegK);
      Enemies.shove(U.angleTo(k.x, k.y, p.x, p.y), K.kegKnock, 0.25);
    }
    Game.grid.query(k.x, k.y, R + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || U.dist2(k.x, k.y, o.x, o.y) > (R + o.r) * (R + o.r)) continue;
      Enemies.damage(o, e.dmg * K.foeK, false, k.x, k.y, 30);
    }
    for (i = 0; i < this.kegs.length; i++) {
      var q = this.kegs[i];
      if (!q.dead && q !== k && !(q.fuse > 0) && U.dist2(q.x, q.y, k.x, k.y) < R * R) q.fuse = 0.12;
    }
  },
  kegGone: function (k) {
    k.dead = true;
    if (k.mk) k.mk.t = 0;
    FX.burst(k.x, k.y, 8, this.K.squall.foam, 120, 0.4, 3);
  },
  sqDrawFx: function (ctx) {
    var K = this.K.squall, t = Game.time, i, j;
    ctx.save();
    for (i = 0; i < this.winds.length; i++) {
      var w = this.winds[i], on = w.t <= 0, wk = on ? Math.min(1, w.live / 0.4) : 1 - w.t / (w.sw ? K.swTell : K.windTell);
      ctx.strokeStyle = ctx.fillStyle = '#ffffff';
      if (w.sw) {
        ctx.globalAlpha = (on ? 0.5 : 0.3) * wk; ctx.lineWidth = 3; ctx.setLineDash([22, 16]);
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        for (j = 0; j < 18; j++) {
          var sr = w.o.r + 30 + ((j * 0.618) % 1) * (w.r - w.o.r - 40), sa0 = j * 2.4 + t * w.spin * (on ? 260 : 80) / sr;
          ctx.globalAlpha = (on ? 0.75 : 0.35) * wk; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(w.x, w.y, sr, Math.min(sa0, sa0 - w.spin * 0.35), Math.max(sa0, sa0 - w.spin * 0.35)); ctx.stroke();
        }
        continue;
      }
      ctx.save();
      ctx.translate(w.x, w.y); ctx.rotate(w.a);
      var x0 = w.o.r * 0.8, hw = w.w / 2;
      ctx.globalAlpha = (on ? 0.1 : 0.05) * wk;
      ctx.fillRect(x0, -hw, w.len - x0, w.w);
      ctx.globalAlpha = (on ? 0.6 : 0.35 + 0.3 * Math.sin(t * 20)) * wk; ctx.lineWidth = 3; ctx.setLineDash([26, 18]);
      ctx.beginPath(); ctx.moveTo(x0, -hw); ctx.lineTo(w.len, -hw); ctx.moveTo(x0, hw); ctx.lineTo(w.len, hw); ctx.stroke();
      ctx.setLineDash([]);
      for (j = 0; j < 16; j++) {
        var f = (j * 0.618 + t * (on ? 1.1 : 0.25)) % 1, sx = x0 + f * (w.len - x0), sy = (((j * 0.377) % 1) * 2 - 1) * hw * 0.9, sl = on ? 70 : 34;
        ctx.globalAlpha = Math.sin(f * Math.PI) * (on ? 0.85 : 0.45) * wk;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sl, sy); ctx.stroke();
      }
      ctx.restore();
    }
    for (i = 0; i < this.kegs.length; i++) {
      var k = this.kegs[i];
      ctx.globalAlpha = 0.55; ctx.strokeStyle = K.c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(k.x, k.y, K.kegWarn, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = k.fuse > 0 || Math.sin(t * 12 + i) > 0.6 ? '#ffb347' : '#b3301c';
      ctx.beginPath(); ctx.arc(k.x, k.y, K.kegR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2a1d16'; ctx.lineWidth = 2; ctx.stroke();
    }
    for (i = 0; i < this.surges.length; i++) {
      var s = this.surges[i], ca = Math.cos(s.a), sa = Math.sin(s.a), cx = s.x + ca * s.d, cy = s.y + sa * s.d;
      var hx = -sa * s.half, hy = ca * s.half;
      ctx.lineCap = 'round';
      if (s.pre > 0) {
        ctx.globalAlpha = 0.25 + 0.35 * (1 - s.pre / K.valTell); ctx.strokeStyle = K.c; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(cx - hx, cy - hy); ctx.lineTo(cx + hx, cy + hy); ctx.stroke();
        continue;
      }
      ctx.globalAlpha = 0.6; ctx.strokeStyle = '#7fd0ff'; ctx.lineWidth = s.band;
      ctx.beginPath(); ctx.moveTo(cx - hx, cy - hy); ctx.lineTo(cx + hx, cy + hy); ctx.stroke();
      ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
      var fx = cx + ca * s.band * 0.4, fy = cy + sa * s.band * 0.4;
      ctx.beginPath(); ctx.moveTo(fx - hx, fy - hy); ctx.lineTo(fx + hx, fy + hy); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.55;
    var BL = Game.bullets;
    for (i = 0; i < BL.length; i++) {
      var b = BL[i];
      if (!b.wp || t - b.wT > 0.15) continue;
      ctx.beginPath(); ctx.moveTo(b.wp[0], b.wp[1]);
      for (j = 2; j < b.wp.length; j += 2) ctx.lineTo(b.wp[j], b.wp[j + 1]);
      ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  },
  sqDraw: function (ctx, e) {
    var m = e.m, t = Game.time, ca = Math.cos(e.ang), sa = Math.sin(e.ang), r = e.r;
    ctx.save();
    for (var s = -1; s <= 1; s += 2) {
      var fx = e.x - ca * r * 0.7 - sa * s * r * 0.55, fy = e.y - sa * r * 0.7 + ca * s * r * 0.55;
      ctx.fillStyle = '#2a2826'; ctx.strokeStyle = e.blow ? '#ffd27d' : '#5d5752'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(fx, fy, r * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d8d2c0'; ctx.lineWidth = 2;
      var ra = t * (4 + 30 * (m.fan || 0)) * s;
      for (var b = 0; b < 3; b++) {
        var ba = ra + b * 2.094;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(ba) * r * 0.28, fy + Math.sin(ba) * r * 0.28); ctx.stroke();
      }
    }
    ctx.restore();
  },

  tankStep: function (e, dt, d) {
    var K = this.K.tanker, p = Game.player, m = e.m, gl = m.goal, sp;
    if (m.ha === undefined) {
      m.ha = e.ang; m.id = 0; m.ign = 0; m.alarmQ = false; e.castM = Math.random() < 0.5 ? 1 : -1;
      m.thrCd = U.rand(K.thrFirst[0], K.thrFirst[1]); m.torchCd = U.rand(K.torchFirst[0], K.torchFirst[1]);
      m.ramCd = U.rand(K.ramFirst[0], K.ramFirst[1]); m.dripT = 0; m.lx = 1e9; m.ly = 1e9; m.last = null; m.last2 = null;
    }
    m.thrCd -= dt; m.torchCd -= dt; m.ramCd -= dt;
    this.tankDrip(e, dt);
    if (e.mode === 3) {
      e.vx = e.vy = 0; e.ang = m.ha = m.a;
      if ((e.aim -= dt) > 0) return;
      e.aim = 0; e.mode = 4; m.go = m.len; m.bit = false; m.id++;
      Snd.play('roll');
    }
    if (e.mode === 4) { this.tankRam(e, dt); return; }
    if (e.mode === 2) {
      var pa = Math.atan2(p.y - e.y, p.x - e.x);
      m.ha = U.turn(m.ha, pa, K.turnFast * dt);
      sp = e.speed * 0.6;
      e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
      m.tt -= dt;
      if (Math.abs(Math.atan2(Math.sin(pa - m.ha), Math.cos(pa - m.ha))) < 0.22 && d < K.ramD && !World.land(p.x, p.y, 0)) { this.tankAim(e); return; }
      if (m.tt <= 0 || d > K.ramD * 1.5 || !p.alive || gl.dry) { e.mode = 0; m.ramCd = 2; e.t1 = 0.4; }
      return;
    }
    if (e.mode === 5) {
      sp = e.speed * 0.4;
      e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
      if ((m.rest -= dt) > 0) return;
      e.mode = 0; e.dry = false; e.t1 = this.tankCd(e);
      return;
    }
    Enemies.orbitMove(e, gl.d, gl.x - e.x, gl.y - e.y, this.wetSpeed(e, d, 1), gl.dry ? this.K.poke.near : K.orbit, e.castM);
    if (World.land(e.x, e.y, 0)) {
      if ((m.wT = (m.wT || 0) - dt) <= 0) { m.wT = 0.3; var wn = this.waterNear(e.x, e.y, 420, e.r * 0.6, m.ha); m.wa = wn ? Math.atan2(wn.y - e.y, wn.x - e.x) : m.ha; }
      sp = this.wetSpeed(e, d, 1);
      e.vx = Math.cos(m.wa) * sp; e.vy = Math.sin(m.wa) * sp;
    }
    sp = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
    m.ha = U.turn(m.ha, Math.atan2(e.vy, e.vx), K.turnR * dt);
    e.vx = Math.cos(m.ha) * sp; e.vy = Math.sin(m.ha) * sp; e.ang = m.ha;
    if (Math.random() < dt * 0.08) e.castM = -e.castM;
    if (m.alarmQ) { m.alarmQ = false; this.tankAlarm(e); return; }
    if ((e.t1 -= dt) > 0 || !p.alive || d > K.reach || gl.dry || p.gulp) return;
    if (m.torchCd <= 0) {
      if (this.tankTorch(e)) { e.t1 = this.tankCd(e); return; }
      m.torchCd = K.retry;
    }
    if (m.ramCd <= 0 && d < K.ramD * 1.3) { e.mode = 2; m.tt = K.turnT; return; }
    if (m.thrCd <= 0) { this.tankThrow(e); m.thrCd = U.rand(K.thrCd[0], K.thrCd[1]); e.t1 = this.tankCd(e); }
  },
  tankCd: function (e) { var K = this.K.tanker; return U.rand(K.cd[0], K.cd[1]); },
  tankDrip: function (e, dt) {
    var K = this.K.tanker, m = e.m;
    if ((m.dripT -= dt) > 0) return;
    m.dripT = K.drip;
    var ca = Math.cos(e.ang), sa = Math.sin(e.ang), bx = e.x - ca * e.r * K.stern, by = e.y - sa * e.r * K.stern;
    var two = e.ph > 0, R = two ? K.R2 : K.R;
    if (U.dist2(bx, by, m.lx, m.ly) < K.dripMin * K.dripMin) {
      if (m.last && m.last.b < 0 && !m.last.fade) m.last.R = Math.min(R * 1.35, m.last.R + K.dripGrow);
      if (m.last2 && m.last2.b < 0 && !m.last2.fade) m.last2.R = Math.min(R * 1.35, m.last2.R + K.dripGrow);
      return;
    }
    m.lx = bx; m.ly = by;
    if (World.land(bx, by, 0)) { m.last = m.last2 = null; return; }
    if (two) {
      var sx = -sa * e.r * K.side2, sy = ca * e.r * K.side2;
      m.last = this.oilAdd(e, bx + sx, by + sy, R, e.ang, false);
      m.last2 = this.oilAdd(e, bx - sx, by - sy, R, e.ang, false);
    } else { m.last = this.oilAdd(e, bx, by, R, e.ang, false); m.last2 = null; }
  },
  tankThrow: function (e) {
    var K = this.K.tanker, p = Game.player, mv = Input.move, vs = p.st.speed, x0 = e.x, y0 = e.y;
    for (var i = 0; i < K.thrN; i++) {
      var x = p.x, y = p.y, w = i * K.thrGap;
      if (!i) { x += mv.x * vs * K.thrLead; y += mv.y * vs * K.thrLead; }
      else { var a = Math.random() * Math.PI * 2, r = U.rand(K.thrSpread[0], K.thrSpread[1]); x += Math.cos(a) * r; y += Math.sin(a) * r; }
      var mk = this.mark({ k: 'disc', x: x, y: y, r: K.thrR, t: w + K.thrFly, c: K.oil, o: e, oil: true });
      Enemies.shells.push({ x0: x0, y0: y0, x: x0, y: y0, tx: x, ty: y, k: 0, h: 0, w: w, dmg: e.dmg * K.thrK, mk: mk,
        r: K.thrR, fly: K.thrFly, arc: K.thrArc, c: K.oil, sz: 1.2, snd: 'oilSplat', oil: e });
    }
    FX.burst(x0, y0, 12, '#2a2a30', 170, 0.45, 4);
    Snd.play('oilThrow');
  },
  oilLand: function (s) {
    var K = this.K.tanker, e = s.oil;
    FX.burst(s.x, s.y, 16, '#18181c', 220, 0.5, 4);
    FX.burst(s.x, s.y, 6, '#e8fbff', 160, 0.4, 3);
    FX.ring(s.x, s.y, 8, s.r, '#2a2a30', 0.35, 4);
    FX.shake(2);
    if (!e || e.dead || e.state !== 'fight') return;
    var o = this.oilAdd(e, s.x, s.y, K.thrPud * (e.ph > 0 ? K.R2 / K.R : 1), null, false);
    o.g0 = 0.6; o.gT = 1.0; o.r = o.R * o.g0;
  },
  tankTorchPt: function (e) {
    var K = this.K.tanker, o = this.wetPt;
    o.x = e.x + Math.cos(e.ang) * e.r * K.torchX; o.y = e.y + Math.sin(e.ang) * e.r * K.torchX;
    return o;
  },
  tankTorch: function (e) {
    var K = this.K.tanker, p = Game.player, L = this.oils, best = null, bd = K.torchNear, tx = 0, ty = 0, inOil = false, i;
    var at = this.oilAt(p.x, p.y, p.r * 0.35);
    if (at && at.b < 0 && at.o === e) { best = at; tx = p.x; ty = p.y; inOil = true; }
    else {
      for (i = 0; i < L.length; i++) {
        var o = L[i];
        if (o.own || o.fade > 0 || o.b >= 0 || o.o !== e) continue;
        var dx = p.x - o.x, dy = p.y - o.y, dd = Math.sqrt(dx * dx + dy * dy) || 1, rr = this.oilRad(o, Math.atan2(dy, dx));
        if (dd - rr >= bd) continue;
        bd = dd - rr; best = o;
        var k2 = U.clamp(rr - 14, 0, dd);
        tx = o.x + dx / dd * k2; ty = o.y + dy / dd * k2;
      }
    }
    var T = this.tankTorchPt(e);
    if (!best || U.dist2(T.x, T.y, tx, ty) > K.beamMax * K.beamMax) return false;
    this.torches.push({ o: e, tx: tx, ty: ty, t: K.torchTell, beam: 0, follow: inOil, fired: false });
    e.m.torchCd = e.ph > 0 ? U.rand(K.torchCd2[0], K.torchCd2[1]) : U.rand(K.torchCd[0], K.torchCd[1]);
    Snd.play('flare');
    return true;
  },
  tankFire: function (e, tq) {
    var K = this.K.tanker, o = this.oilLight(tq.tx, tq.ty, K.lightPad, e);
    FX.burst(tq.tx, tq.ty, 18, '#ff9a2a', 260, 0.5, 5);
    FX.burst(tq.tx, tq.ty, 8, '#ffe08a', 200, 0.4, 4);
    FX.ring(tq.tx, tq.ty, 8, 70, '#ffe08a', 0.35, 4);
    FX.shake(3);
    Snd.play('flame');
    if (o && e.ph > 0 && ++e.m.ign % K.alarmN === 0) e.m.alarmQ = true;
  },
  tankAlarm: function (e) {
    var K = this.K.tanker;
    this.open(e, K.alarm, K.alarmK, 'alarm');
    FX.text(e.x, e.y - e.r - 30, 'x' + K.alarmK, '#ffd27d', 22);
    Snd.play('alarm');
  },
  tankAim: function (e) {
    var K = this.K.tanker, p = Game.player, m = e.m;
    var a = Math.atan2(p.y - e.y, p.x - e.x), len = K.ramLen, wl = this.landRay(e.x, e.y, a, len + e.r);
    if (wl < len + e.r) len = Math.max(60, wl - e.r + K.beach);
    m.a = m.ha = e.ang = a; m.len = len;
    e.mode = 3; e.aim = K.ramTell; e.vx = e.vy = 0;
    this.mark({ k: 'line', x: e.x, y: e.y, a: a, len: len + e.r * 1.7, w: K.ramW, t: K.ramTell, c: K.ramC, o: e, edge: true });
    Snd.play('horn');
  },
  tankRam: function (e, dt) {
    var K = this.K.tanker, p = Game.player, m = e.m, near = this.tmpA, i;
    e.dry = true;
    e.atkCd = Math.max(e.atkCd, 0.3);
    var st = Math.min(m.go, K.ramSp * dt), ca = Math.cos(m.a), sa = Math.sin(m.a), ox = e.x, oy = e.y, nx = ox + ca * st, ny = oy + sa * st;
    m.go -= st;
    e.vx = ca * st / dt; e.vy = sa * st / dt; e.ang = m.ha = m.a;
    if (!m.bit && p.alive && p.dashT <= 0 && !p.gulp) {
      var qx = p.x - ox, qy = p.y - oy, al = U.clamp(qx * ca + qy * sa, 0, st + e.r * 1.6), rx = qx - ca * al, ry = qy - sa * al, hr = K.ramW / 2 + p.r * 0.5;
      if (rx * rx + ry * ry < hr * hr) {
        m.bit = true;
        var sg = -qx * sa + qy * ca >= 0 ? 1 : -1;
        p.hurt(e.dmg * K.ramK);
        Enemies.shove(Math.atan2(sa * 0.6 + ca * sg, ca * 0.6 - sa * sg), K.ramKnock, 0.3);
        FX.burst(p.x, p.y, 16, '#e8fbff', 240, 0.45, 4);
        FX.shake(9);
      }
    }
    Game.grid.query(nx, ny, e.r + 40, near);
    for (i = 0; i < near.length; i++) {
      var o = near[i];
      if (o.dead || o.boss || o.mbt === m.id || U.dist2(nx, ny, o.x, o.y) > (e.r + o.r) * (e.r + o.r)) continue;
      o.mbt = m.id;
      Enemies.damage(o, e.dmg * K.ramFoeK, false, e.x, e.y, 40);
    }
    if (m.go > 0.5) return;
    e.mode = 5; m.rest = K.ramRest; m.ramCd = U.rand(K.ramCd[0], K.ramCd[1]);
  },

  oilN: 0, oilTk: 0, oilTkN: 0,
  oilAdd: function (owner, x, y, R, a, own) {
    var K = this.K.tanker, N = Trophy.N.torch, L = this.oils, i, n = 0, old = null;
    var max = own ? N.max : (owner.ph > 0 ? K.max2 : K.max);
    for (i = 0; i < L.length; i++) {
      var q = L[i];
      if (q.fade > 0 || q.own !== own || (!own && q.o !== owner)) continue;
      n++;
      if (q.b < 0 && (!old || q.age > old.age)) old = q;
    }
    if (n >= max && old) old.fade = old.fT = 0.6;
    var A = K.amp, W = K.drift, o = { x: x, y: y, R: R, r: 0, age: 0, life: own ? N.life : K.life, g0: K.g0, gT: K.gT, creep: K.creep,
      A: [], P: [], W: [], ext: 1, b: -1, f: 0, ix: x, iy: y, fade: 0, fT: 1, own: own, o: owner, keep: true, burnT: own ? N.burn : K.burnT, n: ++this.oilN };
    for (i = 0; i < 4; i++) {
      o.A.push(U.rand(A[i][0], A[i][1])); o.P.push(Math.random() * Math.PI * 2);
      o.W.push(U.rand(W[0], W[1]) * (Math.random() < 0.5 ? -1 : 1) / (1 + i * 0.5));
    }
    if (a !== null && a !== undefined) { o.A[0] += K.trailA; o.P[0] = Math.PI / 2 - 2 * a; }
    o.ext = 1 + o.A[0] + o.A[1] + o.A[2] + o.A[3];
    o.r = o.R * o.g0;
    L.push(o);
    return o;
  },
  oilRad: function (o, th) {
    var A = o.A, P = o.P;
    return o.r * (1 + A[0] * Math.sin(2 * th + P[0]) + A[1] * Math.sin(3 * th + P[1]) + A[2] * Math.sin(5 * th + P[2]) + A[3] * Math.sin(9 * th + P[3]));
  },
  oilIn: function (o, x, y, pad) {
    var dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy, mx = o.r * o.ext + pad;
    if (d2 > mx * mx) return false;
    var rr = this.oilRad(o, Math.atan2(dy, dx)) + pad;
    return d2 < rr * rr;
  },
  oilAt: function (x, y, pad) {
    var L = this.oils;
    for (var i = 0; i < L.length; i++) if (!L[i].own && !(L[i].fade > 0) && this.oilIn(L[i], x, y, pad)) return L[i];
    return null;
  },
  oilFire: function (x, y, pad, own) {
    var L = this.oils;
    for (var i = 0; i < L.length; i++) {
      var o = L[i], fr = o.f + pad;
      if (o.own !== own || o.b < 0 || o.b >= o.burnT || o.fade > 0) continue;
      if (U.dist2(x, y, o.ix, o.iy) < fr * fr && this.oilIn(o, x, y, pad)) return o;
    }
    return null;
  },
  oilIgnite: function (o, x, y) {
    if (o.b >= 0 || o.fade > 0) return;
    o.b = 0; o.f = 0; o.ix = x; o.iy = y;
    FX.burst(x, y, o.own ? 5 : 10, '#ff8a1c', 160, 0.45, 4);
    Snd.play('ignite');
  },
  oilLight: function (x, y, pad, owner) {
    var L = this.oils, best = null, bd = pad, bx = x, by = y, i;
    for (i = 0; i < L.length; i++) {
      var o = L[i];
      if (o.own || o.fade > 0 || o.b >= 0 || o.o !== owner) continue;
      var dx = x - o.x, dy = y - o.y, dd = Math.sqrt(dx * dx + dy * dy) || 1, rr = this.oilRad(o, Math.atan2(dy, dx));
      if (dd < rr) { best = o; bx = x; by = y; break; }
      if (dd - rr < bd) { bd = dd - rr; best = o; bx = o.x + dx / dd * rr; by = o.y + dy / dd * rr; }
    }
    if (best) this.oilIgnite(best, bx, by);
    return best;
  },
  oilBlast: function (x, y, R) {
    var L = this.oils;
    for (var i = 0; i < L.length; i++) {
      var o = L[i];
      if (o.b >= 0 || o.fade > 0) continue;
      var dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy, mx = o.r * o.ext + R;
      if (d2 > mx * mx) continue;
      var dd = Math.sqrt(d2) || 1, rr = this.oilRad(o, Math.atan2(dy, dx));
      if (dd > rr + R) continue;
      if (dd < rr) this.oilIgnite(o, x, y);
      else this.oilIgnite(o, o.x + dx / dd * rr, o.y + dy / dd * rr);
    }
  },
  oilTick: function (dt) {
    var K = this.K.tanker, p = Game.player, L = this.oils, TQ = this.torches, i, j, burning = false;
    for (i = TQ.length - 1; i >= 0; i--) {
      var tq = TQ[i], te = tq.o;
      if (te.dead || te.state !== 'fight') { TQ.splice(i, 1); continue; }
      if (!tq.fired) {
        tq.t -= dt;
        if (tq.follow && tq.t > K.torchTell * (1 - K.follow) && p.alive && this.oilAt(p.x, p.y, p.r * 0.35)) { tq.tx = p.x; tq.ty = p.y; }
        if (tq.t > 0) continue;
        tq.fired = true; tq.beam = K.beamT;
        this.tankFire(te, tq);
        continue;
      }
      if ((tq.beam -= dt) <= 0) TQ.splice(i, 1);
    }
    for (i = L.length - 1; i >= 0; i--) {
      var o = L[i];
      if (o.o && (o.o.dead || o.o.state !== 'fight') && !(o.fade > 0)) o.fade = o.fT = 1.2;
      if (o.fade > 0 && (o.fade -= dt) <= 0) { L.splice(i, 1); continue; }
      o.age += dt;
      o.r = o.R * (o.g0 + (1 - o.g0) * (1 - Math.exp(-o.age / o.gT))) * (1 + o.creep * Math.min(1, o.age / o.life));
      for (j = 0; j < 4; j++) o.P[j] += o.W[j] * dt;
      if (o.b >= 0) {
        o.b += dt; o.f += K.fireSp * dt;
        if (o.b >= o.burnT && !(o.fade > 0)) o.fade = o.fT = 0.6;
        else if (!(o.fade > 0)) burning = true;
      } else if (o.age >= o.life && !(o.fade > 0)) o.fade = o.fT = 1.2;
    }
    if (!burning) { this.oilTk = K.tick * 0.4; return; }
    for (i = 0; i < L.length; i++) {
      var a = L[i];
      if (a.b < 0 || a.b >= a.burnT || a.fade > 0) continue;
      for (j = 0; j < L.length; j++) {
        var b = L[j];
        if (b.b >= 0 || b.fade > 0) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, mr = a.r * a.ext + b.r * b.ext;
        if (d2 > mr * mr) continue;
        var dd = Math.sqrt(d2) || 1, th = Math.atan2(dy, dx), ra = this.oilRad(a, th), rb = this.oilRad(b, th + Math.PI);
        if (dd > ra + rb - 2) continue;
        var s = U.clamp((ra + dd - rb) / 2, 0, dd), cx = a.x + dx / dd * s, cy = a.y + dy / dd * s;
        if (U.dist2(cx, cy, a.ix, a.iy) <= a.f * a.f) this.oilIgnite(b, cx, cy);
      }
    }
    if ((this.oilTk -= dt) <= 0) { this.oilTk += K.tick; this.oilBurn(); }
  },
  oilBurn: function () {
    var K = this.K.tanker, N = Trophy.N.torch, p = Game.player, L = this.oils, near = this.tmpA, n = ++this.oilTkN, i, j;
    if (p.alive && !p.gulp && p.dashT <= 0) {
      var fo = this.oilFire(p.x, p.y, p.r * 0.4, false);
      if (fo && fo.o && !fo.o.dead) {
        p.hurt(fo.o.dmg * K.fireK, true);
        p.oilF = K.tick + 0.1;
        Player.debuffText(p, 'fire');
        FX.burst(p.x, p.y, 4, '#ff9a3a', 110, 0.4, 3);
      }
    }
    var tk = p.st.dmg * p.st.tech;
    for (i = 0; i < L.length; i++) {
      var o = L[i];
      if (o.b < 0 || o.b >= o.burnT || o.fade > 0) continue;
      Game.grid.query(o.x, o.y, o.r * o.ext + 70, near);
      for (j = 0; j < near.length; j++) {
        var q = near[j], qp = q === o.o ? 0 : q.r * 0.4, fr = o.f + qp;
        if (q.dead || q.oilN === n || q.zz || U.dist2(q.x, q.y, o.ix, o.iy) > fr * fr || !this.oilIn(o, q.x, q.y, qp)) continue;
        q.oilN = n;
        if (o.own) { Enemies.damage(q, N.dmg * tk, false, q.x, q.y, 0, true); continue; }
        if (q.boss) {
          if (q === o.o) { Enemies.damage(q, q.maxHp * K.selfK * K.tick, false, q.x, q.y, 0, true); q.oilB = Game.time + K.tick + 0.2; }
          continue;
        }
        if (o.o && !o.o.dead) Enemies.damage(q, o.o.dmg * K.foeK, false, q.x, q.y, 0);
      }
    }
  },
  oilPath: function (ctx, o, k, ox, oy) {
    var n = o.own ? 16 : 30;
    ctx.beginPath();
    for (var j = 0; j < n; j++) {
      var th = j / n * Math.PI * 2, rr = this.oilRad(o, th) * k, x = o.x + ox + Math.cos(th) * rr, y = o.y + oy + Math.sin(th) * rr;
      if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  },
  oilHeat: function (o) {
    if (o.b < 0) return 0;
    if (o.fade > 0) return o.b >= o.burnT ? 0.6 * o.fade / o.fT : 0;
    return Math.min(1, o.b / 0.15, (o.burnT - o.b) / 0.6);
  },
  oilDraw: function (ctx, L) {
    var t = Game.time, i;
    ctx.save();
    ctx.lineJoin = 'round';
    for (i = 0; i < L.length; i++) {
      var o = L[i], al = (o.fade > 0 ? o.fade / o.fT : 1) * (o.src ? 0.6 : 1), ht = this.oilHeat(o);
      this.oilPath(ctx, o, 1, 0, 0);
      ctx.globalAlpha = (o.own ? 0.6 : 0.88) * al;
      ctx.fillStyle = o.own ? '#2c2116' : this.K.tanker.oil;
      ctx.fill();
      ctx.globalAlpha = 0.7 * al; ctx.strokeStyle = o.own ? '#4a3524' : '#3d342c'; ctx.lineWidth = 2;
      ctx.stroke();
      if (!o.own) {
        ctx.globalAlpha = 0.3 * al; ctx.fillStyle = '#3a2f5a';
        this.oilPath(ctx, o, 0.5, -o.r * 0.18, -o.r * 0.15);
        ctx.fill();
      }
      if (ht > 0) {
        ctx.save();
        this.oilPath(ctx, o, 1, 0, 0);
        ctx.clip();
        ctx.globalAlpha = 0.9 * ht * al; ctx.fillStyle = '#ff7a1c';
        ctx.beginPath(); ctx.arc(o.ix, o.iy, o.f, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = (0.6 + 0.25 * Math.sin(t * 17 + i)) * ht * al; ctx.fillStyle = '#ffe08a';
        ctx.beginPath(); ctx.arc(o.ix, o.iy, o.f * 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  },
  tankDrawFx: function (ctx) {
    var K = this.K.tanker, t = Game.time;
    ctx.save();
    ctx.lineCap = 'round';
    for (var i = 0; i < this.torches.length; i++) {
      var tq = this.torches[i], T = this.tankTorchPt(tq.o);
      if (!tq.fired) {
        var k = 1 - tq.t / K.torchTell;
        ctx.globalAlpha = 0.35 + 0.5 * k; ctx.strokeStyle = K.c; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.moveTo(T.x, T.y); ctx.lineTo(tq.tx, tq.ty); ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.6 + 0.4 * k; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(tq.tx, tq.ty, 18 + 22 * (1 - k), 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      var bk = Math.min(1, tq.beam / K.beamT * 2);
      ctx.globalAlpha = 0.85 * bk; ctx.strokeStyle = '#ff6a14'; ctx.lineWidth = 16 + 4 * Math.sin(t * 40);
      ctx.beginPath(); ctx.moveTo(T.x, T.y); ctx.lineTo(tq.tx, tq.ty); ctx.stroke();
      ctx.globalAlpha = 0.95 * bk; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(T.x, T.y); ctx.lineTo(tq.tx, tq.ty); ctx.stroke();
    }
    ctx.restore();
  },
  tankDraw: function (ctx, e) {
    var K = this.K.tanker, t = Game.time, T = this.tankTorchPt(e), tell = 0, i;
    for (i = 0; i < this.torches.length; i++) if (this.torches[i].o === e) tell = this.torches[i].fired ? 1 : 1 - this.torches[i].t / K.torchTell;
    ctx.save();
    var fr = 7 + 9 * tell + 2 * Math.sin(t * 23);
    ctx.globalAlpha = 0.9; ctx.fillStyle = K.c;
    ctx.beginPath(); ctx.arc(T.x, T.y, fr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0a0';
    ctx.beginPath(); ctx.arc(T.x, T.y, fr * 0.5, 0, Math.PI * 2); ctx.fill();
    if (e.openT > 0 && e.openW === 'alarm' && Math.sin(t * 14) > 0) {
      var ax = e.x - Math.cos(e.ang) * e.r * 0.95, ay = e.y - Math.sin(e.ang) * e.r * 0.95;
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#ff2a2a';
      ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.fill();
    }
    if (e.oilB > t) {
      ctx.fillStyle = '#ff8a1c';
      for (i = 0; i < 5; i++) {
        var q = (t * 2 + i * 0.2) % 1, fx = e.x + Math.cos(e.ang) * e.r * (i / 2 - 1) * 0.6, fy = e.y + Math.sin(e.ang) * e.r * (i / 2 - 1) * 0.6 - q * 26;
        ctx.globalAlpha = 0.8 * (1 - q);
        ctx.beginPath(); ctx.arc(fx, fy, 9 * (1 - q * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  },

  beamW: 36,

  stormSide: function (a, x, y) { return World.inIsles(a.isles, x, y, 0) ? 2 : 1; },
  stormStep: function (e, dt, d) {
    var K = this.K.stormer, m = e.m, p = Game.player, a = e.arena, side;
    e.x = e.anchorX; e.y = e.anchorY; e.vx = e.vy = 0;
    if (!m.hi) {
      m.hi = 1; m.sw = 0; m.ha = e.ang;
      m.zc = U.rand(K.zapFirst[0], K.zapFirst[1]);
      m.ac = U.rand(K.arcFirst[0], K.arcFirst[1]);
    }
    m.ha = U.turn(m.ha, Math.atan2(p.y - e.y, p.x - e.x), K.turn * dt);
    e.ang = m.ha;
    if (!p.alive || !a || !a.rods) return;
    if (e.ph >= 2) {
      if (!m.mats) this.stormMats(e);
      var z = this.zapLast(e);
      if (!z) this.stormZap(e, this.stormSide(a, p.x, p.y), K.zapTell);
      else if (z.t <= 0 && !z.nx && z.live <= K.zapTell) { z.nx = 1; this.stormZap(e, 3 - z.side, Math.max(0.3, z.live)); }
    } else if ((m.zc -= dt) <= 0 && !this.zapLast(e)) {
      m.zc = U.rand(K.zapCd[0], K.zapCd[1]);
      side = this.stormSide(a, p.x, p.y);
      this.stormZap(e, Math.random() < K.zapMine ? side : 3 - side, K.zapTell);
    }
    if ((m.ac -= dt) <= 0) {
      m.ac = e.ph > 0 ? U.rand(K.arcCd2[0], K.arcCd2[1]) : U.rand(K.arcCd[0], K.arcCd[1]);
      this.stormArcs(e);
    }
  },
  zapLast: function (e) {
    for (var i = this.zaps.length - 1; i >= 0; i--) if (this.zaps[i].o === e) return this.zaps[i];
    return null;
  },
  stormZap: function (e, side, tell) {
    var K = this.K.stormer, z = { o: e, a: e.arena, side: side, t: tell, T: tell, live: K.zapLive, L: K.zapLive, tk: K.zapOff, n: 0, nx: 0, fl: 0 };
    this.zaps.push(z);
    Snd.play('zapTell');
    return z;
  },
  ARC: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]],
  stormArcs: function (e) {
    var K = this.K.stormer, R = e.arena.rods, p = Game.player, L = this.ARC, best = 0, bd = 1e12, i;
    if (e.ph > 0) { this.stormArc(e, R[0], R[2], 0); this.stormArc(e, R[1], R[3], K.arcLag); return; }
    for (i = 0; i < L.length; i++) {
      var dd = this.segD2(p.x, p.y, R[L[i][0]], R[L[i][1]]);
      if (dd < bd) { bd = dd; best = i; }
    }
    if (Math.random() < K.arcOdd) best = (best + 1 + Math.floor(Math.random() * 5)) % L.length;
    this.stormArc(e, R[L[best][0]], R[L[best][1]], 0);
  },
  segD2: function (x, y, A, B) {
    var dx = B.x - A.x, dy = B.y - A.y, t = U.clamp(((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    var qx = A.x + dx * t - x, qy = A.y + dy * t - y;
    return qx * qx + qy * qy;
  },
  stormArc: function (e, A, B, lag) {
    var K = this.K.stormer, len = U.dist(A.x, A.y, B.x, B.y), ang = Math.atan2(B.y - A.y, B.x - A.x), t = K.arcTell + lag;
    var c = { o: e, A: A, B: B, x0: A.x, y0: A.y, x1: B.x, y1: B.y, len: len, a: ang, t: t, T: t, live: K.arcLive, hit: false, sd: Math.random() * 1000, fl: 0 };
    c.mk = this.mark({ k: 'line', x: A.x, y: A.y, a: ang, len: len, w: K.arcW, t: t + K.arcLive, c: K.col, o: e, bolt: c });
    this.arcs.push(c);
    if (!lag) Snd.play('arcTell');
    return c;
  },
  arcOn: function (c, x, y, r) {
    var K = this.K.stormer, dx = x - c.x0, dy = y - c.y0, ca = Math.cos(c.a), sa = Math.sin(c.a), al = dx * ca + dy * sa;
    return al > -r && al < c.len + r && Math.abs(-dx * sa + dy * ca) < K.arcW / 2 + r * K.arcPad;
  },
  onMat: function (x, y) {
    for (var i = 0; i < this.mats.length; i++) { var o = this.mats[i]; if (U.dist2(x, y, o.x, o.y) < o.r * o.r) return o; }
    return null;
  },
  zapOn: function (z, x, y) {
    var a = z.a;
    return !!a && U.dist2(x, y, a.x, a.y) < a.ring * a.ring && !this.onMat(x, y) && this.stormSide(a, x, y) === z.side;
  },
  stormTick: function (dt) {
    var K = this.K.stormer, p = Game.player, Z = this.zaps, C = this.arcs, i;
    for (i = Z.length - 1; i >= 0; i--) {
      var z = Z[i], e = z.o;
      if (e.dead || e.state !== 'fight') { Z.splice(i, 1); continue; }
      z.fl = Math.max(0, z.fl - dt * 5);
      if (z.t > 0) {
        if ((z.t -= dt) > 0) continue;
        z.fl = 1;
        Snd.play('zapLive');
        FX.shake(3);
      }
      z.live -= dt;
      if ((z.tk -= dt) <= 0) {
        z.tk += K.zapTick; z.n++; z.fl = 1;
        if (z.n <= K.zapN && p.alive && p.dashT <= 0 && this.zapOn(z, p.x, p.y)) {
          p.hurt(e.dmg * K.zapK, true);
          FX.burst(p.x, p.y, 7, K.col, 220, 0.3, 3);
          FX.burst(p.x, p.y, 3, K.hot, 160, 0.2, 2);
          Snd.play('zap');
        }
      }
      if (z.live <= 0) { Z.splice(i, 1); this.stormOver(e); }
    }
    for (i = C.length - 1; i >= 0; i--) {
      var c = C[i], o = c.o;
      if (o.dead || o.state !== 'fight') { C.splice(i, 1); continue; }
      c.fl = Math.max(0, c.fl - dt * 3);
      if (c.t > 0) {
        if ((c.t -= dt) > 0) continue;
        c.fl = 1;
        FX.shake(5);
        FX.burst(c.x0, c.y0, 12, K.col, 260, 0.4, 3);
        FX.burst(c.x1, c.y1, 12, K.col, 260, 0.4, 3);
        if (o.m) o.m.flT = Game.time;
        Snd.play('thunder');
      }
      if (!c.hit && p.alive && this.arcOn(c, p.x, p.y, p.r)) {
        c.hit = true;
        p.hurt(o.dmg * K.arcK);
        FX.burst(p.x, p.y, 12, K.hot, 240, 0.35, 3);
      }
      if ((c.live -= dt) <= 0) C.splice(i, 1);
    }
    for (i = this.mats.length - 1; i >= 0; i--) {
      var mt = this.mats[i];
      if (mt.o.dead) { FX.burst(mt.x, mt.y, 8, K.matC, 160, 0.4, 3); this.mats.splice(i, 1); continue; }
      mt.t += dt;
    }
  },
  stormOver: function (e) {
    var K = this.K.stormer, m = e.m;
    if (++m.sw % K.overN || e.openT > 0 || e.dead) return;
    for (var i = this.zaps.length - 1; i >= 0; i--) if (this.zaps[i].o === e && this.zaps[i].t > 0) this.zaps.splice(i, 1);
    this.open(e, K.overT, K.overK, 'over');
    var ty = e.y - e.r * 0.2;
    FX.burst(e.x, ty, 26, '#ff9a4a', 300, 0.7, 5);
    FX.burst(e.x, ty, 14, '#3a3530', 120, 1.2, 7);
    FX.text(e.x, e.y - e.r - 34, 'x' + K.overK, '#ffd27d', 24);
    Snd.play('overload');
  },
  stormMats: function (e) {
    var K = this.K.stormer, a = e.arena, G = a.grid, n = 0, tries = 0, j;
    e.m.mats = 1;
    if (!G) return;
    while (n < K.mats && tries++ < 300) {
      var wet = n % 2 === 1, Lp = wet ? G.pw : G.pl;
      if (!Lp.length) { n++; continue; }
      var q = Math.floor(Math.random() * Lp.length / 2) * 2, x = Lp[q], y = Lp[q + 1], dc = U.dist(x, y, a.x, a.y), ok = dc > K.matMin && dc < a.ring - 170;
      for (j = 0; j < this.mats.length && ok; j++) if (U.dist2(x, y, this.mats[j].x, this.mats[j].y) < K.matGap * K.matGap) ok = false;
      for (j = 0; j < a.rods.length && ok; j++) if (U.dist2(x, y, a.rods[j].x, a.rods[j].y) < 100 * 100) ok = false;
      if (!ok) continue;
      this.mats.push({ o: e, x: x, y: y, r: K.matR, t: 0, wet: wet, a: Math.random() * 6.28, keep: true });
      FX.burst(x, y, 12, K.matC, 180, 0.5, 4);
      n++;
    }
    Snd.play('mats');
  },
  stormSafe: function (a, x, y, side) {
    var G = a.grid, L = side === 2 ? G.pl : G.pw, bx = x, by = y, bd = 1e12;
    for (var i = 0; i < L.length; i += 2) {
      var d2 = (L[i] - x) * (L[i] - x) + (L[i + 1] - y) * (L[i + 1] - y);
      if (d2 < bd) { bd = d2; bx = L[i]; by = L[i + 1]; }
    }
    return { x: bx, y: by };
  },
  boltOut: { p: [], br: [] },
  boltOff: [],
  boltPath: function (x0, y0, x1, y1, seed, amp, br, n) {
    var o = this.boltOut, P = o.p, B = o.br, off = this.boltOff, i, s = Math.floor(seed);
    n = n || 16;
    var rnd = function () { s = (s * 16807 + 11) % 2147483647; return (s % 10000) / 10000; };
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
    off.length = n + 1;
    off[0] = off[n] = 0;
    for (var st = n; st > 1; st >>= 1) {
      var A = len * amp * st / n;
      for (i = st >> 1; i < n; i += st) off[i] = (off[i - (st >> 1)] + off[i + (st >> 1)]) / 2 + (rnd() - 0.5) * 2 * A;
    }
    P.length = 0; B.length = 0;
    for (i = 0; i <= n; i++) {
      var t = i / n, j = i && i < n ? (rnd() - 0.5) * len * 0.016 : 0;
      P.push(x0 + dx * t + nx * (off[i] + j), y0 + dy * t + ny * (off[i] + j), t);
    }
    for (var b = 0; b < (br || 0); b++) {
      var k = 2 + Math.floor(rnd() * (n - 4)), bx = P[k * 3], by = P[k * 3 + 1], ba = Math.atan2(dy, dx) + (rnd() < 0.5 ? 1 : -1) * (0.45 + rnd() * 0.6);
      var bl = len * (0.06 + rnd() * 0.08);
      B.push(bx, by, P[k * 3 + 2]);
      for (var q = 1; q <= 4; q++) {
        ba += (rnd() - 0.5) * 0.9;
        bx += Math.cos(ba) * bl / 4; by += Math.sin(ba) * bl / 4;
        B.push(bx, by, -q);
      }
    }
    return o;
  },
  stormMask: function (a) {
    if (a.mk2 || typeof document === 'undefined') return a.mk2;
    var S = a.ring + 10, N = 256, k = N / (2 * S), K = this.K.stormer, i, mk = a.mk2 = { S: S };
    var make = function (land) {
      var cv = document.createElement('canvas');
      cv.width = cv.height = N;
      var c = cv.getContext('2d');
      c.fillStyle = K.col;
      c.beginPath(); c.arc(N / 2, N / 2, N / 2 - 1, 0, Math.PI * 2);
      if (land) c.clip();
      else c.fill();
      c.globalCompositeOperation = land ? 'source-over' : 'destination-out';
      c.beginPath();
      for (i = 0; i < a.isles.length; i++) {
        var q = a.isles[i], qx = (q.x - a.x + S) * k, qy = (q.y - a.y + S) * k;
        c.moveTo(qx + q.r * k, qy); c.arc(qx, qy, q.r * k, 0, Math.PI * 2);
      }
      c.fill();
      return cv;
    };
    mk.w = make(false); mk.l = make(true);
    return mk;
  },
  zapLvl: function (a, side, out) {
    out.tel = 0; out.live = 0; out.z = null;
    for (var i = 0; i < this.zaps.length; i++) {
      var z = this.zaps[i];
      if (z.a !== a || z.side !== side) continue;
      if (z.t > 0) out.tel = Math.max(out.tel, 1 - z.t / z.T);
      else out.live = Math.max(out.live, 0.75 + 0.25 * z.fl);
      out.z = z;
    }
    return out;
  },
  lvlA: { tel: 0, live: 0, z: null },
  stormFloor: function (ctx) {
    var K = this.K.stormer, A = World.arenas, t = Game.time, i, j, s;
    for (i = 0; i < A.length; i++) {
      var a = A[i];
      if (!a.rods || !a.boss || a.st === 2) continue;
      var mk = this.stormMask(a);
      for (s = 1; s <= 2 && mk; s++) {
        var L = this.zapLvl(a, s, this.lvlA), cv = s === 2 ? mk.l : mk.w;
        if (!L.tel && !L.live) continue;
        var fl = Math.sin(t * 43 + s) > 0.2 ? 1 : 0.7;
        ctx.globalAlpha = L.live ? 0.42 * L.live * fl : (0.08 + 0.2 * L.tel) * fl;
        ctx.drawImage(cv, a.x - mk.S, a.y - mk.S, mk.S * 2, mk.S * 2);
        var G = a.grid, P = s === 2 ? G.pl : G.pw, nsp = L.live ? 14 : Math.round(3 + 7 * L.tel);
        ctx.strokeStyle = L.live ? K.hot : K.col; ctx.lineWidth = L.live ? 2.5 : 1.8;
        ctx.globalAlpha = L.live ? 0.9 : 0.4 + 0.5 * L.tel;
        ctx.beginPath();
        for (j = 0; j < nsp && P.length; j++) {
          var q = Math.floor(Math.random() * P.length / 2) * 2, x = P[q] + (Math.random() - 0.5) * 16, y = P[q + 1] + (Math.random() - 0.5) * 16, sa = Math.random() * 6.28;
          ctx.moveTo(x, y);
          for (var sg = 0; sg < 3; sg++) { sa += (Math.random() - 0.5) * 2; x += Math.cos(sa) * 11; y += Math.sin(sa) * 11; ctx.lineTo(x, y); }
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < this.mats.length; i++) {
      var o = this.mats[i], gk = Math.min(1, o.t / 0.4), r = o.r * gk;
      ctx.save();
      ctx.translate(o.x, o.y + (o.wet ? Math.sin(t * 2 + o.a) * 1.5 : 0));
      ctx.rotate(o.a);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.arc(4, 5, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = K.matRim;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = K.matC;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.fill();
      ctx.clip();
      ctx.fillStyle = K.matRim;
      for (j = -4; j <= 4; j++) ctx.fillRect(j * r * 0.2 - r * 0.035, -r, r * 0.07, r * 2);
      ctx.restore();
    }
  },
  stormDrawFx: function (ctx) {
    var K = this.K.stormer, t = Game.time, C = this.arcs, i, j;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var glint = 0;
    for (i = 0; i < C.length; i++) {
      var c = C[i];
      if (c.t > 0) {
        var k = 1 - c.t / c.T, o = this.boltPath(c.x0, c.y0, c.x1, c.y1, c.sd + Math.floor(t / 0.07), 0.012, 0), P = o.p;
        ctx.globalAlpha = 0.25 + 0.5 * k; ctx.strokeStyle = K.col; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(c.x0, c.y0); ctx.lineTo(c.x1, c.y1); ctx.stroke();
        ctx.globalAlpha = 0.55 + 0.45 * k * (Math.sin(t * 60) > 0 ? 1 : 0.6); ctx.strokeStyle = K.hot; ctx.lineWidth = 2;
        ctx.beginPath();
        for (j = 0; j < P.length; j += 3) { if (j) ctx.lineTo(P[j], P[j + 1]); else ctx.moveTo(P[j], P[j + 1]); }
        ctx.stroke();
        GlowCache.draw(ctx, 'rgba(154,132,255,.7)', c.x0, c.y0, 20 + 24 * k, 1);
        GlowCache.draw(ctx, 'rgba(154,132,255,.7)', c.x1, c.y1, 20 + 24 * k, 1);
        continue;
      }
      glint = Math.max(glint, c.fl);
      var ob = this.boltPath(c.x0, c.y0, c.x1, c.y1, c.sd + Math.floor(t / K.bolt), K.boltAmp, 3, K.boltN), PB = ob.p, BR = ob.br;
      for (var pass = 0; pass < 2; pass++) {
        ctx.globalAlpha = pass ? 1 : 0.45;
        ctx.strokeStyle = pass ? K.hot : K.col;
        ctx.lineWidth = pass ? 3.5 : 16;
        ctx.beginPath();
        for (j = 0; j < PB.length; j += 3) { if (j) ctx.lineTo(PB[j], PB[j + 1]); else ctx.moveTo(PB[j], PB[j + 1]); }
        for (j = 0; j < BR.length; j += 3) { if (BR[j + 2] >= 0) ctx.moveTo(BR[j], BR[j + 1]); else ctx.lineTo(BR[j], BR[j + 1]); }
        ctx.stroke();
      }
      GlowCache.draw(ctx, 'rgba(200,185,255,.8)', c.x0, c.y0, 46, 1);
      GlowCache.draw(ctx, 'rgba(200,185,255,.8)', c.x1, c.y1, 46, 1);
    }
    var A = World.arenas;
    for (i = 0; i < A.length; i++) {
      var a = A[i];
      if (!a.rods || a.st === 2) continue;
      var zl = 0;
      for (j = 0; j < this.zaps.length; j++) if (this.zaps[j].a === a && this.zaps[j].t <= 0) zl = Math.max(zl, 0.4 + 0.6 * this.zaps[j].fl);
      var g = Math.max(glint, zl * 0.6);
      if (g <= 0.02) continue;
      for (j = 0; j < a.walls.length; j++) {
        var w = a.walls[j], wx = w.x + w.w / 2, wy = w.y + w.h / 2, near = 0;
        for (var ci = 0; ci < C.length; ci++) if (C[ci].t <= 0) near = Math.max(near, C[ci].fl * (1 - Math.min(1, Math.sqrt(this.segD2(wx, wy, C[ci].A, C[ci].B)) / 480)));
        var fk = Math.max(near, zl * 0.5 * ((Math.sin(t * 37 + j * 2.7) > 0.55) ? 1 : 0));
        if (fk <= 0.05) continue;
        var ia = Math.atan2(a.y - wy, a.x - wx);
        GlowCache.draw(ctx, 'rgba(170,150,255,' + (0.55 * fk).toFixed(2) + ')', wx + Math.cos(ia) * w.w * 0.4, wy + Math.sin(ia) * w.h * 0.4, w.w * 0.8, 1);
      }
    }
    ctx.restore();
  },
  stormFl: function (e) { return e.m && e.m.flT !== undefined ? Math.max(0, 1 - (Game.time - e.m.flT) * 3) : 0; },
  stormDraw: function (ctx, e) {
    var K = this.K.stormer, over = e.openW === 'over' && e.openT > 0, t = Game.time, fl = this.stormFl(e);
    ctx.save();
    ctx.strokeStyle = over ? '#ff9a4a' : K.col;
    ctx.lineWidth = 6;
    ctx.globalAlpha = over ? 0.6 + 0.4 * Math.sin(t * 30) : 0.75 + 0.25 * fl;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.45, 0, Math.PI * 2); ctx.stroke();
    if (fl > 0) GlowCache.draw(ctx, 'rgba(180,160,255,.8)', e.x, e.y, e.r * (1.4 + fl), 1);
    ctx.restore();
  },

  krE: null,
  krW: [],
  isFin: function (bd) { return bd === this.queen || bd === this.kraken; },
  krA: function (e, k) { return e.ang + (k + 0.5) * Math.PI / 4; },
  krRoot: function (e, k, o) {
    var a = this.krA(e, k), rr = e.r * this.K.kraken.root;
    o.x = e.x + Math.cos(a) * rr; o.y = e.y + Math.sin(a) * rr; o.a = a;
    return o;
  },
  krBeak: function (e, o) {
    var bk = e.r * this.K.kraken.beak;
    o.x = e.x + Math.cos(e.ang) * bk; o.y = e.y + Math.sin(e.ang) * bk;
    return o;
  },
  krTmp: { x: 0, y: 0, a: 0 },
  krTmp2: { x: 0, y: 0, a: 0 },
  krInit: function (e) {
    var K = this.K.kraken, m = e.m, i;
    e.krk = true; e.krSub = true;
    m.hi = 1; m.sub = 1; m.up = 0; m.ph = 0; m.ts = []; m.sl = []; m.inh = null; m.chew = 0;
    m.ac = U.rand(K.atk[0], K.atk[1]) + 1.5; m.gc = K.grabFirst; m.ic = 0; m.wc = 0; m.xc = 0; m.gt = -1; m.last = -1;
    for (i = 0; i < 8; i++) m.sl.push({ t: null, cut: 0, ca: 0 });
    for (i = 0; i < K.n[0]; i++) this.krGrow(e, i * 2, 2.2);
    this.krE = e;
  },
  krGrow: function (e, k, sec) {
    var K = this.K.kraken, m = e.m, R = this.krRoot(e, k, this.krTmp);
    var t = Enemies.summon('ktent', R.x, R.y);
    if (!t) return null;
    t.hp = t.maxHp = e.maxHp * K.tHp;
    t.kr = e; t.owner = e; t.slot = k; t.km = 7; t.kt = sec; t.inv = true;
    t.pa = R.a; t.pl = 0; t.ph = 0; t.wv = Math.random() * 6.28; t.free = 0; t.tugs = 0; t.r = K.tr;
    m.sl[k].t = t; m.sl[k].cut = 0;
    m.ts.push(t);
    FX.ring(R.x, R.y, 6, 60, K.foam, 0.6, 3, true);
    return t;
  },
  krAlive: function (e) {
    var n = 0, T = e.m.ts;
    for (var i = 0; i < T.length; i++) if (!T[i].dead) n++;
    return n;
  },
  krFree: function (e) {
    var m = e.m, best = -1, bs = -1;
    for (var k = 0; k < 8; k++) {
      if (m.sl[k].t && !m.sl[k].t.dead) continue;
      var s = (m.last < 0 ? 4 : Math.min((k - m.last + 8) % 8, (m.last - k + 8) % 8)) + Math.random() * 1.5;
      for (var j = 0; j < 8; j++) if (m.sl[j].t && !m.sl[j].t.dead) s += Math.min((k - j + 8) % 8, (j - k + 8) % 8) * 0.3;
      if (s > bs) { bs = s; best = k; }
    }
    return best;
  },
  krIdle: function (t) { return !t.dead && t.km === 0 && !t.inv; },
  krBusy: function (e) {
    var T = e.m.ts;
    for (var i = 0; i < T.length; i++) if (!T[i].dead && (T[i].km === 1 || T[i].km === 4 || T[i].km === 5)) return true;
    return false;
  },
  krStep: function (e, dt, d) {
    var K = this.K.kraken, m = e.m, p = Game.player, a = e.arena, i;
    if (!m.hi) this.krInit(e);
    if (!m.sub && m.ph < 2 && e.hp / e.maxHp < K.ph3) {
      m.ph = 2; m.xc = K.xFirst; m.gt = Math.min(m.gt < 0 ? K.grow3 : m.gt, 1.5); m.batch = 0;
      FX.ring(e.x, e.y, e.r, e.r + 320, K.c, 0.8, 7, true);
      FX.shake(12);
      Snd.play('phase');
    }
    var busy = !!m.inh || this.krBusy(e);
    e.vx = e.vy = 0;
    if (!busy) {
      e.ang = U.turn(e.ang, U.angleTo(e.x, e.y, p.x, p.y), K.turn * dt);
      var want = m.sub ? K.keep[0] : K.keep[1], cx = a ? a.x : e.anchorX, cy = a ? a.y : e.anchorY;
      var aw = U.angleTo(p.x, p.y, e.x, e.y), tx = p.x + Math.cos(aw) * want, ty = p.y + Math.sin(aw) * want;
      var lim = (a ? a.ring : K.ring) - K.edge, dc = U.dist(tx, ty, cx, cy);
      if (dc > lim) { tx = cx + (tx - cx) / dc * lim; ty = cy + (ty - cy) / dc * lim; }
      var dd = U.dist(e.x, e.y, tx, ty);
      if (dd > 24) { e.vx = (tx - e.x) / dd * e.speed; e.vy = (ty - e.y) / dd * e.speed; }
    }
    m.ac -= dt; m.gc -= dt;
    if (!m.sub) { m.ic -= dt; m.wc -= dt; if (m.ph === 2) m.xc -= dt; }
    if (busy || m.ac > 0 || !p.alive) return;
    var T = m.ts, best = null, bd2 = K.reach * K.reach, two = [];
    for (i = 0; i < T.length; i++) {
      var t = T[i];
      if (!this.krIdle(t)) continue;
      var R = this.krRoot(e, t.slot, this.krTmp), q = U.dist2(R.x, R.y, p.x, p.y);
      if (q < K.reach * K.reach) two.push(t);
      if (q < bd2) { bd2 = q; best = t; }
    }
    var ph3 = m.ph === 2;
    if (!m.sub && m.ic <= 0) this.krInhale(e);
    else if (!m.sub && m.wc <= 0) this.krWhirls(e);
    else if (best && m.gc <= 0 && !p.krGrab) this.krGrab(e, best);
    else if (ph3 && m.xc <= 0 && two.length >= 2) this.krScissors(e, two);
    else if (best) this.krSlam(e, best, true);
    else { m.ac = 0.3; return; }
    m.ac = U.rand.apply(U, m.sub ? K.atk : K.atk2);
  },
  krSlam: function (e, t, snd) {
    var K = this.K.kraken, p = Game.player, R = this.krRoot(e, t.slot, this.krTmp);
    t.sa = U.angleTo(R.x, R.y, p.x, p.y);
    t.sl = U.clamp(U.dist(R.x, R.y, p.x, p.y) + K.slamOver, K.slamLen[0], K.slamLen[1]);
    t.km = 1; t.kt = K.slamTell; t.hit = false;
    t.mk = this.mark({ k: 'line', x: R.x, y: R.y, a: t.sa, len: t.sl, w: K.slamW, t: K.slamTell, c: K.c, o: e, edge: true, kr: 1 });
    if (snd) Snd.play('krTell');
  },
  krScissors: function (e, list) {
    var K = this.K.kraken, p = Game.player, a = null, b = null, bs = -1, i, j;
    for (i = 0; i < list.length; i++) for (j = i + 1; j < list.length; j++) {
      var A = this.krA(e, list[i].slot), B = this.krA(e, list[j].slot), df = Math.abs(Math.atan2(Math.sin(A - B), Math.cos(A - B)));
      if (df > bs) { bs = df; a = list[i]; b = list[j]; }
    }
    this.krSlam(e, a, false); this.krSlam(e, b, false);
    e.m.xc = U.rand(K.xCd[0], K.xCd[1]);
    Snd.play('krTell');
  },
  krGrab: function (e, t) {
    var K = this.K.kraken, p = Game.player;
    t.km = 4; t.kt = K.grabTell; t.ax = p.x; t.ay = p.y;
    t.mk = this.mark({ k: 'disc', x: p.x, y: p.y, r: K.grabR, t: K.grabTell, c: K.c, o: e, kr: 1, shrink: true });
    e.m.gc = U.rand(K.grabCd[0], K.grabCd[1]);
    Snd.play('krGrabTell');
  },
  krLet: function (t, sec) {
    var p = Game.player;
    if (p.krGrab === t) p.krGrab = null;
    if (t.km === 5) { t.km = 6; t.kt = sec || this.K.kraken.let; }
  },
  krTug: function (p) {
    var K = this.K.kraken, t = p.krGrab, e = t && t.kr;
    if (p.dashCdT <= 0) { p.dashCdT = Spells.dashCd(p); p.dashQT = Spells.dashCd(p); } else p.dashQ--;
    p.dashGapT = CFG.player.dashTime + Spells.N.ram.gap;
    if (!e) { p.krGrab = null; return; }
    var B = this.krBeak(e, this.krTmp2), a = U.angleTo(B.x, B.y, p.x, p.y);
    p.x += Math.cos(a) * K.tug; p.y += Math.sin(a) * K.tug;
    World.resolve(p);
    t.tugs++;
    FX.ring(p.x, p.y, 8, 60, K.foam, 0.3, 3);
    FX.burst(p.x, p.y, 8, K.c, 180, 0.3, 3);
    Snd.play('dash');
    if (t.tugs >= K.freeN) { this.krLet(t); p.inv = Math.max(p.inv, 0.4); Snd.play('krFree'); }
  },
  krHurt: function (t, amount) {
    var K = this.K.kraken, e = t.kr;
    if (t.km === 3) amount *= K.lieK;
    if (t.km === 5 && e) {
      t.free += amount;
      if (t.free >= K.freeK * e.maxHp) { this.krLet(t); Snd.play('krFree'); FX.text(t.x, t.y - 40, I18N.t('krFree'), K.foam, 16); }
    }
    return amount;
  },
  krCut: function (e, t) {
    var K = this.K.kraken, m = e.m, s = m.sl[t.slot];
    this.krLet(t);
    if (s && s.t === t) { s.t = null; s.cut = 1; s.ca = 0; }
    m.last = t.slot;
    var R = this.krRoot(e, t.slot, this.krTmp);
    FX.burst(R.x, R.y, 22, '#3a1a26', 240, 0.6, 5);
    FX.ring(R.x, R.y, 10, 90, K.c, 0.5, 4, true);
    FX.shake(6);
    Snd.play('krCut');
    var v = K.cut * e.maxHp;
    e.hp -= v;
    FX.text(e.x, e.y - e.r - 20, '-' + Math.round(v), '#ffd27d', 18);
    if (e.hp <= 0) { e.hp = 0; Enemies.kill(e); return; }
    if (m.sub && !this.krAlive(e)) this.krSurface(e);
  },
  krSurface: function (e) {
    var K = this.K.kraken, m = e.m;
    m.sub = 0; e.krSub = false; m.ph = Math.max(m.ph, 1); m.up = K.rise;
    m.ic = K.inFirst; m.wc = K.wFirst; m.gt = K.reFirst; m.batch = 1;
    this.open(e, K.upT, K.upK, 'up');
    FX.ring(e.x, e.y, e.r, e.r + 360, K.foam, 0.9, 8, true);
    FX.burst(e.x, e.y, 46, K.foam, 340, 0.9, 6);
    FX.shake(16);
    Snd.play('krRise');
    FX.text(e.x, e.y - e.r - 34, I18N.t('krUp'), '#ffd27d', 22);
  },
  krInhale: function (e) {
    var K = this.K.kraken, m = e.m, T = m.ph === 2 ? K.inT3 : K.inT, B = this.krBeak(e, this.krTmp);
    m.inh = { t: 0, T: T, x: B.x, y: B.y, spin: 0 };
    m.inh.mk = this.mark({ k: 'disc', x: B.x, y: B.y, r: K.crunchR, t: T, c: K.c, o: e, kr: 1, inh: 1 });
    Snd.play('krInhale');
  },
  krWhirls: function (e) {
    var K = this.K.kraken, m = e.m, p = Game.player, a = e.arena, n = K.wN[m.ph === 2 ? 1 : 0], i;
    var cx = a ? a.x : e.x, cy = a ? a.y : e.y, lim = (a ? a.ring : K.ring) - 120;
    for (i = 0; i < n; i++) {
      var x = p.x, y = p.y;
      if (i) { var wa = Math.random() * 6.28, wd = U.rand(K.wSpread[0], K.wSpread[1]); x += Math.cos(wa) * wd; y += Math.sin(wa) * wd; }
      else { x += (Input.move.x || 0) * 70; y += (Input.move.y || 0) * 70; }
      var dc = U.dist(x, y, cx, cy);
      if (dc > lim) { x = cx + (x - cx) / dc * lim; y = cy + (y - cy) / dc * lim; }
      var de = U.dist(x, y, e.x, e.y);
      if (de < e.r + K.wR) { x = e.x + (x - e.x) / (de || 1) * (e.r + K.wR); y = e.y + (y - e.y) / (de || 1) * (e.r + K.wR); }
      var w = { x: x, y: y, t: K.wTell, T: K.wTell, live: K.wLife, r: K.wR, spin: Math.random() * 6.28, tk: 0, o: e, sx: e.x, sy: e.y };
      w.mk = this.mark({ k: 'disc', x: x, y: y, r: K.wR, t: K.wTell + K.wLife, c: K.ink, o: e, kw: 1 });
      this.krW.push(w);
    }
    m.wc = U.rand.apply(U, m.ph === 2 ? K.wCd3 : K.wCd);
    Snd.play('krSpit');
  },
  krWant: function (e, t, o) {
    var K = this.K.kraken, R = this.krRoot(e, t.slot, this.krTmp), p = Game.player, tm = Game.time;
    o.a = R.a + 0.32 * Math.sin(tm * 0.9 + t.wv); o.l = K.len; o.h = 0;
    if (t.km === 7) o.l = K.len * U.clamp(1 - t.kt / K.bub, 0, 1);
    else if (t.km === 1) { o.a = t.sa; o.l = t.sl * 0.85; o.h = U.clamp(1 - t.kt / K.slamTell, 0, 1) * 0.6 + 0.4; }
    else if (t.km === 3) { o.a = t.sa; o.l = t.sl; o.h = 0; }
    else if (t.km === 4) { o.a = U.angleTo(R.x, R.y, t.ax, t.ay); o.l = U.dist(R.x, R.y, t.ax, t.ay); o.h = 0.65; }
    else if (t.km === 5) { o.a = U.angleTo(R.x, R.y, p.x, p.y); o.l = U.dist(R.x, R.y, p.x, p.y); o.h = 0.15; }
    else if (t.km === 6) o.h = 0.35;
    return R;
  },
  krWo: { a: 0, l: 0, h: 0 },
  krTick: function (dt) {
    var e = this.krE, K = this.K.kraken, p = Game.player, i;
    if (!e || e.dead) { if (e) this.krDrop(e); this.krE = null; return; }
    var m = e.m, T = m.ts, W = this.krWo;
    if (m.up > 0) m.up -= dt;
    for (i = T.length - 1; i >= 0; i--) {
      var t = T[i];
      if (t.dead) { if (p.krGrab === t) p.krGrab = null; T.splice(i, 1); continue; }
      var R = this.krWant(e, t, W);
      if (t.km === 1 && t.kt <= dt) { t.pa = t.sa; t.pl = t.sl; t.ph = 0; }
      else if (t.km === 5) { t.pa = W.a; t.pl = W.l; }
      else {
        var tr = t.km === 1 || t.km === 4 ? 9 : 3.5;
        t.pa = U.turn(t.pa, W.a, tr * dt);
        t.pl += (W.l - t.pl) * Math.min(1, dt * (t.km === 7 ? 30 : 6));
      }
      t.ph += (W.h - t.ph) * Math.min(1, dt * 6);
      var hk = t.km === 3 ? 0.62 : 0.55;
      t.x = R.x + Math.cos(t.pa) * t.pl * hk; t.y = R.y + Math.sin(t.pa) * t.pl * hk;
      if (t.km === 0 || t.km === 7 || t.km === 6) { if (t.kt > 0 && (t.kt -= dt) <= 0) { if (t.km === 7) { t.inv = false; Snd.play('krGrow'); } t.km = 0; } continue; }
      if ((t.kt -= dt) > 0 && t.km !== 5) continue;
      if (t.km === 1) {
        var ca = Math.cos(t.sa), sa = Math.sin(t.sa), dx = p.x - R.x, dy = p.y - R.y, al = dx * ca + dy * sa, pp = -dx * sa + dy * ca;
        if (p.alive && al > -p.r && al < t.sl + p.r * 0.5 && Math.abs(pp) < K.slamW / 2 + p.r * 0.5) p.hurt(e.dmg * K.slamK);
        FX.shake(8);
        for (var f = 0; f < 4; f++) FX.ring(R.x + ca * t.sl * (0.3 + f * 0.22), R.y + sa * t.sl * (0.3 + f * 0.22), 8, 46, K.foam, 0.4, 3, true);
        Snd.play('krSlam');
        t.km = 3; t.kt = K.lie;
      } else if (t.km === 3) { t.km = 0; t.kt = 0; }
      else if (t.km === 4) {
        if (p.alive && !p.krGrab && p.dashT <= 0 && !(p.inv > 0) && U.dist(p.x, p.y, t.ax, t.ay) < K.grabR + p.r * 0.5) {
          t.km = 5; t.free = 0; t.tugs = 0; p.krGrab = t; p.krGrabT = Game.time;
          Player.debuffText(p, 'grab');
          Snd.play('krGrab');
          FX.ring(p.x, p.y, 10, 70, K.c, 0.4, 4);
        } else { t.km = 3; t.kt = K.miss; t.sa = t.pa; t.sl = t.pl; }
      } else if (t.km === 5) {
        var B = this.krBeak(e, this.krTmp2), bd = U.dist(p.x, p.y, B.x, B.y);
        if (!p.alive || p.krGrab !== t) { this.krLet(t); continue; }
        if (bd < K.beakR) {
          this.krLet(t);
          p.hurt(e.dmg * K.biteK);
          var ka = U.angleTo(B.x, B.y, p.x, p.y);
          p.x += Math.cos(ka) * K.biteKnock; p.y += Math.sin(ka) * K.biteKnock;
          World.resolve(p);
          FX.burst(B.x, B.y, 20, K.c, 260, 0.5, 4);
          FX.shake(12);
          Snd.play('krBite');
        } else {
          p.x += (B.x - p.x) / bd * K.pull * dt; p.y += (B.y - p.y) / bd * K.pull * dt;
          World.resolve(p);
        }
      }
    }
    if (!m.sub) {
      var tgt = K.n[m.ph === 2 ? 2 : 1];
      if (T.length < tgt) {
        if (m.gt < 0) m.gt = m.ph === 2 ? K.grow3 : K.grow;
        if ((m.gt -= dt) <= 0) {
          for (var gn = m.batch ? tgt - T.length : 1; gn > 0; gn--) { var k = this.krFree(e); if (k >= 0) this.krGrow(e, k, K.bub); }
          m.gt = -1; m.batch = 0;
        }
      } else m.gt = -1;
    }
    var I = m.inh;
    if (I) {
      I.t += dt; I.spin += dt * (2 + 3 * I.t / I.T);
      var B2 = this.krBeak(e, this.krTmp2), dx2 = B2.x - p.x, dy2 = B2.y - p.y, d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
      if (p.alive && d2 < K.inR && p.dashT <= 0 && !p.krGrab) {
        var kk = Math.min(1, I.t / 0.5) * (0.55 + 0.45 * (1 - d2 / K.inR));
        p.x += (dx2 / d2 * K.inPull + dy2 / d2 * K.inSwirl) * kk * dt;
        p.y += (dy2 / d2 * K.inPull - dx2 / d2 * K.inSwirl) * kk * dt;
        World.resolve(p);
      }
      if (I.t >= I.T) {
        m.inh = null; m.ic = U.rand(K.inCd[0], K.inCd[1]);
        if (p.alive && d2 < K.crunchR + p.r * 0.5) p.hurt(e.dmg * K.crunchK);
        var L = Game.enemies;
        for (var j = 0; j < L.length; j++) {
          var o = L[j];
          if (o.dead || o.boss || o.def.kt || U.dist2(o.x, o.y, B2.x, B2.y) > (K.crunchR + o.r) * (K.crunchR + o.r)) continue;
          Enemies.damage(o, e.dmg * K.foeK, false, B2.x, B2.y, 0);
        }
        FX.burst(B2.x, B2.y, 30, K.foam, 300, 0.6, 5);
        FX.ring(B2.x, B2.y, 20, K.crunchR + 30, K.c, 0.4, 5, true);
        FX.shake(14);
        Snd.play('krCrunch');
        this.open(e, K.chew, K.chewK, 'chew');
      }
    }
    var WL = this.krW;
    for (i = WL.length - 1; i >= 0; i--) {
      var w = WL[i];
      if (w.o.dead) { WL.splice(i, 1); continue; }
      w.spin += dt * (w.t > 0 ? 1.5 : 3.2);
      if (w.t > 0) { if ((w.t -= dt) <= 0) { FX.ring(w.x, w.y, 10, w.r, K.foam, 0.4, 3, true); if (i === WL.length - 1) Snd.play('krWhirl'); } continue; }
      if ((w.live -= dt) <= 0) { WL.splice(i, 1); continue; }
      var wx = w.x - p.x, wy = w.y - p.y, wd = Math.sqrt(wx * wx + wy * wy) || 1;
      if (!p.alive || wd > w.r || p.dashT > 0 || p.krGrab) continue;
      var wk = Math.min(1, w.live / 0.4) * (0.4 + 0.6 * (1 - wd / w.r));
      p.x += (wx / wd * K.wPull + wy / wd * K.wPull * 0.4) * wk * dt;
      p.y += (wy / wd * K.wPull - wx / wd * K.wPull * 0.4) * wk * dt;
      World.resolve(p);
      if (wd < K.wCore + p.r * 0.4) {
        if ((w.tk -= dt) <= 0) { w.tk = K.wTick; p.hurt(e.dmg * K.wK, true); FX.burst(p.x, p.y, 5, K.foam, 140, 0.3, 3); Snd.play('splash'); }
      } else w.tk = Math.min(w.tk, 0.1);
    }
  },
  krDrop: function (e) {
    var T = e.m && e.m.ts, p = Game.player, K = this.K.kraken;
    if (p && p.krGrab && p.krGrab.kr === e) p.krGrab = null;
    for (var i = 0; T && i < T.length; i++) {
      var t = T[i];
      if (t.dead) continue;
      t.dead = true; t.gone = true;
      FX.burst(t.x, t.y, 12, K.foam, 200, 0.5, 4);
    }
    if (e.m) { e.m.ts = []; e.m.inh = null; }
    for (i = this.krW.length - 1; i >= 0; i--) if (this.krW[i].o === e) this.krW.splice(i, 1);
  },

  krDrawFx: function (ctx) {
    var K = this.K.kraken, e = this.krE, t = Game.time, i, j;
    if (!e || e.dead) return;
    var a = e.arena;
    ctx.save();
    if (a && a.st === 1) { ctx.globalAlpha = K.dark * 0.6; ctx.fillStyle = '#04141c'; ctx.beginPath(); ctx.arc(a.x, a.y, a.ring + 30, 0, Math.PI * 2); ctx.fill(); }
    var self = this, spiral = function (x, y, R, arms, spin, col, lw, al) { self.spiral2d(ctx, x, y, R, arms, spin, col, lw, al); };
    var I = e.m && e.m.inh;
    if (I) {
      var B = this.krBeak(e, this.krTmp2), f = Math.min(1, I.t / 0.4);
      ctx.globalAlpha = 0.35 * f; ctx.fillStyle = '#062430';
      ctx.beginPath(); ctx.arc(B.x, B.y, K.inR, 0, Math.PI * 2); ctx.fill();
      spiral(B.x, B.y, K.inR, 6, I.spin, '#8fe8ff', 4, 0.55 * f);
      spiral(B.x, B.y, K.inR * 0.6, 4, I.spin * 1.6 + 1, '#e8fbff', 2, 0.5 * f);
    }
    for (i = 0; i < this.krW.length; i++) {
      var w = this.krW[i];
      if (w.t > 0) {
        var wk = 1 - w.t / w.T;
        ctx.globalAlpha = 0.25 + 0.35 * wk; ctx.strokeStyle = '#8fe8ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r * (1.6 - 0.6 * wk), 0, Math.PI * 2); ctx.stroke();
        var hx = w.sx + (w.x - w.sx) * wk, hy = w.sy + (w.y - w.sy) * wk - Math.sin(wk * Math.PI) * 90;
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#0b2430';
        ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      var fa = Math.min(1, (K.wLife - w.live) / 0.3) * Math.min(1, w.live / 0.4);
      ctx.globalAlpha = 0.4 * fa; ctx.fillStyle = '#0a3040';
      ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.fill();
      spiral(w.x, w.y, w.r, 3, w.spin, '#8fe8ff', 3, 0.75 * fa);
      ctx.globalAlpha = 0.8 * fa; ctx.fillStyle = '#041018';
      ctx.beginPath(); ctx.arc(w.x, w.y, K.wCore, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
  spiral2d: function (ctx, x, y, R, arms, spin, col, lw, al) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (var q = 0; q < arms; q++) {
      ctx.globalAlpha = al;
      ctx.beginPath();
      for (var s = 0; s <= 18; s++) {
        var f = s / 18, ra = R * (1 - f * 0.92), aa = -spin + q * Math.PI * 2 / arms - f * 4.6;
        if (s) ctx.lineTo(x + Math.cos(aa) * ra, y + Math.sin(aa) * ra); else ctx.moveTo(x + Math.cos(aa) * ra, y + Math.sin(aa) * ra);
      }
      ctx.stroke();
    }
  },
  krDraw: function (ctx, e, top) {
    var K = this.K.kraken, m = e.m, bd = e.bd, tm = Game.time, i, j;
    if (!m || !m.sl) return;
    ctx.save();
    if (top) {
      for (j = -1; j <= 1; j += 2) {
        var ea = e.ang + j * 0.55, ex = e.x + Math.cos(ea) * e.r * 0.62, ey = e.y + Math.sin(ea) * e.r * 0.62;
        GlowCache.draw(ctx, 'rgba(255,59,92,.6)', ex, ey, 22, 1);
        ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.lineCap = 'round';
    for (i = 0; i < 8; i++) {
      var s = m.sl[i], t = s.t && !s.t.dead ? s.t : null, R = this.krRoot(e, i, this.krTmp);
      if (!t) {
        var sa = R.a + 0.4 * Math.sin(tm * 1.3 + i), sl = s.cut ? K.stub * 0.6 : K.stub;
        ctx.strokeStyle = bd.body; ctx.lineWidth = K.w0 * 1.4;
        ctx.globalAlpha = e.krSub ? 0.55 : 1;
        ctx.beginPath(); ctx.moveTo(R.x, R.y); ctx.lineTo(R.x + Math.cos(sa) * sl, R.y + Math.sin(sa) * sl); ctx.stroke();
        if (s.cut) { ctx.fillStyle = '#ff6a7a'; ctx.beginPath(); ctx.arc(R.x + Math.cos(sa) * sl, R.y + Math.sin(sa) * sl, 6, 0, Math.PI * 2); ctx.fill(); }
        continue;
      }
      var n = 10, lift = t.ph, px = R.x, py = R.y;
      ctx.globalAlpha = t.km === 7 ? 0.6 : 1;
      if (lift > 0.3) {
        ctx.globalAlpha = 0.25; ctx.strokeStyle = '#000'; ctx.lineWidth = K.w0 * 1.6;
        ctx.beginPath(); ctx.moveTo(R.x, R.y); ctx.lineTo(R.x + Math.cos(t.pa) * t.pl, R.y + Math.sin(t.pa) * t.pl); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (j = 1; j <= n; j++) {
        var f = j / n, wob = (t.km === 0 ? 0.12 : 0.04) * t.pl * Math.sin(f * 5 - tm * 2.2 + t.wv) * f;
        var x = R.x + Math.cos(t.pa) * t.pl * f - Math.sin(t.pa) * wob, y = R.y + Math.sin(t.pa) * t.pl * f + Math.cos(t.pa) * wob - lift * 60 * Math.sin(f * Math.PI * 0.6);
        ctx.strokeStyle = t.km === 3 && Math.sin(tm * 12) > 0 ? '#c9707a' : bd.body;
        ctx.lineWidth = K.w0 * 2 * (1 - 0.7 * f) + 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        if (j % 2 === 0) { ctx.fillStyle = K.c; ctx.beginPath(); ctx.arc(x, y, 3 * (1 - 0.5 * f), 0, Math.PI * 2); ctx.fill(); }
        px = x; py = y;
      }
      if (!t.inv) {
        var w = 46;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(t.x - w / 2, t.y - 30, w, 5);
        ctx.fillStyle = K.c; ctx.fillRect(t.x - w / 2, t.y - 30, w * U.clamp(t.hp / t.maxHp, 0, 1), 5);
      }
    }
    var B = this.krBeak(e, this.krTmp2);
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#2a2f36';
    ctx.beginPath(); ctx.moveTo(B.x + Math.cos(e.ang) * 16, B.y + Math.sin(e.ang) * 16);
    ctx.lineTo(B.x + Math.cos(e.ang + 2.2) * 12, B.y + Math.sin(e.ang + 2.2) * 12);
    ctx.lineTo(B.x + Math.cos(e.ang - 2.2) * 12, B.y + Math.sin(e.ang - 2.2) * 12);
    ctx.fill();
    ctx.restore();
  },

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
    crane: { turR: 12, turn: 0.9, jib: 300, near: 110, slamTell: 0.95, slamTell2: 0.75, slamR: 72, slamK: 1, knock: 420, slams: 2, slams2: 3, gap: 0.35,
      boxTell: 1.3, fly: 0.6, boxR: 78, boxK: 1.3, life: 9, boxMin: 170, edge: 130, jam: 2.4, jamK: 1.6, cd: [1.1, 1.6], foeK: 3 },
    beacon: { len: 560, w: 40, spin: 0.7, spin2: 1.15, k: 0.55, foeK: 0.8, foeTick: 0.3, warm: 1.2, revCd: [7, 10], revBack: [2.5, 4], revTell: 0.8,
      heat: [15, 19], heatT: 3, heatK: 1.7, postCd: 12, postFirst: 4, postTell: 1.1, posts: 4, postMin: 190, postMax: 330 },
    poke: { look: 1400, every: 0.5, near: 50, keep: 170, reach: 1300, first: 1.2, ph2: 0.8,
      leviathan: { cd: [3.2, 4.0], n: 2, n2: 3, gap: 0.15, lead: 0.5, spread: 120, min: 110, r: 80, fly: 1.25, arc: 340, k: 0.6, sz: 1, c: '#5ad8ff', snd: 'rocket', land: 'boom' },
      murena: { cd: [2.6, 3.3], n: 3, n2: 4, gap: 0.22, lead: 0.4, walk: 0.3, min: 170, r: 55, fly: 0.85, arc: 170, k: 0.4, sz: 0.7, c: '#62ffb4', snd: 'spit', land: 'acid' },
      flagship: { cd: [4.0, 5.0], n: 1, n2: 2, gap: 0.35, lead: 0.6, spread: 150, min: 0, r: 115, fly: 1.6, arc: 420, k: 0.9, sz: 1.5, c: '#ff6a3a', snd: 'shotBig', land: 'rockLand' },
      cachalot: { cd: [3.4, 4.2], n: 2, n2: 3, gap: 0.28, lead: 0.5, spread: 110, min: 130, r: 80, fly: 1.2, arc: 320, k: 0.6, sz: 1.1, c: '#ff5ad1', snd: 'rocket', land: 'boom' },
      squall: { cd: [3.2, 4.0], n: 2, n2: 3, gap: 0.22, lead: 0.5, spread: 110, min: 130, r: 75, fly: 1.0, arc: 260, k: 0.6, sz: 1, c: '#3fa9ff', snd: 'rocket', land: 'boom' },
      tanker: { cd: [3.6, 4.4], n: 2, n2: 3, gap: 0.25, lead: 0.5, spread: 120, min: 130, r: 60, fly: 1.2, arc: 300, k: 0.5, sz: 1.2, c: '#16161a', snd: 'oilThrow', land: 'oilSplat', oil: true } },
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
      foeK: 2, segs: 12, gap: 0.62, c: '#62ffb4' },
    cachalot: { orbit: 310, turnR: 1.6, reach: 760, cd: [1.7, 2.3], cd2: [1.3, 1.8],
      pingTell: 0.6, sp: 650, max: 900, band: 46, r: 70, hitT: 1.0, k: 1.0, foeK: 2, gap2: 0.4,
      mawFirst: [3.5, 5], mawCd: [6, 8], mawD: 380, turnT: 2.2, turnFast: 2.6, mawTell: 0.8, tell2: 0.5, laneK: 0.95,
      lunge: 420, lungeT: 0.45, beach: 60, 'in': 2.5, inK: 0.5, tick: 0.5, eatK: 2.5, inv: 0.8, spitKnock: 360,
      sideK: 0.6, knock: 360, miss: 1.6, missK: 1.5, tired: 2, tiredK: 1.5, c: '#ff5ad1', mawC: '#ff3b3b' },
    hermit: { keep: 230, keepRage: 190, turn: 4, edge: 90, aimK: 4, txt: '#9fd8ff',
      shell: 0.12, spare: 0.2, wornPh: 2, inK: 0.25, nakedK: 1.5, spA: [Math.PI, 1.25, -1.25], spD: [300, 275, 275],
      run: 210, climb: 1.2, climbK: 2, after: 1.0, cd: [2.8, 3.6], cd2: [2.1, 2.7], first: [1.6, 2.4], combo: 0.35,
      pinchD: 230, pinchR: 60, pinchTell: 0.6, pinchTell2: 0.6, pinchK: 0.8, hold: 0.6, pinchCd: [2.4, 3.0], pinchFirst: [1.2, 2],
      gap2: 0.2, rageCd: 1, rageSp: 1.35,
      rollTell: 0.8, laneW: 70, rollSp: 600, arcR: [320, 520], over: 280, rollMax: 820, rollMin: 260, rollK: 0.85, stun: 1.5, stunK: 1.3, knock: 380,
      bellR: [120, 220, 320], bellW: 48, bellSit: 0.25, bellGap: 0.5, bellTell: 0.6, bellLive: 0.4, bellK: 0.6,
      dash: 300, dashT: 0.32, dashTell: 0.6, dashK: 0.7,
      boomR: 200, fuse: 0.5, boomK: 0.95, boomCrab: 0.1, hop: 0.6, foeK: 2,
      col: { barrel: '#3f6f8c', bell: '#b08a3a', mine: '#2b2f33' },
      pinchC: '#ff3b3b', rollC: '#4fc3ff', bellC: '#ffcf3a', dashC: '#ff6a3a', boomC: '#ff6a3a', arrowC: '#7dff5a' },
    squall: { orbit: 330, turnR: 2.4, turnFast: 6, reach: 720, cd: [1.6, 2.2], cd2: [1.3, 1.8],
      windD: 640, windFirst: [3, 4], windCd: [7, 9], windTell: 0.6, blow: 3, laneW: 260, laneL: 700, push: 130, side: 0.6, fanK: 1.6,
      kegs: 2, kegs2: 3, kegSp: 360, kegR: 12, kegWarn: 50, kegBoom: 70, kegK: 0.6, kegKnock: 300, kegLife: 1.2, mineSp: 220,
      calm: 260, full: 400, shotA: 900, shotMin: [0.07, 0.22], shotRef: 90, shotNear: 0.5, nearR: 400, drag: 0.35,
      ramD: 620, ramTell: 0.7, arcA: [0.45, 0.75], arcMinD: 180, arcW: 30, ramW: 90, ramOver: 260, ramMax: 900, beach: 60, ramSp: 900, ramK: 0.9, ramKnock: 420, ramRest: 0.5,
      valD: 700, valFirst: 1.5, valCd: [6, 8], valTell: 0.7, valW: 520, valBand: 44, valSp: 320, valMax: 900, valK: 0.8, valKnock: 620,
      swFirst: 1, swCd: [9, 11], swTell: 0.6, swT: 3.5, swR: 400, swPush: 110, swSpin: 1.6, swKegs: 3, swKegSp: 170, swIn: 30, swMin: 110,
      foeK: 2, c: '#3fa9ff', foam: '#e8fbff' },
    tanker: { orbit: 340, turnR: 0.9, reach: 820, cd: [1.2, 1.8], stern: 1.38, torchX: 1.15, torchH: 1.62,
      drip: 0.5, dripMin: 28, dripGrow: 3, R: 70, R2: 84, side2: 0.42, life: 25, max: 14, max2: 20,
      g0: 0.45, gT: 2.2, creep: 0.18, amp: [[0.07, 0.13], [0.05, 0.09], [0.025, 0.05], [0.012, 0.024]], drift: [0.08, 0.3], trailA: 0.2,
      slow: 0.65, turn: 3.0, inert: 4, stick: 0.25,
      thrFirst: [2.5, 3.5], thrCd: [6, 8], thrN: 3, thrLead: 0.5, thrSpread: [90, 170], thrGap: 0.15, thrFly: 1.2, thrArc: 300, thrR: 60, thrK: 0.5, thrPud: 62,
      torchFirst: [5, 6], torchCd: [9, 11], torchCd2: [6, 7], retry: 1.5, torchNear: 340, beamMax: 820, torchTell: 1.0, follow: 0.5, beamT: 0.4, lightPad: 70,
      fireSp: 300, burnT: 4, tick: 0.4, fireK: 0.25, foeK: 0.5, selfK: 0.008, burnK: 1.3, alarmN: 3, alarm: 3, alarmK: 1.6,
      ramFirst: [5, 7], ramCd: [7, 9], ramD: 480, turnT: 2.5, turnFast: 0.9, ramTell: 0.9, ramW: 84, ramLen: 420, ramSp: 340, ramK: 0.9, ramKnock: 420, ramRest: 0.8, beach: 60,
      ramFoeK: 2, c: '#ffa21c', oil: '#121216', ramC: '#ff4a2a' },
    stormer: { turn: 0.5, zapFirst: [3, 4], zapCd: [6, 7], zapMine: 0.75, zapTell: 1.3, zapLive: 1.5, zapTick: 0.3, zapOff: 0.15, zapK: 0.15, zapN: 5,
      arcFirst: [2, 2.8], arcCd: [4, 5], arcCd2: [4, 5], arcOdd: 0.3, arcLag: 0.12, arcTell: 0.9, arcLive: 0.35, arcW: 40, arcPad: 0.6, arcK: 0.9,
      overN: 3, overT: 2.5, overK: 1.6, mats: 6, matR: 50, matGap: 210, matMin: 170, bolt: 0.05, boltAmp: 0.05, boltN: 32, tipH: 100,
      col: '#9a84ff', hot: '#efe8ff', matC: '#ffd23a', matRim: '#16161a' },
    kraken: { ring: 700, reefRise: 1.6, seed: 9127, dark: 0.42, keep: [280, 330], edge: 250, turn: 0.8, root: 0.8, beak: 0.95,
      len: 300, stub: 46, tr: 38, w0: 17, n: [4, 2, 4], tHp: 0.08, cut: 0.05, subK: 0.2, aimK: 4, tAim: 2.25,
      rise: 1.6, upT: 3, upK: 1.5, reFirst: 4, grow: 10, grow3: 6, bub: 1.2, atk: [1.6, 2.2], atk2: [1.3, 1.9], reach: 400,
      slamTell: 0.9, slamW: 60, slamLen: [220, 400], slamOver: 90, slamK: 1.0, lie: 1.5, lieK: 2,
      grabFirst: 4, grabCd: [6, 8], grabTell: 0.8, grabR: 50, pull: 90, freeK: 0.04, freeN: 2, tug: 34, beakR: 120, biteK: 1.2, biteKnock: 150, miss: 1, let: 0.8,
      inFirst: 5, inCd: [11, 13], inT: 2.5, inT3: 3.5, inR: 560, inPull: 110, inSwirl: 55, crunchR: 130, crunchK: 1.1, foeK: 2, chew: 2, chewK: 1.5,
      wFirst: 8, wCd: [8, 10], wCd3: [6, 8], wN: [3, 4], wTell: 1.0, wLife: 6, wR: 110, wPull: 80, wCore: 30, wK: 0.25, wTick: 0.5, wSpread: [150, 240],
      xFirst: 2, xCd: [7, 9], ph3: 0.33,
      c: '#ff3b5c', ink: '#0b2430', foam: '#e8fbff' }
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
  pings: [],
  echoes: [],
  hq: [],
  hops: [],
  winds: [],
  kegs: [],
  surges: [],
  windN: 0,
  oils: [],
  torches: [],
  zaps: [],
  arcs: [],
  mats: [],
  tmpA: [],

  clear: function () {
    this.marks.length = 0; this.frost.length = 0; this.spears.length = 0;
    this.zones.length = 0; this.rocks.length = 0; this.globs.length = 0; this.scrap.length = 0;
    this.cargo.length = 0; this.pings.length = 0; this.echoes.length = 0;
    this.hq.length = 0; this.hops.length = 0;
    this.winds.length = 0; this.kegs.length = 0; this.surges.length = 0;
    this.oils.length = 0; this.torches.length = 0; this.oilTk = 0;
    this.zaps.length = 0; this.arcs.length = 0; this.mats.length = 0;
    this.krW.length = 0; this.krE = null;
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
    var A = [this.spears, this.frost, this.marks, this.zones, this.rocks, this.globs, this.scrap, this.cargo, this.pings, this.echoes, this.hq, this.hops,
      this.winds, this.kegs, this.surges, this.oils, this.torches, this.zaps, this.arcs, this.mats, this.krW];
    for (var a = 0; a < A.length; a++) {
      var L = A[a];
      for (var i = L.length - 1; i >= 0; i--) if (L[i].o === e && !(L[i].keep && !e.dead)) L.splice(i, 1);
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
    var PG = this.pings, KC = this.K.cachalot;
    for (i = PG.length - 1; i >= 0; i--) {
      var pg = PG[i];
      pg.r += pg.sp * dt;
      if (!pg.hit && p.alive && !p.gulp && Math.abs(U.dist(pg.x, pg.y, p.x, p.y) - pg.r) < KC.band / 2 + p.r * 0.5) {
        pg.hit = true;
        this.echoes.push({ x: p.x, y: p.y, t: KC.hitT, o: pg.o });
        this.mark({ k: 'disc', x: p.x, y: p.y, r: KC.r, t: KC.hitT, c: pg.c, o: pg.o });
        FX.ring(p.x, p.y, 6, KC.r, pg.c, 0.3, 3);
        Snd.play('lockClick');
      }
      if (pg.r >= pg.max || pg.o.dead || pg.o.state !== 'fight') PG.splice(i, 1);
    }
    var EC = this.echoes;
    for (i = EC.length - 1; i >= 0; i--) {
      var ec = EC[i];
      if (ec.o.dead || ec.o.state !== 'fight') { EC.splice(i, 1); continue; }
      if ((ec.t -= dt) <= 0) { EC.splice(i, 1); this.cachBoom(ec.o, ec.x, ec.y); }
    }
    if (this.hq.length) this.hermTick(dt);
    if (this.winds.length || this.kegs.length || this.surges.length) this.sqTick(dt);
    if (this.oils.length || this.torches.length) this.oilTick(dt);
    if (this.zaps.length || this.arcs.length || this.mats.length) this.stormTick(dt);
    if (this.krE) this.krTick(dt);
    for (i = this.hops.length - 1; i >= 0; i--) if ((this.hops[i].t += dt) >= this.hops[i].T) this.hermTopOn(this.hops.splice(i, 1)[0].o);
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
      if (m.wind || m.keg || m.bolt || m.kw) continue;
      ctx.globalAlpha = (0.18 + 0.3 * k) * (m.pale ? 0.6 : 1);
      ctx.fillStyle = ctx.strokeStyle = m.c;
      ctx.beginPath();
      if (m.k === 'line') {
        ctx.lineWidth = m.w;
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + Math.cos(m.a) * m.len, m.y + Math.sin(m.a) * m.len);
        ctx.stroke();
      } else if (m.k === 'ring') {
        var rk = m.tell ? Math.min(1, (m.T - m.t) / m.tell) : k, ra0 = m.da ? Math.min(m.a0, m.a0 + m.da) : 0, ra1 = m.da ? Math.max(m.a0, m.a0 + m.da) : Math.PI * 2;
        ctx.globalAlpha = 0.2 + 0.4 * rk;
        ctx.lineWidth = m.w;
        ctx.arc(m.x, m.y, m.r, ra0, ra1);
        ctx.stroke();
        ctx.globalAlpha = 0.5 + 0.45 * rk;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r - m.w / 2, ra0, ra1); ctx.stroke();
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r + m.w / 2, ra0, ra1); ctx.stroke();
      } else if (m.k === 'disc' && m.pinch !== undefined) {
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.6 + 0.4 * k;
        ctx.lineWidth = 7;
        for (var pcs = -1; pcs <= 1; pcs += 2) {
          var pca = m.pinch + pcs * Math.PI / 2, pco = m.r * 0.9 * (1 - k);
          ctx.beginPath();
          ctx.arc(m.x + Math.cos(pca) * pco, m.y + Math.sin(pca) * pco, m.r, pca - 1.1, pca + 1.1);
          ctx.stroke();
        }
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
        if (m.oil) ctx.globalAlpha = 0.35 + 0.45 * k;
        ctx.arc(m.x, m.y, m.r * Math.max(0.15, k), 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.stroke();
        if (m.oil) { ctx.globalAlpha = 0.5 + 0.4 * k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(m.x, m.y, m.r + 3, 0, Math.PI * 2); ctx.stroke(); }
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
    for (i = 0; i < this.pings.length; i++) {
      var pg = this.pings[i], ga = ctx.globalAlpha;
      ctx.globalAlpha = ga * Math.min(1, (1 - pg.r / pg.max) * 3);
      ctx.strokeStyle = pg.c; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(pg.x, pg.y, pg.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pg.x, pg.y, pg.r - 6, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = ga;
    }
    if (this.winds.length || this.kegs.length || this.surges.length) this.sqDrawFx(ctx);
    if (this.torches.length) this.tankDrawFx(ctx);
    if (this.krE) this.krDrawFx(ctx);
    if (this.arcs.length || this.zaps.length) this.stormDrawFx(ctx);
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
    } else if (bd.id === 'tanker') {
      var TR = e.r, hw = TR * 0.37;
      ctx.beginPath();
      ctx.moveTo(TR * 1.66, 0); ctx.lineTo(TR * 1.12, -hw); ctx.lineTo(-TR * 1.33, -hw);
      ctx.lineTo(-TR * 1.33, hw); ctx.lineTo(TR * 1.12, hw);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#3f6a3a';
      ctx.fillRect(-TR * 0.85, -hw * 0.72, TR * 1.95, hw * 1.44);
      ctx.strokeStyle = '#5d5752'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-TR * 0.8, -hw * 0.3); ctx.lineTo(TR * 1.05, -hw * 0.3); ctx.moveTo(-TR * 0.8, hw * 0.3); ctx.lineTo(TR * 1.05, hw * 0.3); ctx.stroke();
      ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#e8e2d4';
      ctx.fillRect(-TR * 1.28, -hw * 0.85, TR * 0.45, hw * 1.7);
      ctx.fillStyle = '#2b2826';
      ctx.beginPath(); ctx.arc(-TR * 1.24, 0, TR * 0.11, 0, Math.PI * 2); ctx.fill();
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
    if (mid === 'kraken') this.krDraw(ctx, e, false);
    this.body(ctx, e, bd, e.x, e.y, e.ang, bd.id === 'phantom' ? 0.72 : (e.sub ? 0.3 : (e.krSub ? 0.45 : 1)));
    if (mid === 'kraken') this.krDraw(ctx, e, true);
    if (mid === 'hermit' && e.m && e.hs) this.hermDraw(ctx, e);
    if (mid === 'squall' && e.m) this.sqDraw(ctx, e);
    if (mid === 'tanker' && e.m) this.tankDraw(ctx, e);
    if (mid === 'stormer' && e.m) this.stormDraw(ctx, e);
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
