
Forest.K.teleport = {
  c: '#4ae8ff', c2: '#ff5ad1',
  ring: 480, near: 130, jump: 330, pad: 90, n: 58, w: 54, grow: 0.9, fall: 1.2,
  walk: 38, walk2: 44, leash: 180, turn: 0.8, gr: 40,
  face: 0.6, dev: 0.6, push: [400, 0.25], inv: 0.5, cd: 1.5,
  body: 0.5, gold: 1.6,
  rest: [1.5, 2.2], rest2: [1.1, 1.7],
  volley: { tell: 0.8, n: 7, arc: 1.1, sp: 260, k: 0.65, r: 7, gap: 0.45 },
  pull: { tell: 0.6, t: 2, r: 420, v: 100, k: 0.93 },
  beam: { tell: 1, t: 1.5, w: 58, k: 1.3, ride: 0.5 },
  move: { every: 10, every2: 7, leave: 0.5, tell: 1, rise: 0.35, r: [250, 340], car: 170, face: 0.4 },
  ret: { n: 3, n2: 4, max: 8, gap: 0.22, types: ['grunt', 'runner', 'grunt', 'runner'] }
};
Forest.foes.tpgate = { hp: 100, speed: 0, dmg: 0, r: 40, coins: 0, xp: 0, body: '#e9ecea', trim: '#ff5ad1', from: 1e9, w: 0, pylon: true, heavy: true, tpg: true, ru: 'Ворота', en: 'Gate' };
Forest.bossDefs.push({
  id: 'teleport', map: 'forest', shape: 4, hpMul: 0.66, dmgMul: 1.4, speed: 38, r: 40, mdl: 0.82, tier: 0,
  body: '#e9ecea', trim: '#4ae8ff',
  ru: { n: 'ТЕЛЕПОРТ', d: 'Ходячие ворота, вторые, розовые, стоят на арене. Что влетело в одни, вылетает из других: пули, враги, твоя машина. Корпус держит пули (урон x0.5), а выстрел в круг розовых ворот прилетает в босса с уроном x1.6' },
  en: { n: 'TELEPORT', d: 'A walking gate, its pink twin stands in the arena. Whatever flies into one comes out of the other: bullets, enemies, your car. The frame shrugs off bullets (damage x0.5), but a shot into the pink gate hits the boss for x1.6 damage' },
  phases: [0.5],
  ai: function (e, dt, d) { Forest.tpStep(e, dt, d); },
  onPhase: function (e) { e.t1 = 0.8; },
  onReset: function (e) { Forest.tpReset(e); }
});

Forest.tpB = null; Forest.tp = null; Forest.lb = null; Forest.tpF = []; Forest.px = null; Forest.px2 = null; Forest.pxC = 0; Forest.pxU = 0; Forest.tpK = 0;
Forest.tpClean = function () { this.tpB = null; this.tp = null; this.lb = null; this.tpF.length = 0; this.px = this.px2 = null; this.pxC = 0; this.pxU = 0; this.tpK = 0; };

Forest.tpWrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
Forest.tpFlash = function (x, y, a, c, out) {
  var F = this.tpF, T = out === 2 ? 0.28 : (out === 3 ? 0.7 : 0.5);
  if (F.length > 40) F.shift();
  F.push({ x: x, y: y, a: a, c: c, k: out, t: 0, T: T });
  if (out > 1) return;
  FX.ring(x, y, 8, out ? 74 : 54, c, 0.4, 5, true);
  FX.burst(x, y, out ? 14 : 8, c, out ? 260 : 150, 0.4, 3.5);
};

