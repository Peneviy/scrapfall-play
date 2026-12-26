(function () {
  var F = Forest, X = F.V, TAU = Math.PI * 2, HALF = Math.PI / 2, cos = Math.cos, sin = Math.sin;
  F.lab = { brute: 'strider', charger: 'prism' };

  F.K.strider = { range: 215, reach: 205, stop: 60, tell: 0.85, lead: 0.35, r: 58, k: 1, rest: 0.5, cd: [3, 4.4], first: [0.6, 1.8], at: [2, 2, 3, 4], gap: 0.35, c: '#ff8a3a' };
  F.K.prism = { range: 330, tell: 0.7, len: 400, dash: 640, w: 30, T: 2, tw: 12, k: 0.35, gap: 0.65, cd: [3, 4.4], first: [0.8, 2.2], at: [1, 2, 2, 3], sep: 0.45, trails: [2, 3, 4, 5], c: '#ff4f8a' };
  F.K.jelly = { n: 3, R: 150, spin: 0.32, link: 330, idle: [1.8, 2.8], wait: 3, tell: 0.9, live: 1.4, w: 9, gap: 0.7, first: [0, 0], max: [3, 6, 6, 9], c: '#ff6ad5' };
  F.K.flock = { n: 6, alt: 70, low: 16, orbit: 235, spin: 1.15, step: 0.21, circle: [2, 3.2], tell: 0.7, lead: 0.25, over: 230, v: 470, gap: 0.085, w: 26, first: [0, 0], max: [6, 12, 12, 18], c: '#ffb03a' };
  F.K.manta = { alt: 120, orbit: 340, spin: 0.5, circle: [1.4, 2.4], v: 265, over: 260, n: 6, step: 66, lead: 0.7, fall: 0.55, r: 46, cd: [1.6, 2.6], first: [0.4, 1.4], max: [1, 2, 2, 3], c: '#ff9a3a' };

  F.foes.strider = { hp: 150, speed: 60, dmg: 15, r: 21, coins: 2.4, xp: 10, body: '#e9edf0', trim: '#3ff2dc', from: 1e9, w: 0, fo: 21, lab: 1, swim: 2, heavy: true, ranged: true, ru: 'Страж', en: 'Strider' };
  F.foes.prism = { hp: 76, speed: 82, dmg: 12, r: 16, coins: 1.5, xp: 6, body: '#8d6bff', trim: '#ff8ab8', from: 1e9, w: 0, fo: 22, lab: 1, swim: 2, ru: 'Призма', en: 'Prism' };
  F.foes.jelly = { hp: 52, speed: 96, dmg: 8, r: 15, coins: 1.1, xp: 5, body: '#e2f7ff', trim: '#ff6ad5', from: 130, w: 0, fo: 23, lab: 1, swim: 2, ru: 'Медуза', en: 'Jelly' };
  F.foes.flock = { hp: 17, speed: 200, dmg: 5, r: 10, coins: 0.25, xp: 1.2, body: '#f2f4f5', trim: '#ff9a3a', from: 80, w: 0, fo: 24, lab: 1, air: true, ru: 'Стая', en: 'Swarm drones' };
  F.foes.manta = { hp: 135, speed: 125, dmg: 13, r: 26, coins: 2.4, xp: 9, body: '#33415c', trim: '#7dffb0', from: 330, w: 0, fo: 25, lab: 1, air: true, ru: 'Манта', en: 'Manta' };
  ['strider', 'prism', 'jelly', 'flock', 'manta'].forEach(function (k) { F.n[k] = 0; });

  F.trails = [];
  F.bombs = [];
  F.groups = [];
  F.labClean = function () { Enemies.defs.hooker.swim = 2; this.tellT = {}; this.trails.length = this.bombs.length = this.groups.length = 0; };

  F.labBorn = function (e) {
    var K = this.K[e.type], p = Game.player, f, i, m, G;
    f = e.fly = { s: 0, t: K.circle ? U.rand(K.circle[0], K.circle[1]) : 0, cd: U.rand(K.first[0], K.first[1]), a: Math.atan2(e.y - p.y, e.x - p.x), dir: U.chance(0.5) ? 1 : -1, z: K.alt || 0,
      px: e.x, py: e.y, mk: null, tx: 0, ty: 0, x0: 0, y0: 0, L: 0, hit: false, tr: null, G: null, i: 0, B: null };
    if (e.def.air) e.air = 1;
    this.n[e.type]++;
    Enemies.firstSeen(e.type);
    if (!K.n || e.type === 'manta' || this.pairing) return;
    G = f.G = { L: [e], k: e.type, s: 0, t: K.circle ? f.t : U.rand(K.idle[0], K.idle[1]), a: f.a, dir: f.dir, cd: 0, x0: 0, y0: 0, len: 0 };
    this.groups.push(G);
    this.pairing = true;
    for (i = 1; i < K.n; i++) {
      m = Enemies.spawn(e.type, e.x + U.rand(-40, 40), e.y + U.rand(-40, 40), false, true);
      if (m) { m.fly.G = G; m.fly.i = i; m.fly.a = f.a; m.fly.dir = f.dir; G.L.push(m); }
    }
    this.pairing = false;
  };
  F.labLose = function (e, f) {
    if (f.mk) f.mk.t = 0;
    f.mk = null; f.s = 0; f.t = 0.5; f.z = this.K[e.type].alt || 0; f.B = null;
    if (f.tr) f.tr.on = 0; f.tr = null;
  };
  F.labKnock = function (e, f, x, y) {
    if (e.def.heavy || f.s === 2) return;
    var a = Math.atan2(e.y - y, e.x - x), k = e.type === 'manta' ? 18 : 34;
    e.x += cos(a) * k; e.y += sin(a) * k;
  };

  F.labStep = function (e, dt, d, dx, dy, sp) {
    var f = e.fly;
    if (!f) { e.vx = dx / d * sp; e.vy = dy / d * sp; return; }
    if (U.dist2(e.x, e.y, f.px, f.py) > 300 * 300) this.labLose(e, f);
    f.px = e.x; f.py = e.y; f.t -= dt; f.cd -= dt;
    this['step_' + e.type](e, f, dt, d, dx, dy, sp);
  };

  F.tellT = {};
  F.turn = function (k, gap) {
    var L = Game.enemies, n = 0, i, t = this.tellT[k] || 0, p = Game.player;
    if (Game.time >= t && Game.time < t + gap) return false;
    for (i = 0; i < L.length; i++) if (L[i].type === k && !L[i].dead && L[i].fly && L[i].fly.s === 1) n++;
    if (n >= this.K[k].at[this.belt(p.x, p.y)]) return false;
    this.tellT[k] = Game.time;
    return true;
  };

  F.step_strider = function (e, f, dt, d, dx, dy, sp) {
    var K = this.K.strider, p = this.see(), a, L, pr;
    if (f.s === 1) {
      e.vx = e.vy = 0; e.ang = U.turn(e.ang, f.a, 4 * dt);
      if (f.t > 0) return;
      f.s = 2; f.t = K.rest; f.mk = null; f.cd = U.rand(K.cd[0], K.cd[1]);
      FX.blast(f.tx, f.ty, K.r, K.c); FX.ring(f.tx, f.ty, 14, K.r * 1.15, '#fff0d8', 0.4, 5);
      FX.burst(f.tx, f.ty, 12, World.wet(f.tx, f.ty, 0) ? '#e8fbff' : '#b8a27a', 210, 0.45, 4); FX.shake(3); Snd.play('rockLand');
      pr = K.r + p.r * 0.5;
      if (p === Game.player && p.alive && U.dist2(f.tx, f.ty, p.x, p.y) < pr * pr) p.hurt(e.dmg * K.k * (1 - p.st.parry));
      return;
    }
    if (f.s === 2) { e.vx = e.vy = 0; if (f.t <= 0) f.s = 0; return; }
    if (d < K.stop) { e.vx = e.vy = 0; } else { e.vx = dx / d * sp; e.vy = dy / d * sp; }
    if (f.cd > 0 || d > K.range || !p.alive || !this.turn('strider', K.gap)) return;
    f.tx = p.x + this.vx * K.lead; f.ty = p.y + this.vy * K.lead;
    a = f.a = Math.atan2(f.ty - e.y, f.tx - e.x); L = U.dist(e.x, e.y, f.tx, f.ty);
    if (L > K.reach) { f.tx = e.x + cos(a) * K.reach; f.ty = e.y + sin(a) * K.reach; }
    f.s = 1; f.t = K.tell; e.vx = e.vy = 0;
    f.mk = Bosses.mark({ k: 'disc', x: f.tx, y: f.ty, r: K.r, t: K.tell, c: K.c, o: e });
    Snd.play('leapTell');
  };

  F.step_prism = function (e, f, dt, d, dx, dy, sp) {
    var K = this.K.prism, p = this.see(), a, L;
    if (f.s === 1) {
      e.vx = e.vy = 0; e.ang = f.a;
      if (f.t > 0) return;
      f.s = 2; f.t = f.L / K.dash; f.mk = null; f.hit = false;
      f.tr = { x0: e.x, y0: e.y, x1: e.x, y1: e.y, t: K.T, on: 1, dmg: e.dmg * K.k, cd: 0.25 }; this.trails.push(f.tr);
      Snd.play('dash');
      return;
    }
    if (f.s === 2) {
      e.vx = cos(f.a) * K.dash; e.vy = sin(f.a) * K.dash; e.ang = f.a; e.atkCd = Math.max(e.atkCd, 0.7);
      f.tr.x1 = e.x; f.tr.y1 = e.y;
      if (!f.hit && p === Game.player && p.alive && d < e.r + p.r + 4) { f.hit = true; f.tr.cd = K.gap; p.hurt(e.dmg * (1 - p.st.parry)); }
      if (f.t <= 0) { f.s = 0; f.tr.on = 0; f.tr = null; f.cd = U.rand(K.cd[0], K.cd[1]); }
      return;
    }
    a = Math.atan2(dy, dx) + sin(Game.time * 1.8 + e.phase) * (d > 120 ? 0.75 : 0.2);
    e.vx = cos(a) * sp; e.vy = sin(a) * sp;
    if (f.cd > 0 || d > K.range || !p.alive || this.trails.length >= K.trails[this.belt(p.x, p.y)] || !this.turn('prism', K.sep)) return;
    a = Math.atan2(p.y + this.vy * 0.25 - e.y, p.x + this.vx * 0.25 - e.x);
    L = K.len * this.hiT(e.x, e.y, e.x + cos(a) * K.len, e.y + sin(a) * K.len);
    if (L < d * 0.7) { f.cd = 0.5; return; }
    f.s = 1; f.t = K.tell; f.a = a; f.L = L; e.vx = e.vy = 0;
    f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: a, len: L, w: K.w, t: K.tell, c: K.c, o: e });
    Snd.play('threadTell');
  };

  F.step_jelly = function (e, f, dt, d, dx, dy, sp) {
    var K = this.K.jelly, p = this.see(), G = f.G, n = G ? G.L.length : 1, i = G ? G.L.indexOf(e) : 0, a, tx, ty, L, v;
    if (n < 2) { e.vx = dx / d * sp * 0.75; e.vy = dy / d * sp * 0.75; return; }
    a = G.a + i * TAU / n;
    tx = (G.s ? G.x0 : p.x) + cos(a) * K.R - e.x; ty = (G.s ? G.y0 : p.y) + sin(a) * K.R - e.y; L = Math.sqrt(tx * tx + ty * ty) || 1;
    v = Math.min(sp * (d > 420 ? 1.35 : 1), L * 2.2);
    e.vx = tx / L * v; e.vy = ty / L * v;
  };

  F.step_flock = function (e, f, dt, d, dx, dy, sp) {
    var K = this.K.flock, p = this.see(), G = f.G, i = G ? G.L.indexOf(e) : 0, a, tx, ty, L, v = sp * 1.7, q, w = 0;
    if (!G) { G = f.G = { L: [e], k: 'flock', s: 0, t: 1.5, a: f.a, dir: f.dir, cd: 0, x0: 0, y0: 0, len: 0 }; this.groups.push(G); }
    if (G.s === 0) {
      f.hit = false; a = G.a - G.dir * i * K.step; w = K.orbit + 20 * sin(Game.time * 2.2 + i * 0.9);
      tx = p.x + cos(a) * w; ty = p.y + sin(a) * w; f.z = U.lerp(f.z, K.alt, Math.min(1, 4 * dt));
    } else if (G.s === 1) { tx = G.x0 - cos(G.dA) * i * 22; ty = G.y0 - sin(G.dA) * i * 22; }
    else {
      q = (G.t - i * K.gap) * K.v; v = K.v * 1.25;
      if (q < 0) { tx = G.x0 - cos(G.dA) * i * 22; ty = G.y0 - sin(G.dA) * i * 22; }
      else {
        q = Math.min(q, G.len + 40); tx = G.x0 + cos(G.dA) * q; ty = G.y0 + sin(G.dA) * q;
        w = U.clamp(1 - Math.abs(q / G.len - G.mid) * 2.4, 0, 1); f.z = U.lerp(K.alt, K.low, w * w * (3 - 2 * w));
        if (!f.hit && p === Game.player && p.alive && f.z < 34 && d < e.r + p.r * 0.85) { f.hit = true; p.hurt(e.dmg * (1 - p.st.parry)); FX.spray(p.x, p.y, G.dA, 4, K.c, 160); }
      }
    }
    tx -= e.x; ty -= e.y; L = Math.sqrt(tx * tx + ty * ty) || 1; v = Math.min(v, L / Math.max(dt, 0.001));
    e.vx = tx / L * v; e.vy = ty / L * v;
    e.ang = G.s === 1 ? G.dA : (L > 3 ? Math.atan2(ty, tx) : e.ang);
  };

  F.step_manta = function (e, f, dt, d, dx, dy, sp) {
    var K = this.K.manta, p = this.see(), tx, ty, L, i, o, b;
    if (f.s === 1) {
      e.vx = cos(f.a) * K.v; e.vy = sin(f.a) * K.v; e.ang = f.a;
      if (f.t <= 0) { f.s = 0; f.a = Math.atan2(e.y - p.y, e.x - p.x); f.t = U.rand(K.circle[0], K.circle[1]); f.cd = U.rand(K.cd[0], K.cd[1]); }
      return;
    }
    this.orb(e, f, K.orbit, sp * 1.6, dt, K.spin);
    e.ang = U.turn(e.ang0 === undefined ? (e.ang0 = f.a) : e.ang0, Math.atan2(e.vy, e.vx), 3 * dt); e.ang0 = e.ang;
    if (f.t > 0 || f.cd > 0 || d > K.orbit * 1.35 || !p.alive) return;
    tx = p.x + this.vx * K.lead - e.x; ty = p.y + this.vy * K.lead - e.y; L = Math.sqrt(tx * tx + ty * ty) || 1;
    f.s = 1; f.a = e.ang0 = Math.atan2(ty, tx); f.t = (L + K.over) / K.v;
    o = Math.max(40, L - (K.n - 1) / 2 * K.step) - K.r;
    var ln = K.n * K.step - K.step + K.r * 2, mk = Bosses.mark({ k: 'line', x: e.x + cos(f.a) * o, y: e.y + sin(f.a) * o, a: f.a, len: ln, w: K.r * 2, t: (o + ln) / K.v + K.fall, c: K.c, o: e });
    for (i = 0; i < K.n; i++) {
      o = L + (i - (K.n - 1) / 2) * K.step; if (o < 40) continue;
      b = { o: e, x: e.x + cos(f.a) * o, y: e.y + sin(f.a) * o, t: o / K.v + K.fall, dmg: e.dmg, mk: mk };
      this.bombs.push(b);
    }
    Snd.play('hiveTell');
  };

  F.labTick = function (dt) {
    var p = Game.player, ok = p && p.alive, i, j, o, K, G, a, b, s = this.see();
    for (i = this.groups.length - 1; i >= 0; i--) {
      G = this.groups[i]; K = this.K[G.k];
      for (j = G.L.length - 1; j >= 0; j--) if (G.L[j].dead) G.L.splice(j, 1);
      if (!G.L.length) { this.groups.splice(i, 1); continue; }
      o = G.L[0]; G.cd -= dt;
      if (o.frz > 0 || o.zz) continue;
      if (G.k === 'jelly') {
        G.t -= dt; if (!G.s) G.a += K.spin * G.dir * dt;
        if (G.t <= 0) {
          if (G.s === 0) {
            if (G.L.length < 2 || U.dist2(o.x, o.y, s.x, s.y) > 420 * 420) { G.t = 0.4; G.w = 0; continue; }
            for (j = 0, a = 0; j < G.L.length; j++) a = Math.max(a, U.dist2(G.L[j].x, G.L[j].y, s.x + cos(G.a + j * TAU / G.L.length) * K.R, s.y + sin(G.a + j * TAU / G.L.length) * K.R));
            if (a > 80 * 80 && (G.w = (G.w || 0) + 0.2) < K.wait) { G.t = 0.2; continue; }
            G.w = 0;
            G.s = 1; G.t = K.tell; G.x0 = s.x; G.y0 = s.y; Snd.play('arcTell');
          } else if (G.s === 1) { G.s = 2; G.t = K.live; G.cd = 0; Snd.play('zapLive'); }
          else { G.s = 0; G.t = U.rand(K.idle[0], K.idle[1]); }
        }
        if (G.s === 2 && ok && G.cd <= 0) this.pairs(G, function (u, v) {
          var w = K.w + p.r * 0.5;
          if (G.cd <= 0 && F.segD2(p.x, p.y, u.x, u.y, v.x, v.y) < w * w) { G.cd = K.gap; p.hurt(u.dmg); FX.spray(p.x, p.y, Math.random() * TAU, 7, K.c, 190); Snd.play('rodZap'); }
        });
      } else {
        if (G.s === 2) { G.t += dt; if (G.t > G.len / K.v + G.L.length * K.gap + 0.1) { G.s = 0; G.t = U.rand(K.circle[0], K.circle[1]); G.a = Math.atan2(o.y - s.y, o.x - s.x); G.dir = -G.dir; } continue; }
        G.t -= dt;
        if (G.s === 0) {
          G.a += K.spin * G.dir * dt;
          if (G.t > 0 || !ok || U.dist2(o.x, o.y, s.x, s.y) > Math.pow(K.orbit * 1.5, 2)) continue;
          a = s.x + this.vx * K.lead - o.x; b = s.y + this.vy * K.lead - o.y;
          G.dA = Math.atan2(b, a); a = Math.sqrt(a * a + b * b); G.len = a + K.over; G.mid = a / G.len; G.x0 = o.x; G.y0 = o.y; G.s = 1; G.t = K.tell;
          G.mk = Bosses.mark({ k: 'line', x: o.x, y: o.y, a: G.dA, len: G.len, w: K.w, t: K.tell, c: K.c, o: o }); Snd.play('swarm');
        } else if (G.t <= 0) { G.s = 2; G.t = 0; Snd.play('dash'); }
      }
    }
    K = this.K.prism;
    for (i = this.trails.length - 1; i >= 0; i--) {
      o = this.trails[i]; o.cd -= dt;
      if (!o.on && (o.t -= dt) <= 0) { this.trails.splice(i, 1); continue; }
      a = K.tw + p.r * 0.45;
      if (ok && o.cd <= 0 && o.t > 0.25 && this.segD2(p.x, p.y, o.x0, o.y0, o.x1, o.y1) < a * a) { o.cd = K.gap; p.hurt(o.dmg); FX.spray(p.x, p.y, Math.random() * TAU, 5, K.c, 150); }
    }
    K = this.K.manta;
    for (i = this.bombs.length - 1; i >= 0; i--) {
      o = this.bombs[i]; o.t -= dt;
      if (o.t > K.fall && (o.o.dead || o.o.fly.s !== 1)) { o.mk.t = 0; this.bombs.splice(i, 1); continue; }
      if (o.t > 0) continue;
      this.bombs.splice(i, 1);
      FX.blast(o.x, o.y, K.r, K.c); FX.ring(o.x, o.y, 10, K.r, '#fff0d0', 0.35, 4); FX.shake(2); Snd.play('rockLand');
      a = K.r + p.r * 0.5;
      if (ok && U.dist2(o.x, o.y, p.x, p.y) < a * a) p.hurt(o.dmg * (1 - p.st.parry));
    }
  };
  F.pairs = function (G, fn) {
    var L = G.L, n = L.length, q = this.K.jelly.link, i, u, v;
    if (n < 2) return;
    for (i = 0; i < (n === 2 ? 1 : n); i++) { u = L[i]; v = L[(i + 1) % n]; if (!u.dead && !v.dead && !(u.toss > 0) && !(v.toss > 0) && U.dist2(u.x, u.y, v.x, v.y) < q * q) fn(u, v, i); }
  };

  F.labDraw = function (ctx) {
    var T = this.trails, i, o, K = this.K, t = Game.time, G, L = Game.enemies, a;
    ctx.save(); ctx.lineCap = 'round';
    for (i = 0; i < T.length; i++) { o = T[i]; ctx.globalAlpha = Math.min(1, o.t * 1.5) * 0.75; ctx.strokeStyle = K.prism.c; ctx.lineWidth = K.prism.tw * 1.6; ctx.beginPath(); ctx.moveTo(o.x0, o.y0); ctx.lineTo(o.x1, o.y1); ctx.stroke(); ctx.strokeStyle = '#ffe2ee'; ctx.lineWidth = 4; ctx.stroke(); }
    for (i = 0; i < this.groups.length; i++) {
      G = this.groups[i]; if (G.k !== 'jelly' || !G.s) continue;
      ctx.strokeStyle = K.jelly.c; ctx.globalAlpha = G.s === 1 ? 0.35 : 0.95; ctx.lineWidth = G.s === 1 ? 2 : 6;
      this.pairs(G, function (u, v) { ctx.beginPath(); ctx.moveTo(u.x, u.y); for (var j = 1; j < 6; j++) ctx.lineTo(U.lerp(u.x, v.x, j / 6) + sin(t * 50 + j * 2) * 6, U.lerp(u.y, v.y, j / 6) + cos(t * 43 + j) * 6); ctx.lineTo(v.x, v.y); ctx.stroke(); });
    }
    ctx.globalAlpha = 1; ctx.fillStyle = '#2a2f38';
    for (i = 0; i < this.bombs.length; i++) { o = this.bombs[i]; a = o.t / K.manta.fall; if (a < 1) { ctx.beginPath(); ctx.arc(o.x, o.y - a * 70, 7, 0, TAU); ctx.fill(); } }
    ctx.strokeStyle = '#cfd6da'; ctx.lineWidth = 4;
    for (i = 0; i < L.length; i++) {
      o = L[i]; if (o.dead || o.type !== 'strider' || !o.fly) continue;
      for (var j = 0; j < 3; j++) { a = o.ang + 0.5 + j * TAU / 3; ctx.beginPath(); ctx.moveTo(o.x + cos(a) * o.r, o.y + sin(a) * o.r); if (o.fly.s === 1 && j === 0) ctx.lineTo(o.fly.tx, o.fly.ty); else ctx.lineTo(o.x + cos(a) * o.r * 2.1, o.y + sin(a) * o.r * 2.1); ctx.stroke(); }
    }
    ctx.restore();
  };

  X.labBatches = function (V, add) {
    var B = View3D.Batch, self = this, M = Models;
    var mk = function (g, n, glow) { var b = add(new B(g.geo, V.matLit, n, true)); b.mesh.castShadow = true; b.mesh.renderOrder = 2; if (g.glow) add(new B(g.glow, V.matGlow, n, false, b)).mesh.renderOrder = 2; return b; };
    var P = this.lab = {};
    P.leg = mk(M.build(function (raw) { var a = self.kit(raw); a.cx(6, 0.5, 0.36, 1, '#dfe5e8', 0, 0, 0, 3); a.cx(6, 0.56, 0.52, 0.22, '#8d99a3', -0.12, 0, 0, 0); }), 340);
    P.joint = mk(M.build(function (raw) { raw(new THREE.IcosahedronGeometry(1, 0), '#3b434c', 0, 0, 0); }), 200);
    P.foot = mk(M.build(function (raw) { var a = self.kit(raw); a.cy(6, 1, 0.45, 0.8, '#59646e', 0, 0.4, 0, 1); a.g(new THREE.TorusGeometry(0.8, 0.12, 3, 8), '#3ff2dc', 0, 0.5, 0, HALF); }), 60);
    P.petal = mk(this.petalM(), 60);
    P.wing = mk(this.wingM(), 16);
  };
  X.LAB = { strider: 'striderM', prism: 'prismM', jelly: 'jellyM', flock: 'flockM', manta: 'mantaM' };

  X.striderM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, G = '#59646e', D = '#23282e', T = d.trim, i, an, y = 1.75;
      a(M.S(0.82, 12, 9), W, 0, y, 0, 0, 0, 0, 1, 0.94, 1);
      a(M.T(0.8, 0.075, 4, 16), G, 0, y - 0.04, 0, HALF);
      a.cx(10, 0.5, 0.44, 0.16, D, 0.66, y + 0.12, 0, 0, 0, 0.14);
      a.g(M.S(0.36, 10, 6), T, 0.69, y + 0.13, 0, 0, 0, 0.14, 0.45, 1, 1);
      a.g(M.S(0.13, 6, 4), '#f2fffc', 0.84, y + 0.2, 0.05);
      a.cy(8, 0.34, 0.26, 0.12, G, -0.08, y + 0.76, 0, 1); a.g(M.T(0.3, 0.035, 3, 10), T, -0.08, y + 0.8, 0, HALF);
      for (i = 0; i < 3; i++) { an = 0.5 + i * TAU / 3; a(M.B(0.42, 0.34, 0.4), G, cos(an) * 0.72, y - 0.24, sin(an) * 0.72, 0, -an); }
      a.cy(6, 0.3, 0.16, 0.34, D, 0, y - 0.86, 0, 0); a.g(M.S(0.15, 6, 4), T, 0, y - 1.0, 0);
      a.ant(-0.34, y + 0.7, -0.22, 0.8, 0.25, '#f4f7f8'); a.ant(-0.34, y + 0.7, 0.22, 0.55, 0.25, '#f4f7f8');
      a.num('#59646e', -0.36, y + 0.74, 0, 2);
    });
  };
  X.prismM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), P = d.body, T = d.trim, W = '#eef1f4', s, y = 1.1;
      a(M.K(0.56, 1.5, 5), P, 0.72, y, 0, 0, 0, -HALF); a(M.K(0.56, 0.9, 5), M.shade(P, 0.75), -0.48, y, 0, 0, 0, HALF);
      a.g(M.K(0.3, 0.7, 5), T, 1.18, y, 0, 0, 0, -HALF); a.g(M.S(0.2, 6, 4), '#ffd9ea', -0.98, y, 0);
      a(M.T(0.8, 0.075, 4, 12), W, -0.02, y, 0, 0, HALF);
      for (s = -1; s <= 1; s += 2) {
        a.seg(0.08, 0.05, 4, W, -0.05, y, s * 0.78, -1.0, y + 0.1, s * 1.05); a.g(M.O(0.17), T, -1.05, y + 0.1, s * 1.07);
        a(M.K(0.17, 0.7, 4), M.shade(P, 1.35), 0.2, y + s * 0.72, 0, 0, 0, s > 0 ? -0.7 : -2.44);
      }
    });
  };
  X.jellyM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, T = d.trim, i, an, y = 1.5;
      a(new THREE.SphereGeometry(0.98, 12, 5, 0, TAU, 0, HALF), W, 0, y, 0, 0, 0, 0, 1, 0.86, 1);
      a(new THREE.CylinderGeometry(0.98, 0.7, 0.24, 12, 1, true), '#a9d6ea', 0, y - 0.12, 0);
      a.g(M.T(0.98, 0.07, 3, 14), T, 0, y, 0, HALF);
      for (i = 0; i < 6; i++) { an = i * TAU / 6 + 0.3; a.g(M.S(0.12, 5, 3), T, cos(an) * 0.66, y + 0.62, sin(an) * 0.66); }
      a.g(M.S(0.24, 7, 4), '#ffd0ef', 0, y + 0.8, 0, 0, 0, 0, 1, 0.55, 1);
      a.cy(8, 0.42, 0.62, 0.3, '#ff9fe2', 0, y - 0.28, 0, 2, 'glow');
    });
  };
  X.flockM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, T = d.trim, s;
      a.s([[1.25, 0], [0.1, 0.4], [-0.7, 0.26], [-0.7, -0.26], [0.1, -0.4]], [[0.6, 0], [0, 0.16], [-0.6, 0.12], [-0.6, -0.12], [0, -0.16]], 0.46, W, 0, 0, 0);
      for (s = -1; s <= 1; s += 2) { a.s([[0.35, s * 0.3], [-0.55, s * 1.25], [-0.9, s * 1.2], [-0.55, s * 0.24]], 0, 0.1, '#59646e', 0, 0.02, 0); a.s([[-0.2, s * 0.88], [-0.55, s * 1.27], [-0.92, s * 1.22], [-0.7, s * 0.84]], 0, 0.13, T, 0, 0.02, 0); }
      a.g(M.B(0.12, 0.2, 0.36), T, -0.78, 0, 0); a.g(M.B(0.2, 0.1, 0.16), '#3ff2dc', 0.42, 0.18, 0);
    });
  };
  X.mantaM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, T = d.trim, s, i;
      a.s([[1.15, 0.18], [0.3, 0.5], [-0.85, 0.3], [-0.85, -0.3], [0.3, -0.5], [1.15, -0.18]], [[0.7, 0.1], [0.15, 0.28], [-0.7, 0.16], [-0.7, -0.16], [0.15, -0.28], [0.7, -0.1]], 0.42, b, 0, 0, 0);
      a.s([[0.55, 0.09], [0.05, 0.2], [-0.6, 0.1], [-0.6, -0.1], [0.05, -0.2], [0.55, -0.09]], 0, 0.06, '#8fa3b3', 0, 0.23, 0, 1);
      for (s = -1; s <= 1; s += 2) { a.seg(0.1, 0.04, 4, b, 1.0, 0, s * 0.24, 1.5, -0.04, s * 0.32); a.g(M.S(0.09, 5, 3), T, 0.86, 0.12, s * 0.22); }
      a.seg(0.09, 0.02, 4, '#59646e', -0.8, 0, 0, -2.0, 0.05, 0); a.g(M.O(0.1), T, -2.0, 0.05, 0);
      for (i = 0; i < 3; i++) a.g(M.B(0.12, 0.06, 0.2 - i * 0.04), '#ff9a3a', 0.1 - i * 0.26, -0.22, 0);
    });
  };
  X.wingM = function () {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = '#3f5070';
      a.s([[0.62, 0], [0.2, 0.9], [-0.42, 1.75], [-0.5, 0.95], [-0.72, 0]], [[0.6, 0], [0.18, 0.9], [-0.42, 1.75], [-0.48, 0.95], [-0.7, 0]], 0.12, b, 0, 0, 0);
      a.s([[0.38, 0.1], [0.1, 0.84], [0.02, 0.8], [0.24, 0.1]], 0, 0.15, '#7dffb0', 0, 0, 0, 0, 'glow');
      a.s([[-0.18, 0.12], [-0.26, 0.9], [-0.34, 0.86], [-0.32, 0.12]], 0, 0.15, '#aebcc8', 0, 0, 0);
    });
  };
  X.petalM = function () {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a.s([[0, -0.26], [0.55, -0.44], [1.1, -0.26], [1.36, 0], [1.1, 0.26], [0.55, 0.44], [0, 0.26]], 0, 0.1, '#f0685a', 0, 0, 0);
      a.s([[0.08, -0.18], [0.55, -0.32], [1.02, -0.18], [1.2, 0], [1.02, 0.18], [0.55, 0.32], [0.08, 0.18]], 0, 0.05, '#ffe6d2', 0, 0.065, 0);
      a.s([[0.1, -0.035], [1.12, 0], [0.1, 0.035]], 0, 0.04, '#ffd23a', 0, 0.1, 0, 0, 'glow');
    });
  };

  X.labLegs = function (V, e, r, t, o, hit) {
    var P = this.lab, L = e.lg, dt, i, l, a, c, s, rx, ry, hx, hy, hh = o.hh * r, h, kx, ky, kh, q, best = -1, bd = 1e9, busy = 0;
    if (!P) return;
    if (!L || U.dist2(L.x, L.y, e.x, e.y) > 200 * 200) { L = e.lg = { x: e.x, y: e.y, t: t, F: [] }; for (i = 0; i < o.n; i++) { a = e.ang + o.off + i * TAU / o.n; L.F.push({ x: e.x + cos(a) * o.foot * r, y: e.y + sin(a) * o.foot * r, k: 1, x0: 0, y0: 0, x1: 0, y1: 0 }); } }
    dt = U.clamp(t - L.t, 0, 0.05); L.t = t; L.x = e.x; L.y = e.y;
    if (hit) for (i = 0; i < o.n; i++) { a = U.dist2(L.F[i].x, L.F[i].y, hit.x, hit.y); if (a < bd) { bd = a; best = i; } }
    if (hit && L.b === undefined) L.b = best; else if (!hit) L.b = undefined;
    for (i = 0; i < o.n; i++) if (L.F[i].k < 1) busy++;
    for (i = 0; i < o.n; i++) {
      l = L.F[i]; a = e.ang + o.off + i * TAU / o.n; c = cos(a); s = sin(a);
      rx = e.x + c * o.foot * r + e.vx * 0.16; ry = e.y + s * o.foot * r + e.vy * 0.16; h = 0;
      if (hit && i === L.b) {
        q = hit.k; l.k = 1; a = Math.min(1, q * 2.2);
        if (l.hx === undefined) { l.hx = l.x; l.hy = l.y; }
        l.x = U.lerp(l.hx, hit.x, a * a * (3 - 2 * a)); l.y = U.lerp(l.hy, hit.y, a * a * (3 - 2 * a));
        h = q < 0.86 ? r * 2.3 * sin(Math.min(1, q * 1.7) * HALF) : r * 2.3 * (1 - q) / 0.14;
      } else {
        l.hx = undefined;
        if (l.k >= 1 && busy < o.n / 2 && U.dist2(l.x, l.y, rx, ry) > o.step * o.step * r * r) { l.k = 0; l.x0 = l.x; l.y0 = l.y; busy++; }
        if (l.k < 1) { l.k = Math.min(1, l.k + dt / 0.2); q = l.k * l.k * (3 - 2 * l.k); l.x = U.lerp(l.x0, rx, q); l.y = U.lerp(l.y0, ry, q); h = sin(l.k * Math.PI) * r * 0.55; }
      }
      h += 0.12 * r; hx = e.x + c * o.hip * r; hy = e.y + s * o.hip * r;
      kx = (hx + l.x) / 2 + c * o.out * r; ky = (hy + l.y) / 2 + s * o.out * r; kh = Math.max(hh, h) + o.knee * r;
      q = P.leg.putSeg(hx, hh, hy, kx, kh, ky, o.w * r, o.w * r); if (q < 0) return; P.leg.tint(q, o.col || this.labW, e.flash > 0 ? 6 : 1);
      q = P.leg.putSeg(kx, kh, ky, l.x, h, l.y, o.w * r * 0.8, o.w * r * 0.8); if (q >= 0) P.leg.tint(q, o.col || this.labW, e.flash > 0 ? 6 : 1);
      a = o.w * r * 0.62; P.joint.put(kx, kh, ky, t, a, a, a);
      if (o.big) { a = r * 0.24; P.foot.put(l.x, Math.max(0, h - 0.12 * r), l.y, 0, a, a, a); q = V.shadows.put(l.x, 0.7, l.y, 0, a * 1.7, 1, a * 1.7); if (q >= 0) V.shadows.disc(q, null, 0, 1.1, 1, 0.45); }
    }
  };
  var LEGS = {
    strider: { n: 3, off: 0.5, hip: 0.75, hh: 1.5, foot: 1.95, knee: 0.75, out: 0.35, w: 0.3, step: 0.95, big: 1 },
    bunker: { n: 6, off: TAU / 12, hip: 0.82, hh: 0.62, foot: 1.55, knee: 0.55, out: 0.12, w: 0.25, step: 0.6 },
    howitzer: { n: 4, off: TAU / 8, hip: 0.5, hh: 0.45, foot: 1.15, knee: 0.4, out: 0.1, w: 0.22, step: 0.55 }
  };
  X.labLegsOf = function (V, e, r, t, hit) { this.labLegs(V, e, r, t, LEGS[e.type], hit); };

  X.labFoe = function (V, e, b, k, r, t) {
    var f = e.fly, P = this.lab, K = F.K[e.type], h, q, i, j, g, C = this.labC || (this.labC = {}), c = C[e.type] || (C[e.type] = Models.color(K.c)), a, x, y;
    if (!f || !P) return;
    if (this['foe_' + e.type]) return this['foe_' + e.type](V, e, b, k, r, t);
    if (e.type === 'strider') {
      g = f.s === 1 ? U.clamp(1 - f.t / K.tell, 0, 1) : 0;
      this.labLegsOf(V, e, r, t, f.s === 1 ? { x: f.tx, y: f.ty, k: g } : null);
      V.halo(e.x + cos(e.ang) * r * 0.85, r * 1.9, e.y + sin(e.ang) * r * 0.85, r * (0.7 + 0.5 * g), g > 0 ? c : (this.cTq || (this.cTq = Models.color('#3ff2dc'))), 0.45 + 0.5 * g);
      return;
    }
    if (e.type === 'prism') {
      g = f.s === 1 ? U.clamp(1 - f.t / K.tell, 0, 1) : (f.s === 2 ? 1 : 0);
      if (g > 0 && !(e.flash > 0)) b.tint(k, c, 1 + 0.9 * g);
      V.halo(e.x, r * 1.2, e.y, r * (1.3 + 0.9 * g), c, 0.3 + 0.55 * g);
      return;
    }
    if (e.type === 'jelly') {
      h = r * 1.35 + this.gait(e, t).y * r;
      for (i = 0; i < 5; i++) {
        a = e.phase + i * TAU / 5; x = e.x + cos(a) * r * 0.5; y = e.y + sin(a) * r * 0.5; g = h;
        for (j = 1; j < 4; j++) {
          var x1 = e.x + cos(a) * r * (0.5 + j * 0.05) - e.vx * 0.05 * j + sin(t * 3 + i * 1.7 - j * 0.9) * r * 0.12 * j, y1 = e.y + sin(a) * r * (0.5 + j * 0.05) - e.vy * 0.05 * j + cos(t * 2.7 + i - j * 0.9) * r * 0.12 * j, h1 = h - j * r * 0.4;
          q = P.leg.putSeg(x, g, y, x1, h1, y1, r * (0.17 - j * 0.03), r * (0.17 - j * 0.03)); if (q >= 0) P.leg.tint(q, c, 1.5);
          x = x1; y = y1; g = h1;
        }
      }
      V.halo(e.x, h + r * 0.3, e.y, r * 1.7, c, (f.G && f.G.s ? 0.6 : 0.3) + 0.1 * sin(t * 3 + e.phase));
      return;
    }
    h = this.alt(e, t); if (this.wire) this.wire.put(e.x, 0.5, e.y, 0, 1.4, Math.max(1, h - r * 0.4), 1.4);
    if (e.type === 'flock') {
      g = f.G && f.G.s === 2 ? 1 : 0; a = r * (g ? 7 : 3.2); x = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
      if (x > 30) { q = V.lines.line(e.x - e.vx / x * r, e.y - e.vy / x * r, e.x - e.vx / x * (r + a), e.y - e.vy / x * (r + a), r * 0.6, h); V.lines.strip(q, c, a, -a * 0.9, 1, 0.45 + 0.4 * g); }
      if (g || (f.G && f.G.s === 1)) V.halo(e.x, h, e.y, r * 1.6, c, 0.7);
      return;
    }
    a = f.s === 1 ? 0.12 + 0.1 * sin(t * 6 + e.phase) : 0.1 + 0.42 * sin(t * 2.6 + e.phase); g = this.labW || (this.labW = Models.color('#ffffff'));
    for (i = 0; i < 2; i++) {
      q = P.wing.putR(e.x - sin(e.ang) * (i ? -1 : 1) * r * 0.3, h, e.y + cos(e.ang) * (i ? -1 : 1) * r * 0.3, i ? Math.PI + a : -a, -e.ang, 0, r);
      if (q >= 0) P.wing.tint(q, g, e.flash > 0 ? 6 : 1);
    }
    if (f.s === 1) V.halo(e.x, h - r * 0.3, e.y, r * 1.5, c, 0.5 + 0.25 * sin(t * 16));
  };
  X.labPetals = function (V, e, r, t) {
    var P = this.lab, f = e.fly, i, a, q, y = this.gait(e, t).y * r; if (!P || !f) return;
    f.op = U.lerp(f.op || 0, f.s === 1 ? 1 : (f.cd < 0.7 ? 0.35 : 0), 0.14);
    this.labLegsOf(V, e, r, t);
    for (i = 0; i < 6; i++) {
      a = e.ang + i * TAU / 6 + 0.2;
      q = P.petal.putR(e.x + cos(a) * r * 0.52, r * 0.86 + y, e.y + sin(a) * r * 0.52, 0, -a, 1.32 - 1.0 * f.op + 0.03 * sin(t * 2 + i), r * 0.92);
      if (q >= 0) P.petal.tint(q, this.labW || (this.labW = Models.color('#ffffff')), e.flash > 0 ? 6 : 1);
    }
    if (f.op > 0.4) V.halo(e.x, r * 1.6, e.y, r * 1.6 * f.op, V.markCol(F.K.howitzer.c), 0.6 * f.op);
  };

  X.labFx = function (V) {
    var T = F.trails, t = Game.time, i, j, o, q, k, a, L, c, W = this.labW || (this.labW = Models.color('#ffffff')), G, P = this.lab, K = F.K;
    if (!P) return;
    c = V.markCol(K.prism.c);
    for (i = 0; i < T.length; i++) {
      o = T[i]; L = U.dist(o.x0, o.y0, o.x1, o.y1); if (L < 4) continue; k = Math.min(1, o.t * 1.4);
      q = V.lines.line(o.x0, o.y0, o.x1, o.y1, K.prism.tw * 2.3, 1.7); V.lines.strip(q, c, L, -L * 0.12, 2, 0.5 * k);
      q = V.strips.line(o.x0, o.y0, o.x1, o.y1, K.prism.tw * (0.9 + 0.2 * sin(t * 22 + i)), 3); V.strips.strip(q, c, L, -L * 0.1, 2, k);
      q = V.lines.line(o.x0, o.y0, o.x1, o.y1, 3.5, 5); V.lines.strip(q, W, L, -L * 0.1, 2, 0.8 * k);
      for (j = 0; j < 4; j++) { a = (t * 0.9 + j * 0.27) % 1; V.halo(U.lerp(o.x0, o.x1, (j + 0.5) / 4), 4 + a * 34, U.lerp(o.y0, o.y1, (j + 0.5) / 4), 9 * (1 - a) + 3, c, 0.6 * (1 - a) * k); }
    }
    c = V.markCol(K.jelly.c);
    for (i = 0; i < F.groups.length; i++) {
      G = F.groups[i]; if (G.k !== 'jelly' || !G.s) continue;
      F.pairs(G, function (u, v, n) {
        var live = G.s === 2, N = 9, px = u.x, py = u.y, ph = u.r * 1.5, x, y, h, e, D = U.dist(u.x, u.y, v.x, v.y), nx = -(v.y - u.y) / (D || 1), ny = (v.x - u.x) / (D || 1), g = live ? 1 : 0.35 + 0.35 * (sin(t * 34) > 0 ? 1 : 0), z = Math.floor(t * 26);
        q = V.lines.line(u.x, u.y, v.x, v.y, live ? K.jelly.w * 2.4 : 5, 1.8); V.lines.strip(q, c, D, 0, 0, live ? 0.42 : 0.3 * g);
        for (j = 1; j <= N; j++) {
          e = j / N; a = j === N ? 0 : (((z * 37 + j * 71 + n * 13) % 17) / 8.5 - 1) * (live ? 13 : 6);
          x = U.lerp(u.x, v.x, e) + nx * a; y = U.lerp(u.y, v.y, e) + ny * a; h = u.r * 1.5 + (((z * 53 + j * 29) % 13) / 6.5 - 1) * (j === N ? 0 : 7);
          q = V.strips.putSeg(px, ph, py, x, h, y, live ? 5 : 2.4); V.strips.strip(q, c, 30, 0, 0, live ? 1 : g * 0.7);
          if (live) { q = V.lines.putSeg(px, ph - 0.5, py, x, h - 0.5, y, 13); V.lines.strip(q, c, 30, 0, 0, 0.7); }
          px = x; py = y; ph = h;
        }
      });
    }
    c = V.markCol(K.manta.c);
    for (i = 0; i < F.bombs.length; i++) {
      o = F.bombs[i]; k = o.t / K.manta.fall; if (k >= 1) continue;
      a = 8 + K.manta.alt * k * k; q = P.joint.put(o.x, a, o.y, t * 5, 8, 9, 8);
      V.halo(o.x, a + 9, o.y, 15, c, 0.8);
    }
  };
})();
