(function () {
  var F = Forest, TAU = Math.PI * 2, HALF = Math.PI / 2, cos = Math.cos, sin = Math.sin;

  var K = {
    c: '#ff4a32', safe: '#8dffe0', holo: '#7df6ea', gold: '#ffd27d', dust: '#a89c86', amber: '#ffb050',
    ring: 540, near: 100, jump: 330, pad: 90, n: 60, w: 58, grow: 1.7, fall: 1.4, body: 96, cover: { R: 412, s: 62 },
    shield: 0.6, open: 1.6, win: 3.5, heat: 0.03, tell: 1.6, tell2: 1.15, first: 2.2, rest: [2.6, 3.2], rest2: [2.2, 2.8], lost: 0.6,
    rk: { safe: 205, sp: 250, fall: 0.36, dmg: 0.82, cap: 0.26 },
    ram: { R: 330, orb: 214, T: 2.8, dmg: 1.4, cap: 0.42 },
    col: { hw: 76, r: 34, sp: 340, n: 4, gap: 98, dmg: 1.15, cap: 0.36 },
    air: { hw: 62, step: 250, sp: 900, lag: 130, dmg: 0.85, cap: 0.27 },
    gun: { every: 1.4, n: 5, n2: 6, arc: 0.72, arc2: 0.9, sp: 250, k: 0.17, turn: 2.4 },
    ret: { first: 4, every: 8, every2: 6.5, n: 2, max: 4, max2: 5, types: ['patrol', 'recon', 'patrol', 'runner', 'patrol', 'recon'], air: 2 },
    fin: { life: 13, beams: 7 }
  };
  var TN = ['hqAtk', 'hqGo', 'hqFix'], TC = ['#ff8a5a', '#ffe27a', '#8dff9a'];

  var B = null, A = null, TR = null;
  function clean() { B = null; A = F.stH = null; TR = null; }
  function lerpTo(v, to, dt, k) { return v + (to - v) * Math.min(1, dt * k); }

  function lair(pos, p) {
    var L = CFG.boss.lair, b = World.block, R = F.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i, j, Q = [];
    for (i = 0; i < R.length; i++) Q = Q.concat(F.basesOf(R[i]));
    for (i = 0; i < R.length; i++) {
      var g = R[i].glade;
      if (!g) continue;
      var d = U.dist(p.x, p.y, g.x, g.y), s = Math.abs(d - (L.dMin + L.dMax) / 2);
      if (d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
      for (j = 0; j < Q.length; j++) if (U.dist(g.x, g.y, Q[j].x, Q[j].y) < K.ring + Q[j].R) { s += 600; break; }
      if (s < bs) { bs = s; best = g; }
    }
    return best ? { x: best.x, y: best.y } : F.offBase(pos);
  }
  function begin(e) {
    var p = Game.player, d = U.dist(e.x, e.y, p.x, p.y), x0 = e.x, y0 = e.y, a, i;
    if (d > K.ring - K.near) {
      a = Input.move.x || Input.move.y ? F.hd : U.angleTo(p.x, p.y, e.x, e.y);
      e.x = p.x + cos(a) * K.jump; e.y = p.y + sin(a) * K.jump;
    }
    e.anchorX = e.tcx = e.x; e.anchorY = e.tcy = e.y;
    F.moClear(e.x, e.y, K.ring + K.pad, 0);
    A = F.stH = { e: e, x: e.x, y: e.y, ring: K.ring, R: K.ring, Rx: K.ring, st: 1, walls: [], gate: [], gateA: 0, boxes: [], boss: e, segs: [], up: 0, t: 0, end: false, die: 0,
      o: null, q: [], bag: [], last: -1, cl: 0, tot: 0, S: [], rT: 0, gT: K.ret.first, gN: 0, gates: [0, 0, 0, 0], gw: [0, 0, 0, 0], gf: [0, 0, 0, 0], gz: 0, gt: 1.5,
      x0: x0 - e.x, y0: y0 - e.y, face: e.ang || 0, fv: 0, trk: 0, door: 0, rack: 0, blade: 0, rad: 1, ta: 0, ra: 0, rec: 0, hot: 0, jet: 0, sq: 0, sv: 0, inn: 1, wT: 0 };
    A.rk = []; A.moved = Math.abs(A.x0) + Math.abs(A.y0) > 5;
    for (i = 0; i < K.n; i++) { a = (i + 0.5) / K.n * TAU; A.segs.push({ x: A.x + cos(a) * K.ring - K.w / 2, y: A.y + sin(a) * K.ring - K.w / 2, w: K.w, h: K.w, kind: 'tproot', inst: true }); }
    for (i = 0; i < 4; i++) { a = (i + 0.5) * HALF; A.segs.push({ x: A.x + cos(a) * K.cover.R - K.cover.s / 2, y: A.y + sin(a) * K.cover.R - K.cover.s / 2, w: K.cover.s, h: K.cover.s, kind: 'tproot', inst: true }); }
    World.shut = A; e.arena = A;
    keep(true);
    FX.shake(12); Snd.play('alarm');
  }
  function keep(all) {
    var p = Game.player, L = Game.enemies, i, d = U.dist(p.x, p.y, A.x, A.y), lim = K.ring - K.w / 2 - 4;
    if (!all && d > lim - p.r - 4) {
      var ga = Math.atan2(p.y - A.y, p.x - A.x), gi = ((Math.round(ga / HALF) % 4) + 4) % 4;
      if (A.gates[gi] > 0.2 && Math.abs(Math.sin(ga - gi * HALF)) * K.ring < 90 && A.gz <= 0) { A.gz = 0.35; A.gf[gi] = 1; FX.burst(A.x + cos(ga) * (K.ring - 14), A.y + sin(ga) * (K.ring - 14), 9, '#ff8a6a', 190, 0.35, 4); Snd.play('zap'); }
    }
    if (d > lim - p.r + 14 || (all && d > lim - p.r)) { var a = Math.atan2(p.y - A.y, p.x - A.x); p.x = A.x + cos(a) * (lim - p.r - 6); p.y = A.y + sin(a) * (lim - p.r - 6); F.lx = p.x; F.ly = p.y; }
    if (!all) return;
    for (i = 0; i < L.length; i++) {
      var o = L[i];
      if (o.dead || o.boss || o.air) continue;
      d = U.dist(o.x, o.y, A.x, A.y) || 1;
      if (Math.abs(d - K.ring) > K.w * 0.7 + o.r) continue;
      var r = d < K.ring ? K.ring - K.w * 0.75 - o.r : K.ring + K.w * 0.75 + o.r;
      o.x = A.x + (o.x - A.x) / d * r; o.y = A.y + (o.y - A.y) / d * r;
    }
  }
  function finish() {
    var e = A.e;
    A.o = null; A.q = []; A.rk.length = 0; A.end = true; A.t = 0; A.die = 0; A.wx = e.x; A.wy = e.y;
    if (A.st < 2) World.arenaBreak(A);
    if (e.arena === A) e.arena = null;
  }

  function sd(o, x, y) {
    var dx = x - A.x, dy = y - A.y, q;
    if (o.k === 0) return Math.sqrt(dx * dx + dy * dy) - K.rk.safe;
    if (o.k === 1) return K.ram.R - Math.sqrt(dx * dx + dy * dy);
    q = dy * cos(o.a) - dx * sin(o.a);
    if (o.k === 2) return K.col.hw - Math.abs(q);
    q -= o.off; q -= Math.round(q / K.air.step) * K.air.step;
    return K.air.hw - Math.abs(q);
  }
  F.hqSd = function (x, y) { return A && A.o ? sd(A.o, x, y) : -99; };
  function pick() {
    if (!A.bag.length) { A.bag = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; }); if (A.bag[3] === A.last) A.bag.unshift(A.bag.pop()); }
    return (A.last = A.bag.pop());
  }
  function order(k, tell) {
    var p = F.see(), dx = p.x - A.x, dy = p.y - A.y, o = A.o = { k: k, st: 1, t: tell, T: tell, a: 0, off: 0, f: 0, hit: false, on: true, dir: Math.random() < 0.5 ? 1 : -1, a0: 0, n: 0 };
    if (k === 2) o.a = Math.abs(dx) > Math.abs(dy) ? 0 : HALF;
    if (k === 3) { o.a = Math.floor(Math.random() * 8) / 8 * TAU + 0.2; o.off = dy * cos(o.a) - dx * sin(o.a) + U.rand(-24, 24); }
    Snd.play('horn');
  }
  function hurt(N) {
    var p = Game.player;
    if (!B || !p.alive || p.dashT > 0 || p.inv > 0) return false;
    p.hurt(Math.min(B.dmg * N.dmg, N.cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor))));
    A.o.hit = true; FX.shake(9);
    return true;
  }
  function launch(o) {
    var p = F.see();
    if (o.k === 1) { o.a0 = U.angleTo(A.x, A.y, p.x, p.y) - o.dir * 0.9; Snd.play('roll'); FX.shake(8); }
    else Snd.play(['rocket', 0, 'quake', 'jet'][o.k]);
    A.rT = 0;
  }
  function run(o, dt) {
    var p = Game.player, e = A.e, dx = p.x - A.x, dy = p.y - A.y, d = Math.sqrt(dx * dx + dy * dy), a, r, i, al, c = cos(o.a), s = sin(o.a);
    o.t += dt;
    if (o.k === 0) {
      o.f = K.ring - 20 - K.rk.sp * o.t;
      if (o.on && d > o.f) { o.on = false; if (sd(o, p.x, p.y) > 6 && p.alive) hurt(K.rk); }
      for (A.rT -= dt; A.rT <= 0; A.rT += 0.03) {
        r = o.f - K.rk.sp * K.rk.fall + U.rand(-34, 34); a = Math.random() * TAU;
        if (r > K.rk.safe + 26 && r < K.ring - 40) A.rk.push({ x: A.x + cos(a) * r, y: A.y + sin(a) * r, t: K.rk.fall });
      }
      return o.f < K.rk.safe - 12;
    }
    if (o.k === 1) {
      var u = o.t / K.ram.T, w = Math.min(1, o.t / 0.55, (K.ram.T - o.t) / 0.6);
      w = w < 0 ? 0 : w * w * (3 - 2 * w); a = o.a0 + o.dir * TAU * 1.12 * u; r = K.ram.orb * w;
      var nx = A.x + cos(a) * r, ny = A.y + sin(a) * r;
      if (U.dist2(nx, ny, e.x, e.y) > 0.5) A.want = Math.atan2(ny - e.y, nx - e.x);
      e.x = nx; e.y = ny;
      if ((A.rT -= dt) <= 0) { A.rT = 0.07; FX.burst(e.x - cos(A.face) * 80, e.y - sin(A.face) * 80, 3, K.dust, 150, 0.7, 8); }
      if (!o.hit && p.alive && U.dist(p.x, p.y, e.x, e.y) < K.body + p.r + 5) hurt(K.ram);
      if (u < 1) return false;
      e.x = A.x; e.y = A.y; Snd.play('rollCrash'); FX.shake(8);
      return true;
    }
    al = dx * c + dy * s;
    if (o.k === 2) {
      o.f = 24 + K.col.sp * o.t; r = Math.abs(dy * c - dx * s);
      for (i = 0; i < K.col.n && !o.hit; i++) { a = o.f - i * K.col.gap; if (a > 60 && a < K.ring + 20 && r < K.col.r + p.r * 0.8 && Math.abs(Math.abs(al) - a) < 40 + p.r * 0.6 && p.alive) hurt(K.col); }
      return o.f - (K.col.n - 1) * K.col.gap > K.ring + 70;
    }
    o.f = -K.ring - 120 + K.air.sp * o.t; r = o.f - K.air.lag;
    if (o.on && al < r) { o.on = false; if (sd(o, p.x, p.y) > 6 && p.alive) hurt(K.air); }
    for (A.rT -= dt; A.rT <= 0; A.rT += 0.045) for (i = -3; i <= 3; i++) {
      var q = o.off - Math.round(o.off / K.air.step) * K.air.step + i * K.air.step, x = A.x + c * r - s * q, y = A.y + s * r + c * q;
      if (U.dist(x, y, A.x, A.y) < K.ring - 40 && U.dist(x, y, e.x, e.y) > K.body + 20) boom(x + U.rand(-26, 26), y + U.rand(-26, 26), 1);
    }
    return r > K.ring + 30;
  }
  function boom(x, y, v) {
    A.S.push({ x: x, y: y, t: 0.5, T: 0.5, r: v ? U.rand(44, 60) : U.rand(38, 56) });
    if (Math.random() < 0.6) FX.burst(x, y, 4, Math.random() < 0.5 ? K.amber : '#6d655a', 210, 0.45, 6);
    if (Math.random() < 0.12) { FX.shake(3); Snd.play('boom', true); }
  }
  function done() {
    var o = A.o, e = A.e, r = e.ph ? K.rest2 : K.rest;
    A.o = null; A.tot++; if (!o.hit) A.cl++;
    if (A.q.length) { order(A.q.shift(), K.tell2); return; }
    e.t1 = U.rand(r[0], r[1]); A.gt = 0.9;
    if (!A.cl) { e.t1 += K.lost; return; }
    A.wT = K.win * A.cl / A.tot;
    Bosses.open(e, A.wT, K.open, 'heat');
    if (K.heat) Enemies.damage(e, e.maxHp * K.heat * A.cl / A.tot / K.open, true, e.x, e.y, 0, true);
    FX.shake(6);
  }

  function gun(e, dt) {
    var G = K.gun, i, b, n = e.ph ? G.n2 : G.n, w = e.ph ? G.arc2 : G.arc;
    if ((A.gt -= dt) > 0) return;
    A.gt = G.every; A.rec = 1;
    for (i = 0; i < n; i++) { b = A.ta + (i / (n - 1) - 0.5) * w; Game.spawnEnemyBullet(e.x + cos(b) * 84, e.y + sin(b) * 84, b, G.sp, e.dmg * G.k, K.c, { r: 7, life: 4 }); }
    Snd.play('shotBig');
  }
  function guests(dt) {
    var R = K.ret, L = Game.enemies, n = 0, i, p = Game.player, e = A.e, g = 0, bd = -1, o, a, k;
    if (e.state !== 'fight' || (A.gT -= dt) > 0) return;
    if (A.o) { A.gT = 0.3; return; }
    A.gT = e.ph ? R.every2 : R.every;
    for (i = 0; i < L.length; i++) if (L[i].stM && !L[i].dead) n++;
    for (i = 0; i < 4; i++) { a = U.dist2(p.x, p.y, A.x + cos(i * HALF) * K.ring, A.y + sin(i * HALF) * K.ring); if (a > bd) { bd = a; g = i; } }
    k = Math.min(R.n, (e.ph ? R.max2 : R.max) - n); a = g * HALF;
    if (k > 0) A.gw[g] = 1.4;
    for (i = 0; i < k; i++) {
      var s = (i - (k - 1) / 2) * 60, x = A.x + cos(a) * (K.ring - 66) - sin(a) * s, y = A.y + sin(a) * (K.ring - 66) + cos(a) * s;
      o = Enemies.put(R.types[A.gN++ % R.types.length], x, y);
      if (!o) continue;
      o.stM = 1; World.resolve(o); FX.burst(x, y, 6, K.dust, 160, 0.5, 6);
    }
    if (F.airN() >= R.air) return;
    F.pairing = true; o = Enemies.spawn('probe', A.x + cos(a + 0.4) * K.ring, A.y + sin(a + 0.4) * K.ring, false, true); F.pairing = false;
    if (o) o.stM = 1;
  }

  function tick(dt) {
    var i, p = Game.player, e, o, w;
    if (B && (B.dead || Game.enemies.indexOf(B) < 0)) B = null;
    if (A && !A.end && (A.st === 2 || A.e !== B)) finish();
    if (A) {
      for (i = A.S.length - 1; i >= 0; i--) if ((A.S[i].t -= dt) <= 0) A.S.splice(i, 1);
      for (i = A.rk.length - 1; i >= 0; i--) if ((A.rk[i].t -= dt) <= 0) { boom(A.rk[i].x, A.rk[i].y, 0); A.rk.splice(i, 1); }
      A.rec = Math.max(0, A.rec - dt * 4); A.hot = Math.max(0, A.hot - dt * 5);
    }
    if (A && A.end) {
      A.t += dt; A.die += dt; A.up = Math.max(0, 1 - A.t / K.fall); A.rad = lerpTo(A.rad, 1, dt, 3);
      if (A.die < 2.4 && (A.rT -= dt) <= 0) { A.rT = 0.16; boom(A.wx + U.rand(-70, 70), A.wy + U.rand(-60, 60), 1); }
      if (A.t > K.fin.life) A = F.stH = null;
    }
    if (!B) return;
    if (B.state === 'sleep') {
      if (B.tcx !== B.anchorX || B.tcy !== B.anchorY) { B.tcx = B.anchorX; B.tcy = B.anchorY; B.tcl = 1; B.tcT = 0; }
      if (B.tcl && (B.tcT -= dt) <= 0) { B.tcT = 0.5; B.tcl = F.moClear(B.tcx, B.tcy, K.ring + K.pad, Game.viewRadius() + 140); }
      return;
    }
    if (!A || A.e !== B) begin(B);
    e = B; o = A.o; w = e.openT > 0 && e.openK > 1;
    A.t += dt; if (A.up < 1 && (A.up = Math.min(1, A.t / K.grow)) === 1) { FX.shake(9); FX.ring(A.x, A.y, 80, K.ring, K.dust, 0.7, 8, true); Snd.play('phase'); }
    A.inn = Math.max(0, A.inn - dt / 1.25);
    if (A.up > 0.5 && A.up < 1 && (A.rT -= dt) <= 0) { A.rT = 0.09; FX.shake(5); for (i = 0; i < 8; i++) { w = Math.floor(i / 2) * HALF + (i % 2 ? 1 : -1) * (0.18 + (A.up * 2 - 1) * 0.6); if (U.dist2(p.x, p.y, A.x + cos(w) * K.ring, A.y + sin(w) * K.ring) < 490000) FX.burst(A.x + cos(w) * (K.ring - 14), A.y + sin(w) * (K.ring - 14), 5, K.dust, 190, 0.7, 9); } Snd.play('rockLand', true); }
    w = e.openT > 0 && e.openK > 1;
    if (!(o && o.k === 1 && o.st === 2)) { i = U.dist(e.x, e.y, A.x, A.y); if (i < 4) { e.x = A.x; e.y = A.y; } else { i = Math.min(1, 380 * dt / i); e.x += (A.x - e.x) * i; e.y += (A.y - e.y) * i; } }
    e.atkCd = 1;
    keep(false);
    if (p.alive) Bosses.pushRound(p, e.x, e.y, K.body);
    for (i = 0; i < Game.enemies.length; i++) { var n = Game.enemies[i]; if (n !== e && !n.dead && !n.air) Bosses.pushRound(n, e.x, e.y, K.body - 4); }
    A.rack = lerpTo(A.rack, o && o.k === 0 ? 1 : 0, dt, 6); A.door = lerpTo(A.door, o && o.k === 2 ? 1 : 0, dt, 6);
    A.blade = lerpTo(A.blade, o && o.k === 1 ? 1 : 0, dt, 7); A.jet = lerpTo(A.jet, o && o.k === 3 ? 1 : 0, dt, 5);
    A.rad = lerpTo(A.rad, w || A.up < 0.7 ? 1 : 0, dt, w ? 7 : 3.5);
    if (o && o.k === 2) A.want = o.a + (Math.abs(Math.atan2(sin(A.face - o.a), cos(A.face - o.a))) > HALF ? Math.PI : 0);
    else if (!o && !w) A.want = U.angleTo(e.x, e.y, p.x, p.y);
    var f0 = A.face; if (A.want !== undefined && !w) A.face = U.turn(A.face, A.want, (o ? 4.5 : 0.35) * dt);
    A.fv = lerpTo(A.fv, Math.atan2(sin(A.face - f0), cos(A.face - f0)) / Math.max(dt, 0.001), dt, 8);
    A.mv = o && o.k === 1 && o.st === 2 ? 480 : (A.inn > 0 && A.moved ? 500 * A.inn : 0); A.trk += dt;
    e.ang = A.face;
    if (!w) A.ta = U.turn(A.ta, U.angleTo(e.x, e.y, p.x, p.y), K.gun.turn * dt);
    A.ra += dt * (1 - A.rad) * (o && o.k === 3 ? 5.5 : 1.7);
    for (i = 0; i < 4; i++) { A.gw[i] -= dt; A.gates[i] = lerpTo(A.gates[i], A.gw[i] > 0 || (o && o.k === 2 && o.st === 2 && o.f > K.ring - 330 && (i % 2 ? o.a > 1 : o.a < 1)) ? 1 : 0, dt, 7);
      A.gf[i] = Math.max(0, A.gf[i] - dt * 2.5);
      if (o && o.k === 2 && o.st === 2 && A.gates[i] > 0.2) for (w = 0; w < K.col.n; w++) if (Math.abs(o.f - w * K.col.gap - K.ring) < 26) A.gf[i] = Math.max(A.gf[i], 0.7); }
    A.gz -= dt; w = e.openT > 0 && e.openK > 1;
    A.sv += (-A.sq * 130 - A.sv * 9) * dt; A.sq += A.sv * dt;
    guests(dt);
  }

  function reset(e) {
    if (!e.dead) B = e;
    if (A && A.e === e) { A.o = null; A.q = []; A.rk.length = 0; A.cl = A.tot = 0; }
    e.aim = 0;
  }
  function ai(e, dt) {
    var o;
    e.vx = e.vy = 0;
    if (!A || A.e !== e || A.up < 1 || (e.openT > 0 && e.openK > 1)) return;
    if (!A.go) { A.go = 1; e.t1 = K.first; }
    o = A.o;
    if (o) {
      if (o.st === 2) { if (run(o, dt)) done(); return; }
      o.t -= dt; e.aim = Math.max(0.01, o.t);
      if (o.t <= 0) { e.aim = 0; o.st = 2; o.t = 0; launch(o); }
      return;
    }
    gun(e, dt);
    if ((e.t1 -= dt) > 0) return;
    A.cl = A.tot = 0; A.q = [];
    order(pick(), K.tell);
    if (e.ph) A.q.push(pick());
  }
  function hit(e, amount, x, y) {
    if (e !== B || !A || A.e !== e) return amount;
    A.hot = 1;
    if (e.openT > 0 && e.openK > 1) return amount;
    if (Math.random() < 0.3) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, '#c9d2d8', 170);
    return amount * K.shield;
  }

  function trStep(p, s, dt, N) {
    N = N.order;
    if (!TR || TR.p !== p) TR = { p: p, cd: N.first, t: 0, k: -1, last: -1 };
    if (TR.t > 0) { TR.t -= dt; if (TR.k === 2 && p.hp < p.st.maxHp) p.heal(p.st.maxHp * N.heal / N.t * dt); }
    if ((TR.cd -= dt) > 0) return;
    var L = [0, 1, 2].filter(function (k) { return k !== TR.last && (k !== 2 || p.hp < p.st.maxHp * 0.92); });
    TR.k = TR.last = U.pick ? U.pick(L) : L[Math.floor(Math.random() * L.length)]; TR.t = N.t; TR.cd = N.every;
    FX.ring(p.x, p.y, p.r, p.r + 80, TC[TR.k], 0.5, 5); Snd.play('buddy');
  }
  function tron(k, p) { return TR && TR.t > 0 && TR.k === k && Game.player === TR.p && p.tr.hq; }
  document.addEventListener('DOMContentLoaded', function () {
    var dmg = Enemies.damage, rov = F.roverK;
    Enemies.damage = function (e, amount, crit, x, y, knock, soft) { return dmg.call(this, e, World.forest && tron(0, Game.player) ? amount * (1 + Trophy.N.order.dmg) : amount, crit, x, y, knock, soft); };
    if (rov) F.roverK = function (p) { return rov.call(this, p) * (tron(1, p) ? 1 + Trophy.N.order.sp : 1); };
    if (window.View3D && View3D.drawOverlay) {
      var over = View3D.drawOverlay;
      View3D.drawOverlay = function (ctx) { over.call(this, ctx); if (World.forest) overlay(ctx, this); };
    }
  });

  function icon(ctx, k) {
    var i, P = function (L) { ctx.beginPath(); for (var j = 0; j < L.length; j += 2) ctx.lineTo(L[j], L[j + 1]); ctx.closePath(); ctx.fill(); };
    if (k === 0) for (i = -1; i <= 1; i++) { var x = i * 0.62, y = i ? 0.2 : -0.12; P([x, y - 0.85, x + 0.2, y - 0.45, x + 0.2, y + 0.4, x - 0.2, y + 0.4, x - 0.2, y - 0.45]); P([x - 0.2, y + 0.08, x - 0.3, y + 0.56, x + 0.3, y + 0.56, x + 0.2, y + 0.08]); }
    else if (k === 1) { ctx.fillRect(-0.36, -0.36, 0.72, 0.72); for (i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * HALF); P([-0.34, -0.52, 0, -1, 0.34, -0.52]); ctx.restore(); } }
    else if (k === 2) { P([-0.95, 0.12, 0.8, 0.12, 0.98, 0.3, 0.76, 0.62, -0.76, 0.62, -0.98, 0.34]); P([-0.62, 0.02, -0.46, -0.36, 0.2, -0.36, 0.38, 0.02]); ctx.fillRect(0.2, -0.28, 0.85, 0.16); ctx.fillRect(-0.3, -0.56, 0.3, 0.14); }
    else if (k === 3) { P([0, -1, 0.17, -0.5, 0.17, -0.2, 0.98, 0.36, 0.98, 0.56, 0.17, 0.3, 0.12, 0.66, 0.4, 0.86, 0.4, 1, 0, 0.9, -0.4, 1, -0.4, 0.86, -0.12, 0.66, -0.17, 0.3, -0.98, 0.56, -0.98, 0.36, -0.17, -0.2, -0.17, -0.5]); }
    else if (k === 4) { ctx.lineWidth = 0.17; ctx.beginPath(); ctx.arc(0, 0, 0.6, 0, TAU); ctx.stroke(); for (i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * HALF); ctx.fillRect(-0.09, -1, 0.18, 0.55); ctx.restore(); } ctx.fillRect(-0.12, -0.12, 0.24, 0.24); }
    else if (k === 5) for (i = 0; i < 2; i++) P([-0.85 + i * 0.8, -0.72, -0.4 + i * 0.8, -0.72, 0.22 + i * 0.8, 0, -0.4 + i * 0.8, 0.72, -0.85 + i * 0.8, 0.72, -0.25 + i * 0.8, 0]);
    else { ctx.fillRect(-0.25, -0.85, 0.5, 1.7); ctx.fillRect(-0.85, -0.25, 1.7, 0.5); }
  }
  function glyph(ctx, k, x, y, s, c, a, ring) {
    var t = Game.time, j = Math.sin(t * 41 + k) > 0.93 ? s * 0.08 : 0, i;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.62 * a; ctx.fillStyle = '#10202a'; ctx.beginPath(); ctx.arc(0, 0, s * 1.42, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.stroke();
    if (ring !== undefined) { ctx.lineWidth = Math.max(3, s * 0.15); ctx.beginPath(); ctx.arc(0, 0, s * 1.6, -HALF, -HALF + TAU * ring); ctx.stroke(); }
    ctx.save(); ctx.scale(s, s); ctx.fillStyle = ctx.strokeStyle = c; ctx.globalAlpha = a * 0.35; ctx.translate(0.07 + j / s, 0); icon(ctx, k); ctx.translate(-0.07, 0); ctx.globalAlpha = a; ctx.fillStyle = ctx.strokeStyle = '#ffffff'; icon(ctx, k); ctx.restore();
    ctx.globalAlpha = 0.24 * a; ctx.fillStyle = '#10202a'; for (i = -s; i < s; i += 4) ctx.fillRect(-s * 1.1, i + (t * 12) % 4, s * 2.2, 1.4);
    ctx.restore();
  }
  function word(ctx, s, x, y, px, c, a) {
    ctx.globalAlpha = a; ctx.font = '800 ' + Math.round(px) + 'px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(8,16,22,.85)'; ctx.lineWidth = px * 0.28; ctx.strokeText(s, x, y); ctx.fillStyle = c; ctx.fillText(s, x, y);
  }
  function holo(ctx, x, y, s) {
    var o = A && A.o, k, c, a;
    if (!o) return;
    k = o.st === 1 ? 1 - o.t / o.T : 1; c = o.st === 1 ? K.holo : '#ff7a5a'; a = Math.min(1, k * 7) * (o.st === 1 ? 1 : 0.8);
    ctx.save();
    if (A.q.length) x -= s * 1.1;
    glyph(ctx, o.k, x, y, s, c, a, o.st === 1 ? k : undefined);
    if (A.q.length) glyph(ctx, A.q[0], x + s * 2.95, y + s * 0.2, s * 0.6, K.holo, a * 0.85);
    ctx.restore();
  }
  function badge(ctx, x, y, s) {
    if (!tron(TR ? TR.k : 0, Game.player)) return;
    var N = Trophy.N.order, a = Math.min(1, TR.t * 3, (N.t - TR.t) * 6);
    ctx.save(); glyph(ctx, 4 + TR.k, x, y, s, TC[TR.k], a, TR.t / N.t);
    if (N.t - TR.t < 1.6) word(ctx, I18N.t(TN[TR.k]), x, y - s * 2.4, s * 1.05, TC[TR.k], a);
    ctx.restore();
  }
  function overlay(ctx, V) {
    var s = overlay.s || (overlay.s = {}), z = U.clamp(Math.min(Game.w, Game.h) / 24, 21, 34), p = Game.player;
    if (A && A.o && !A.end) { V.toScreen(A.e.x, A.e.y, 220, s); holo(ctx, U.clamp(s.x, z * 4.4, Game.w - z * 4.4), U.clamp(s.y - z * 4.4, Math.min(150, Game.h * 0.24), Game.h * 0.62), z); }
    if (TR && p.alive) { V.toScreen(p.x, p.y, 74, s); badge(ctx, s.x, s.y, z * 0.56); }
  }

  var W6 = {
    ru: ['АТАКА', 'МАРШ', 'РЕМОНТ'],
    en: ['ATTACK', 'MARCH', 'REPAIR'],
    tr: ['HÜCUM', 'İLERİ', 'ONARIM'],
    de: ['ANGRIFF', 'MARSCH', 'REPARATUR'],
    es: ['ATAQUE', 'MARCHA', 'REPARACIÓN'],
    pt: ['ATAQUE', 'MARCHA', 'REPARO']
  }, WK = ['hqAtk', 'hqGo', 'hqFix'], lg;
  for (lg in W6) if (I18N[lg]) WK.forEach(function (k, i) { if (I18N[lg][k] === undefined) I18N[lg][k] = W6[lg][i]; });

  function poly(ctx, L, f, s, w) { ctx.beginPath(); for (var j = 0; j < L.length; j += 2) ctx.lineTo(L[j], L[j + 1]); ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = w || 3; ctx.stroke(); } }
  function octo(l, w, c) { l /= 2; w /= 2; return [-l, -w + c, -l + c, -w, l - c, -w, l, -w + c, l, w - c, l - c, w, -l + c, w, -l, w - c]; }
  function hatch(ctx) {
    if (hatch.p) return hatch.p;
    var c = document.createElement('canvas'), g; c.width = c.height = 28; g = c.getContext('2d'); g.strokeStyle = K.c; g.lineWidth = 9;
    for (var i = -28; i <= 28; i += 28) { g.beginPath(); g.moveTo(i - 4, 32); g.lineTo(i + 32, -4); g.stroke(); }
    return (hatch.p = ctx.createPattern(c, 'repeat'));
  }
  function zone2(ctx, o, g) {
    var R = K.ring - 26, i, on = o.st === 2;
    ctx.beginPath();
    if (o.k === 0) { ctx.arc(0, 0, on ? U.clamp(o.f, K.rk.safe + 1, R) : R, 0, TAU); ctx.moveTo(K.rk.safe - g, 0); ctx.arc(0, 0, K.rk.safe - g, 0, TAU, true); return; }
    if (o.k === 1) { ctx.arc(0, 0, K.ram.R + g, 0, TAU); return; }
    var w = (o.k === 2 ? K.col.hw : K.air.hw) + g, t = on ? (o.k === 2 ? Math.max(0, o.f - (K.col.n - 1) * K.col.gap - 40) : U.clamp(o.f - K.air.lag, -R, R)) : 0;
    if (o.k === 2) { ctx.rect(t, -w, Math.max(0, R - t), w * 2); ctx.rect(-R, -w, Math.max(0, R - t), w * 2); return; }
    for (i = -3; i <= 3; i++) { var q = o.off - Math.round(o.off / K.air.step) * K.air.step + i * K.air.step; if (Math.abs(q) < R) { var h = Math.sqrt(R * R - q * q), x0 = on ? Math.max(-h, t) : -h; if (x0 < h) ctx.rect(x0, q - w, h - x0, w * 2); } }
  }
  function field2(ctx, o) {
    var k = o.st === 1 ? 1 - o.t / o.T : 1, i, t = Game.time;
    ctx.save(); ctx.translate(A.x, A.y); ctx.beginPath(); ctx.arc(0, 0, K.ring - 20, 0, TAU); ctx.clip();
    ctx.globalAlpha = o.k === 2 ? 0.1 : 0.24 + 0.05 * sin(t * 7); ctx.fillStyle = K.safe; ctx.fillRect(-K.ring, -K.ring, K.ring * 2, K.ring * 2);
    ctx.rotate(o.a);
    for (i = 0; i < 3; i++) { ctx.globalAlpha = 0.09 + 0.07 * k; ctx.fillStyle = K.c; zone2(ctx, o, 8 - i * 8); ctx.fill('evenodd'); }
    zone2(ctx, o, 0); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#eafff8'; ctx.lineWidth = 5; ctx.stroke();
    ctx.clip('evenodd'); ctx.rotate(-o.a); ctx.translate(-(t * 26) % 28, 0); ctx.globalAlpha = 0.3 + 0.4 * k; ctx.fillStyle = hatch(ctx); ctx.fillRect(-K.ring - 30, -K.ring, K.ring * 2 + 60, K.ring * 2);
    ctx.restore();
  }
  function ground2(ctx, x, y, up) {
    var i, a;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.9 * up; ctx.fillStyle = '#8f8c82';
    for (i = 0; i < 2; i++) { ctx.fillRect(-K.ring * up, -60, K.ring * 2 * up, 120); ctx.rotate(HALF); }
    ctx.fillStyle = '#a3a094'; ctx.beginPath(); ctx.arc(0, 0, K.rk.safe, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d8d4c4'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#ffb050'; ctx.lineWidth = 4; ctx.globalAlpha = 0.6 * up;
    for (i = 0; i < 4; i++) { a = i * HALF; ctx.setLineDash([26, 22]); ctx.beginPath(); ctx.moveTo(cos(a) * (K.rk.safe + 12), sin(a) * (K.rk.safe + 12)); ctx.lineTo(cos(a) * (K.ring - 30) * up, sin(a) * (K.ring - 30) * up); ctx.stroke(); }
    ctx.setLineDash([10, 26]); ctx.beginPath(); ctx.arc(0, 0, K.ram.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  function tank2(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); poly(ctx, [-38, -32, 38, -32, 38, 32, -38, 32], '#2b3036', '#14181c', 3); ctx.fillStyle = '#6a757d'; for (var i = 0; i < 7; i++) { ctx.fillRect(-36 + i * 11, -31, 4, 13); ctx.fillRect(-36 + i * 11, 18, 4, 13); }
    poly(ctx, octo(66, 40, 10), '#77865a', '#14181c', 3); poly(ctx, octo(34, 28, 8), '#8f9f6c', '#14181c', 3); ctx.fillStyle = '#4a5538'; ctx.fillRect(14, -4, 36, 8); ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-30, -18, 5, 36); ctx.restore();
  }
  function plane2(ctx, x, y, a) {
    ctx.save(); ctx.globalAlpha = 0.28; ctx.translate(x, y); ctx.rotate(a + HALF); ctx.fillStyle = '#000'; ctx.scale(46, 46); icon(ctx, 3); ctx.restore();
    ctx.save(); ctx.translate(x, y - 74); ctx.rotate(a + HALF); ctx.scale(48, 48); ctx.fillStyle = '#14181c'; icon(ctx, 3); ctx.scale(0.86, 0.86); ctx.fillStyle = '#c9d2d8'; icon(ctx, 3); ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-0.09, -0.3, 0.18, 0.7); ctx.restore();
  }
  function lanes(o, fn) { for (var i = -2; i <= 2; i++) { var q = o.off - Math.round(o.off / K.air.step) * K.air.step + i * K.air.step; if (Math.abs(q) < K.ring - 40) fn(A.x + cos(o.a) * o.f - sin(o.a) * q, A.y + sin(o.a) * o.f + cos(o.a) * q, i); } }
  function cars(o, fn) { for (var i = 0; i < K.col.n; i++) for (var s = -1; s <= 1; s += 2) { var d = o.f - i * K.col.gap; if (d > 40 && d < K.ring + 60) fn(A.x + cos(o.a) * d * s, A.y + sin(o.a) * d * s, o.a + (s < 0 ? Math.PI : 0), d); } }
  function draw(ctx) {
    var i, q, a, g, t = Game.time, o = A && A.o;
    if (B && B.state === 'sleep') { ground2(ctx, B.x, B.y, 0.45); }
    ctx.save();
    if (TR && tron(TR.k, Game.player)) { q = Game.player; ctx.globalAlpha = 0.7; ctx.strokeStyle = TC[TR.k]; ctx.lineWidth = 4; ctx.setLineDash([16, 10]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(q.x, q.y, q.r + 17, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    if (A) {
      ground2(ctx, A.x, A.y, A.end || A.moved ? A.up : Math.max(0.45, A.up));
      if (o && !A.end) field2(ctx, o);
      for (i = 0; i < K.n; i++) {
        a = (i + 0.5) / K.n * TAU; g = U.clamp(A.up * 1.6 - (i % 15) / 15 * 0.6, 0, 1); if (g <= 0) continue;
        q = Math.abs(((i + 0.5) % 15) - 0) < 2 || Math.abs(((i + 0.5) % 15) - 15) < 2;
        ctx.save(); ctx.translate(A.x + cos(a) * K.ring, A.y + sin(a) * K.ring); ctx.rotate(a); ctx.scale(g, g); ctx.globalAlpha = g;
        if (q) { var gi = Math.round(a / HALF) % 4, op = A.gates[gi], sd1 = sin(a - gi * HALF) > 0 ? 1 : -1; if (Math.abs(Math.abs(((i + 0.5) % 15) - (i % 15 < 7 ? 0 : 15)) - 1.5) < 0.6) op *= 0.4; ctx.translate(0, sd1 * op * 78); poly(ctx, [-9, -28, 9, -28, 9, 28, -9, 28], '#566a7c', '#14181c', 3); ctx.fillStyle = op > 0.3 ? '#ffd27d' : '#ff8a3a'; ctx.fillRect(-4, -24, 8, 48); }
        else { poly(ctx, [-15, -27, 15, -27, 15, 27, -15, 27], '#b5b1a2', '#23262a', 3); ctx.fillStyle = '#cfcbbb'; ctx.fillRect(-6, -25, 12, 50); if (i % 3 === 0) { ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-13, -4, 26, 8); } if (i % 15 === 2 || i % 15 === 12) { poly(ctx, [-24, -24, 24, -24, 24, 24, -24, 24], '#566a7c', '#14181c', 3); ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(-6, 0, 8, 0, TAU); ctx.fill(); } }
        ctx.restore();
      }
      if (!A.end) for (i = 0; i < 4; i++) if (A.gates[i] > 0.08) { a = i * HALF; g = 6 + 80 * A.gates[i]; ctx.globalAlpha = 0.6 + 0.4 * A.gf[i]; ctx.strokeStyle = K.c; ctx.lineWidth = 8 + 6 * A.gf[i]; ctx.beginPath(); ctx.moveTo(A.x + cos(a) * K.ring + sin(a) * g, A.y + sin(a) * K.ring - cos(a) * g); ctx.lineTo(A.x + cos(a) * K.ring - sin(a) * g, A.y + sin(a) * K.ring + cos(a) * g); ctx.stroke(); ctx.globalAlpha = 1; }
      for (i = 0; i < 4; i++) { a = (i + 0.5) * HALF; ctx.save(); ctx.translate(A.x + cos(a) * K.cover.R, A.y + sin(a) * K.cover.R); ctx.scale(A.up, A.up); ctx.globalAlpha = 1; poly(ctx, octo(66, 66, 14), '#a29e90', '#23262a', 3); poly(ctx, octo(44, 44, 10), '#c4c0b0', '#8b887c', 2); ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-14, -3, 28, 6); ctx.restore(); }
      if (o && o.k === 2 && o.st === 2) cars(o, function (x, y, b) { ctx.globalAlpha = 1; tank2(ctx, x, y, b); });
      for (i = 0; i < A.rk.length; i++) { q = A.rk[i]; g = q.t / K.rk.fall; ctx.globalAlpha = 0.35 * (1 - g); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(q.x, q.y, 14 * (1 - g) + 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; poly(ctx, [q.x - 5, q.y - g * 260 - 34, q.x + 5, q.y - g * 260 - 34, q.x + 5, q.y - g * 260 - 10, q.x, q.y - g * 260, q.x - 5, q.y - g * 260 - 10], '#e9edf0', '#a5281e', 3); }
      for (i = 0; i < A.S.length; i++) { q = A.S[i]; g = 1 - q.t / q.T; ctx.globalAlpha = 1 - g; ctx.fillStyle = g < 0.35 ? '#fff3c4' : (g < 0.65 ? K.amber : '#8a7a68'); ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.4 + 0.6 * Math.sqrt(g)), 0, TAU); ctx.fill(); }
      if (A.end) { fort2(ctx, A.wx, A.wy, A.face, 0.55, true); ctx.globalAlpha = 0.5 * Math.min(1, A.t) * U.clamp((K.fin.life - 4 - A.t) / 2, 0, 1); for (i = 0; i < K.fin.beams; i++) { a = i / K.fin.beams * TAU + sin(t * 0.7 + i) * 0.2; ctx.save(); ctx.translate(A.wx, A.wy); ctx.rotate(a); g = ctx.createLinearGradient(40, 0, 620, 0); g.addColorStop(0, 'rgba(255,243,196,.8)'); g.addColorStop(1, 'rgba(255,243,196,0)'); poly(ctx, [30, -8, 620, -60, 620, 60, 30, 8], g); ctx.restore(); } }
    }
    if (TR) badge(ctx, Game.player.x, Game.player.y - 62, 17);
    ctx.restore();
  }
  function fort2(ctx, x, y, f, k, dead) {
    var i, s, t = Game.time, Z = A || {}, sl = !A && !dead, w = B && B.openT > 0 && B.openK > 1;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(8, 12, 118, 104, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = sl ? 0.85 : 1; ctx.save(); ctx.rotate(f);
    for (i = -1; i <= 1; i += 2) for (s = -1; s <= 1; s += 2) { ctx.save(); ctx.translate(i * 54, s * 78); poly(ctx, octo(94, 40, 8), '#262b31', '#101418', 4); ctx.fillStyle = '#7d8890'; for (var j = 0; j < 7; j++) ctx.fillRect(-42 + (j * 13 + (((Z.fv || 0) * -s * 60 + (Z.mv || 0)) * t * 0.4 % 13 + 13) % 13) % 88, -17, 5, 34); ctx.restore(); }
    if (Z.blade > 0.03) for (i = -1; i <= 1; i += 2) { ctx.save(); ctx.translate(i * (84 + 26 * Z.blade), 0); poly(ctx, [-6, -66, 8 * i, -58, 8 * i, 58, -6, 66], '#ffcf3a', '#101418', 4); ctx.restore(); }
    poly(ctx, octo(192, 148, 34), dead ? '#3d4650' : '#566a7c', '#101418', 5); poly(ctx, octo(164, 120, 28), dead ? '#4a545e' : '#6f8496');
    for (i = -1; i <= 1; i += 2) { ctx.fillStyle = '#14181c'; ctx.fillRect(i * 86 - 10, -30, 20, 60); ctx.globalAlpha = Z.door || 0; ctx.fillStyle = '#ffd27d'; ctx.fillRect(i * 86 - 10, -28, 20, 56); ctx.globalAlpha = 1; ctx.fillStyle = '#8195a6'; for (s = -1; s <= 1; s += 2) ctx.fillRect(i * 86 - 10, s * (15 + 26 * (Z.door || 0)) - 14, 20, 28); ctx.fillStyle = '#ff8a3a'; ctx.fillRect(i * 62 - 3, -44, 6, 88); }
    for (s = -1; s <= 1; s += 2) { var L = 44 + 14 * (Z.rack || 0); ctx.save(); ctx.translate(-34, s * 50); poly(ctx, [-L / 2, -14, L / 2, -14, L / 2, 14, -L / 2, 14], '#e3e8eb', '#101418', 3); ctx.fillStyle = Z.rack > 0.3 ? '#ff4a32' : '#8a3a30'; for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-14 + (i % 3) * 14, i < 3 ? -6 : 6, 4 + (Z.rack || 0) * 1.6, 0, TAU); ctx.fill(); } ctx.restore(); }
    ctx.restore(); ctx.save(); ctx.rotate(dead ? f + 0.5 : (Z.ta || f)); for (i = -1; i <= 1; i++) { ctx.fillStyle = '#101418'; ctx.fillRect(30, i * 19 - 7, 68 - 12 * (Z.rec || 0), 14); ctx.fillStyle = '#8fa3b3'; ctx.fillRect(30, i * 19 - 4, 65 - 12 * (Z.rec || 0), 8); }
    poly(ctx, octo(98, 92, 24), dead ? '#4c5761' : '#7f93a4', '#101418', 4); ctx.restore();
    poly(ctx, octo(58, 58, 16), dead ? '#8b9298' : '#e3e8eb', '#101418', 4); ctx.strokeStyle = w ? '#ff5a32' : (sl || dead ? '#5a6a70' : '#3ff2dc'); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke();
    ctx.save(); ctx.rotate(dead ? 1 : (Z.ra || 0.4)); s = 1 - 0.45 * (sl || dead ? 1 : Z.rad || 0); ctx.strokeStyle = '#101418'; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(-46, 0, 66 * s, -0.72, 0.72); ctx.stroke(); ctx.strokeStyle = B && B.flash > 0 ? '#fff' : '#f2f4f5'; ctx.lineWidth = 9; ctx.stroke(); ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-4, -4, 26, 8); ctx.restore();
    if (w && Math.random() < 0.5) FX.spray(x + U.rand(-20, 20), y - 10, -HALF, 1, '#cfd8dc', 80);
    ctx.restore();
  }
  function drawE(ctx, e) {
    var o = A && A.o, z = e.state === 'sleep', k = A && !z ? A.inn * A.inn : 0;
    fort2(ctx, e.x + (A ? A.x0 * k : 0), e.y + (A ? A.y0 * k : 0), z || !A ? e.ang || 0 : A.face, 1, false);
    ctx.save();
    if (e.openT > 0 && e.openK > 1) { ctx.strokeStyle = K.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(e.x, e.y, 124, -HALF, -HALF + TAU * e.openT / (A && A.wT || K.win)); ctx.stroke(); }
    if (z) { ctx.fillStyle = '#e8d5bd'; ctx.font = '700 16px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('z z', e.x, e.y - 92); }
    ctx.restore();
    if (o && o.k === 3 && o.st === 2) lanes(o, function (x, y) { ctx.globalAlpha = 1; plane2(ctx, x, y, o.a); });
    var p = Game.player, w = 0.5 * Game.w / Game.scale - 130, h = 0.5 * Game.h / Game.scale;
    if (o) holo(ctx, U.clamp(e.x, p.x - w, p.x + w), U.clamp(e.y - 196, p.y - h + 110, p.y + h - 200), 30);
  }

  var X = F.V, P = null, ST = '#566a7c', DK = '#333a42', LT = '#8195a6', OR = '#ff8a3a', WH = '#e3e8eb', CO = '#b5b1a2', TL = '#3ff2dc';
  var PM = function (o) { o.transparent = true; o.depthWrite = false; o.blending = THREE.CustomBlending; o.blendSrc = THREE.OneFactor; o.blendDst = THREE.OneMinusSrcAlphaFactor; return new THREE.ShaderMaterial(o); };
  var OUT = '  #include <colorspace_fragment>\n';
  function col3(h) { var c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); }
  function mk3(fn) { return Models.build(function (raw) { fn(X.kit(raw), Models.B, Models.C); }); }
  function hullM() {
    return mk3(function (k, B, C) {
      var i, s, j, o = function (l, w, c) { return X.oct(l, w, c); };
      k.s(o(150, 92, 20), o(170, 110, 26), 16, '#262b31', 0, 24, 0);
      k.s(o(204, 152, 36), o(182, 132, 32), 26, ST, 0, 44, 0); k.s(o(176, 126, 30), o(168, 118, 28), 5, '#6f8496', 0, 59, 0);
      k.s(o(207, 155, 37), o(206, 154, 37), 4, OR, 0, 32, 0);
      for (i = -1; i <= 1; i += 2) for (s = -1; s <= 1; s += 2) {
        k.s(o(104, 44, 12), o(92, 34, 10), 9, '#4a5b69', i * 54, 40, s * 82); k(B(60, 1.6, 6), LT, i * 54, 45, s * 90); for (j = 0; j < 3; j++) k(B(7, 1.8, 24), j % 2 ? DK : OR, i * (88 - j * 8), 45, s * 82, 0, i * s * 0.5, 0);
        k.g(B(3, 7, 9), '#fff0c4', i * 101, 41, s * 50); k(B(20, 9, 14), DK, i * 74, 64, s * 40); k(C(5, 5, 9, 6), LT, i * 18, 65, s * 56); k.g(B(26, 3.4, 2), K.amber, i * 34, 50, s * 71.5, s * 0.35, 0, 0);
      }
      for (i = -1; i <= 1; i += 2) { k(B(22, 40, 78), DK, i * 90, 38, 0); k(B(24, 6, 84), LT, i * 90, 59, 0); k(B(25, 2.4, 70), OR, i * 90, 63, 0); for (s = -1; s <= 1; s += 2) k(B(24, 42, 6), LT, i * 90, 38, s * 39); k.s(X.rect(20, 60), X.rect(4, 60), 12, '#3b424a', i * 108, 13, 0); }
      for (i = 0; i < 5; i++) k(B(3, 7, 26), i % 2 ? DK : LT, -30 + i * 6, 65, 0);
    });
  }
  function trackM() { return mk3(function (k, B, C) { var i; k.s(X.oct(82, 30, 6), X.oct(82, 30, 6), 20, '#20252a', 0, 17, 0); for (i = -1; i <= 1; i++) for (var s = -1; s <= 1; s += 2) { k(C(12, 12, 4, 10), '#5a656e', i * 27, 16, s * 18, HALF); k(C(5, 5, 5, 6), OR, i * 27, 16, s * 18.4, HALF); } k(B(64, 5, 38), DK, 0, 26, 0); }); }
  function turM() {
    return mk3(function (k, B, C) {
      var s, i;
      k.cy(10, 54, 54, 5, DK, 0, 2, 0); k.s(X.oct(108, 98, 26), X.oct(88, 80, 22), 22, '#6b7f90', 0, 14, 0); k.s(X.oct(90, 82, 22), X.oct(84, 76, 20), 3, LT, 0, 26, 0);
      k(B(20, 18, 66), DK, 46, 14, 0); k(B(8, 21, 72), LT, 54, 14, 0); for (i = -1; i <= 1; i += 2) { k(B(9, 8, 11), DK, 57, 14, i * 9.5); k.g(B(3, 4, 8), K.amber, 51, 27, i * 26); }
      for (s = -1; s <= 1; s += 2) { k(B(46, 11, 12), ST, -6, 14, s * 46); k(B(30, 3, 13), OR, -6, 20, s * 46); k(C(3, 3, 22, 6), DK, -36, 26, s * 24); }
    });
  }
  function barM() { return mk3(function (k, B, C) { k(C(5.4, 6.6, 46, 8), '#8fa3b3', 23, 0, 0, 0, 0, -HALF); k(C(7.6, 7.6, 11, 8), DK, 49, 0, 0, 0, 0, -HALF); k(C(8.2, 8.2, 3, 8), OR, 41, 0, 0, 0, 0, -HALF); }); }
  function towM() {
    return mk3(function (k, B, C) {
      var i, a;
      k.s(X.oct(62, 58, 16), X.oct(56, 52, 14), 16, WH, 0, 8, 0); k.s(X.oct(50, 46, 13), X.oct(50, 46, 13), 9, '#1c2830', 0, 20, 0); k.g(B(1, 1, 1), TL, 0, 5, 0);
      for (i = 0; i < 8; i++) { a = i / 8 * TAU; k.g(B(2, 6, 13), i % 4 ? '#ffd48a' : '#fff3d0', cos(a) * 25, 20, sin(a) * (i % 4 === 2 ? 23 : 24), 0, -a, 0); }
      k.s(X.oct(64, 60, 17), X.oct(50, 46, 13), 9, WH, 0, 29, 0); k(C(24, 25, 2.4, 16), OR, 0, 34, 0); k.g(C(19, 19, 3.4, 16), TL, 0, 34.6, 0); k(C(13, 15, 7, 10), '#59646e', 0, 37, 0);
      for (i = -1; i <= 1; i += 2) { k.seg(1.3, 0.5, 4, '#d9dfe3', -22, 32, i * 20, -30, 82, i * 25); k.g(B(3, 3, 3), '#ff5a3a', -30, 82, i * 25); k(B(10, 10, 6), DK, 14, 8, i * 30); k.g(B(4, 4, 2), TL, 14, 8, i * 33); }
      k(B(8, 20, 20), '#aab4bb', -30, 10, 0);
    });
  }
  function radM() {
    var T = X.tri(), n = 10, i, j, m;
    var pt = function (u, v, b) { var a = u * 1.05; return [-34 + cos(a) * 42 - b + v * v * 4 - 4, 34 + v * 21, sin(a) * 62]; };
    for (i = 0; i < n; i++) for (j = -1; j < 1; j++) { var u0 = i / n * 2 - 1, u1 = (i + 1) / n * 2 - 1, h = (i + j) % 2 ? '#f4f6f7' : '#dfe5e8'; if (i === 0 || i === n - 1) h = OR;
      T.q(pt(u0, j, 0), pt(u0, j + 1, 0), pt(u1, j + 1, 0), pt(u1, j, 0), '#cfd8dd'); T.q(pt(u1, j, 2.6), pt(u1, j + 1, 2.6), pt(u0, j + 1, 2.6), pt(u0, j, 2.6), h); }
    m = mk3(function (k, B, C) {
      k(C(7, 9, 16, 8), '#59646e', 0, 7, 0); k(B(12, 9, 30), LT, 0, 16, 0); for (i = -1; i <= 1; i += 2) { k.seg(3, 2.4, 5, ST, 0, 16, i * 13, 3, 36, i * 17); k.seg(1.8, 1.8, 4, DK, 2, 33, i * 17, 0, 34, i * 40); k.seg(1.6, 1.6, 4, DK, 2, 15, i * 6, 42, 32, 0); }
      for (i = -2; i <= 2; i++) k.seg(1.2, 1.2, 4, ST, pt(i / 2.4, -1, 4)[0], 13, pt(i / 2.4, -1, 4)[2], pt(i / 2.4, 1, 4)[0], 55, pt(i / 2.4, 1, 4)[2]);
      k(B(10, 8, 12), WH, 43, 33, 0); k.g(B(3, 5, 8), TL, 37, 33, 0);
    });
    m.geo = join([m.geo, T.geo()]); m.geo.scale(1.36, 1.36, 1.36); m.glow.scale(1.36, 1.36, 1.36); return m;
  }
  function join(L) { return THREE.mergeGeometries(L.map(function (g) { var q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); return q; })); }
  function rackM() { return mk3(function (k, B, C) { var i, j; k(B(58, 22, 30), WH, 27, 11, 0); k(B(60, 5, 31), OR, 27, 4, 0); k(B(8, 24, 32), '#59646e', 2, 11, 0); for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j += 2) { k(C(4.4, 4.4, 4, 7), '#20252a', 56, 11.5 + j * 5, i * 9.4, 0, 0, -HALF); k(Models.K(3.4, 9, 7), '#ff4a32', 60, 11.5 + j * 5, i * 9.4, 0, 0, -HALF); } }); }
  function doorM() { return mk3(function (k, B) { var i; k(B(5, 36, 33), LT, 0, 0, 0); for (i = -1; i <= 1; i++) k(B(6, 4, 33), i ? DK : OR, 0, i * 12, 0); }); }
  function plowM() { return mk3(function (k, B) { var i; k(B(10, 32, 124), '#ffcf3a', 0, 0, 0, 0, 0, 0.22); for (i = -3; i <= 3; i++) k(B(11, 33, 7), DK, 0.4, 0, i * 17.5, 0.25, 0, 0.22); k(B(12, 6, 128), '#c9ccd0', 5, -14, 0); for (i = -1; i <= 1; i += 2) k(B(44, 8, 9), DK, -24, -2, i * 40); }); }
  function tankM() {
    return mk3(function (k, B, C) {
      var s, i, W = '#eef1f3', D = '#3b434c';
      k.s(X.oct(2.5, 1.5, 0.45), X.oct(2.3, 1.3, 0.4), 0.3, D, 0, 0.34, 0); k.s(X.oct(2.3, 1.3, 0.4), X.oct(1.7, 0.86, 0.3), 0.5, W, 0, 0.74, 0);
      k(new THREE.SphereGeometry(0.56, 10, 4, 0, Math.PI * 2, 0, HALF), '#bfe3f2', 0.18, 0.96, 0, 0, 0, 0, 1.25, 0.8, 0.86); k.g(new THREE.TorusGeometry(0.58, 0.045, 3, 10), OR, 0.18, 0.99, 0, HALF);
      for (s = -1; s <= 1; s += 2) { k.g(B(1.7, 0.1, 0.05), OR, -0.05, 0.5, s * 0.74); k.s(X.oct(0.9, 0.3, 0.1), 0, 0.3, '#c3cbd1', -0.62, 0.82, s * 0.56); k.g(B(0.08, 0.14, 0.24), '#fff0c4', 1.14, 0.62, s * 0.32); k(C(0.07, 0.09, 0.7, 6), D, 0.95, 0.86, s * 0.5, 0, 0, -HALF); }
      for (i = 0; i < 2; i++) k.g(C(0.17, 0.2, 0.1, 8), OR, -1.2, 0.56, i ? 0.3 : -0.3, 0, 0, HALF);
      k.ant(-0.7, 0.98, 0, 0.9, 0.25);
    });
  }
  function planeM() {
    return mk3(function (k, B, C) {
      var i; k.s(X.nose(2.5, 0.42, 0.9, 0.1), X.nose(2, 0.24, 0.8, 0.1), 0.3, '#c9d2d8', 0, 0, 0);
      k.s([[-0.9, -1.45], [-0.55, -1.45], [0.55, -0.1], [0.55, 0.1], [-0.55, 1.45], [-0.9, 1.45], [-0.75, 0]], 0, 0.08, '#8fa3b3', 0, -0.02, 0); k.s([[-0.8, -1.46], [-0.6, -1.46], [-0.42, -1.2], [-0.8, -1.2]], 0, 0.09, OR, 0, -0.01, 0); k.s([[-0.8, 1.2], [-0.42, 1.2], [-0.6, 1.46], [-0.8, 1.46]], 0, 0.09, OR, 0, -0.01, 0);
      for (i = -1; i <= 1; i += 2) k(B(0.42, 0.4, 0.05), ST, -0.95, 0.25, i * 0.24, i * 0.3, 0, 0.35); k(B(0.42, 0.14, 0.2), '#20303a', 0.42, 0.17, 0); k.g(C(0.11, 0.15, 0.2, 8), '#ffb050', -1.3, 0, 0, 0, 0, HALF); k.g(B(0.08, 0.05, 0.05), '#ff4a32', -0.6, 0.05, 1.46); k.g(B(0.08, 0.05, 0.05), '#3ff2dc', -0.6, 0.05, -1.46);
    });
  }
  function missM() { return mk3(function (k, B, C) { k(C(3.4, 3.4, 22, 7), '#e9edf0', 0, 0, 0); k(Models.K(3.4, 9, 7), '#ff4a32', 0, -15, 0, Math.PI); k(B(12, 7, 1.4), ST, 0, 10, 0); k(B(1.4, 7, 12), ST, 0, 10, 0); k.g(Models.K(2.6, 12, 6), '#ffc24a', 0, 17, 0); }); }
  function blockM(v) { return mk3(function (k, B, C) { var i; k.s(X.rect(36, 57), X.rect(18, 57), 12, '#a19d8e', 0, 6, 0); k.s(X.rect(17, 56), X.rect(12, 54), 36, CO, 0, 30, 0); k(B(13, 3, 55), '#cfcbbb', 0, 48, 0); for (i = -1; i <= 1; i += 2) k(B(2, 26, 3), '#8b887c', i * 7.6, 28, 12); if (v) { k.s(X.rect(15.8, 57), X.rect(15, 56.4), 6, OR, 0, 33, 0); for (i = -1; i <= 1; i++) k(C(5, 5, 17, 6), i ? '#b9a06a' : '#a89058', 0, 52, i * 17, HALF); } else k(B(18, 7, 10), '#7d7a70', 0, 30, -14); }); }
  function gateM() { return mk3(function (k, B, C) { var i; k(B(8, 50, 84), ST, 0, 27, 0); for (i = -1; i <= 1; i += 2) { k(B(10, 5, 84), LT, 0, 27 + i * 23, 0); k(B(10, 50, 5), LT, 0, 27, i * 40); k(B(9.4, 5, 90), DK, 0, 27, 0, i * 0.5, 0, 0); } k(B(10.4, 8, 60), OR, 0, 27, 0); k.g(B(11, 4, 8), '#ff5a3a', 0, 46, 34); }); }
  function coverM() { return mk3(function (k, B, C) { k.s(X.oct(78, 78, 18), X.oct(62, 62, 14), 28, '#a29e90', 0, 14, 0); k.s(X.oct(58, 58, 13), X.oct(46, 46, 11), 8, CO, 0, 32, 0); k(B(64, 4, 30), OR, 0, 20, 0); k(B(30, 4, 66), DK, 0, 20, 0); k(C(8, 8, 5, 8), '#59646e', 8, 38, -6); k(C(5, 5, 26, 6), '#b9a06a', -12, 38, 12, 0, 0.6, HALF); }); }
  function floorM() {
    var T = X.tri(), r = World.rng(77, 5), i, j, a, h, Y = 0.9, q4 = function (r0, r1, a0, a1, c, y) { T.q([cos(a0) * r0, y, sin(a0) * r0], [cos(a1) * r0, y, sin(a1) * r0], [cos(a1) * r1, y, sin(a1) * r1], [cos(a0) * r1, y, sin(a0) * r1], c); };
    var tone = function () { return X.mix('#8f8b7f', '#aaa698', r()); };
    for (i = 0; i < 5; i++) for (j = 0, h = 6 + i * 6; j < h; j++) { a = TAU / h; q4(i * 40 + 1.5, i * 40 + 38.5, j * a + 0.02 + i * 0.2, (j + 1) * a - (1.4 / (i * 40 + 20)) + i * 0.2, tone(), Y); }
    for (j = 0; j < 44; j++) { a = TAU / 44; q4(200, 206, j * a, (j + 0.82) * a, '#f3efdc', Y + 0.4); if (j % 2) q4(K.ram.R - 2.5, K.ram.R + 2.5, j * a, (j + 0.6) * a, '#ffb050', Y + 0.3); }
    for (i = 0; i < 4; i++) { var c = cos(i * HALF), s = sin(i * HALF), p = function (x, z, y) { return [x * c - z * s, y, x * s + z * c]; };
      for (j = 0; j < 7; j++) for (h = -1; h <= 1; h += 2) { if (j > 0 && r() < 0.06) continue; var x0 = 208 + j * 46 + r() * 3, z0 = h * 1.5, z1 = h * (56 + r() * 10); T.q(p(x0, Math.min(z0, z1), Y), p(x0, Math.max(z0, z1), Y), p(x0 + 42, Math.max(z0, z1), Y), p(x0 + 42, Math.min(z0, z1), Y), tone()); }
      for (j = 0; j < 7; j++) T.q(p(218 + j * 46, -3, Y + 0.4), p(218 + j * 46, 3, Y + 0.4), p(240 + j * 46, 3, Y + 0.4), p(240 + j * 46, -3, Y + 0.4), '#ffb050'); }
    var g = T.geo(); if (g.attributes.normal.getY(0) < 0) { var ps = g.attributes.position.array; for (i = 0; i < ps.length; i += 9) for (j = 0; j < 3; j++) { a = ps[i + 3 + j]; ps[i + 3 + j] = ps[i + 6 + j]; ps[i + 6 + j] = a; } g.computeVertexNormals(); }
    return g;
  }
  function fieldM() {
    var u = { uT: { value: 0 }, uM: { value: 0 }, uK: { value: 0 }, uV: { value: 0 }, uF: { value: 0 }, uX: { value: 0 }, uO: { value: 0 }, uA: { value: new THREE.Vector2(1, 0) }, uC: { value: col3(K.c) }, uS: { value: col3(K.safe) } }, f1 = function (v) { return v.toFixed(1); };
    var m = PM({ uniforms: u, vertexShader: 'varying vec2 vP;\nvoid main() { vP = position.xz * ' + f1(K.ring) + '; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT; uniform float uM; uniform float uK; uniform float uV; uniform float uF; uniform float uX; uniform float uO; uniform vec2 uA; uniform vec3 uC; uniform vec3 uS; varying vec2 vP;', 'void main() {',
        '  float d = length(vP), R = ' + f1(K.ring) + '; if (d > R - 8.0) discard;', '  float al = dot(vP, uA), pe = dot(vP, vec2(-uA.y, uA.x)), s, live = 1.0;',
        '  if (uM < 0.5) { s = d - ' + f1(K.rk.safe) + '; live = 1.0 - uX * smoothstep(uF - 10.0, uF + 30.0, d); }', '  else if (uM < 1.5) s = ' + f1(K.ram.R) + ' - d;',
        '  else if (uM < 2.5) { s = ' + f1(K.col.hw) + ' - abs(pe); live = 1.0 - uX * (1.0 - smoothstep(uF - 50.0, uF, abs(al))); }',
        '  else { float z = pe - uO, st = ' + f1(K.air.step) + '; z -= floor(z / st + 0.5) * st; s = ' + f1(K.air.hw) + ' - abs(z); live = 1.0 - uX * (1.0 - smoothstep(uF - 40.0, uF + 10.0, al)); }',
        '  float ins = smoothstep(-2.0, 18.0, s), out1 = 1.0 - smoothstep(R - 90.0, R - 24.0, d), h = smoothstep(-0.2, 0.2, sin((vP.x + vP.y) * 0.15 - uT * (2.5 + 5.0 * uK)));',
        '  float red = ins * live * out1 * (0.17 + 0.14 * uK + h * (0.16 + 0.26 * uK)) + live * out1 * exp(-pow((s - 5.0) / 5.0, 2.0)) * (0.35 + 0.35 * uK);',
        '  float lit = smoothstep(6.0, 40.0, -s) * out1 * (uM > 1.5 && uM < 2.5 ? 0.06 : 0.26 + 0.06 * sin(uT * 6.0)) + out1 * exp(-pow((s + 8.0) / 5.0, 2.0)) * 0.85;',
        '  gl_FragColor = vec4(uC, 1.0);', OUT, '  vec3 C = gl_FragColor.rgb;', '  gl_FragColor = vec4(uS, 1.0);', OUT, '  vec3 S = gl_FragColor.rgb;', '  gl_FragColor = vec4(C * red + S * lit, clamp(red + lit * 0.75, 0.0, 1.0)) * uV;', '}'].join('\n') });
    var o = { mesh: new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-HALF), m), u: u }; o.mesh.frustumCulled = false; o.mesh.renderOrder = 4.4; return o;
  }
  function batches(V, add) {
    var B3 = View3D.Batch, L = { hull: [hullM(), 1], track: [trackM(), 4], tur: [turM(), 1], bar: [barM(), 3], tow: [towM(), 1], rad: [radM(), 1], rack: [rackM(), 2], door: [doorM(), 4], plow: [plowM(), 2], tank: [tankM(), 8], plane: [planeM(), 5], miss: [missM(), 48], bl0: [blockM(0), 60], bl1: [blockM(1), 60], gate: [gateM(), 8], cover: [coverM(), 4], tower: [X.towerM(), 8] }, k, m;
    P = X.hqb = {};
    var mk = function (geo, mat, n, w, sh) { var b = add(new B3(geo, mat, n, true, w)); b.mesh.castShadow = !!sh; b.mesh.receiveShadow = !!sh; b.mesh.renderOrder = 2; return b; };
    for (k in L) { m = L[k][0]; P[k] = mk(m.geo, V.matLit, L[k][1], null, k !== 'miss'); if (m.glow) P[k + 'G'] = mk(m.glow, V.matGlow, L[k][1], P[k]); }
    m = mk3(function (q, B) { q.g(B(2, 32, 62), '#ffc873', 0, 0, 0); q(B(1, 1, 1), DK, 0, 0, 0); }); P.lamp = mk(m.glow, V.matGlow, 2);
    P.tread = mk(new THREE.BoxGeometry(6, 3.4, 36).toNonIndexed(), V.matLit, 60, null, true); m = P.tread.mesh.geometry; m.deleteAttribute('uv'); m.setAttribute('color', new THREE.BufferAttribute(new Float32Array(m.attributes.position.count * 3).fill(1), 3));
    P.floor = mk(floorM(), V.matLit, 1); P.floor.mesh.receiveShadow = true; P.floor.mesh.renderOrder = 0;
    P.fd = fieldM(); P.fd.mesh.visible = false; P.fd.n = 0; P.fd.begin = function () { P.fd.n = 0; }; P.fd.end = function () { P.fd.mesh.visible = P.fd.n > 0; }; add(P.fd);
  }
  var oldB = X.batches;
  X.batches = function (V, add) { oldB.call(this, V, add); batches(V, add); };

  var M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), MA = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler(), P1 = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), HI = null;
  function mat(M, x, y, z, rx, ry, rz) { E1.set(rx || 0, ry || 0, rz || 0, 'YXZ'); Q1.setFromEuler(E1); P1.set(x, y, z); return M.compose(P1, Q1, S1); }
  function ease(k) { k = U.clamp(k, 0, 1); return 1 - (1 - k) * (1 - k); }
  function put(k, M, W, b, lit) { var i = P[k].putM(M); P[k].tint(i, W, b); if (P[k + 'G']) P[k + 'G'].tint(i, W, lit === undefined ? 1 : lit); }
  function fort(V, x, y, f, q) {
    var W = V.markCol('#ffffff'), t = Game.time, Z = q.A, b = q.wr ? 0.5 : 1 + 0.5 * (q.fl || 0), lit = q.wr ? 0.12 : q.lit, up = q.up, i, s, j, sh = q.shake || 0;
    mat(M0, x, -7 * (1 - up) + sh * Math.sin(t * 47), y, 0.012 * sh * Math.sin(t * 39), -f, q.wr ? 0.045 : 0.012 * sh * Math.sin(t * 31));
    put('hull', M0, W, b, lit);
    var LP = 58, AR = Math.PI * 17, PE = 2 * (LP + AR), dk = V.markCol('#8d99a2');
    for (i = 0; i < 4; i++) {
      s = i % 2 ? 1 : -1; var tx = i < 2 ? 54 : -54, tz = s * 79; mat(M1, x + cos(f) * tx - sin(f) * tz, 0, y + sin(f) * tx + cos(f) * tz, 0, -f, 0); put('track', M1, W, b, lit);
      q.tr[s > 0 ? 1 : 0] += (q.mv - s * q.fv * 80) * q.dt / 2;
      for (j = 0; j < 14; j++) { var u = ((j / 14 * PE + q.tr[s > 0 ? 1 : 0]) % PE + PE) % PE, px, py, rz, a; if (u < LP) { px = u - LP / 2; py = 34; rz = 0; } else if (u < LP + AR) { a = HALF - (u - LP) / 17; px = LP / 2 + cos(a) * 17; py = 17 + sin(a) * 17; rz = a - HALF; } else if (u < 2 * LP + AR) continue; else { a = -HALF - (u - 2 * LP - AR) / 17; px = -LP / 2 + cos(a) * 17; py = 17 + sin(a) * 17; rz = a - HALF; }
        P.tread.tint(P.tread.putM(mat(MA, px, py, 0, 0, 0, rz).premultiply(M1)), dk, b); }
    }
    for (i = -1; i <= 1; i += 2) {
      for (s = -1; s <= 1; s += 2) put('door', mat(MA, i * 102, 34, s * (17 + 33 * q.door)).premultiply(M0), W, b);
      j = P.lamp.putM(mat(MA, i * 101, 34, 0).premultiply(M0)); P.lamp.tint(j, W, q.wr ? 0.1 : 0.15 + 1.1 * q.door);
      if (q.blade > 0.02) put('plow', mat(MA, i * (86 + 34 * q.blade), 18, 0, 0, i < 0 ? Math.PI : 0).premultiply(M0), W, b);
      put('rack', mat(MA, -62, 61, i * 40, 0, 0, 1.08 * q.rack).premultiply(M0), W, b);
    }
    var h1 = 60 - 14 * (1 - ease(up * 1.8)), h2 = h1 + 34 - 42 * (1 - ease(up * 1.6 - 0.5));
    mat(M1, x, h1 + M0.elements[13], y, 0, -q.ta, q.wr ? 0.1 : 0); put('tur', M1, W, b, lit);
    for (i = 0; i < 3; i++) put('bar', mat(MA, 52 - 15 * q.rec * (i === 1 ? 1 : 0.8), 14, (i - 1) * 19, 0, 0, q.wr || q.sl ? -0.16 : 0).premultiply(M1), W, b);
    mat(M1, x, h2 + M0.elements[13], y, q.wr ? 0.16 : 0, -f, q.wr ? -0.12 : 0); put('tow', M1, W, b, lit * (q.ov ? 0.6 + 0.4 * Math.sin(t * 22) : 1));
    put('rad', mat(MA, 0, 38 - 4 * q.rad, 0, 0, -q.ra, -0.62 * q.rad).premultiply(mat(M1, x, h2 + M0.elements[13], y)), q.ov ? HI.copy(W).lerp(V.markCol('#ff7a4a'), 0.35 + 0.25 * Math.sin(t * 9)) : W, b, lit);
    return h2 + 38;
  }
  function beam(V, x, y, h, x1, y1, h1, w, c, a) { var i = V.strips.putSeg(x, h, y, x1, h1, y1, w); V.strips.strip(i, c, Math.sqrt((x1 - x) * (x1 - x) + (y1 - y) * (y1 - y) + (h1 - h) * (h1 - h)), 0, 1, a); }
  var LOW = { f_grass: 1, f_flower: 1, f_fern: 1, f_pebble: 1, f_twig: 1, f_leaf: 1, f_hoar: 1, f_clod: 1, f_paw: 1, f_sprout: 1, f_dot: 1, f_gfern: 1, f_cup: 1, f_fan: 1, f_cone: 1, f_slab: 1 };
  function mow(V, x, y, key, ring) {
    var L = V.decoList, i, j, n, N, q;
    if (L) for (i = 0; i < L.length; i++) {
      N = L[i].near;
      if (L[i].hqK === key || !N || !N.length) continue;
      L[i].hqK = key;
      for (j = n = 0; j < N.length; j++) { q = N[j]; var dx = Math.abs(q.x - x), dy = Math.abs(q.y - y), d = Math.sqrt(dx * dx + dy * dy); if (q.k.indexOf('f_trunk') && d < K.ring + 34 && (d < 212 || (Math.min(dx, dy) < 64 && !(q.k === 'f_grass' && Math.min(dx, dy) > 50)) || (ring && !LOW[q.k]))) continue; N[n++] = q; }
      if (n < N.length) { N.length = n; X.nSrc = null; }
    }
  }
  function sync(V) {
    var t = Game.time, i, a, g, q, W, o, e = B && !B.dead ? B : null, dt = Math.min(0.05, Math.max(0, t - (sync.t || t))), x, y, c, k, dark = V.dark || 0;
    sync.t = t;
    if (!P) return;
    W = V.markCol('#ffffff'); HI = HI || new THREE.Color();
    if (TR && tron(TR.k, Game.player)) {
      q = Game.player; c = V.markCol(TC[TR.k]); k = Math.min(1, TR.t * 2);
      i = V.rings.put(q.x, 1.9, q.y, 0, q.r + 20, 1, q.r + 20); V.rings.disc(i, c, 0.12, 1.3, 0.22, 0.85 * k); V.halo(q.x, 18, q.y, q.r + 24, c, 0.25 * k);
      for (i = 0; i < 3; i++) { a = t * 3.4 + i * TAU / 3; V.halo(q.x + cos(a) * (q.r + 18), 12, q.y + sin(a) * (q.r + 18), 10, c, 0.95 * k); }
    }
    if (e && (!A || A.e !== e)) mow(V, e.x, e.y, 'z' + Math.round(e.x) + ':' + Math.round(e.y), false); else if (A && !A.end) mow(V, A.x, A.y, A, true);
    if (e && (!A || A.e !== e)) { P.floor.put(e.x, 0, e.y, 0, 1, 1, 1); fort(V, e.x, e.y, e.ang || 0, { A: null, up: 0, lit: 0.3, fl: e.flash > 0 ? 1 : 0, sl: true, tr: [0, 0], mv: 0, fv: 0, dt: 0, door: 0, blade: 0, rack: 0, rec: 0, rad: 1, ta: (e.ang || 0) + 0.3, ra: 0.5 }); }
    if (!A) return;
    o = A.o; x = A.end ? A.wx : A.e.x; y = A.end ? A.wy : A.e.y; k = A.inn * A.inn;
    if (!A.end && A.moved) { g = Math.min(1, 900 / Math.sqrt(A.x0 * A.x0 + A.y0 * A.y0)); x += A.x0 * k * g; y += A.y0 * k * g; }
    g = A.end ? A.up : ease(A.up * 1.4); if (!A.end && !A.moved) g = 1; P.floor.put(A.x, -3 * (1 - g), A.y, 0, 0.35 + 0.65 * g, 1, 0.35 + 0.65 * g);
    for (i = 0; i < K.n; i++) {
      var im = i % 15, nr = Math.min(im, 14 - im), ds = nr / 7; a = (i + 0.5) / K.n * TAU;
      if (nr < 2) continue;
      g = A.end ? A.up : U.clamp(A.up * 2 - ds, 0, 1); if (g <= 0) continue;
      k = A.end ? -60 * (1 - g) : 300 * (1 - g * g) * (g < 1 ? 1 : 0); q = i % 3 ? 'bl0' : 'bl1'; c = P[q].put(A.x + cos(a) * K.ring, k, A.y + sin(a) * K.ring, a, 1, 1, 1); P[q].tint(c, W, 1);
      if (nr === 2) { c = P.tower.put(A.x + cos(a) * (K.ring + 4), A.end ? k * 2 : -110 * (1 - ease(A.up * 1.5)), A.y + sin(a) * (K.ring + 4), a + Math.PI, 46, 46, 46); P.tower.tint(c, W, 1); P.towerG.tint(c, W, 1.2);
        if (!A.end && A.up >= 1) { var ph = t * 0.6 + i, R1 = o ? 60 : 250 + 90 * Math.sin(ph), b1 = a + Math.PI + (o ? 0 : 0.5 * Math.sin(ph * 0.7)), bx = A.x + cos(a) * (K.ring - 18), by = A.y + sin(a) * (K.ring - 18), sx = o ? A.e.x + cos(a) * 60 : bx + cos(b1) * R1, sy = o ? A.e.y + sin(a) * 60 : by + sin(b1) * R1; beam(V, bx, by, 98, sx, sy, 4, 46, V.markCol('#ffe9b8'), (0.07 + 0.15 * dark) * (o ? 0.6 : 1)); c = V.glows.put(sx, 2.2, sy, 0, 62, 1, 62); V.glows.disc(c, V.markCol('#ffe9b8'), 0, 1.4, 1, 0.12 + 0.3 * dark); } }
    }
    for (i = 0; i < 4; i++) {
      a = i * HALF; g = A.end ? A.up : ease(A.up * 1.6 - 0.2);
      for (c = -1; c <= 1; c += 2) { k = c * (43 + 74 * A.gates[i]); q = P.gate.put(A.x + cos(a) * K.ring - sin(a) * k, -62 * (1 - g), A.y + sin(a) * K.ring + cos(a) * k, c < 0 ? a + Math.PI : a, 1, 1, 1); P.gate.tint(q, W, 1); P.gateG.tint(q, W, A.gates[i] > 0.1 ? 1.6 : 0.6); }
      if (!A.end && A.gates[i] > 0.08) {
        k = 6 + 80 * A.gates[i]; var gx = A.x + cos(a) * K.ring, gy = A.y + sin(a) * K.ring, gc = V.markCol(K.c), fk = 0.55 + 0.45 * A.gf[i];
        for (c = 0; c < 6; c++) beam(V, gx + sin(a) * k, gy - cos(a) * k, 6 + c * 9, gx - sin(a) * k, gy + cos(a) * k, 6 + c * 9, 10 + 5 * A.gf[i], gc, fk * (0.8 + 0.2 * Math.sin(t * 9 + c * 1.7)));
        beam(V, gx + sin(a) * k, gy - cos(a) * k, 28, gx - sin(a) * k, gy + cos(a) * k, 28, 74, gc, 0.35 * fk + 0.35 * A.gf[i]);
      }
      a += HALF / 2; q = P.cover.put(A.x + cos(a) * K.cover.R, -46 * (1 - g), A.y + sin(a) * K.cover.R, 0.4 * i, 1, 1, 1); P.cover.tint(q, W, 1);
    }
    var w = !A.end && A.e.openT > 0 && A.e.openK > 1, die = A.end ? ease(A.die / 1.5) : 0, top;
    top = fort(V, x, y, A.face, { A: A, up: A.end ? 1 - die : A.up, lit: 1, fl: Math.max(A.hot * 0.35, A.e.flash > 0 && !A.end ? 0.6 : 0), wr: A.end, tr: A.tr || (A.tr = [0, 0]), mv: A.end ? 0 : A.mv || 0, fv: A.end ? 0 : A.fv, dt: dt, door: A.end ? 0.6 : A.door, blade: A.blade, rack: A.rack, rec: A.rec, rad: A.end ? 1 : A.rad, ta: A.ta, ra: A.ra, ov: w,
      shake: A.end ? Math.max(0, 1 - A.die) * 2 : (A.up < 1 ? 1.5 : (o && o.k === 1 ? 1 : 0)) });
    if (!A.end && A.up > 0.8) V.halo(x, top + 10, y, 44, V.markCol(w ? '#ff7a4a' : K.holo), w ? 0.5 : 0.35);
    if (A.end) { k = U.clamp((A.die - 0.5) / 1.2, 0, 1) * U.clamp((K.fin.life - 3 - A.t) / 2.5, 0, 1); if (k > 0) { for (i = 0; i < K.fin.beams; i++) { a = i / K.fin.beams * TAU + t * 0.12; g = 90 + 330 * ease((A.die - 0.5) / 3); beam(V, x + cos(a) * 60, y + sin(a) * 50, 20, x + cos(a) * g, y + sin(a) * g, 640, 80, V.markCol(i % 2 ? '#fff1c4' : '#bdfff4'), 0.55 * k); V.halo(x + cos(a) * 60, 26, y + sin(a) * 50, 34, V.markCol('#fff1c4'), 0.8 * k); } } }
    if (o) { c = V.markCol(o.st === 1 ? K.holo : '#ff7a5a'); beam(V, x, y, top + 8, x, y + 1, top + 78, 74, c, 0.5 + 0.12 * Math.sin(t * 23)); V.halo(x, top + 12, y, 34, c, 0.8); }
    if (o && !A.end) {
      q = P.fd.u; k = o.st === 1 ? 1 - o.t / o.T : 1; P.fd.n = 1; P.fd.mesh.position.set(A.x, 2.2, A.y); P.fd.mesh.scale.set(K.ring, 1, K.ring);
      q.uT.value = t; q.uM.value = o.k; q.uK.value = k; q.uX.value = o.st === 2 ? 1 : 0; q.uA.value.set(cos(o.a), sin(o.a)); q.uO.value = o.off; q.uV.value = Math.min(1, k * 6);
      q.uF.value = o.k === 0 ? o.f : (o.k === 2 ? o.f - (K.col.n - 1) * K.col.gap - 40 : o.f - K.air.lag);
      if (o.k === 2 && o.st === 2) cars(o, function (px, py, b, d) { g = K.col.r; i = P.tank.put(px, 1 + 1.2 * Math.abs(Math.sin(t * 17 + d)), py, b, g, g, g); P.tank.tint(i, W, 1); P.tankG.tint(i, W, 1.3); if (Math.random() < 0.25) FX.burst(px - cos(b) * 40, py - sin(b) * 40, 1, K.dust, 70, 0.6, 7); });
      if (o.k === 3 && o.st === 2) lanes(o, function (px, py, n) { g = 46; i = P.plane.putR(px, 168 + 8 * Math.sin(t * 5 + n), py, 0.08 * Math.sin(t * 4 + n * 2), -o.a, 0, g); P.plane.tint(i, W, 1.05); P.planeG.tint(i, W, 1.4); i = V.shadows.put(px, 1.2, py, o.a, 58, 1, 50); V.shadows.disc(i, null, 0, 1.2, 1, 0.5); beam(V, px - cos(o.a) * 60, py - sin(o.a) * 60, 168, px - cos(o.a) * 200, py - sin(o.a) * 200, 168, 16, V.markCol('#ffb050'), 0.6); });
      if (o.k === 0) for (i = -1; i <= 1; i += 2) { var px0 = x - cos(A.face) * 36 - sin(A.face) * 40 * i; var py0 = y - sin(A.face) * 36 + cos(A.face) * 40 * i; V.halo(px0, 104, py0, 40, V.markCol(K.amber), (o.st === 1 ? 0.5 * k : 0.9) * (0.7 + 0.3 * Math.sin(t * 30 + i))); if (o.st === 2 && o.t < 0.9) for (g = 0; g < 4; g++) { a = o.t * 900 - g * 90; if (a > 0) beam(V, px0 + g * 5 * i, py0, 110 + Math.max(0, a - 120), px0 + g * 9 * i, py0 + 6, 110 + a, 12, V.markCol('#ffd9a0'), 0.9); } }
    }
    for (i = 0; i < A.rk.length; i++) { q = A.rk[i]; g = q.t / K.rk.fall; P.miss.put(q.x, 20 + 420 * g, q.y, i, 1.25, 1.25, 1.25); c = V.glows.put(q.x, 2.4, q.y, 0, 34, 1, 34); V.glows.disc(c, V.markCol(K.c), 0.12, 0, 0.3, 1 - g); }
    for (i = 0; i < A.S.length; i++) { q = A.S[i]; g = 1 - q.t / q.T; c = V.rings.put(q.x, 2.6, q.y, 0, q.r * (0.5 + 0.8 * g), 1, q.r * (0.5 + 0.8 * g)); V.rings.disc(c, V.markCol(K.amber), 0.14, 0, 0, 1 - g); V.halo(q.x, 14 + 26 * g, q.y, q.r * (0.7 + 0.5 * g), V.markCol(g < 0.3 ? '#fff3c4' : K.amber), 0.95 * (1 - g)); }
    if (w) {
      var gd = V.markCol(K.gold), R0 = 126, nn = Math.ceil(30 * U.clamp(A.e.openT / A.wT, 0, 1)), p2 = (t * 0.9) % 1;
      i = V.rings.put(x, 2.6, y, 0, R0, 1, R0); V.rings.disc(i, gd, 0.06, 0, 0, 0.95); i = V.rings.put(x, 2.6, y, 0, R0 + 60 * (1 - p2), 1, R0 + 60 * (1 - p2)); V.rings.disc(i, gd, 0.05, 0, 0, 0.7 * p2);
      for (i = 0; i < nn; i++) { a = -HALF + i / 30 * TAU; k = a + TAU / 30; c = V.lines.line(x + cos(a) * (R0 + 13), y + sin(a) * (R0 + 13), x + cos(k) * (R0 + 13), y + sin(k) * (R0 + 13), 10, 2.8); V.lines.strip(c, V.markCol('#fff1b0'), 27, 0, 0, 0.95); }
      if (Math.random() < dt * 14) FX.burst(x + U.rand(-50, 50), y + U.rand(-44, 44), 1, '#e3e8eb', 60, 0.7, 5);
    }
  }
  function main() {
    var L = [], G = [], I = new THREE.Matrix4(), M = new THREE.Matrix4(), i, s, S = new THREE.Matrix4().makeScale(1 / 100, 1 / 100, 1 / 100);
    var add = function (m, N) { var g = m.geo.clone(); g.applyMatrix4(N); L.push(g); if (m.glow) { g = m.glow.clone(); g.applyMatrix4(N); G.push(g); } };
    add(hullM(), I); add(turM(), mat(M, 0, 60, 0, 0, -0.25)); for (i = -1; i <= 1; i++) add(barM(), mat(M, 0, 14, i * 19).multiply(mat(new THREE.Matrix4(), 52, 0, 0)).premultiply(mat(new THREE.Matrix4(), 0, 60, 0, 0, -0.25)));
    add(towM(), mat(M, 0, 87, 0)); add(radM(), mat(M, 0, 125, 0, 0, -0.5));
    for (i = -1; i <= 1; i += 2) { add(rackM(), mat(M, -62, 61, i * 40, 0, 0, 0.55)); for (s = -1; s <= 1; s += 2) { add(trackM(), mat(M, i * 54, 0, s * 79)); add(doorM(), mat(M, i * 102, 34, s * 17)); } }
    L = join(L); G = join(G); L.applyMatrix4(S); G.applyMatrix4(S);
    return { main: { geo: L, glow: G }, fit: 1.75, thumb: null };
  }

  F.reg('hq', {
    slot: 9, floor: 115, K: K,
    def: {
      shape: 8, hpMul: 1, dmgMul: 1.4, speed: 0, r: 76, tier: 2, body: ST, trim: '#ff9a3c', phases: [0.5],
      ru: { n: 'ШТАБ', d: 'Крепость на гусеницах отдаёт приказы. Значок над башней говорит, что будет, свет на земле - где безопасно. Ракеты: встань вплотную. Таран: отъезжай к стене. Колонна: уйди с дороги. Налёт: встань между полосами. Броня держит урон (x0.6). Приказ прошёл, а ты цел - башня перегреется: ранит себя и открыта (урон x1.6)' },
      en: { n: 'HEADQUARTERS', d: 'A fortress on tracks that gives orders. The icon above its tower says what comes, the light on the ground shows where it is safe. Missiles: get close. Ram: back to the wall. Column: off the road. Air raid: stand between the lines. Its armor holds damage (x0.6). Survive an order untouched and the tower overheats: it hurts itself and lies open (damage x1.6)' },
      tr: { n: 'KARARGÂH', d: 'Emirler veren paletli kale. Kulenin üstündeki işaret ne geleceğini, yerdeki ışık nerenin güvenli olduğunu söyler. Füzeler: kaleye yaklaş. Koçbaşı: duvara kaç. Konvoy: yoldan çık. Hava akını: şeritlerin arasında dur. Zırh hasarı tutar (x0.6). Emri hasarsız atlatırsan kule aşırı ısınır: kendine zarar verir ve açık kalır (hasar x1.6)' },
      de: { n: 'HAUPTQUARTIER', d: 'Eine Festung auf Ketten gibt Befehle. Das Zeichen über dem Turm sagt, was kommt, das Licht am Boden zeigt, wo es sicher ist. Raketen: nah heran. Rammen: zur Wand. Kolonne: runter vom Weg. Luftangriff: zwischen die Streifen. Die Panzerung hält Schaden ab (x0.6). Überstehst du einen Befehl unversehrt, überhitzt der Turm: Er verletzt sich selbst und liegt offen (Schaden x1.6)' },
      es: { n: 'CUARTEL GENERAL', d: 'Una fortaleza con orugas que da órdenes. El icono sobre la torre dice qué viene, la luz del suelo muestra dónde es seguro. Misiles: acércate. Embestida: al muro. Columna: fuera del camino. Bombardeo: entre las franjas. Su blindaje aguanta el daño (x0.6). Supera una orden ileso y la torre se sobrecalienta: se daña a sí misma y queda abierta (daño x1.6)' },
      pt: { n: 'QUARTEL-GENERAL', d: 'Uma fortaleza sobre esteiras que dá ordens. O ícone sobre a torre diz o que vem, a luz no chão mostra onde é seguro. Mísseis: chegue perto. Investida: para o muro. Coluna: saia da estrada. Bombardeio: fique entre as faixas. A blindagem segura o dano (x0.6). Passe por uma ordem ileso e a torre superaquece: ela se fere e fica aberta (dano x1.6)' },
      ai: ai, onPhase: function (e) { e.t1 = 0.8; }, onReset: reset
    },
    tr: {
      ic: '★', N: { order: { every: 30, first: 5, t: 8, dmg: 0.25, sp: 0.25, heal: 0.15 } }, step: trStep,
      st: function (N) { N = N.order; return [['dmgP', N.dmg * 100, 'atkGo'], ['heal', N.heal * 100, 'fixP'], ['t', N.t, 'orderT'], ['cd', N.every]]; },
      ru: { n: 'ПРИКАЗ', d: 'Машина получает случайный приказ. АТАКА: больше урона, МАРШ: быстрее ход, РЕМОНТ: машина чинится' },
      en: { n: 'ORDER', d: 'The car gets a random order. ATTACK: more damage, MARCH: more speed, REPAIR: the car is repaired' },
      tr: { n: 'EMİR', d: 'Makine rastgele bir emir alır. HÜCUM: daha çok hasar, İLERİ: daha hızlı, ONARIM: makine onarılır' },
      de: { n: 'BEFEHL', d: 'Die Maschine erhält einen zufälligen Befehl. ANGRIFF: mehr Schaden, MARSCH: mehr Tempo, REPARATUR: sie wird repariert' },
      es: { n: 'ORDEN', d: 'La máquina recibe una orden al azar. ATAQUE: más daño, MARCHA: más velocidad, REPARACIÓN: se repara' },
      pt: { n: 'ORDEM', d: 'A máquina recebe uma ordem aleatória. ATAQUE: mais dano, MARCHA: mais velocidade, REPARO: ela se conserta' }
    },
    clean: clean, tick: tick, lair: lair, hit: hit, draw: draw, drawE: drawE, main: main, sync: sync,
    fx: function (V, e, c, g) { g.visible = false; },
    solid: function () { return !!A && A.st < 2; },
    near: function (N) { if (A && A.st < 2) for (var i = 0; i < A.segs.length; i++) N.push(A.segs[i]); }
  });
})();