Forest.tpLair = function (pos, p) {
  var L = CFG.boss.lair, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i, B = [], K = this.K.teleport;
  for (i = 0; i < A.length; i++) B = B.concat(this.basesOf(A[i]));
  for (i = 0; i < A.length; i++) {
    var g = A[i].glade;
    if (!g) continue;
    var d = U.dist(p.x, p.y, g.x, g.y);
    if (d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
    var s = Math.abs(d - (L.dMin + L.dMax) / 2);
    for (var j = 0; j < B.length; j++) if (U.dist(g.x, g.y, B[j].x, B[j].y) < K.ring + B[j].R) { s += 600; break; }
    if (s < bs) { bs = s; best = g; }
  }
  return best ? { x: best.x, y: best.y } : this.offBase(pos);
};
Forest.tpClear = function (x, y, far) {
  var K = this.K.teleport, b = World.block, V = window.View3D, R = K.ring + K.pad, M = R + 60, p = Game.player, n = 0;
  for (var cx = Math.floor((x - M) / b); cx <= Math.floor((x + M) / b); cx++) for (var cy = Math.floor((y - M) / b); cy <= Math.floor((y + M) / b); cy++) {
    var c = World.chunk(cx, cy), hit = false;
    for (var j = c.walls.length - 1; j >= 0; j--) {
      var w = c.walls[j], mx = w.x + w.w / 2, my = w.y + w.h / 2, rr = w.rw ? w.rw.m : Math.max(w.w, w.h) / 2;
      if (U.dist(mx, my, x, y) > R + rr) continue;
      if (w.kind !== 'trunk' && !(w.low && !w.bs && !w.fell)) continue;
      if (far && U.dist2(mx, my, p.x, p.y) < far * far) { n++; continue; }
      if (w.kind === 'trunk') this.felled[Math.round(w.tx) + ':' + Math.round(w.ty)] = 2;
      else this.broken[Math.round(w.x) + ':' + Math.round(w.y)] = 1;
      c.walls.splice(j, 1);
      var ni = World.near.indexOf(w);
      if (ni >= 0) World.near.splice(ni, 1);
      if (!far) FX.burst(mx, my, 8, '#8a7552', 200, 0.5, 4);
      hit = true;
    }
    if (hit && V && V.decoCache) { delete V.decoCache[cx + ':' + cy]; V.decoKey = null; }
  }
  return n;
};
Forest.tpArena = function (e) {
  var K = this.K.teleport, p = Game.player, lim = K.ring - K.near, d = U.dist(e.x, e.y, p.x, p.y), a, i, x, y;
  if (d > lim * 2) {
    this.tpFlash(e.x, e.y, e.tfa, K.c, 0);
    a = Input.move.x || Input.move.y ? this.hd : U.angleTo(p.x, p.y, e.x, e.y);
    e.x = p.x + Math.cos(a) * K.jump; e.y = p.y + Math.sin(a) * K.jump;
    e.tfa = e.sleepAng = a + Math.PI;
    this.tpFlash(e.x, e.y, e.tfa, K.c, 1);
    Snd.play('blink');
    d = K.jump;
  }
  x = e.x; y = e.y;
  if (d > lim) { a = U.angleTo(e.x, e.y, p.x, p.y); x += Math.cos(a) * (d - lim); y += Math.sin(a) * (d - lim); }
  e.anchorX = x; e.anchorY = y; e.tcx = x; e.tcy = y;
  this.tpClear(x, y, 0);
  var A = this.tp = { e: e, x: x, y: y, ring: K.ring, R: K.ring, Rx: K.ring, roots: [], segs: [], up: 0, t: 0, st: 1, walls: [], gate: [], gateA: 0, boxes: [],
    g: null, gx: 0, gy: 0, ga: 0, gu: 0, gv: 0, mv: null, end: false, q: 0, qt: 0, pU: 0, px: p.x, py: p.y };
  for (i = 0; i < K.n; i++) {
    a = i / K.n * Math.PI * 2;
    var rx = x + Math.cos(a) * K.ring, ry = y + Math.sin(a) * K.ring;
    A.segs.push({ x: rx - K.w / 2, y: ry - K.w / 2, w: K.w, h: K.w, kind: 'tproot', inst: true });
    A.roots.push({ x: rx, y: ry, a: a, d: Math.random() * 0.45, s: U.rand(0.85, 1.2), f: i % 2, r: U.rand(-0.35, 0.35) });
  }
  World.shut = A; e.arena = A;
  var s = this.tpSpot(A, e, p);
  A.gx = s.x; A.gy = s.y; A.ga = A.gv = s.a;
  this.tpGate(A);
  this.tpKeep(A, true);
  FX.ring(x, y, 60, K.ring, '#8a7552', 0.8, 8, true);
  FX.shake(12);
  Snd.play('quake');
  e.m.mvT = K.move.every;
  return A;
};
Forest.tpGate = function (A) {
  var g = A.g = Enemies.spawn('tpgate', A.gx, A.gy, false, true);
  if (!g) return;
  g.owner = A.e; g.r = this.K.teleport.gr; g.hp = g.maxHp = 1e9; g.zz = true; g.hid = 1; g.ang = A.gv;
};
Forest.tpSpot = function (A, e, p) {
  var K = this.K.teleport, M = K.move, bx = e.x, by = e.y, bs = -1e9;
  for (var i = 0; i < 30 && bs < 0; i++) {
    var a = Math.random() * 6.2832, r = U.rand(M.r[0], M.r[1]), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, s = 0;
    var dc = U.dist(x, y, A.x, A.y), dp = U.dist(x, y, p.x, p.y);
    if (dc > K.ring - 100) s -= (dc - K.ring + 100) * 4;
    if (dp < M.car) s -= (M.car - dp) * 4;
    if (dp > 430) s -= dp - 430;
    if (!World.freeAt(x, y, 44)) s -= 300;
    if (s > bs) { bs = s; bx = x; by = y; }
  }
  return { x: bx, y: by, a: U.angleTo(bx, by, p.x, p.y) + U.rand(-M.face, M.face) };
};
Forest.tpKeep = function (A, all) {
  var K = this.K.teleport, p = Game.player, L = Game.enemies, i, d, lim = K.ring - K.w / 2 - 4;
  d = U.dist(p.x, p.y, A.x, A.y);
  if (d > lim - p.r + 14 || (all && d > lim - p.r)) { var a = Math.atan2(p.y - A.y, p.x - A.x); p.x = A.x + Math.cos(a) * (lim - p.r - 6); p.y = A.y + Math.sin(a) * (lim - p.r - 6); this.lx = p.x; this.ly = p.y; }
  if (!all) return;
  for (i = 0; i < L.length; i++) {
    var o = L[i];
    if (o.dead || o.boss || o.air || o.def.tpg) continue;
    d = U.dist(o.x, o.y, A.x, A.y) || 1;
    if (Math.abs(d - K.ring) > K.w * 0.7 + o.r) continue;
    var r = d < K.ring ? K.ring - K.w * 0.75 - o.r : K.ring + K.w * 0.75 + o.r;
    o.x = A.x + (o.x - A.x) / d * r; o.y = A.y + (o.y - A.y) / d * r;
  }
};
Forest.tpEnd = function (A) {
  A.end = true;
  if (A.st < 2) World.arenaBreak(A);
  if (A.e && A.e.arena === A) A.e.arena = null;
  A.mv = null;
  if (A.g) A.g.dead = true;
  A.t = 0;
  this.tpFlash(A.gx, A.gy, A.gv, this.K.teleport.c2, 0);
};

Forest.tpPass = function (o, f, t, mv, off, wide) {
  var K = this.K.teleport, lat = (o.x - f.x) * Math.sin(f.a) - (o.y - f.y) * Math.cos(f.a);
  lat = U.clamp(lat, -wide, wide);
  var a = t.a + U.clamp(this.tpWrap(mv - f.a - Math.PI), -K.dev, K.dev);
  o.x = t.x + Math.cos(t.a) * off - Math.sin(t.a) * lat;
  o.y = t.y + Math.sin(t.a) * off + Math.cos(t.a) * lat;
  return a;
};
Forest.tpCar = function (A, f, t, mv, blue, cf, ct) {
  var K = this.K.teleport, p = Game.player, fx = p.x, fy = p.y;
  this.tpFlash(fx, fy, f.a, cf, 0);
  var a = this.tpPass(p, f, t, mv, blue ? A.e.r + p.r + 8 : p.r + 18, 22);
  World.resolve(p);
  this.tpFlash(p.x, p.y, a, ct, 1); this.tpFlash(t.x, t.y, a, ct, 3);
  Enemies.shove(a, K.push[0], K.push[1]);
  if (p.dashT > 0) p.dashAng = a;
  p.inv = Math.max(p.inv || 0, K.inv);
  A.pU = Game.time + K.cd;
  this.lx = p.x; this.ly = p.y; this.hd = a;
  A.px = p.x; A.py = p.y;
  this.tpN = (this.tpN | 0) + 1;
  FX.bolt(fx, fy, p.x, p.y, ct);
  FX.shake(5);
  Snd.play('blink');
};
Forest.tpFoe = function (A, o, f, t, mv, blue, cf, ct) {
  this.tpFlash(o.x, o.y, f.a, cf, 0);
  var a = this.tpPass(o, f, t, mv, (blue ? A.e.r : 8) + o.r + 6, 26);
  World.resolve(o);
  o.ang = a; o.tpU = Game.time + this.K.teleport.cd;
  this.tpFlash(o.x, o.y, a, ct, 1);
  Snd.play('blink');
};
Forest.tpInto = function (g, x, y, r, vx, vy, wide) {
  var ca = Math.cos(g.a), sa = Math.sin(g.a), dx = x - g.x, dy = y - g.y, al = dx * ca + dy * sa;
  return al < r + 4 && al > -14 && Math.abs(-dx * sa + dy * ca) < wide && vx * ca + vy * sa < -4;
};

Forest.tpSide = function (g, o, out) {
  out.x = g.x; out.y = g.y; out.a = (o.x - g.x) * Math.cos(g.a) + (o.y - g.y) * Math.sin(g.a) < 0 ? g.a + Math.PI : g.a;
  return out;
};

Forest.tpTick = function (dt) {
  var K = this.K.teleport, e = this.tpB, A = this.tp, F = this.tpF, i;
  for (i = F.length - 1; i >= 0; i--) if ((F[i].t += dt) >= F[i].T) F.splice(i, 1);
  if (this.px) this.pxTick(dt);
  if (e && (e.dead || Game.enemies.indexOf(e) < 0)) e = this.tpB = null;
  if (A && !A.end && (A.st === 2 || A.e !== e)) this.tpEnd(A);
  if (A && A.st === 2) {
    A.t += dt; A.up = Math.max(0, 1 - A.t / K.fall); A.gu = Math.max(0, A.gu - dt / 0.5);
    if (A.t >= K.fall) A = this.tp = null;
  }
  if (!e) return;
  if (e.state === 'sleep') {
    e.tfa = e.sleepAng;
    if (e.tcx !== e.anchorX || e.tcy !== e.anchorY) { e.tcx = e.anchorX; e.tcy = e.anchorY; e.tcl = 1; e.tcT = 0; }
    if (e.tcl && (e.tcT -= dt) <= 0) { e.tcT = 0.5; e.tcl = this.tpClear(e.tcx, e.tcy, Game.viewRadius() + 140); }
    return;
  }
  if (!A || A.e !== e) A = this.tpArena(e);
  A.t += dt; A.up = Math.min(1, A.t / K.grow);
  this.tpKeep(A, false);
  if (!A.g || A.g.dead) this.tpGate(A);
  this.tpMove(A, e, dt);
  this.tpFlow(A, e, dt);
};
Forest.tpMove = function (A, e, dt) {
  var K = this.K.teleport, M = K.move, g = A.g, V = A.mv, p = Game.player;
  if (V) {
    V.t -= dt;
    if (V.s === 0) {
      A.gu = Math.max(0, V.t / M.leave);
      if (V.t <= 0) {
        var s = this.tpSpot(A, e, p);
        V.s = 1; V.t = M.tell; V.x = s.x; V.y = s.y;
        Bosses.mark({ k: 'disc', x: s.x, y: s.y, r: K.gr + 14, t: M.tell, c: K.c2, o: e });
        Snd.play('blinkTell');
      }
    } else if (V.s === 1) {
      if (V.t <= 0) {
        V.s = 2; V.t = M.rise; A.gx = V.x; A.gy = V.y; A.ga = A.gv = U.angleTo(V.x, V.y, p.x, p.y) + U.rand(-M.face, M.face);
        this.tpFlash(A.gx, A.gy, A.gv, K.c2, 1);
        Snd.play('blink');
      }
    } else {
      A.gu = Math.min(1, 1 - V.t / M.rise);
      if (V.t <= 0) { A.gu = 1; A.mv = null; A.q = e.ph ? K.ret.n2 : K.ret.n; A.qt = 0.15; }
    }
  } else if (A.gu < 1) A.gu = Math.min(1, Math.max(A.gu, (A.t - 0.3) / 0.6));
  if (A.q > 0 && e.state === 'fight' && (A.qt -= dt) <= 0) {
    A.qt = K.ret.gap; A.q--;
    var L = Game.enemies, n = 0;
    for (var i = 0; i < L.length; i++) if (L[i].tpM && !L[i].dead) n++;
    if (n < K.ret.max) {
      var off = (A.q % 2 ? 1 : -1) * 10, o = Enemies.put(K.ret.types[A.q % 4], A.gx + Math.cos(A.gv) * 24 - Math.sin(A.gv) * off, A.gy + Math.sin(A.gv) * 24 + Math.cos(A.gv) * off);
      if (o) { o.tpM = 1; o.tpU = Game.time + 3; o.ang = A.gv; World.resolve(o); this.tpFlash(o.x, o.y, A.gv, K.c2, 1); }
    }
  }
  if (!(e.m && e.m.act === 3)) A.gv = U.turn(A.gv, A.ga, 3 * dt);
  if (g) { g.x = A.gx; g.y = A.gy; g.ang = A.gv; g.vx = g.vy = 0; g.hid = A.gu < 0.9 ? 1 : 0; g.zz = !!g.hid; g.hp = g.maxHp; }
};
Forest.tpFlow = function (A, e, dt) {
  var K = this.K.teleport, p = Game.player, L = Game.enemies, B = Game.ebullets, i, o, a, d;
  var P = this._tpg || (this._tpg = { x: 0, y: 0, a: 0 }), Q = this._tpb || (this._tpb = { x: 0, y: 0, a: 0 });
  P.x = A.gx; P.y = A.gy; P.a = A.gv; Q.x = e.x; Q.y = e.y; Q.a = e.tfa;
  var F2 = this._tps || (this._tps = { x: 0, y: 0, a: 0 }), G2 = this._tpt || (this._tpt = { x: 0, y: 0, a: 0 });
  var vx = p.x - A.px, vy = p.y - A.py, m = e.m, on = A.gu >= 0.9 && e.state === 'fight';
  if (vx * vx + vy * vy > 3600) vx = vy = 0;
  A.px = p.x; A.py = p.y;
  if (!on) return;
  var hot = m.act === 2 && m.s === 1, now = Game.time;
  if (p.alive && !(A.pU > now) && !p.hook) {
    d = U.dist(p.x, p.y, e.x, e.y);
    a = U.angleTo(e.x, e.y, p.x, p.y);
    if (d < e.r + p.r + (hot ? 8 : 4)) {
      if (hot) {
        if (p.dashT <= 0) { if (!(p.inv > 0)) p.hurt(e.dmg * K.pull.k); if (p.alive) this.tpCar(A, { x: e.x, y: e.y, a: a }, P, a + Math.PI, false, K.c, K.c2); m.brk = true; }
      } else if (Math.abs(this.tpWrap(a - this.tpSide(Q, p, F2).a)) < K.face) this.tpCar(A, F2, P, vx || vy ? Math.atan2(vy, vx) : F2.a + Math.PI, false, K.c, K.c2);
    } else if (this.tpInto(this.tpSide(P, p, G2), p.x, p.y, p.r, vx / dt, vy / dt, K.gr * 0.85)) this.tpCar(A, G2, Q, Math.atan2(vy, vx), true, K.c2, K.c);
  }
  for (i = 0; i < L.length; i++) {
    o = L[i];
    if (o.dead || o.boss || o.def.pylon || o.def.tpg || o.air || o.sub || o.lk || o.chain || o.camp || o.hid || o.lift > 0 || o.tpU > now || o.r > 40) continue;
    d = U.dist2(o.x, o.y, e.x, e.y);
    if (d < (e.r + o.r) * (e.r + o.r)) {
      a = U.angleTo(e.x, e.y, o.x, o.y);
      if (hot) this.tpFoe(A, o, { x: e.x, y: e.y, a: a }, P, a + Math.PI, false, K.c, K.c2);
      else if (Math.abs(this.tpWrap(a - this.tpSide(Q, o, F2).a)) < K.face && o.vx * Math.cos(F2.a) + o.vy * Math.sin(F2.a) < 0) this.tpFoe(A, o, F2, P, Math.atan2(o.vy, o.vx), false, K.c, K.c2);
    } else if (this.tpInto(this.tpSide(P, o, G2), o.x, o.y, o.r, o.vx, o.vy, K.gr * 0.85)) this.tpFoe(A, o, G2, Q, Math.atan2(o.vy, o.vx), true, K.c2, K.c);
  }
  for (i = 0; i < B.length; i++) {
    var b = B[i];
    if (b.tp) continue;
    for (var j = 0; j < 2; j++) {
      var f = j ? Q : P, t = j ? P : Q, ca = Math.cos(f.a), sa = Math.sin(f.a), dx = b.x - f.x, dy = b.y - f.y, al = dx * ca + dy * sa, vn = b.vx * ca + b.vy * sa;
      if (vn >= 0 || al < 0 || al + vn * dt > 0 || Math.abs(-dx * sa + dy * ca) > (j ? e.r * 0.8 : K.gr)) continue;
      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      this.tpFlash(b.x, b.y, f.a, j ? K.c : K.c2, 2);
      a = this.tpPass(b, f, t, Math.atan2(b.vy, b.vx), 8, 30);
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.ang = a; b.tp = 1;
      this.tpFlash(b.x, b.y, a, j ? K.c2 : K.c, 2);
      break;
    }
  }
};

Forest.tpHit = function (e, amount, x, y) {
  var K = this.K.teleport, b = this.lb, gun = !!b && x === b.x && y === b.y;
  this.kGold = false;
  if (!e.def.tpg) {
    if (this.tpK) { this.kGold = this.tpK > 1; return amount * this.tpK; }
    if (!gun) return amount;
    if (Math.random() < 0.4) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, '#9aa3ab', 160);
    return amount * K.body;
  }
  var A = this.tp, B = A && A.e;
  if (!gun || !A || A.st === 2 || !B || B.dead || B.state !== 'fight' || A.gu < 0.9) return -1;
  var dmg = b.dmg, face = Math.abs((y - e.y) * Math.cos(A.gv) - (x - e.x) * Math.sin(A.gv)) < e.r * 0.8;
  if (b.splash > 0) dmg += b.dmg * 0.6;
  if (b.frag > 0) { dmg += b.dmg * CFG.frag.dmg; b.frag = 0; }
  this.tpK = face ? K.gold : K.body;
  if (face) {
    b.pierce = 0; b.ricochet = 0;
    this.tpFlash(x, y, A.gv, K.c2, 2);
    this.tpFlash(B.x + Math.cos(B.tfa) * 10, B.y + Math.sin(B.tfa) * 10, B.tfa + U.rand(-0.3, 0.3), '#ffd27d', 2);
  } else if (Math.random() < 0.4) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, '#9aa3ab', 160);
  Enemies.damage(B, dmg, b.crit, B.x + Math.cos(B.tfa) * B.r, B.y + Math.sin(B.tfa) * B.r, 0);
  this.tpK = 0;
  return -1;
};

Forest.tpReset = function (e) {
  var m = e.m;
  this.tpB = e.dead ? this.tpB : e;
  e.tpb = true;
  m.act = 0; m.s = 0; m.t = 0; m.brk = false; m.z = null; m.last = m.last || 0;
  if (e.tfa === undefined) e.tfa = e.ang;
  if (m.mvT === undefined) m.mvT = this.K.teleport.move.every;
  if (!m.bag) m.bag = [];
  e.aim = 0;
  if (e.dead && this.tp && this.tp.e === e && !this.tp.end) this.tpEnd(this.tp);
};
Forest.tpEdge = function (A, x, y, a) {
  var ca = Math.cos(a), sa = Math.sin(a), dx = x - A.x, dy = y - A.y, R = A.ring - this.K.teleport.w / 2 + 6, b = dx * ca + dy * sa, c = dx * dx + dy * dy - R * R;
  return Math.max(0, -b + Math.sqrt(Math.max(0, b * b - c)));
};
Forest.tpStep = function (e, dt, d) { this.tpTurn(e, dt, d); e.ang = e.tfa; };
Forest.tpTurn = function (e, dt, d) {
  var K = this.K.teleport, A = this.tp, m = e.m, p = this.see();
  e.vx = e.vy = 0;
  if (!A || A.e !== e) return;
  if (!A.mv) m.mvT -= dt;
  if (m.act === 1) return this.tpVolley(e, A, m, dt);
  if (m.act === 2) return this.tpPull(e, A, m, dt, d);
  if (m.act === 3) return this.tpBeam(e, A, m, dt);
  e.tfa = U.turn(e.tfa, U.angleTo(e.x, e.y, p.x, p.y), K.turn * dt);
  var gx = p.x - A.x, gy = p.y - A.y, gd = Math.sqrt(gx * gx + gy * gy) || 1, k = Math.min(1, K.leash / gd), sp = e.ph ? K.walk2 : K.walk;
  gx = A.x + gx * k - e.x; gy = A.y + gy * k - e.y; gd = Math.sqrt(gx * gx + gy * gy);
  if (gd > 12 && d > 130) { e.vx = gx / gd * sp; e.vy = gy / gd * sp; }
  e.t1 -= dt;
  if (A.mv || A.gu < 1) return;
  if (m.mvT <= 0) {
    m.mvT = e.ph ? K.move.every2 : K.move.every;
    A.mv = { s: 0, t: K.move.leave, x: 0, y: 0 };
    this.tpFlash(A.gx, A.gy, A.gv, K.c2, 0);
    e.t1 = Math.max(e.t1, 1.2);
    return;
  }
  if (e.t1 > 0) return;
  if (!m.bag.length) {
    m.bag = [1, 2, 3];
    for (var i = 2; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = m.bag[i]; m.bag[i] = m.bag[j]; m.bag[j] = t; }
    if (m.bag[2] === m.last) { m.bag[2] = m.bag[0]; m.bag[0] = m.last; }
  }
  m.act = m.last = m.bag.pop(); m.s = 0;
  if (m.act === 1) {
    m.t = K.volley.tell; m.n = 0;
    m.a = A.gv + U.clamp(this.tpWrap(U.angleTo(A.gx, A.gy, p.x, p.y) - A.gv), -K.dev, K.dev);
    this.tpFan(e, A, m.a, m.t);
    Snd.play('tell');
  } else if (m.act === 2) {
    m.t = K.pull.tell; m.brk = false;
    Snd.play('rushTell');
  } else {
    m.t = K.beam.tell;
    m.th = U.angleTo(e.x, e.y, A.gx, A.gy); m.gr = U.dist(e.x, e.y, A.gx, A.gy);
    m.dir = this.tpWrap(U.angleTo(e.x, e.y, p.x, p.y) - m.th) >= 0 ? 1 : -1;
    m.mk = this.tpLine(e, A, m.th, { t: m.t, c: K.c, o: e });
    m.mk2 = e.ph ? this.tpLine(e, A, m.th + m.dir * K.beam.ride, { t: m.t, c: K.c, o: e, pale: true }) : null;
    Bosses.mark(m.mk);
    if (m.mk2) Bosses.mark(m.mk2);
    Snd.play('rushTell');
  }
};
Forest.tpRest = function (e, m) { var r = e.ph ? this.K.teleport.rest2 : this.K.teleport.rest; m.act = 0; m.s = 0; e.aim = 0; e.t1 = U.rand(r[0], r[1]); };
Forest.tpFan = function (e, A, a, t) {
  var V = this.K.teleport.volley;
  for (var i = 0; i < V.n; i++) {
    var b = a + (i / (V.n - 1) - 0.5) * V.arc;
    Bosses.mark({ k: 'line', x: A.gx + Math.cos(b) * 16, y: A.gy + Math.sin(b) * 16, a: b, len: Math.min(430, this.tpEdge(A, A.gx, A.gy, b)), w: 15, t: t, c: this.K.teleport.c2, o: e, fade: true, tpf: 1 });
  }
};
Forest.tpVolley = function (e, A, m, dt) {
  var K = this.K.teleport, V = K.volley, i;
  m.t -= dt;
  e.aim = Math.max(0.01, m.t);
  if (m.t > 0) return;
  this.tpFlash(e.x, e.y, e.tfa, K.c, 0);
  this.tpFlash(A.gx, A.gy, A.gv, K.c2, 1);
  for (i = 0; i < V.n; i++) {
    var b = m.a + (i / (V.n - 1) - 0.5) * V.arc, n = Game.ebullets.length;
    Game.spawnEnemyBullet(A.gx + Math.cos(b) * 14, A.gy + Math.sin(b) * 14, b, V.sp, e.dmg * V.k, K.c2, { r: V.r, life: 4 });
    var q = Game.ebullets[n];
    if (q) { q.c = K.c2; q.bc = K.c2; q.tp = 1; }
  }
  Snd.play('spit');
  if (e.ph && !m.n) {
    m.n = 1; m.t = V.gap; m.a += V.arc / (V.n - 1) / 2 * (Math.random() < 0.5 ? 1 : -1);
    this.tpFan(e, A, m.a, m.t);
    return;
  }
  this.tpRest(e, m);
};
Forest.tpPull = function (e, A, m, dt, d) {
  var K = this.K.teleport, P = K.pull, p = Game.player, L = Game.enemies, i;
  m.t -= dt; if (this.eye) d = U.dist(e.x, e.y, p.x, p.y) || 1;
  if (m.s === 0) {
    e.aim = Math.max(0.01, m.t);
    if (m.t <= 0) { m.s = 1; m.t = P.t; e.aim = 0; Snd.play('gust'); }
    return;
  }
  if (p.dashT > 0) m.brk = true;
  if (p.alive && !m.brk && d < P.r && d > 1 && !p.hook) {
    p.x += (e.x - p.x) / d * P.v * dt; p.y += (e.y - p.y) / d * P.v * dt;
    World.resolve(p);
  }
  for (i = 0; i < L.length; i++) {
    var o = L[i], od;
    if (o.dead || o.boss || o.def.pylon || o.def.heavy || o.air || o.sub || o.lk || o.chain || o.camp || o.tpU > Game.time) continue;
    od = U.dist(o.x, o.y, e.x, e.y);
    if (od > P.r || od < 2) continue;
    o.x += (e.x - o.x) / od * P.v * dt; o.y += (e.y - o.y) / od * P.v * dt;
  }
  if (m.t <= 0) this.tpRest(e, m);
};
Forest.tpLine = function (e, A, th, o) {
  var back = this.tpEdge(A, e.x, e.y, th + Math.PI);
  o.k = 'line'; o.x = e.x - Math.cos(th) * back; o.y = e.y - Math.sin(th) * back; o.a = th; o.len = back + this.tpEdge(A, e.x, e.y, th); o.w = this.K.teleport.beam.w;
  return o;
};
Forest.tpBeam = function (e, A, m, dt) {
  var K = this.K.teleport, B = K.beam;
  m.t -= dt;
  e.tfa = U.turn(e.tfa, m.th, 5 * dt);
  A.gv = U.turn(A.gv, m.th + Math.PI, 5 * dt);
  if (m.s === 0) {
    e.aim = Math.max(0.01, m.t);
    if (m.t > 0) return;
    m.s = 1; m.t = B.t; e.aim = 0; m.th0 = m.th;
    e.tfa = m.th; A.gv = m.th + Math.PI;
    m.z = Bosses.zone(this.tpLine(e, A, m.th, { t: B.t, c: '#0c4a78', dmg: e.dmg * B.k, o: e, tpz: 1 }));
    FX.shake(9);
    Snd.play('boom');
    return;
  }
  if (e.ph) {
    var f = 1 - Math.max(0, m.t) / B.t, r = Math.min(m.gr, this.tpEdge(A, e.x, e.y, m.th) - 70);
    m.th = m.th0 + m.dir * B.ride * f;
    e.tfa = m.th; A.gv = m.th + Math.PI;
    A.gx = e.x + Math.cos(m.th) * r; A.gy = e.y + Math.sin(m.th) * r;
    if (m.z) this.tpLine(e, A, m.th, m.z);
  }
  if (m.t <= 0) { m.z = null; this.tpRest(e, m); }
};

Forest.trPx = function (p) {
  var N = Trophy.N.paradox, a = p.dashAng, O = this.px2, C = this.K.teleport;
  if (O) this.tpFlash(O.x, O.y, O.a, O.c ? C.c : C.c2, 0);
  this.px2 = this.px;
  this.px = { x: p.x - Math.cos(a) * 12, y: p.y - Math.sin(a) * 12, a: a + Math.PI, t: 0, T: N.t, hits: [], n: 0, c: this.pxC, out: 0 };
  this.pxC = 1 - this.pxC;
  if ((O = this.px2)) { O.t = Math.min(O.t, Math.max(0.2, O.T - N.pair)); O.hits.length = 0; }
  this.tpFlash(this.px.x, this.px.y, a + Math.PI, this.px.c ? C.c : C.c2, 1);
  Snd.play(O ? 'blink' : 'blinkTell');
};
Forest.pxTick = function (dt) {
  var P = this.px, O = this.px2, K = this.K.teleport, p = Game.player, S = World.shut;
  if (O && ((O.t += dt) >= O.T || !p.alive)) { this.px2 = null; this.tpFlash(O.x, O.y, O.a, O.c ? K.c : K.c2, 0); O = null; }
  if ((P.t += dt) >= P.T || !p.alive) { this.px = O; this.px2 = null; this.tpFlash(P.x, P.y, P.a, P.c ? K.c : K.c2, 0); if (!(P = O)) return; O = null; }
  if (O && S && (U.dist2(O.x, O.y, S.x, S.y) < S.ring * S.ring) !== (U.dist2(P.x, P.y, S.x, S.y) < S.ring * S.ring)) O = null;
  this.pxGate(P, O, dt); if (this.px2) this.pxGate(this.px2, O ? P : null, dt);
  if (O && !this.pxCar(P, O)) this.pxCar(O, P);
};
Forest.pxCar = function (P, O) {
  var N = Trophy.N.paradox, K = this.K.teleport, p = Game.player, d2 = U.dist2(p.x, p.y, P.x, P.y), R = N.car + p.r * 0.5, fx = p.x, fy = p.y, a, q, i;
  if (!P.out) { if (d2 > (R + 24) * (R + 24)) P.out = 1; return false; }
  if (!p.alive || p.hook || this.pxU > Game.time || d2 > R * R) return false;
  a = p.dashT > 0 ? p.dashAng : this.vx * this.vx + this.vy * this.vy > 100 ? Math.atan2(this.vy, this.vx) : Math.atan2(P.y - p.y, P.x - p.x);
  for (i = 0; i < 8; i++) { q = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7; p.x = O.x + Math.cos(q) * (R + 14); p.y = O.y + Math.sin(q) * (R + 14); if (World.freeAt(p.x, p.y, p.r + 2)) break; }
  World.resolve(p);
  this.tpFlash(fx, fy, a + Math.PI, P.c ? K.c : K.c2, 0); this.tpFlash(p.x, p.y, q, O.c ? K.c : K.c2, 1); this.tpFlash(O.x, O.y, q, O.c ? K.c : K.c2, 3);
  if (p.dashT > 0) p.dashAng = q;
  p.inv = Math.max(p.inv || 0, K.inv); this.pxU = Game.time + 0.8; O.out = 0;
  this.lx = p.x; this.ly = p.y; this.hd = q; if (this.tp) { this.tp.px = p.x; this.tp.py = p.y; }
  if (U.dist2(fx, fy, p.x, p.y) > 640 * 640) { Game.cam.x = p.x; Game.cam.y = p.y; }
  this.pxN = (this.pxN | 0) + 1;
  FX.shake(4); Snd.play('blink');
  return true;
};
Forest.pxGate = function (P, O, dt) {
  var N = Trophy.N.paradox, K = this.K.teleport, p = Game.player, near = this._pn || (this._pn = []), now = Game.time, C = P.c ? K.c : K.c2, i, o;
  if (P.n >= N.max) return;
  Game.grid.query(P.x, P.y, N.pull, near);
  for (i = 0; i < near.length; i++) {
    o = near[i];
    if (o.dead || o.zz || o.boss || o.mini || o.air || o.def.pylon || o.def.nest || o.lk || o.camp || o.hop || (O ? o.tpU > now : P.hits.indexOf(o) >= 0)) continue;
    var gx = P.x - o.x, gy = P.y - o.y, gd = Math.sqrt(gx * gx + gy * gy) || 1;
    if (gd > N.pull) continue;
    gd = Math.min(1, N.v * (1.15 - gd / N.pull) * dt / gd); o.x += gx * gd; o.y += gy * gd;
  }
  for (i = 0; i < near.length && P.n < N.max; i++) {
    o = near[i]; var rr = N.r + o.r * 0.6;
    if (o.dead || o.zz || o.hid || o.inv || o.def.tpg || U.dist2(o.x, o.y, P.x, P.y) > rr * rr) continue;
    var stay = o.boss || o.mini || o.def.pylon || o.def.nest || o.lk || o.chain || o.camp || o.lift > 0 || o.esh > 0;
    if (O && !stay ? o.tpU > now : P.hits.indexOf(o) >= 0) continue;
    P.hits.push(o); P.n++;
    this.tpFlash(o.x, o.y, P.a, C, 2);
    Enemies.damage(o, N.dmg * p.st.dmg * p.st.tech * (o.boss ? N.boss : 1), false, P.x, P.y, 0);
    if (o.dead || stay) continue;
    o.tpU = now + K.cd;
    var c = Math.atan2(p.y - P.y, p.x - P.x), S = World.shut, j, a, r, q;
    if (O) {
      a = o.vx || o.vy ? Math.atan2(o.vy, o.vx) : c;
      for (j = 0; j < 8; j++) { r = a + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.7; q = { x: O.x + Math.cos(r) * (N.r + o.r + 10), y: O.y + Math.sin(r) * (N.r + o.r + 10) }; if (World.freeAt(q.x, q.y, o.r + 4)) break; }
      o.x = q.x; o.y = q.y; this.tpFlash(o.x, o.y, r, O.c ? K.c : K.c2, 1); Snd.play('blink');
      continue;
    }
    for (j = 0; j < 10; j++) {
      a = c + U.rand(-0.9, 0.9) * (1 + j * 0.15); r = U.rand(N.far[0], N.far[1]); q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
      if (S && U.dist2(P.x, P.y, S.x, S.y) < S.ring * S.ring) {
        var d = U.dist(q.x, q.y, S.x, S.y), m = S.ring - 70;
        if (d > m) { q.x = S.x + (q.x - S.x) / d * m; q.y = S.y + (q.y - S.y) / d * m; }
      } else q = World.outside(q);
      if (World.freeAt(q.x, q.y, o.r + 6)) break;
    }
    o.x = q.x; o.y = q.y;
    this.tpFlash(o.x, o.y, U.angleTo(o.x, o.y, p.x, p.y), P.c ? K.c2 : K.c, 1);
    Snd.play('blink');
  }
};

(function () {
  var X = Forest.V, HALF = Math.PI / 2, TAU = Math.PI * 2;
  X.tpRing = function (col, n, seg) {
    var M = Models, B = M.B, T = M.T, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i;
      a(T(1.3, 0.2, 5, seg), '#59646e', 0, 0, 0, 0, HALF, 0);
      for (i = 0; i < n; i++) {
        var an = i / n * TAU + 0.13, y = Math.sin(an) * 1.3, z = Math.cos(an) * 1.3;
        a(B(0.56, 0.36, 0.5), i % 3 ? '#e9ecea' : '#ffb02e', 0, y, z, -an + HALF, 0, 0);
        a.g(B(0.04, 0.12, 0.3), col, 0.29, y, z, -an + HALF, 0, 0); a.g(B(0.04, 0.12, 0.3), col, -0.29, y, z, -an + HALF, 0, 0);
      }
      a.g(T(1.06, 0.05, 3, seg + 4), '#ffffff', 0.1, 0, 0, 0, HALF, 0); a.g(T(1.06, 0.05, 3, seg + 4), '#ffffff', -0.1, 0, 0, 0, HALF, 0);
    });
  };
  X.tpM = function (bd) {
    var M = Models, B = M.B, S = M.S, D = '#2b2d30', G = '#59646e', b = bd.body, self = this, ring = this.tpRing(bd.trim, 12, 18);
    var main = M.build(function (raw) {
      var a = self.kit(raw), s, i;
      a(B(1.0, 0.36, 2.0), G, 0, 0.18 + 0.3, 0);
      a(B(0.8, 0.2, 1.6), b, 0, 0.42 + 0.3, 0);
      a(B(0.3, 0.12, 1.0), '#ffb02e', 0.42, 0.7, 0);
      for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i += 2) a(S(0.19, 6, 4), '#ffb02e', i * 0.4, 0.62, s * 0.95);
      a(B(0.5, 0.5, 0.6), G, -0.45, 3.4, 0);
      a.g(S(0.16, 6, 5), '#ff5ad1', -0.12, 3.5, 0);
      for (s = -1; s <= 1; s += 2) a.seg(0.03, 0.015, 3, D, -0.45, 3.6, s * 0.2, -0.6, 4.3, s * 0.45);
    });
    var th = M.build(function (raw) {
      var a = self.kit(raw), s, i, k;
      for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i += 2) {
        a.seg(0.14, 0.11, 6, b, i * 0.4, 0.62, s * 0.95, i * 1.0, 1.0, s * 1.3);
        a(S(0.15, 6, 4), '#ffb02e', i * 1.0, 1.0, s * 1.3);
        a.seg(0.11, 0.07, 6, G, i * 1.0, 1.0, s * 1.3, i * 1.3, 0.02, s * 1.55);
      }
      a.g(M.C(1.1, 1.1, 0.04, 22), '#0b3a5c', 0, 2.05, 0, 0, 0, HALF);
      a.g(M.C(0.2, 0.2, 0.08, 10), '#ffffff', 0, 2.05, 0, 0, 0, HALF);
      for (s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) for (k = 0; k < 8; k++) {
        var r = 0.28 + k * 0.1, q = i / 3 * TAU + k * 0.42 * s;
        a.g(B(0.02, 0.09 + k * 0.012, 0.2 + k * 0.025), k < 3 ? '#c8f6ff' : bd.trim, s * 0.04, 2.05 + Math.sin(q) * r, Math.cos(q) * r, -q + 0.5 * s, 0, 0);
      }
    });
    return { main: main, spin: { geo: ring.geo, glow: ring.glow, at: [0, 2.05, 0], axis: 'tp' }, fit: 3.4, thumb: th };
  };
  X.tpBase = function () {
    var M = Models, B = M.B, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), s;
      a(B(1.3, 0.22, 2.3), '#59646e', 0, 0.11, 0);
      a(B(0.95, 0.16, 1.7), '#e9ecea', 0, 0.3, 0);
      for (s = -1; s <= 1; s += 2) { a(B(0.7, 0.75, 0.34), '#e9ecea', 0, 0.55, s * 1.0, -s * 0.35, 0, 0); a(B(1.7, 0.14, 0.3), '#ffb02e', 0, 0.1, s * 1.15); a.g(B(0.1, 0.14, 0.2), '#ff5ad1', 0.38, 0.62, s * 1.0); }
    });
  };
  X.tpTex = function (deep, mid, col) {
    var c = document.createElement('canvas'), n = 192, h = n / 2, i, k;
    c.width = c.height = n;
    var g = c.getContext('2d'), f = g.createRadialGradient(h, h, 0, h, h, h);
    f.addColorStop(0, '#ffffff'); f.addColorStop(0.14, col); f.addColorStop(0.42, mid); f.addColorStop(1, deep);
    g.fillStyle = f; g.fillRect(0, 0, n, n);
    g.lineCap = 'round';
    for (k = 0; k < 2; k++) for (i = 0; i < 3; i++) {
      g.strokeStyle = k ? '#ffffff' : col;
      for (var j = 0; j < 30; j++) {
        var t0 = j / 30, t1 = (j + 1.2) / 30, q0 = i / 3 * TAU + t0 * 4.4, q1 = i / 3 * TAU + t1 * 4.4, r0 = h * (0.1 + 0.84 * t0), r1 = h * (0.1 + 0.84 * t1);
        g.globalAlpha = k ? 0.95 * (1 - t0 * 0.8) : 1;
        g.lineWidth = k ? 1 + 2.5 * t0 : 4 + 12 * t0;
        g.beginPath(); g.moveTo(h + Math.cos(q0) * r0, h + Math.sin(q0) * r0); g.lineTo(h + Math.cos(q1) * r1, h + Math.sin(q1) * r1); g.stroke();
      }
    }
    g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 7;
    g.beginPath(); g.arc(h, h, h - 5, 0, TAU); g.stroke();
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5);
    return t;
  };
  X.tpRoot = function (v) {
    var T = this.tri(), gr = ['#8a8a8a', '#c4c4c4', '#ffffff'], f = function (t, up) { return up > 0.45 ? gr[2] : (up > -0.3 ? gr[1] : gr[0]); };
    if (v) {
      this.tube(T, [[-50, -14, 8], [-40, 24, 4], [-20, 58, -4], [6, 70, -6], [28, 46, 2], [40, 10, 8], [46, -16, 10]], [9, 12, 13, 12, 11, 9, 7], 6, f);
      this.tube(T, [[30, -10, -14], [24, 26, -12], [6, 52, -4], [-10, 92, 4], [-8, 116, 10]], [8, 8, 7, 5, 1], 5, f);
      this.tube(T, [[-44, -8, -14], [-20, 16, -16], [10, 14, -14], [36, -10, -10]], [6, 8, 8, 5], 5, f);
    } else {
      this.tube(T, [[-46, -16, -6], [-36, 14, -2], [-16, 44, 4], [10, 62, 6], [32, 40, 2], [48, -14, -8]], [8, 11, 13, 13, 11, 8], 6, f);
      this.tube(T, [[-30, -10, 12], [-28, 30, 12], [-12, 74, 4], [-18, 100, -4]], [9, 9, 6, 1], 5, f);
      this.tube(T, [[-10, 48, 2], [16, 78, 0], [38, 84, -6]], [7, 5, 1], 5, f);
    }
    return T.geo();
  };
  X.tpBatches = function (V, add) {
    var B = View3D.Batch, r = this.tpRing('#ff5ad1', 12, 16), b = this.tpBase(), bx = new THREE.BoxGeometry(1, 1, 1), i;
    var P = this.tpb = { root: [], disc: [], tex: [] };
    P.ring = add(new B(r.geo, V.matLit, 3, true)); P.ring.mesh.castShadow = true;
    add(new B(r.glow, V.matGlow, 3, false, P.ring));
    r = this.tpRing('#4ae8ff', 12, 16); P.ringB = add(new B(r.geo, V.matLit, 2, true)); P.ringB.mesh.castShadow = true;
    add(new B(r.glow, V.matGlow, 2, false, P.ringB));
    P.base = add(new B(b.geo, V.matLit, 3, true)); P.base.mesh.castShadow = true;
    add(new B(b.glow, V.matGlow, 3, false, P.base));
    var cg = new THREE.CircleGeometry(1, 26).rotateY(HALF);
    for (i = 0; i < 2; i++) {
      var t = i ? this.tpTex('#2c0a3c', '#a01c7c', '#ff5ad1') : this.tpTex('#06223f', '#0f6d9c', '#4ae8ff');
      P.tex.push(t);
      P.disc.push(add(new B(cg, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), 3, true)));
    }
    var lg = new THREE.CylinderGeometry(1, 1, 1, 6).rotateZ(HALF);
    P.leg = add(new B(lg, V.matLit, 16, true)); P.leg.mesh.castShadow = true;
    lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(lg.attributes.position.count * 3).fill(1), 3));
    P.core = add(new B(bx, new THREE.MeshBasicMaterial({ color: 0xffffff }), 8, true));
    P.shell = add(new B(bx, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), 8, true));
    P.shell.mesh.renderOrder = 6;
    for (i = 0; i < 2; i++) { var rb = add(new B(this.tpRoot(i), V.matLit, 32, true)); rb.mesh.castShadow = true; P.root.push(rb); }
  };
  X.tpLean = function (a) { return U.clamp((Math.sin(a) + 0.42) * 1.6, -0.34, 0.34); };
  X.tpYaw = function (a) { return 0.6 * Math.cos(a) * U.clamp((Math.sin(a) + 0.42) * 3, -1, 1); };
  X.tpLegs = function (V, e, c, ms, y0, dt) {
    var P = this.tpb, ca = Math.cos(e.tfa), sa = Math.sin(e.tfa), F = c.ft || (c.ft = []), i, busy = 0, W = this.cW || (this.cW = Models.color('#ffffff')), G = this.cTg || (this.cTg = Models.color('#8a959e'));
    for (i = 0; i < 4; i++) if (F[i] && F[i].t < 1) busy++;
    for (i = 0; i < 4; i++) {
      var sx = i < 2 ? 1 : -1, sz = i % 2 ? 1 : -1, fx = sx * 1.3 * ms, fz = sz * 1.55 * ms;
      var wx = e.x + ca * fx - sa * fz, wy = e.y + sa * fx + ca * fz, f = F[i];
      if (!f || U.dist2(f.x, f.y, wx, wy) > 90 * 90) f = F[i] = { x: wx, y: wy, x0: wx, y0: wy, x1: wx, y1: wy, t: 1 };
      if (f.t >= 1 && busy < 2 && U.dist2(f.x, f.y, wx, wy) > 121) { f.t = 0; f.x0 = f.x; f.y0 = f.y; f.x1 = wx + (e.vx || 0) * 0.25; f.y1 = wy + (e.vy || 0) * 0.25; busy++; }
      var h = 0;
      if (f.t < 1) { f.t = Math.min(1, f.t + dt / 0.24); f.x = U.lerp(f.x0, f.x1, f.t); f.y = U.lerp(f.y0, f.y1, f.t); h = Math.sin(f.t * Math.PI) * 13; }
      var hx = sx * 0.4 * ms, hz = sz * 0.95 * ms, x0 = e.x + ca * hx - sa * hz, z0 = e.y + sa * hx + ca * hz, h0 = y0 + 0.62 * ms;
      var kx = x0 + (f.x - x0) * 0.62, kz = z0 + (f.y - z0) * 0.62, kh = Math.max(y0, 0) + 1.05 * ms + h * 0.6;
      var q = P.leg.putSeg(x0, h0, z0, kx, kh, kz, 0.14 * ms, 0.14 * ms); P.leg.tint(q, W, 0.95);
      q = P.leg.putSeg(kx, kh, kz, f.x, h + 1, f.y, 0.1 * ms, 0.1 * ms); P.leg.tint(q, G, 1);
    }
  };
  X.tpFx = function (V, e, c, g, ms, dt) {
    if (e.tfa === undefined) return;
    var zz = e.state === 'sleep', up = zz ? 0 : (e.state === 'rise' ? 1 - e.riseT / CFG.boss.lair.rise : 1), P = this.tpb, t = Game.time, m = e.m || {};
    var bob = zz ? 0 : Math.sin(t * 5) * 0.8;
    g.position.y += bob;
    g.rotation.y = -e.tfa;
    var ln = this.tpLean(e.tfa) * up;
    var yw = this.tpYaw(e.tfa) * up;
    if (c.spin) c.spin.rotation.set(0, -yw, ln, 'YXZ');
    if (!P) return;
    var yc = g.position.y + 2.05 * ms, hot = m.act === 1 ? 0.7 : (m.act === 2 && m.s ? 1 : (m.act === 3 ? 1 : 0)), k = 1.16 * ms * (0.12 + 0.88 * up);
    var q = P.disc[0].putR(e.x, yc, e.y, 0, -e.tfa - yw, ln, k);
    P.disc[0].tint(q, this.cW || (this.cW = Models.color('#ffffff')), zz ? 0.5 : 1);
    this.tpLegs(V, e, c, ms, g.position.y, dt);
    if (!zz) V.halo(e.x, yc, e.y, ms * (1.5 + 0.25 * hot + 0.1 * Math.sin(t * 6)), V.markCol('#4ae8ff'), (0.3 + 0.3 * hot) * up);
  };
  X.tpTrack = function (V, x, y, a, R, col, k) {
    if (k <= 0) return;
    var ca = Math.cos(a), sa = Math.sin(a), dk = V.markCol('#141c38'), t = Game.time, q, i, s;
    q = V.shadows.put(x, 0.9, y, 0, R * 1.5, 1, R * 1.5); V.shadows.disc(q, dk, 0, 0.7, 1, 0.5 * k);
    q = V.lines.line(x + ca * R * 0.2, y + sa * R * 0.2, x + ca * (R + 118), y + sa * (R + 118), R * 1.5, 1.2);
    V.lines.strip(q, dk, R + 118, -70, 1, 0.62 * k);
    for (i = 0; i < 3; i++) {
      var d = R * 0.75 + ((i / 3 + t * 0.55) % 1) * 92, al = k * Math.min(1, (R * 0.75 + 92 - d) / 26, (d - R * 0.75) / 12 + 0.15), w = R * 0.42, cx = x + ca * (d + 15), cy = y + sa * (d + 15);
      for (s = -1; s <= 1; s += 2) {
        q = V.lines.line(x + ca * d - sa * w * s, y + sa * d + ca * w * s, cx, cy, 8, 1.7);
        V.lines.strip(q, col, w, 0, 0, al);
      }
    }
  };
  X.tpHex = function (x, y) {
    var w = Forest.bioAt(x, y), a = 0, r = 0, g = 0, b = 0, C = this._tph || (this._tph = { winter: Models.color('#a39a94'), spring: Models.color('#6a5a80'), autumn: Models.color('#b8703a'), summer: Models.color('#8a6547'), mix: Models.color('#8a6547') }), k;
    for (k in C) { var v = w[k] || 0; a += v; r += C[k].r * v; g += C[k].g * v; b += C[k].b * v; }
    a = a || 1;
    return new THREE.Color(r / a, g / a, b / a);
  };
  X.tpPink = function (V, x, y, a, R, k, hot, blue, free) {
    var P = this.tpb, W = this.cW || (this.cW = Models.color('#ffffff')), s = R * 0.86, ln = this.tpLean(a), av = -a - this.tpYaw(a), e = 1 - (1 - k) * (1 - k), yc = 1.55 * s * e - (1 - e) * s * 1.2, q, c = V.markCol(blue ? '#4ae8ff' : '#ff5ad1'), RB = blue ? P.ringB : P.ring, DB = P.disc[blue ? 0 : 1];
    if (k <= 0) return;
    q = P.base.putR(x, -(1 - e) * s * 0.9, y, 0, -a, 0, s); P.base.tint(q, W, 1);
    q = RB.putR(x, yc, y, 0, av, ln, s * (0.4 + 0.6 * e)); RB.tint(q, W, 1);
    q = DB.putR(x, yc, y, 0, av, ln, s * 1.16 * e); DB.tint(q, W, 1);
    V.halo(x, yc, y, s * (1.6 + 0.25 * hot + 0.1 * Math.sin(Game.time * 6 + 2)), c, (0.32 + 0.3 * hot) * k);
    if (free) { q = V.shadows.put(x, 0.9, y, 0, R * 1.7, 1, R * 1.7); V.shadows.disc(q, V.markCol('#141c38'), 0, 0.7, 1, 0.55 * k); V.halo(x, 2, y, R * 1.5, c, 0.45 * k); } else this.tpTrack(V, x, y, a, R, c, k);
  };
  X.tpSync = function (V) {
    var P = this.tpb, A = Forest.tp, F = Forest.tpF, X0 = Forest.px, K = Forest.K.teleport, t = Game.time, i, q, s, j, cb = V.markCol(K.c), cp = V.markCol(K.c2), wt = V.markCol('#ffffff'), dk = V.markCol('#141c38');
    if (!P) return;
    P.tex[0].rotation = t * 1.7; P.tex[1].rotation = -t * 1.7;
    for (i = 0; i < F.length; i++) {
      var f = F[i], k = f.t / f.T, c = V.markCol(f.c), ca = Math.cos(f.a), sa = Math.sin(f.a);
      if (f.k === 3) {
        var pl0 = Game.player, tl = U.dist(f.x, f.y, pl0.x, pl0.y), fd = 1 - k * k, fr = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3);
        V.halo(f.x, 40, f.y, 130 * (1 - k * 0.4), c, fd);
        V.halo(pl0.x, 16, pl0.y, 62, c, 0.8 * fd);
        for (j = -3; j <= 3; j++) {
          var ja = f.a + j * 0.21, j0 = 34 + 60 * k, j1 = Math.max(j0 + 10, 60 + (150 - Math.abs(j) * 14) * fr), jx = Math.cos(ja), jy = Math.sin(ja);
          q = V.lines.line(f.x + jx * j0, f.y + jy * j0, f.x + jx * j1, f.y + jy * j1, 15, 4); V.lines.strip(q, dk, j1 - j0, 0, 1, 0.35 * fd);
          q = V.lines.line(f.x + jx * j0, f.y + jy * j0, f.x + jx * j1, f.y + jy * j1, 10, 5); V.lines.strip(q, j % 2 ? V.markCol('#ff9ae6') : c, j1 - j0, 0, 1, fd);
        }
        if (tl > 260) continue;
        q = V.lines.line(pl0.x, pl0.y, f.x, f.y, 26, 6); V.lines.strip(q, dk, tl, 0, 1, 0.55 * (1 - k));
        q = V.lines.line(pl0.x, pl0.y, f.x, f.y, 17, 7); V.lines.strip(q, c, tl, 0, 1, 1 - k);
        q = V.lines.line(pl0.x, pl0.y, f.x, f.y, 6, 8); V.lines.strip(q, wt, tl, 0, 1, 1 - k);
        continue;
      }
      if (f.k === 2) {
        var d0 = k * 70, d1 = d0 + 46;
        q = V.lines.line(f.x + ca * d0, f.y + sa * d0, f.x + ca * d1, f.y + sa * d1, 13, 30); V.lines.strip(q, dk, 46, 0, 1, 0.5 * (1 - k));
        q = V.strips.line(f.x + ca * d0, f.y + sa * d0, f.x + ca * d1, f.y + sa * d1, 10, 31); V.strips.strip(q, c, 46, 0, 1, 1.2 * (1 - k));
        continue;
      }
      V.halo(f.x, 26, f.y, (f.k ? 70 : 46) * (1 - k * 0.5), c, 0.9 * (1 - k));
      if (f.k) for (j = -2; j <= 2; j++) {
        var a = f.a + j * 0.2, L = 96 * (1 - (1 - k) * (1 - k)), l0 = L * 0.35 + 8, l1 = L + 24 - Math.abs(j) * 8;
        q = V.lines.line(f.x + Math.cos(a) * l0, f.y + Math.sin(a) * l0, f.x + Math.cos(a) * l1, f.y + Math.sin(a) * l1, 9, 14); V.lines.strip(q, j ? c : wt, l1 - l0, 0, 1, 1 - k);
      }
    }
    for (i = 0; i < 2; i++) if ((X0 = i ? Forest.px2 : Forest.px)) this.tpPink(V, X0.x, X0.y, X0.a, Trophy.N.paradox.r, Math.min(1, X0.t / 0.18, (X0.T - X0.t) / 0.3), Forest.px2 ? 1 : 0, X0.c, true);
    if (Forest.px && Forest.px2) {
      var u0 = Forest.px2, u1 = Forest.px, ul = U.dist(u0.x, u0.y, u1.x, u1.y), un = Math.min(24, Math.ceil(ul / 46)), uk = Math.min(1, u1.t / 0.3, (u0.T - u0.t) / 0.3);
      for (j = 0; j < un; j++) { var ua = (j + (t * 1.6) % 1) / un, ub = Math.min(1, ua + 0.45 / un); if (ua < 1) { q = V.lines.line(U.lerp(u0.x, u1.x, ua), U.lerp(u0.y, u1.y, ua), U.lerp(u0.x, u1.x, ub), U.lerp(u0.y, u1.y, ub), 5, 2.4); V.lines.strip(q, ua < 0.5 === !!u0.c ? cb : cp, 30, 0, 0, 0.7 * uk); } }
    }
    if (!A) return;
    var e = A.e, m = e.m || {}, live = A.st < 2 && !e.dead, fight = live && e.state === 'fight';
    for (i = 0; i < A.roots.length; i++) {
      var r = A.roots[i], g = U.clamp((A.up * (1 + r.d) - r.d) , 0, 1);
      if (g <= 0) continue;
      if (!r.col) r.col = this.tpHex(r.x, r.y);
      g = 1 - (1 - g) * (1 - g);
      q = P.root[r.f].putR(r.x, -(1 - g) * 120 * r.s, r.y, 0, -(r.a + HALF) + r.r * 0.5, r.r * 0.25, r.s);
      P.root[r.f].tint(q, r.col, 1);
    }
    var pk = A.gu, hotP = m.act === 1 || (m.act === 3 && m.s) ? 1 : 0;
    this.tpPink(V, A.gx, A.gy, A.gv, K.gr, pk, hotP);
    if (!live) return;
    this.tpTrack(V, e.x, e.y, e.tfa, e.r * 0.9, cb, fight ? 1 : A.up);
    if (pk > 0.5) {
      var dx = A.gx - e.x, dy = A.gy - e.y, D = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / D, uy = dy / D, i0 = e.r * 0.7, D1 = D - e.r * 0.7 - K.gr * 0.7, fast = m.act === 1;
      q = V.lines.line(e.x + ux * i0, e.y + uy * i0, e.x + ux * (i0 + D1), e.y + uy * (i0 + D1), 9, 1.3); V.lines.strip(q, dk, D1, 0, 1, 0.5 * pk);
      q = V.lines.line(e.x + ux * i0, e.y + uy * i0, e.x + ux * (i0 + D1), e.y + uy * (i0 + D1), 2.4, 1.5); V.lines.strip(q, wt, D1, 0, 0, 0.55 * pk);
      for (i = 0; i < 6; i++) {
        var u = (i / 6 + t * (fast ? 1.5 : 0.28)) % 1, p0 = i0 + u * (D1 - 22), cc = i % 2 && !fast ? 1 : 0;
        if (cc) p0 = i0 + (1 - u) * (D1 - 22);
        q = V.lines.line(e.x + ux * p0, e.y + uy * p0, e.x + ux * (p0 + 22), e.y + uy * (p0 + 22), fast ? 10 : 6, 1.9);
        V.lines.strip(q, cc ? cp : cb, 22, 0, 0, pk);
      }
    }
    if (!fight) return;
    if (m.act === 1) {
      var v = 1 - U.clamp(m.t / K.volley.tell, 0, 1), fx = Math.cos(e.tfa), fy = Math.sin(e.tfa), yh = 2.05 * e.r;
      for (i = 0; i < 7; i++) {
        var w = (i * 0.37 + t * 1.8) % 1, an = i / 7 * TAU, rr = (1 - w) * 60, bx = e.x + fx * (10 + (1 - w) * 74), by = e.y + fy * (10 + (1 - w) * 74);
        q = V.motes.put(bx - fy * Math.cos(an) * rr, yh * 0.75 + Math.sin(an) * rr * 0.8, by + fx * Math.cos(an) * rr, 0, 7, 7, 7); V.motes.tint(q, wt, 1.6);
      }
      V.halo(e.x, yh, e.y, e.r * (0.7 + v), cb, 0.5 + 0.4 * v);
      for (i = 0; i < Bosses.marks.length; i++) {
        var mk = Bosses.marks[i];
        if (!mk.tpf) continue;
        q = V.lines.line(mk.x, mk.y, mk.x + Math.cos(mk.a) * mk.len, mk.y + Math.sin(mk.a) * mk.len, 4.5, 2.4); V.lines.strip(q, cp, mk.len, -140, 0, 0.55 + 0.45 * v);
      }
      V.halo(A.gx, 52, A.gy, K.gr * (0.6 + 1.3 * v), cp, 0.4 + 0.6 * v);
    }
    if (m.act === 2) {
      var R = K.pull.r;
      q = V.rings.put(e.x, 1.5, e.y, 0, R, 1, R); V.rings.disc(q, dk, 14 / R, 0, 0, 0.45);
      q = V.rings.put(e.x, 1.6, e.y, 0, R, 1, R); V.rings.disc(q, cb, 7 / R, 0, 0.05, 0.85);
      var n = m.s ? 4 : 1;
      for (i = 0; i < n; i++) {
        var z = m.s ? (t * 0.75 + i / n) % 1 : 1 - U.clamp(m.t / K.pull.tell, 0, 1), rr2 = U.lerp(R, e.r * 1.1, z), al = m.s ? Math.min(1, z * 4) : 1;
        q = V.rings.put(e.x, 1.7, e.y, 0, rr2 + 5, 1, rr2 + 5); V.rings.disc(q, dk, Math.min(0.5, 18 / rr2), 0, 0, 0.45 * al);
        q = V.rings.put(e.x, 1.8, e.y, 0, rr2, 1, rr2); V.rings.disc(q, m.s ? cb : wt, Math.min(0.5, 9 / rr2), 0, 0, 0.95 * al);
      }
      if (m.s) for (i = 0; i < 12; i++) for (j = 0; j < 4; j++) {
        var u0 = ((j / 4 + t * 0.6 + i * 0.13) % 1), rA = R * (1 - u0 * 0.86), rB = Math.max(e.r, rA - 46), a0 = i / 12 * TAU + u0 * 0.9, a1 = a0 + 0.11;
        q = V.lines.line(e.x + Math.cos(a0) * rA, e.y + Math.sin(a0) * rA, e.x + Math.cos(a1) * rB, e.y + Math.sin(a1) * rB, 6, 2.2);
        V.lines.strip(q, j % 2 ? wt : cb, 46, 0, 1, 0.85 * Math.min(1, u0 * 5));
      }
    }
    if (m.act === 3) {
      var Z = m.s ? m.z : m.mk;
      if (Z) {
        var zc = Math.cos(Z.a), zs = Math.sin(Z.a), ex = Z.x + zc * Z.len, ey = Z.y + zs * Z.len, W2 = K.beam.w / 2, pl = 1 + 0.12 * Math.sin(t * 40);
        q = V.lines.line(Z.x, Z.y, ex, ey, Z.w * (m.s ? 2.3 : 1.7), 1.4); V.lines.strip(q, dk, Z.len, 0, 1, m.s ? 0.9 : 0.6);
        for (s = -1; s <= 1; s += 2) { q = V.lines.line(Z.x - zs * W2 * s, Z.y + zc * W2 * s, ex - zs * W2 * s, ey + zc * W2 * s, 5, 2.2); V.lines.strip(q, m.s ? wt : cb, Z.len, 0, 0, m.s ? 0.6 : 0.95); }
        if (m.s) {
          var zg = U.dist(Z.x, Z.y, A.gx, A.gy);
          q = V.lines.line(Z.x, Z.y, A.gx, A.gy, Z.w, 2.3); V.lines.strip(q, V.markCol('#14a8dc'), zg, 0, 0, 0.95);
          q = V.lines.line(A.gx, A.gy, ex, ey, Z.w, 2.3); V.lines.strip(q, V.markCol('#e8329e'), Z.len - zg, 0, 0, 0.95);
          q = V.lines.line(Z.x, Z.y, ex, ey, Z.w * 0.55, 2.6); V.lines.strip(q, wt, Z.len, 0, 1, 1);
          var H = 20, th = U.clamp(m.t / 0.25, 0, 1) * pl;
          q = P.core.putSeg(Z.x, H, Z.y, ex, H, ey, 9 * th, 9 * th); P.core.tint(q, wt, 1);
          q = P.shell.putSeg(Z.x, H, Z.y, A.gx, H, A.gy, 30 * th, 24 * th); P.shell.tint(q, cb, 0.55);
          q = P.shell.putSeg(A.gx, H, A.gy, ex, H, ey, 30 * th, 24 * th); P.shell.tint(q, cp, 0.6);
          V.halo(Z.x, 30, Z.y, 60 * pl, cb, 0.8); V.halo(ex, 30, ey, 60 * pl, cp, 0.8);
        } else for (i = 0; i < 9; i++) {
          var u2 = (i / 9 + t * 0.5) % 1; q = V.lines.line(Z.x + zc * Z.len * u2, Z.y + zs * Z.len * u2, Z.x + zc * (Z.len * u2 + 26), Z.y + zs * (Z.len * u2 + 26), 5, 2.4); V.lines.strip(q, wt, 26, 0, 1, 0.8);
        }
      }
    }
  };
})();

Forest.tpGate2 = function (ctx, x, y, a, R, col, deep, k) {
  if (k <= 0) return;
  var t = Game.time, i, j, ca = Math.cos(a), sa = Math.sin(a), TAU = Math.PI * 2;
  ctx.save();
  ctx.globalAlpha = 0.45 * k; ctx.fillStyle = '#141c38';
  ctx.beginPath(); ctx.arc(x, y, R * 1.45, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  for (i = 0; i < 3; i++) {
    var d = R * 1.1 + ((i / 3 + t * 0.55) % 1) * 78, w = R * 0.42;
    ctx.globalAlpha = k * Math.min(1, (R * 1.1 + 78 - d) / 26);
    ctx.beginPath();
    ctx.moveTo(x + ca * d - sa * w, y + sa * d + ca * w); ctx.lineTo(x + ca * (d + 14), y + sa * (d + 14)); ctx.lineTo(x + ca * d + sa * w, y + sa * d - ca * w);
    ctx.stroke();
  }
  ctx.globalAlpha = k;
  ctx.fillStyle = deep;
  ctx.beginPath(); ctx.arc(x, y, R * k, 0, TAU); ctx.fill();
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (i = 0; i < 3; i++) {
    ctx.beginPath();
    for (j = 0; j <= 10; j++) { var q = i / 3 * TAU + j * 0.4 - t * 2.4, r = R * k * (0.12 + 0.072 * j); ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); }
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, R * 0.16 * k, 0, TAU); ctx.fill();
  ctx.lineCap = 'butt';
  for (i = 0; i < 12; i++) {
    ctx.strokeStyle = i % 3 ? '#e9ecea' : '#ffb02e'; ctx.lineWidth = R * 0.24;
    ctx.beginPath(); ctx.arc(x, y, R * k, i / 12 * TAU + a + 0.03, (i + 1) / 12 * TAU + a - 0.05); ctx.stroke();
  }
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, R * 0.86 * k, 0, TAU); ctx.stroke();
  ctx.restore();
};
Forest.drawTp = function (ctx, e) {
  var a = e.tfa === undefined ? e.ang : e.tfa, zz = e.state === 'sleep', R = e.r * 0.95, i;
  ctx.save();
  ctx.lineCap = 'round';
  for (i = 0; i < 4; i++) {
    var b = a + (i < 2 ? 0.75 : Math.PI - 0.75) * (i % 2 ? 1 : -1), s = zz ? 0 : Math.sin(Game.time * 6 + i * 1.6) * 3 * (Math.abs(e.vx) + Math.abs(e.vy) > 4 ? 1 : 0);
    ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(e.x + Math.cos(b) * R * 0.8, e.y + Math.sin(b) * R * 0.8); ctx.lineTo(e.x + Math.cos(b) * (R * 1.6 + s), e.y + Math.sin(b) * (R * 1.6 + s)); ctx.stroke();
    ctx.strokeStyle = '#8a959e'; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
  this.tpGate2(ctx, e.x, e.y, a, R, zz ? '#2f8aa0' : '#4ae8ff', '#06223f', 1);
  if (!zz) return;
  ctx.save();
  ctx.globalAlpha = 0.7; ctx.fillStyle = '#e8d5bd'; ctx.font = '700 16px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('z z', e.x, e.y - e.r - 12);
  ctx.restore();
};
Forest.tpDraw = function (ctx) {
  var A = this.tp, K = this.K.teleport, F = this.tpF, X = this.px, i, t = Game.time, TAU = Math.PI * 2;
  ctx.save();
  for (i = 0; i < 2; i++) if ((X = i ? this.px2 : this.px)) this.tpGate2(ctx, X.x, X.y, X.a, Trophy.N.paradox.r, X.c ? K.c : K.c2, X.c ? '#06223f' : '#2c0a3c', Math.min(1, X.t / 0.18, (X.T - X.t) / 0.3));
  if (A) {
    var e = A.e, m = e.m || {}, live = A.st < 2 && !e.dead;
    ctx.lineCap = 'round';
    for (i = 0; i < A.roots.length; i++) {
      var r = A.roots[i], g = U.clamp(A.up * (1 + r.d) - r.d, 0, 1);
      if (g <= 0) continue;
      var tx = -Math.sin(r.a), ty = Math.cos(r.a), nx = Math.cos(r.a), ny = Math.sin(r.a), L = 38 * r.s * g, b = (r.f ? 26 : -22) * g;
      ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 26 * g;
      ctx.beginPath(); ctx.moveTo(r.x - tx * L, r.y - ty * L); ctx.quadraticCurveTo(r.x + nx * b, r.y + ny * b, r.x + tx * L, r.y + ty * L); ctx.stroke();
      ctx.strokeStyle = r.f ? '#8a6547' : '#75543a'; ctx.lineWidth = 17 * g; ctx.stroke();
    }
    if (live && A.gu > 0.5) {
      ctx.globalAlpha = 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * (m.act === 1 ? 320 : 60);
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(A.gx, A.gy); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    if (live && m.act === 2) {
      var n = m.s ? 4 : 1, R = K.pull.r;
      ctx.strokeStyle = K.c; ctx.lineWidth = 3; ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(e.x, e.y, R, 0, TAU); ctx.stroke();
      ctx.lineWidth = 7;
      for (i = 0; i < n; i++) {
        var z = m.s ? (t * 0.75 + i / n) % 1 : 1 - U.clamp(m.t / K.pull.tell, 0, 1);
        ctx.globalAlpha = 0.85 * (m.s ? Math.min(1, z * 4) : 1);
        ctx.beginPath(); ctx.arc(e.x, e.y, U.lerp(R, e.r * 1.1, z), 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (live && m.act === 3 && m.s && m.z) {
      var Z = m.z, zc = Math.cos(Z.a), zs = Math.sin(Z.a), W = [[Z.w * 1.4, '#141c38', 0.6], [Z.w, K.c, 0.9], [Z.w * 0.45, '#ffffff', 1]];
      ctx.lineCap = 'butt';
      for (i = 0; i < 3; i++) {
        ctx.globalAlpha = W[i][2]; ctx.lineWidth = W[i][0]; ctx.strokeStyle = W[i][1];
        ctx.beginPath(); ctx.moveTo(Z.x, Z.y); ctx.lineTo(Z.x + zc * Z.len, Z.y + zs * Z.len); ctx.stroke();
        if (i === 1) { ctx.strokeStyle = K.c2; ctx.beginPath(); ctx.moveTo(A.gx, A.gy); ctx.lineTo(Z.x + zc * Z.len, Z.y + zs * Z.len); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
    this.tpGate2(ctx, A.gx, A.gy, A.gv, K.gr, K.c2, '#2c0a3c', A.gu);
  }
  for (i = 0; i < F.length; i++) {
    var f = F[i], k = f.t / f.T, ca = Math.cos(f.a), sa = Math.sin(f.a), l0 = f.k === 2 ? k * 70 : k * 40, l1 = l0 + (f.k === 2 ? 40 : 60);
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.c; ctx.lineWidth = f.k === 2 ? 5 : 8; ctx.lineCap = 'round';
    if (f.k === 3) { ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(Game.player.x, Game.player.y); ctx.stroke(); ctx.lineWidth = 6;
      for (var w = -3; w <= 3; w++) { var wa = f.a + w * 0.21, w0 = 34 + 60 * k, w1 = w0 + 90 * (1 - k); ctx.beginPath(); ctx.moveTo(f.x + Math.cos(wa) * w0, f.y + Math.sin(wa) * w0); ctx.lineTo(f.x + Math.cos(wa) * w1, f.y + Math.sin(wa) * w1); ctx.stroke(); } }
    else if (f.k) { ctx.beginPath(); ctx.moveTo(f.x + ca * l0, f.y + sa * l0); ctx.lineTo(f.x + ca * l1, f.y + sa * l1); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(f.x, f.y, 40 * (1 - k), 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
};
