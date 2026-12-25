
Forest.K.hunter = {
  c: '#ff3a24', first: 150, every: [130, 180], belt: 2, late: 420,
  far: [650, 850], arc: 0.9, wake: 330, lost: 1500, rise: 0.9,
  keep: [300, 420], back: 1.35, side: 0.6, turn: 2.4, go: 2.2, hop: 26,
  trap: { every: 9, first: 2.4, n: 3, r: 34, out: [90, 150], lead: 0.9, fly: 0.7, arm: 0.2, life: 14, hold: 1, k: 0.3 },
  aim: { every: 4, first: 1.2, tell: 1.3, lead: 0.9, ahead: 0.32, len: 900, w: 26, k: 1, cap: 0.6, range: 640, wait: 3.5, push: [280, 0.2] },
  open: 1.2, openK: 1.5
};
Forest.K.aerostat = {
  c: '#ffd84a', ch: '#ff5a2a', first: 170, every: [150, 200], side: [225, 320], near: 190, lost: 1500,
  alt: 112, pad: 62, R: 105, follow: 165, reach: 470, hot: 0.6, cool: 1,
  keep: 245, fast: [1.6, 3.2], turn: 1, pair: 6, fall: 1.1
};
Forest.foes.hunter = { hp: 620, speed: 62, dmg: 30, r: 30, coins: 12, xp: 40, body: '#6a5a3a', trim: '#ff5a3a', from: 1e9, w: 0, fo: 12, heavy: true, ranged: true, mb: 1, ru: 'Егерь', en: 'Hunter' };
Forest.foes.aerostat = { hp: 80, speed: 60, dmg: 10, r: 46, coins: 12, xp: 40, body: '#f3f1ea', trim: '#ff8a2e', from: 1e9, w: 0, fo: 13, air: true, heavy: true, ranged: true, mb: 2, ru: 'Аэростат', en: 'Aerostat' };

Forest.traps = []; Forest.mnF = [];
Forest.mnClean = function () {
  this.eg = this.ar = this.arF = this.egH = null; this.egT = this.arT = 0;
  this.traps.length = 0; this.mnF.length = 0; this.hintE = this.hintA = 0;
  this.mnS = { eg: 0, egW: 0, egK: 0, ar: 0, arW: 0, arK: 0, shot: 0, tree: 0, hit: 0, trap: 0, lit: 0, open: 0 };
};
Forest.mnClean();
Forest.miniB = function () {
  var a = this.eg, b = this.ar, p = Game.player;
  if (a && (a.dead || a.calm || a.fly.s === 9)) a = null;
  if (b && (b.dead || b.calm || b.fly.s === 9)) b = null;
  return a && b ? (U.dist2(a.x, a.y, p.x, p.y) < U.dist2(b.x, b.y, p.x, p.y) ? a : b) : a || b;
};
Forest.mnBorn = function (e) {
  var h = e.type === 'hunter';
  e.mini = true; e.calm = true; e.cur = null;
  e.fly = { s: 0, t: 0, cd: 0, a: 0, z: h ? 0 : this.K.aerostat.alt, mk: null, tr: 0, wait: 0, up: 0, rec: 0, L: 0, mx: e.x, my: e.y, k: 1, lock: false,
    lx: e.x, ly: e.y, hot: 0, out: 0, lit: false, pair: 0, m: 1 };
  if (h) { e.zz = true; this.eg = e; this.mnS.eg++; } else { e.air = 1; this.ar = e; this.mnS.ar++; }
};
Forest.mnProvoke = function (e) {
  if (e.type === 'hunter') return this.egWake(e);
  var f = e.fly, K = this.K.aerostat, p = Game.player, th = Math.atan2(e.y - p.y, e.x - p.x);
  e.calm = false; e.aggro = true;
  f.s = 1; f.m = Math.cos(f.a - th - Math.PI / 2) >= 0 ? 1 : -1; f.pair = 0.3; f.hot = f.out = 0; f.lit = false;
  this.mnS.arW++;
  FX.ring(e.x, e.y, e.r, e.r + 100, K.c, 0.5, 5);
  Snd.play('aggro');
};

Forest.mnTick = function (dt) {
  var p = Game.player, L = Game.enemies, F = this.mnF, i, e, K;
  if (!p) return;
  for (i = F.length - 1; i >= 0; i--) if ((F[i].t += dt) >= F[i].T) F.splice(i, 1);
  if (this.traps.length) this.trapStep(dt);
  if (this.arF) this.arFall(dt);
  if (this.egH && (this.egH.t += dt) > 2.2) this.egH = null;
  var st = Finale.stage, busy = !!World.shut || !!Game.activeBoss() || !(st === 'bosses' || st === 'endless');
  for (i = 0; i < 2; i++) {
    e = i ? this.ar : this.eg; K = i ? this.K.aerostat : this.K.hunter;
    if (e) {
      if (!e.dead && L.indexOf(e) >= 0) {
        var d2 = U.dist2(e.x, e.y, p.x, p.y), vr = Game.viewRadius() + 160;
        if (busy && e.fly.s !== 9) this.mnLeave(e);
        if (d2 > K.lost * K.lost || (e.fly.s === 9 && d2 > vr * vr)) e.dead = true;
        else continue;
      }
      if (i) this.ar = null; else { this.eg = null; this.trapShut(); }
      if (e.fly.mk) { e.fly.mk.t = 0; e.fly.mk = null; }
      this[i ? 'arT' : 'egT'] = U.rand(K.every[0], K.every[1]);
      continue;
    }
    if (busy || !p.alive || Game.fit || Game.time < K.first || Game.spawnT > 1e8) continue;
    if ((this[i ? 'arT' : 'egT'] -= dt) > 0) continue;
    var o = i ? this.eg : this.ar;
    if ((o && !o.calm) || this.mnHold(i)) continue;
    if (!i) { var b = this.belt(p.x, p.y); if (b < 1 || (b < K.belt && Game.time < K.late)) continue; }
    if (!(i ? this.arGo() : this.egGo())) this[i ? 'arT' : 'egT'] = 4;
  }
};
Forest.mnLeave = function (e) {
  var f = e.fly;
  if (f.mk) { f.mk.t = 0; f.mk = null; }
  if (e.type === 'hunter') { if (e.zz && f.s === 0) { e.dead = true; return; } this.trapShut(); e.zz = false; f.up = 1; }
  e.calm = false; e.openT = 0; e.openK = 1; f.lit = false; f.s = 9;
};
Forest.mnEye = function (ux, uy) { return Game.h > Game.w ? 1 - 0.35 * Math.abs(ux) : 1 - (uy < 0 ? -0.3 * uy : 0.08 * uy); };
Forest.mnWalk = function (e, vx, vy, r) {
  var N = World.near, v = Math.sqrt(vx * vx + vy * vy), i, w, W, dx, dy, d, gap, q, s;
  for (i = 0; i < N.length; i++) {
    w = N[i];
    if (w.low || w.kind === 'tproot') continue;
    W = w.rw;
    if (W) {
      dx = e.x - W.x; dy = e.y - W.y; q = W.m + r + 16;
      if (dx > q || dx < -q || dy > q || dy < -q) continue;
      d = Math.sqrt(dx * dx + dy * dy) || 1; gap = d - this.barkNeed(W, Math.atan2(dy, dx), r);
    } else {
      dx = e.x - U.clamp(e.x, w.x, w.x + w.w); dy = e.y - U.clamp(e.y, w.y, w.y + w.h); d = Math.sqrt(dx * dx + dy * dy);
      if (d > r + 16) continue;
      if (d < 0.01) { dx = e.x - w.x - w.w / 2; dy = e.y - w.y - w.h / 2; gap = -4; d = Math.sqrt(dx * dx + dy * dy) || 1; } else gap = d - r;
    }
    if (gap > 14) continue;
    dx /= d; dy /= d;
    if (gap < 0) { q = Math.min(6, -gap); e.x += dx * q; e.y += dy * q; }
    if (v < 0.1 || vx * dx + vy * dy >= 0) continue;
    s = vy * dx - vx * dy;
    if (Math.abs(s) < v * 0.2) s = e.fly.m;
    s = s < 0 ? -v : v; vx = -dy * s; vy = dx * s;
  }
  e.vx = vx; e.vy = vy;
};
Forest.mnFree = function (x, y, r, skip, low) {
  var b = World.block, cx = Math.floor(x / b), cy = Math.floor(y / b), i, j, k;
  for (i = cx - 1; i <= cx + 1; i++) for (j = cy - 1; j <= cy + 1; j++) {
    var ws = World.chunk(i, j).walls;
    for (k = 0; k < ws.length; k++) {
      var w = ws[k];
      if (w === skip || (low && w.low)) continue;
      if (x > w.x - r && x < w.x + w.w + r && y > w.y - r && y < w.y + w.h + r) return false;
    }
  }
  return !World.wet(x, y, 0);
};
Forest.mnSpot = function (x, y, r) {
  for (var i = 0; i < 40; i++) {
    var a = i * 2.4, R = i * 7, q = { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R };
    if (this.mnFree(q.x, q.y, r, null, false)) return q;
  }
  return { x: x, y: y };
};

Forest.egGo = function () {
  var K = this.K.hunter, p = Game.player, b = World.block, R = Enemies.defs.hunter.r, B = [], L = Game.enemies, best = null, bs = 1e9, i, j, k, s;
  var A = this.around(Math.floor(p.x / b), Math.floor(p.y / b));
  for (i = 0; i < A.length; i++) B = B.concat(this.basesOf(A[i]));
  for (i = Math.floor((p.x - K.far[1]) / b); i <= Math.floor((p.x + K.far[1]) / b); i++) for (j = Math.floor((p.y - K.far[1]) / b); j <= Math.floor((p.y + K.far[1]) / b); j++) {
    var ws = World.chunk(i, j).walls;
    for (k = 0; k < ws.length; k++) {
      var w = ws[k], W = w.rw;
      if (w.kind !== 'trunk' || w.cut || !W) continue;
      var d = U.dist(W.x, W.y, p.x, p.y), da = Math.abs(this.tpWrap(Math.atan2(W.y - p.y, W.x - p.x) - this.hd));
      if (d < K.far[0] || d > K.far[1] || da > K.arc) continue;
      for (s = -1; s <= 1; s += 2) {
        var a = Math.atan2(p.y - W.y, p.x - W.x) + s * 1.15, r = this.barkNeed(W, a, R) + 10, x = W.x + Math.cos(a) * r, y = W.y + Math.sin(a) * r, sc = da + Math.random() * 0.5;
        if (sc > bs || !this.mnFree(x, y, R + 6, w, false) || this.inBase(B, x, y, 60)) continue;
        for (var q = 0; q < L.length; q++) if (L[q].boss && U.dist2(L[q].x, L[q].y, x, y) < 490000) break;
        if (q < L.length) continue;
        bs = sc; best = { x: x, y: y, a: Math.atan2(p.y - y, p.x - x) + s * 0.5 };
      }
    }
  }
  if (!best) return false;
  var e = Enemies.put('hunter', best.x, best.y);
  if (!e) return false;
  e.fly.a = e.ang = best.a;
  return true;
};
Forest.egWake = function (e) {
  var f = e.fly, K = this.K.hunter;
  if (f.s !== 0) return;
  e.zz = false; e.calm = false; e.aggro = true;
  f.s = 1; f.t = K.rise; f.cd = K.aim.first; f.tr = K.trap.first; f.m = U.chance(0.5) ? 1 : -1;
  this.mnS.egW++;
  Enemies.firstSeen('hunter');
  FX.ring(e.x, e.y, e.r, e.r + 100, K.c, 0.5, 5);
  FX.burst(e.x, e.y, 14, '#8a7552', 200, 0.6, 4);
  Snd.play('aggro');
};
Forest.egStep = function (e, dt, d, sp) {
  var K = this.K.hunter, f = e.fly, p = this.see(), to = Math.atan2(p.y - e.y, p.x - e.x), v, a;
  e.hop = 1; e.lift = 0;
  f.t -= dt; f.rec = Math.max(0, f.rec - dt * 2.5);
  if (e.openT > 0 && (e.openT -= dt) <= 0) e.openK = 1;
  e.vx = e.vy = 0;
  if (f.s === 0) { e.ang = f.a; f.up = 0; if (d < K.wake && p.alive) this.egWake(e); return; }
  if (f.s === 9) {
    a = to + Math.PI; f.a = U.turn(f.a, a, K.turn * dt); e.ang = f.a;
    this.mnWalk(e, Math.cos(a) * sp * K.go, Math.sin(a) * sp * K.go, e.r + 4);
    return;
  }
  if (f.s === 1) {
    f.up = 1 - Math.max(0, f.t) / K.rise; f.a = U.turn(f.a, to, K.turn * dt); e.ang = f.a;
    if (f.t <= 0) { f.s = 2; f.up = 1; }
    return;
  }
  f.tr -= dt; f.cd -= dt;
  if (f.s === 4) { this.egAim(e, f, dt); return; }
  if (f.s === 5) { e.ang = f.a; if (f.t <= 0) { f.s = 2; f.m = U.chance(0.7) ? -f.m : f.m; } return; }
  f.a = U.turn(f.a, to, K.turn * dt); e.ang = f.a;
  var ek = this.mnEye((e.x - p.x) / d, (e.y - p.y) / d), far = d > K.keep[1] * ek, near = d < K.keep[0] * ek, cl = this.mnRay(e.x, e.y, p.x, p.y) >= 1;
  a = to + f.m * (far ? 0.35 : (near ? 2.6 : 1.57)); v = sp * (far ? 1.2 : (near ? K.back : (cl ? K.side : 1)));
  this.mnWalk(e, Math.cos(a) * v, Math.sin(a) * v, e.r + 4);
  if (!p.alive) return;
  if (f.tr <= 0 && d < K.aim.range && f.cd > 0.5) { f.tr = K.trap.every; this.trapSet(e); f.cd = Math.max(f.cd, 0.9); return; }
  if (f.cd > 0 || d > K.aim.range) { f.wait = 0; return; }
  if (!cl && (f.wait += dt) < K.aim.wait) return;
  f.wait = 0; f.s = 4; f.t = K.aim.tell; f.lock = false;
  f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: f.a, len: 100, w: K.aim.w, t: K.aim.tell, c: K.c, o: e });
  this.egAim(e, f, 0);
  Snd.play('lockClick');
  if (this.hintE < 2) { this.hintE++; FX.text(p.x, p.y - 58, I18N.t('egHide'), '#b8ffc4', 20); }
};
Forest.mnRay = function (x0, y0, x1, y1) {
  var N = World.near, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, best = 1, i, t;
  this.mnW = null;
  for (i = 0; i < N.length; i++) {
    var w = N[i], W = w.rw;
    if (w.low) continue;
    if (W) {
      var ox = x0 - W.x, oy = y0 - W.y, r = W.m * 0.93, b = (ox * dx + oy * dy) / L2, c = (ox * ox + oy * oy - r * r) / L2, D = b * b - c;
      if (D < 0) continue;
      t = c <= 0 ? 0 : -b - Math.sqrt(D);
      if (t < 0) continue;
    } else t = this.segT(w, x0, y0, dx, dy);
    if (t >= 0 && t < best) { best = t; this.mnW = w; }
  }
  return best;
};
Forest.egMuz = function (e, f) {
  var c = Math.cos(f.a), s = Math.sin(f.a), l = e.r * 2.6, b = e.r * 0.5;
  f.mx = e.x + c * l - s * b; f.my = e.y + s * l + c * b;
  if (this.mnRay(e.x, e.y, f.mx, f.my) < 1) { f.mx = e.x; f.my = e.y; }
};
Forest.egAim = function (e, f, dt) {
  var K = this.K.hunter.aim, p = this.see();
  if (f.t > K.tell - K.lead) {
    var px = p.x + this.vx * K.ahead, py = p.y + this.vy * K.ahead;
    this.egMuz(e, f);
    var a = Math.atan2(py - f.my, px - f.mx), D = U.dist(e.x, e.y, px, py), off = Math.asin(U.clamp(e.r * 0.5 / Math.max(D, 60), -0.5, 0.5));
    f.a = U.turn(f.a, Math.atan2(py - e.y, px - e.x) - off, 4 * dt); this.egMuz(e, f);
    f.L = D < 90 ? a : f.a;
  } else if (!f.lock) { f.lock = true; Snd.play('lockDone'); }
  e.ang = f.a;
  f.k = K.len * this.mnRay(f.mx, f.my, f.mx + Math.cos(f.L) * K.len, f.my + Math.sin(f.L) * K.len); f.w = this.mnW;
  if (f.mk) { f.mk.x = f.mx; f.mk.y = f.my; f.mk.a = f.L; f.mk.len = Math.max(8, f.k); }
  if (f.t <= 0) this.egFire(e, f);
};
Forest.egFire = function (e, f) {
  var K = this.K.hunter, A = K.aim, p = Game.player, x1 = f.mx + Math.cos(f.L) * f.k, y1 = f.my + Math.sin(f.L) * f.k, hw = A.w / 2 + p.r * 0.5;
  f.mk = null; f.s = 5; f.t = K.open; f.cd = A.every - A.tell; f.rec = 1; e.openT = K.open; e.openK = K.openK;
  this.mnF.push({ x0: f.mx, y0: f.my, x1: x1, y1: y1, t: 0, T: 0.45 });
  this.mnS.shot++;
  FX.burst(f.mx, f.my, 12, '#ffd27d', 260, 0.35, 4); FX.shake(6);
  Snd.play('shotBig'); Snd.play('jet');
  if (p.alive && this.segD2(p.x, p.y, f.mx, f.my, x1, y1) < hw * hw) {
    this.mnS.hit++;
    if (!(p.inv > 0) && p.dashT <= 0) Enemies.shove(f.L, A.push[0], A.push[1]);
    p.hurt(Math.min(e.dmg * A.k, p.st.maxHp * A.cap));
  }
  if (!f.w) return;
  var w = f.w, st = w.form > 11 && w.form < 15, bk = f.L + Math.PI, bx = x1 + Math.cos(bk) * 6, by = y1 + Math.sin(bk) * 6;
  this.mnS.tree++;
  if (st) { FX.burst(bx, by, 26, '#b9a48c', 150, 0.9, 6); FX.burst(bx, by, 12, '#a8744c', 210, 0.6, 4); FX.ring(bx, by, 6, 54, '#cdbba4', 0.5, 6); Snd.play('rockLand'); }
  else {
    FX.burst(bx, by, 18, '#c98d4e', 300, 0.6, 5); FX.burst(bx, by, 10, '#5a3a22', 220, 0.7, 4); FX.ring(bx, by, 6, 46, '#ffd9a0', 0.35, 5);
    for (var i = 0; i < 3; i++) FX.spray(bx, by, bk + U.rand(-0.6, 0.6), 4, '#ffe2b0', 320);
    Snd.play('crack');
  }
};

Forest.egHides = function (f, p, n) {
  var N = World.near, L = [], i;
  for (i = 0; i < N.length; i++) {
    var w = N[i], x = w.x + w.w / 2, y = w.y + w.h / 2, d = U.dist2(x, y, p.x, p.y);
    if (w.low || w.kind !== 'trunk' || d > 330 * 330 || U.dist2(x, y, f.mx, f.my) < 110 * 110) continue;
    L.push({ x: x, y: y, r: w.w / 2, a: Math.atan2(y - f.my, x - f.mx), d: d });
  }
  L.sort(function (a, b) { return a.d - b.d; });
  if (L.length > n) L.length = n;
  return L;
};

Forest.trapSet = function (e) {
  var K = this.K.hunter.trap, p = this.see(), a0 = Math.random() * 6.2832, cx = p.x + this.vx * K.lead, cy = p.y + this.vy * K.lead, i, j;
  for (i = 0; i < K.n; i++) {
    for (j = 0; j < 6; j++) {
      var a = a0 + i / K.n * 6.2832 + U.rand(-0.25, 0.25) + j * 0.35, r = U.rand(K.out[0], K.out[1]), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (this.mnFree(x, y, K.r * 0.6, null, false) && U.dist2(x, y, p.x, p.y) > 70 * 70) break;
    }
    if (j === 6) continue;
    this.traps.push({ x0: e.x, y0: e.y, x: x, y: y, s: 0, t: -i * 0.08, a: Math.random() * 3.14, dmg: e.dmg * K.k, cl: 0 });
    Bosses.mark({ k: 'disc', x: x, y: y, r: K.r, t: K.fly + i * 0.08, c: this.K.hunter.c, o: e });
  }
  e.fly.rec = Math.max(e.fly.rec, 0.5);
  Snd.play('anchorDrop');
};
Forest.trapShut = function () { for (var i = 0; i < this.traps.length; i++) { var o = this.traps[i]; if (o.s < 2) { o.s = 3; o.t = 0; } } };
Forest.trapStep = function (dt) {
  var K = this.K.hunter.trap, p = Game.player, T = this.traps;
  for (var i = T.length - 1; i >= 0; i--) {
    var o = T[i];
    o.t += dt;
    if (o.s === 0) {
      if (o.t < K.fly) continue;
      o.s = 1; o.t = 0;
      FX.burst(o.x, o.y, 6, '#8a7552', 120, 0.35, 3); Snd.play('scrapLand');
    } else if (o.s === 1) {
      if (o.t > K.life) { o.s = 3; o.t = 0; continue; }
      var rr = K.r * 0.8 + p.r * 0.35;
      if (o.t < K.arm || !p.alive || p.gulp || p.krGrab || p.pinchT > 0 || U.dist2(o.x, o.y, p.x, p.y) > rr * rr) continue;
      o.s = 2; o.t = 0; p.pinchT = K.hold; p.dashT = 0;
      this.mnS.trap++;
      if (!(p.inv > 0)) p.hurt(o.dmg);
      FX.burst(o.x, o.y, 14, '#ffe9d0', 240, 0.4, 4); FX.ring(o.x, o.y, 8, 60, this.K.hunter.c, 0.35, 5); FX.shake(5);
      Snd.play('snap'); Snd.play('slash');
    } else if (o.s === 2) {
      o.cl = Math.min(1, o.cl + dt * 12);
      var k = Math.min(1, dt * 14); o.x += (p.x - o.x) * k; o.y += (p.y - o.y) * k;
      if (o.t >= K.hold || !p.alive) { o.s = 3; o.t = 0; }
    } else if (o.t > 0.4) T.splice(i, 1);
  }
};

Forest.arGo = function () {
  var K = this.K.aerostat, p = Game.player, R = Enemies.ringMin() + 90, mv = this.vx * this.vx + this.vy * this.vy > 900;
  var a = mv ? this.hd + U.rand(-0.6, 0.6) : Math.random() * 6.2832, sg = U.chance(0.5) ? 1 : -1, sd = sg * Math.max(K.near + 20, U.rand(K.side[0], K.side[1]) * this.mnEye(-Math.sin(a) * sg, Math.cos(a) * sg));
  var e = Enemies.put('aerostat', p.x + Math.cos(a) * R - Math.sin(a) * sd, p.y + Math.sin(a) * R + Math.cos(a) * sd);
  if (!e) return false;
  e.fly.a = e.fly.a0 = e.ang = a + Math.PI; e.fly.x0 = e.x; e.fly.y0 = e.y;
  return true;
};
Forest.arStep = function (e, dt, d, sp) {
  var K = this.K.aerostat, f = e.fly, p = this.see(), v = sp, gx, gy, L, k;
  f.t += dt;
  if (f.s === 1 && p.alive) {
    var th = Math.atan2(e.y - p.y, e.x - p.x), kp = K.keep * this.mnEye(Math.cos(th), Math.sin(th)), far = U.clamp((d - kp) / kp, 0, 1);
    f.a = U.turn(f.a, th + f.m * (Math.PI / 2 + U.clamp((d - kp) / kp, -0.9, 1) * 1.3), K.turn * dt);
    v = sp * U.lerp(K.fast[0], K.fast[1], far);
  } else if (f.s === 9) v = sp * 2.6;
  else if (f.a0 != null) f.a = U.turn(f.a, f.a0 - U.clamp(((e.y - f.y0) * Math.cos(f.a0) - (e.x - f.x0) * Math.sin(f.a0)) / 140, -0.7, 0.7), 0.6 * dt);
  this.mnWalk(e, Math.cos(f.a) * v, Math.sin(f.a) * v, K.pad);
  e.ang = f.a;
  if (d < Game.viewRadius() * 0.8) Enemies.firstSeen('aerostat');
  if (f.s === 1) { gx = p.x; gy = p.y; k = K.follow; }
  else { var q = f.a + Math.sin(f.t * 0.7) * 0.7; gx = e.x + Math.cos(q) * 130; gy = e.y + Math.sin(q) * 130; k = K.follow * 1.4; }
  gx -= f.lx; gy -= f.ly; L = Math.sqrt(gx * gx + gy * gy) || 1; k = Math.min(1, k * dt / L);
  f.lx += gx * k; f.ly += gy * k;
  gx = f.lx - e.x; gy = f.ly - e.y; L = Math.sqrt(gx * gx + gy * gy);
  if (L > K.reach) { f.lx = e.x + gx / L * K.reach; f.ly = e.y + gy / L * K.reach; }
  if (f.s !== 1) return;
  var inn = p.alive && U.dist2(p.x, p.y, f.lx, f.ly) < K.R * K.R;
  if (inn) {
    f.out = 0;
    if (!f.lit && (f.hot += dt) >= K.hot) {
      f.lit = true; this.mnS.lit++;
      FX.ring(p.x, p.y, 20, K.R, K.ch, 0.4, 6); Snd.play('lockDone');
      if (this.hintA < 2) { this.hintA++; FX.text(p.x, p.y - 58, I18N.t('arHide'), '#fff2a8', 20); }
    }
  } else {
    f.hot = Math.max(0, f.hot - dt);
    if (f.lit && (f.out += dt) >= K.cool) { f.lit = false; f.hot = 0; Snd.play('snap'); }
  }
  if (!f.lit || (f.pair -= dt) > 0) return;
  f.pair = K.pair;
  if (this.airN() > this.K.airMax - 1) { f.pair = 1; return; }
  if (Enemies.spawn('probe', e.x, e.y, false)) { FX.ring(e.x, e.y, 10, 70, '#ffe04a', 0.35, 4); Snd.play('pop'); }
};
Forest.arDrone = function (e, dt, sp) {
  var A = this.ar, f = e.fly, a = A.fly, t = e.type;
  if (e.def.mb || A.dead || a.s !== 1 || !f) return false;
  if (a.lit) {
    if (f.s === 0 && (!e.def.fo || t === 'bayonet' || t === 'spotter')) { f.t = Math.min(f.t, 0.25); if (e.def.fo) f.cd = Math.min(f.cd, 0.25); }
    return false;
  }
  if (e.def.fo) return false;
  f.s = 0; f.t = Math.max(f.t, 0.5); f.a += 1.5 * f.dir * dt;
  var K = this.K.aerostat, tx = a.lx + Math.cos(f.a) * K.R * 0.95 - e.x, ty = a.ly + Math.sin(f.a) * K.R * 0.95 - e.y, L = Math.sqrt(tx * tx + ty * ty) || 1, v = Math.min(sp * 1.8, L / Math.max(dt, 0.001)) / L;
  e.vx = tx * v; e.vy = ty * v; e.ang = Math.atan2(e.vy, e.vx);
  return true;
};
Forest.arFall = function (dt) {
  var F = this.arF, K = this.K.aerostat, k;
  F.t += dt; k = Math.min(1, F.t / K.fall);
  F.x = U.lerp(F.x0, F.x1, k); F.y = U.lerp(F.y0, F.y1, k); F.z = F.z0 * (1 - k * k);
  if ((F.sm -= dt) <= 0 && k < 1) { F.sm = 0.05; FX.burst(F.x, F.y - F.z * 0.4, 3, F.n++ % 2 ? '#4a4642' : '#ff9a3a', 90, 0.8, 7); }
  if (k < 1 || F.end) { if (F.t > K.fall + 0.9) this.arF = null; return; }
  F.end = true;
  FX.blast(F.x1, F.y1, 130, '#ffb35c'); FX.ring(F.x1, F.y1, 20, 240, K.c, 0.6, 7, true); FX.ring(F.x1, F.y1, 10, 130, '#ffffff', 0.35, 5);
  FX.burst(F.x1, F.y1, 34, '#f3f1ea', 300, 0.8, 5); FX.burst(F.x1, F.y1, 20, '#ff8a2e', 260, 0.7, 5); FX.shake(12);
  Snd.play('boom');
  this.mnChest(F.x1, F.y1, 2);
};

Forest.mnDown = function (e) {
  var f = e.fly, K = this.K.aerostat;
  if (f.mk) { f.mk.t = 0; f.mk = null; }
  if (e.type === 'hunter') {
    this.mnS.egK++; this.trapShut();
    this.egH = { x: e.x, y: e.y, a: f.a, t: 0, r: e.r };
    FX.blast(e.x, e.y, 90, '#ffb35c'); FX.burst(e.x, e.y, 24, '#6a5a3a', 280, 0.7, 5); FX.shake(8); Snd.play('boom');
    this.mnChest(e.x, e.y, 1);
    return;
  }
  this.mnS.arK++;
  var q = this.mnSpot(e.x + Math.cos(f.a) * 90, e.y + Math.sin(f.a) * 90, 34);
  this.arF = { x0: e.x, y0: e.y, x1: q.x, y1: q.y, x: e.x, y: e.y, z0: f.z, z: f.z, a: f.a, t: 0, sm: 0, n: 0, end: false };
  FX.blast(e.x, e.y, 80, '#ffb35c'); FX.shake(6); Snd.play('beetleBoom');
};
Forest.mnChest = function (x, y, kind) {
  var q = this.mnSpot(x, y, 24);
  World.chunk(Math.floor(q.x / World.block), Math.floor(q.y / World.block)).crates.push({ x: q.x, y: q.y, r: kind > 1 ? 21 : 17, hp: 60, dead: false, hit: 0, chest: true, loot: 'chest', fb: 3, mb: kind,
    tier: U.clamp(this.belt(q.x, q.y), 1, 3), safe: Game.time + World.K.camp.chestSafe });
  FX.ring(q.x, q.y, 10, 120, CFG.col.ally, 0.6, 4);
  FX.text(q.x, q.y - 40, I18N.t('campChest'), CFG.col.ally, 16);
  Snd.play('buy');
};
Forest.mnOpen = function (c) {
  var KC = World.K.camp, K = this.K.base, T = c.tier, p = Game.player, i, card = T > 2, hold = p ? p.st.hold : 0, bf = ['rage', 'haste', 'shield'], b0 = Math.floor(Math.random() * 3);
  var n = Math.round(Math.min(KC.chestMax + KC.tierMax * T, Math.round((KC.chest + Game.time / 60 * KC.chestPerMin) * (1 + KC.tierChest * T))) * K.scrap * (c.mb > 1 && !card ? 2 : 1));
  c.dead = true; this.mnS.open++;
  FX.blast(c.x, c.y, 80, '#ffd27d'); FX.burst(c.x, c.y, 30, '#ffd27d', 300, 0.8, 4); FX.ring(c.x, c.y, 8, 120, '#ffd27d', 0.5, 4); FX.shake(3);
  Snd.play('crateBreak');
  for (i = 0; i < n; i++) {
    var a = i / n * 6.283, rad = 30 + (i % (n > 28 ? 5 : (n > 14 ? 3 : 2))) * 16;
    Game.drops.push({ x: c.x + Math.cos(a) * rad, y: c.y + Math.sin(a) * rad, r: 13, t: 'scrap', life: 45, bob: i, crate: true });
    if (hold > 0 && Math.random() < hold) Game.drops.push({ x: c.x + Math.cos(a + 0.2) * (rad + 22), y: c.y + Math.sin(a + 0.2) * (rad + 22), r: 13, t: 'scrap', life: 45, bob: i + 1, crate: true });
  }
  Game.drops.push({ x: c.x, y: c.y, r: 13, t: 'heal', life: 45, bob: 0, crate: true });
  for (i = 0; i < K.buff[T]; i++) Game.drops.push({ x: c.x + (i ? 24 : -24), y: c.y - 84, r: 13, t: World.freshBuff(bf[(b0 + i) % 3]), life: 45, bob: i * 2, crate: true });
  if (!card || !p || !p.alive) return;
  Player.grantLevel(p);
  FX.text(c.x, c.y - 62, I18N.t('campCard'), CFG.col.tech, 18);
};

(function () {
  var X = Forest.V, HALF = Math.PI / 2, TAU = Math.PI * 2;
  X.egBody = function () {
    var M = Models, B = M.B, C = M.C, S = M.S, b = '#6f6040', t = '#ff5a3a', D = '#2b2d30', G = '#59646e', self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i, s;
      a(B(1.2, 0.62, 0.86), b, 0, 1.5, 0); a(B(1.04, 0.14, 0.96), '#8f7d54', 0, 1.84, 0);
      a(B(0.44, 0.56, 0.66), '#4d6b3a', -0.72, 1.6, 0); a(B(0.12, 0.2, 0.7), '#e9e0c4', -0.72, 1.92, 0);
      for (s = -1; s <= 1; s += 2) a(B(0.5, 0.2, 0.06), '#e9e0c4', 0.2, 1.5, s * 0.45);
      a(C(0.28, 0.32, 0.4, 8), '#4a4132', 0.2, 2.06, 0); a(B(0.14, 0.2, 0.46), D, 0.46, 2.06, 0); a.g(S(0.13, 6, 3), t, 0.52, 2.06, 0);
      a(B(0.7, 0.26, 0.26), D, 0.5, 1.45, 0.56); a.seg(0.1, 0.07, 7, '#3a3a36', 0.7, 1.45, 0.56, 2.6, 1.45, 0.56);
      a(B(0.26, 0.22, 0.22), G, 2.56, 1.45, 0.56); a(B(0.16, 0.12, 0.12), t, 1.7, 1.45, 0.56);
      a.seg(0.08, 0.08, 6, G, 0.5, 1.68, 0.56, 1.05, 1.68, 0.56); a.g(S(0.09, 5, 2), t, 1.08, 1.68, 0.56);
      for (i = 0; i < 2; i++) a(M.T(0.27, 0.05, 3, 9), '#b9bfc4', -1.0, 1.52 + i * 0.1, -0.12 + i * 0.24, 0, HALF, 0);
    });
  };
  X.egHat = function () {
    var M = Models, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(C(0.86, 0.9, 0.08, 12), '#a8683c', 0, 0, 0); a(C(0.6, 0.62, 0.05, 10), '#8a5230', 0, 0.06, 0);
      a(C(0.34, 0.45, 0.4, 10), '#b9764a', -0.02, 0.24, 0); a(C(0.47, 0.47, 0.12, 10), '#ff4a2e', -0.02, 0.13, 0);
      a(M.K(0.09, 0.72, 4), '#fff4d8', -0.12, 0.44, 0.42, -0.5, 0, 0.45);
    });
  };
  X.arBody = function () {
    var M = Models, B = M.B, C = M.C, w = '#f6f4ee', r = '#ff8a2e', D = '#2b2d30', G = '#59646e', self = this, N = 9;
    return M.build(function (raw) {
      var a = self.kit(raw), i, s, f = function (x) { return 1.02 * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.abs(x) / 2.25, 2.4))); };
      for (i = 0; i < N; i++) {
        var x0 = -2.2 + i * 4.4 / N, x1 = x0 + 4.4 / N;
        a(new THREE.CylinderGeometry(f(x1), f(x0), 4.4 / N, 12, 1, i > 0 && i < N - 1), i === N - 1 ? '#2f7f86' : (i % 3 === 1 ? r : w), (x0 + x1) / 2, 0, 0, 0, 0, -HALF);
      }
      a(B(0.95, 0.95, 0.08), '#e2402e', -2.0, 0.95, 0, 0, 0, 0.35); a(B(0.7, 0.5, 0.08), r, -2.0, -0.75, 0, 0, 0, -0.35);
      for (s = -1; s <= 1; s += 2) a(B(0.95, 0.08, 1.0), r, -2.0, 0, s * 0.95, 0, s * 0.35, 0);
      a(B(1.7, 0.42, 0.62), G, 0.1, -1.16, 0); a(B(1.5, 0.12, 0.74), w, 0.1, -0.96, 0); a.g(B(1.3, 0.13, 0.66), '#ffe9a0', 0.16, -1.12, 0);
      a(B(0.7, 0.08, 0.5), D, -0.3, -1.4, 0); a.g(B(0.5, 0.05, 0.08), '#ff5a2a', -0.3, -1.43, 0);
      a(C(0.3, 0.2, 0.36, 9), D, 0.95, -1.45, 0, 0, 0, 0.35); a.g(C(0.27, 0.27, 0.06, 9), '#fffbe0', 1.01, -1.63, 0, 0, 0, 0.35);
      for (s = -1; s <= 1; s += 2) { a(B(0.7, 0.3, 0.3), D, -0.35, -0.82, s * 1.16); a.seg(0.05, 0.05, 4, G, -0.35, -1.05, s * 0.3, -0.35, -0.85, s * 1.05); }
    });
  };
  X.trapG = function (jaw) {
    var M = Models, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i;
      if (!jaw) { a(C(0.5, 0.6, 0.16, 8), '#3a3f45', 0, 0.08, 0); a(M.B(2.1, 0.1, 0.16), '#59646e', 0, 0.06, 0); a.g(C(0.28, 0.28, 0.08, 8), '#ff3a24', 0, 0.2, 0); return; }
      for (i = 0; i < 6; i++) { var q0 = i / 6 * Math.PI, q1 = (i + 1) / 6 * Math.PI; a.seg(0.09, 0.09, 4, '#aeb8bf', Math.cos(q0), 0.1, Math.sin(q0), Math.cos(q1), 0.1, Math.sin(q1)); }
      for (i = 0; i < 6; i++) { var q = (i + 0.5) / 6 * Math.PI; a(M.K(0.14, 0.46, 4), '#ffffff', Math.cos(q) * 0.94, 0.34, Math.sin(q) * 0.94); }
    });
  };
  X.mnBatches = function (V, add) {
    var B = View3D.Batch, P = this.mnb = {}, W = THREE, i;
    var pair = function (k, g, n) { P[k] = add(new B(g.geo, V.matLit, n, true)); P[k].mesh.castShadow = k === 'body' || k === 'hat' || k === 'leg' || k === 'air'; P[k].mesh.renderOrder = 2; if (g.glow) add(new B(g.glow, V.matGlow, n, false, P[k])).mesh.renderOrder = 2; };
    pair('body', this.egBody(), 2); pair('hat', this.egHat(), 3); pair('air', this.arBody(), 2);
    pair('trap', this.trapG(0), 10); pair('jaw', this.trapG(1), 20);
    var white = function (g) { g.setAttribute('color', new W.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; };
    pair('leg', { geo: white(new W.CylinderGeometry(1, 1, 1, 6, 1, true).rotateZ(HALF)) }, 8);
    pair('ball', { geo: white(new W.OctahedronGeometry(1, 0)) }, 8);
    pair('prop', { geo: white(new W.BoxGeometry(0.06, 1.5, 0.16)) }, 8);
    var n = 18, pos = [], col = [], q;
    for (i = 0; i < n; i++) {
      var a0 = i / n * TAU, a1 = (i + 1) / n * TAU, p = [[-0.5, 0.12, a0], [0.5, 1, a0], [0.5, 1, a1], [-0.5, 0.12, a0], [0.5, 1, a1], [-0.5, 0.12, a1]];
      for (q = 0; q < 6; q++) { pos.push(p[q][0], Math.cos(p[q][2]) * p[q][1], Math.sin(p[q][2]) * p[q][1]); var k = p[q][0] < 0 ? 1 : 0.35; col.push(k, k, k); }
    }
    var g = new W.BufferGeometry();
    g.setAttribute('position', new W.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new W.BufferAttribute(new Float32Array(col), 3));
    P.cone = add(new B(g, new W.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.3, side: W.DoubleSide, blending: W.AdditiveBlending, depthWrite: false }), 1, true));
    P.cone.mesh.renderOrder = 6;
  };
  X.mnSync = function (V) {
    var P = this.mnb, F = Forest, e = F.eg, A = F.ar, t = Game.time, i, q;
    if (!P) return;
    if (F.traps.length) this.trapDraw(V, P);
    if (e && !e.dead) this.egDraw(V, P, e, t);
    if (A && !A.dead) this.arDraw(V, P, A, t);
    if (F.arF) {
      var f = F.arF, k = Math.min(1, f.t / F.K.aerostat.fall), sk = f.end ? Math.max(0, 1 - (f.t - F.K.aerostat.fall) / 0.9) : 1, W = V.markCol('#ffffff');
      q = P.air.putR(f.x, Math.max(26, f.z) - (1 - sk) * 60, f.y, k * 0.5, -f.a, -k * 0.55, 36); P.air.tint(q, W, f.end ? 0.45 * sk + 0.2 : 1 - k * 0.45);
      q = V.shadows.put(f.x, 0.6, f.y, f.a, 78, 1, 40); V.shadows.disc(q, null, 0, 1.2, 1, 0.25 + 0.35 * k);
      if (!f.end) { V.halo(f.x, f.z, f.y, 70, V.markCol('#ff8a2e'), 0.6 + 0.3 * Math.sin(t * 30)); q = V.rings.put(f.x1, 1.6, f.y1, 0, 60, 1, 60); V.rings.disc(q, V.markCol('#141c38'), 0.12, 0, 0.25, 0.5); q = V.rings.put(f.x1, 1.7, f.y1, 0, 56, 1, 56); V.rings.disc(q, V.markCol('#ffd84a'), 0.08, 0, 0, 0.9); }
    }
    if (F.egH) {
      var h = F.egH, u = h.t, y = Math.max(4, h.r * 2.2 + 190 * u - 330 * u * u), s = h.r * Math.min(1, (2.2 - u) * 3);
      if (y > 4) h.sp = u * 9;
      q = P.hat.putR(h.x - Math.cos(h.a) * 50 * Math.min(1, u), y, h.y - Math.sin(h.a) * 50 * Math.min(1, u), 0, -(h.sp || 0), y > 4 ? 0.5 * Math.sin(u * 7) : 0.12, s); P.hat.tint(q, V.markCol('#ffffff'), 1);
    }
    for (i = 0; i < F.mnF.length; i++) {
      var o = F.mnF[i], g = 1 - o.t / o.T, L = U.dist(o.x0, o.y0, o.x1, o.y1);
      q = V.lines.line(o.x0, o.y0, o.x1, o.y1, 26, 2.4); V.lines.strip(q, V.markCol('#1a1420'), L, 0, 1, 0.6 * g);
      q = V.lines.putSeg(o.x0, 42, o.y0, o.x1, 20, o.y1, 16 * g + 2); V.lines.strip(q, V.markCol('#ff7a2e'), L, 0, 1, g);
      q = V.lines.putSeg(o.x0, 43, o.y0, o.x1, 21, o.y1, 6 * g + 1); V.lines.strip(q, V.markCol('#ffffff'), L, 0, 0, g);
      V.halo(o.x0, 44, o.y0, 52 * g, V.markCol('#ffc46a'), g); V.halo(o.x1, 22, o.y1, 60 * g, V.markCol('#ffc46a'), g);
    }
  };
  X.trapDraw = function (V, P) {
    var T = Forest.traps, K = Forest.K.hunter.trap, W = V.markCol('#ffffff'), dk = V.markCol('#1a1420'), rd = V.markCol(Forest.K.hunter.c), t = Game.time, q, i, s;
    for (i = 0; i < T.length; i++) {
      var o = T[i], x = o.x, y = o.y, h = 0, k = 1, al = 1;
      if (o.s === 0) {
        if (o.t < 0) continue;
        k = o.t / K.fly; x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k); h = 50 * (1 - k) + Math.sin(k * Math.PI) * 90;
      } else if (o.s === 3) al = 1 - o.t / 0.4;
      var z = K.r * (o.s === 2 ? 0.62 + 0.5 * o.cl : 0.62) * (o.s === 3 ? al : 1), op = o.s === 0 ? 0.5 : (o.s === 1 ? 0.12 : 0.12 + 0.85 * Math.max(o.cl, o.s === 3 && o.cl ? 1 : 0)), ro = o.s === 0 ? o.t * 14 : 0;
      if (o.s) {
        q = V.shadows.put(x, 0.9, y, 0, K.r * 1.35, 1, K.r * 1.35); V.shadows.disc(q, dk, 0, 0.5, 1, 0.75 * al);
        q = V.rings.put(x, 1.6, y, 0, K.r * 1.06, 1, K.r * 1.06); V.rings.disc(q, W, 0.2, 0, 0, 0.55 * al);
        q = V.rings.put(x, 1.7, y, 0, K.r * 1.03, 1, K.r * 1.03); V.rings.disc(q, rd, 0.13, 0, 0.18, (0.85 + 0.15 * Math.sin(t * 6 + i)) * al);
        V.halo(x, 7, y, 13 + 3 * Math.sin(t * 6 + i), rd, 0.8 * al);
      }
      q = P.trap.putR(x, h, y, ro, -o.a, 0, z); P.trap.tint(q, W, 1.25);
      for (s = 0; s < 2; s++) { q = P.jaw.putR(x, h + 2, y, -op, -o.a + s * Math.PI, 0, z); P.jaw.tint(q, W, 1.35); }
      if (o.s === 2) V.halo(x, 20, y, 46, rd, 0.55 * (1 - o.t / K.hold));
    }
  };
  X.egLegs = function (V, P, e, ms, y0) {
    var a = e.fly.a, ca = Math.cos(a), sa = Math.sin(a), F = e.ft || (e.ft = []), i, busy = 0, dt = Math.min(0.05, Math.max(0, Game.time - (e.ftT || Game.time))), W = V.markCol('#ffffff'), c1 = V.markCol('#7d6c46'), c2 = V.markCol('#4a5058'), c3 = V.markCol('#ff5a3a'), up = e.fly.up;
    e.ftT = Game.time;
    for (i = 0; i < 4; i++) if (F[i] && F[i].t < 1) busy++;
    for (i = 0; i < 4; i++) {
      var sx = i < 2 ? 1 : -1, sz = i % 2 ? 1 : -1, fx = sx * 1.2 * ms, fz = sz * 1.45 * ms, wx = e.x + ca * fx - sa * fz, wy = e.y + sa * fx + ca * fz, f = F[i];
      if (!f || U.dist2(f.x, f.y, wx, wy) > 110 * 110) f = F[i] = { x: wx, y: wy, x0: wx, y0: wy, x1: wx, y1: wy, t: 1 };
      if (f.t >= 1 && busy < 2 && U.dist2(f.x, f.y, wx, wy) > 260) { f.t = 0; f.x0 = f.x; f.y0 = f.y; f.x1 = wx + (e.vx || 0) * 0.28; f.y1 = wy + (e.vy || 0) * 0.28; busy++; }
      var h = 0;
      if (f.t < 1) { f.t = Math.min(1, f.t + dt / 0.28); f.x = U.lerp(f.x0, f.x1, f.t); f.y = U.lerp(f.y0, f.y1, f.t); h = Math.sin(f.t * Math.PI) * 20; }
      var hx = sx * 0.5 * ms, hz = sz * 0.42 * ms, x0 = e.x + ca * hx - sa * hz, z0 = e.y + sa * hx + ca * hz, h0 = y0 + 1.5 * ms;
      var kx = x0 + (f.x - x0) * 0.66, kz = z0 + (f.y - z0) * 0.66, kh = U.lerp(1.75, 2.0, up) * ms + h * 0.7 + y0 * 0.25, q;
      q = P.leg.putSeg(x0, h0, z0, kx, kh, kz, 0.13 * ms, 0.13 * ms); P.leg.tint(q, c1, 1);
      q = P.leg.putSeg(kx, kh, kz, f.x, h + 2, f.y, 0.085 * ms, 0.085 * ms); P.leg.tint(q, c2, 1);
      q = P.ball.putR(kx, kh, kz, 0.4, i, 0, 0.17 * ms); P.ball.tint(q, c3, 1.2);
      q = P.ball.putR(f.x, h + 3, f.y, 0, i, 0, 0.15 * ms); P.ball.tint(q, V.markCol('#2b2d30'), 1);
    }
  };
  X.egDraw = function (V, P, e, t) {
    var f = e.fly, K = Forest.K.hunter, ms = e.r * 1.06, W = V.markCol('#ffffff'), rd = V.markCol(K.c), dk = V.markCol('#1a1420'), up = f.up, zz = f.s === 0, q, i, aim = f.s === 4, p = Forest.see();
    var a = f.a, ca = Math.cos(a), sa = Math.sin(a), mv = Math.abs(e.vx) + Math.abs(e.vy) > 5 ? 1 : 0, y0 = (up - 1) * 0.72 * ms + (zz ? Math.sin(t * 1.6) * 1.6 : mv * Math.abs(Math.sin(t * 7)) * 3), fl = e.flash > 0 ? 5 : 1;
    var pit = aim || f.s === 5 ? -0.1 : 0, bx = e.x - ca * f.rec * 9, by = e.y - sa * f.rec * 9;
    q = V.shadows.put(e.x + 6, 0.6, e.y + 8, 0, ms * 1.7, 1, ms * 1.7); V.shadows.disc(q, null, 0, 1.2, 1, 0.5);
    this.egLegs(V, P, e, ms, y0);
    q = P.body.putR(bx, y0, by, 0, -a, pit + f.rec * 0.12, ms); P.body.tint(q, W, fl);
    var hy = y0 + U.lerp(2.12, 2.3, up) * ms, hf = U.lerp(0.42, 0.14, up) * ms;
    q = P.hat.putR(bx + ca * hf, hy + Math.sin(U.clamp(up, 0, 1) * Math.PI) * 16, by + sa * hf, 0, -a, U.lerp(-0.42, -0.05, up), ms); P.hat.tint(q, W, fl);
    var ex = bx + ca * 0.6 * ms, ey = by + sa * 0.6 * ms, eh = y0 + 2.05 * ms;
    if (zz) { V.halo(ex, eh, ey, 14, rd, 0.25 + 0.25 * Math.sin(t * 1.6)); return; }
    V.halo(ex, eh, ey, aim ? 34 : 22, rd, aim ? 0.9 : 0.6);
    if (e.openT > 0) V.halo(e.x, 1.6 * ms, e.y, ms * (1.7 + 0.2 * Math.sin(t * 14)), V.markCol('#ffd27d'), 0.55);
    if (!aim) return;
    var c = Math.cos(f.L), s = Math.sin(f.L), x1 = f.mx + c * f.k, y1 = f.my + s * f.k, k = 1 - Math.max(0, f.t) / K.aim.tell, bl = f.lock ? (Math.sin(t * 46) > 0 ? 1 : 0.35) : 0.85, mh = y0 + 1.42 * ms;
    q = V.lines.line(f.mx, f.my, x1, y1, 24, 1.6); V.lines.strip(q, dk, f.k, 0, 1, 0.85);
    q = V.lines.line(f.mx, f.my, x1, y1, f.lock ? 13 : 8, 2.6); V.lines.strip(q, rd, f.k, 0, 0, bl);
    q = V.lines.line(f.mx, f.my, x1, y1, f.lock ? 5 : 2.6, 2.8); V.lines.strip(q, W, f.k, 0, 0, bl);
    V.halo(f.mx, mh, f.my, 16 + 24 * k, rd, 0.5 + 0.5 * k);
    var D = U.dist(f.mx, f.my, p.x, p.y), hid = f.w && f.k < D - 14, lk = Math.min(f.k, D);
    q = V.lines.putSeg(f.mx, mh, f.my, f.mx + c * lk, 16, f.my + s * lk, f.lock ? 5 : 3); V.lines.strip(q, f.lock && bl > 0.5 ? W : rd, lk, 0, 0, 0.9);
    if (hid) {
      var ba = f.L + Math.PI;
      for (i = -2; i <= 2; i++) { var z0 = ba + i * 0.42, z1 = z0 + 0.42; q = V.lines.line(x1 + c * 26 + Math.cos(z0 - 0.21) * 40, y1 + s * 26 + Math.sin(z0 - 0.21) * 40, x1 + c * 26 + Math.cos(z1 - 0.21) * 40, y1 + s * 26 + Math.sin(z1 - 0.21) * 40, 9, 3); V.lines.strip(q, V.markCol('#b8ffc4'), 17, 0, 0, 0.95); }
      V.halo(x1, 24, y1, 44, V.markCol('#b8ffc4'), 0.7);
    } else {
      var R = U.lerp(64, 26, k);
      q = V.rings.put(p.x, 1.8, p.y, 0, R + 4, 1, R + 4); V.rings.disc(q, dk, Math.min(0.5, 13 / R), 0, 0, 0.75);
      q = V.rings.put(p.x, 1.9, p.y, 0, R, 1, R); V.rings.disc(q, rd, Math.min(0.5, 6 / R), 0, 0, bl);
      for (i = 0; i < 4; i++) { var z = i * HALF + 0.785; q = V.lines.line(p.x + Math.cos(z) * (R - 9), p.y + Math.sin(z) * (R - 9), p.x + Math.cos(z) * (R + 14), p.y + Math.sin(z) * (R + 14), 5, 3); V.lines.strip(q, W, 23, 0, 0, bl); }
    }
    this.egSafe(V, e, f, p);
  };
  X.egSafe = function (V, e, f, p) {
    var L = Forest.egHides(f, p, 3), G = V.markCol('#8dffa6'), dk = V.markCol('#0e2a1a'), W = V.markCol('#ffffff'), i, j, q, n, k = 0.75 + 0.25 * Math.sin(Game.time * 9);
    for (i = 0; i < L.length; i++) {
      var o = L[i], c = Math.cos(o.a), s = Math.sin(o.a), r0 = o.r, r1 = r0 + 140, hw = o.r * 0.82, x = o.x, y = o.y;
      q = V.lines.line(x + c * r0, y + s * r0, x + c * r1, y + s * r1, hw * 2 + 44, 1.5); V.lines.strip(q, dk, 140, -110, 1, 0.95);
      q = V.lines.line(x + c * r0, y + s * r0, x + c * r1, y + s * r1, hw * 2, 1.7); V.lines.strip(q, G, 140, -120, 0, 0.5 * k);
      for (j = -1; j <= 1; j += 2) { q = V.lines.line(x + c * r0 - s * hw * j, y + s * r0 + c * hw * j, x + c * r1 - s * hw * j, y + s * r1 + c * hw * j, 6, 2.2); V.lines.strip(q, G, 140, -80, 0, 1); }
      for (n = 0; n < 2; n++) {
        var d = r0 + 34 + n * 30 + 9 * Math.sin(Game.time * 7);
        for (j = -1; j <= 1; j += 2) { q = V.lines.line(x + c * (d + 20) - s * 22 * j, y + s * (d + 20) + c * 22 * j, x + c * d, y + s * d, 9, 2.6); V.lines.strip(q, W, 30, 0, 0, n ? 0.6 : 1); }
      }
    }
  };
  X.arDraw = function (V, P, e, t) {
    var f = e.fly, K = Forest.K.aerostat, ms = 38, W = V.markCol('#ffffff'), dk = V.markCol('#1a1420'), a = f.a, ca = Math.cos(a), sa = Math.sin(a), q, s, i, h = f.z + Math.sin(t * 1.1 + e.phase) * 5, war = f.s === 1, fl = e.flash > 0 ? 4 : 1;
    q = P.air.putR(e.x, h, e.y, Math.sin(t * 0.8) * 0.05, -a, Math.sin(t * 0.9) * 0.03, ms); P.air.tint(q, W, fl);
    for (s = -1; s <= 1; s += 2) for (i = 0; i < 2; i++) { q = P.prop.putR(e.x - ca * 0.76 * ms - sa * s * 1.16 * ms, h - 0.82 * ms, e.y - sa * 0.76 * ms + ca * s * 1.16 * ms, t * 16 * s + i * HALF, -a, 0, ms * 0.7); P.prop.tint(q, V.markCol('#d9dfe3'), 1); }
    q = V.shadows.put(e.x, 0.6, e.y, a, 88, 1, 44); V.shadows.disc(q, null, 0, 1.1, 1, 0.42);
    var c = V.markCol(f.lit ? K.ch : K.c), R = war ? K.R : K.R * 0.62, k = war ? 1 : 0.45, x0 = e.x + ca * 1.0 * ms, y0 = e.y + sa * 1.0 * ms;
    q = P.cone.putSeg(x0, h - 1.6 * ms, y0, f.lx, 2, f.ly, R, R); P.cone.tint(q, c, (war ? 1 : 0.5) * (1 + 0.08 * Math.sin(t * 21)));
    V.halo(x0, h - 1.6 * ms, y0, 26, V.markCol('#fff6cf'), 0.9);
    q = V.shadows.put(f.lx, 0.9, f.ly, 0, R * 1.2, 1, R * 1.2); V.shadows.disc(q, dk, 0, 0.35, 1, 0.62 * k);
    q = V.rings.put(f.lx, 1.5, f.ly, 0, R, 1, R); V.rings.disc(q, c, 0, 0.5, f.lit ? 0.5 : 0.42, 0.95 * k);
    q = V.rings.put(f.lx, 1.7, f.ly, 0, R + 3, 1, R + 3); V.rings.disc(q, dk, 14 / R, 0, 0, 0.6 * k);
    q = V.rings.put(f.lx, 1.9, f.ly, 0, R, 1, R); V.rings.disc(q, f.lit ? c : W, 7 / R, 0, 0, war ? 1 : 0.6);
    V.glows.disc(V.glows.put(f.lx, 2, f.ly, 0, R * 0.8, 1, R * 0.8), c, 0, 1.2, 1, 0.35 * k);
    if (!war) return;
    var p = Forest.see();
    if (f.lit) for (i = 0; i < 8; i++) { var z = i / 8 * TAU + t * 1.4; q = V.lines.line(f.lx + Math.cos(z) * (R - 22), f.ly + Math.sin(z) * (R - 22), f.lx + Math.cos(z) * (R - 4), f.ly + Math.sin(z) * (R - 4), 9, 2.4); V.lines.strip(q, W, 18, 0, 0, 0.9); }
    else if (f.hot > 0) { var g = f.hot / K.hot, r = U.lerp(R, 26, g); q = V.rings.put(f.lx + (p.x - f.lx) * g, 2.2, f.ly + (p.y - f.ly) * g, 0, r, 1, r); V.rings.disc(q, V.markCol(K.ch), Math.min(0.5, 7 / r), 0, 0, 1); }
  };
})();

Forest.mnDraw = function (ctx) {
  var T = this.traps, K = this.K.hunter, A = this.ar, e = this.eg, F = this.arF, i, j, q, o, t = Game.time, TAU = Math.PI * 2;
  var circ = function (x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  ctx.save();
  for (i = 0; i < T.length; i++) {
    o = T[i];
    var fly = o.s === 0, k = fly ? U.clamp(o.t / K.trap.fly, 0, 1) : 1, x = U.lerp(o.x0, o.x, k), y = U.lerp(o.y0, o.y, k), r = K.trap.r * (o.s === 2 ? 0.7 : 1);
    if (fly && o.t < 0) continue;
    if (fly) { ctx.fillStyle = '#3a3f45'; circ(x, y - Math.sin(k * Math.PI) * 40, 11); ctx.fill(); continue; }
    ctx.globalAlpha = o.s === 3 ? 1 - o.t / 0.4 : 1;
    ctx.fillStyle = 'rgba(26,20,32,.6)'; circ(x, y, r * 1.15); ctx.fill();
    ctx.strokeStyle = K.c; ctx.lineWidth = 4; circ(x, y, r); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (j = 0; j < 10; j++) { q = j / 10 * TAU + o.a; ctx.beginPath(); ctx.moveTo(x + Math.cos(q - 0.16) * r * 0.86, y + Math.sin(q - 0.16) * r * 0.86); ctx.lineTo(x + Math.cos(q) * r * 0.45, y + Math.sin(q) * r * 0.45); ctx.lineTo(x + Math.cos(q + 0.16) * r * 0.86, y + Math.sin(q + 0.16) * r * 0.86); ctx.fill(); }
    ctx.fillStyle = K.c; circ(x, y, 6); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (A && !A.dead) {
    var f = A.fly, KA = this.K.aerostat, war = f.s === 1, R = war ? KA.R : KA.R * 0.62, c = f.lit ? KA.ch : KA.c;
    ctx.fillStyle = 'rgba(26,20,32,.3)'; circ(f.lx, f.ly, R * 1.1); ctx.fill();
    ctx.globalAlpha = war ? 0.4 : 0.22; ctx.fillStyle = c; circ(f.lx, f.ly, R); ctx.fill();
    ctx.globalAlpha = war ? 0.22 : 0.12;
    q = Math.atan2(f.ly - A.y, f.lx - A.x) + Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(f.lx + Math.cos(q) * R, f.ly + Math.sin(q) * R); ctx.lineTo(f.lx - Math.cos(q) * R, f.ly - Math.sin(q) * R); ctx.fill();
    ctx.globalAlpha = war ? 1 : 0.6; ctx.strokeStyle = f.lit ? c : '#ffffff'; ctx.lineWidth = 4; circ(f.lx, f.ly, R); ctx.stroke();
    if (war && !f.lit && f.hot > 0) { ctx.strokeStyle = KA.ch; ctx.lineWidth = 5; circ(Forest.see().x, Forest.see().y, U.lerp(R, 26, f.hot / KA.hot)); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (e && !e.dead && e.fly.s === 4) {
    var g = e.fly, x1 = g.mx + Math.cos(g.L) * g.k, y1 = g.my + Math.sin(g.L) * g.k, p = Forest.see(), N = this.egHides(g, p, 3), D = U.dist(g.mx, g.my, p.x, p.y);
    for (i = 0; i < N.length; i++) {
      o = N[i]; q = o.a;
      for (j = 0; j < 2; j++) {
        ctx.globalAlpha = j ? 0.55 : 0.5; ctx.strokeStyle = j ? '#8dffa6' : '#0e2a1a'; ctx.lineWidth = o.r * 1.64 + (j ? 0 : 14);
        ctx.beginPath(); ctx.moveTo(o.x + Math.cos(q) * o.r, o.y + Math.sin(q) * o.r); ctx.lineTo(o.x + Math.cos(q) * (o.r + 120), o.y + Math.sin(q) * (o.r + 120)); ctx.stroke();
      }
    }
    ctx.globalAlpha = 0.7; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(g.mx, g.my); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.globalAlpha = g.lock && Math.sin(t * 46) < 0 ? 0.4 : 1; ctx.strokeStyle = K.c; ctx.lineWidth = g.lock ? 9 : 5; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    if (g.k >= D - 14) { ctx.strokeStyle = K.c; ctx.lineWidth = 4; circ(p.x, p.y, U.lerp(64, 26, 1 - Math.max(0, g.t) / K.aim.tell)); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  for (i = 0; i < this.mnF.length; i++) {
    o = this.mnF[i]; ctx.globalAlpha = 1 - o.t / o.T;
    ctx.strokeStyle = '#ff7a2e'; ctx.lineWidth = 14 * (1 - o.t / o.T); ctx.beginPath(); ctx.moveTo(o.x0, o.y0); ctx.lineTo(o.x1, o.y1); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (F && !F.end) this.arHull2(ctx, F.x, F.y - F.z * 0.3, F.a + F.t, 1 - F.t * 0.3);
  ctx.restore();
};
Forest.arHull2 = function (ctx, x, y, a, k) {
  var i, L = 82 * k, H = 38 * k;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#ff8a2e'; ctx.fillRect(-L * 1.12, -H * 1.1, L * 0.36, H * 2.2);
  ctx.fillStyle = '#e2402e'; ctx.fillRect(-L * 1.12, -3, L * 0.5, 6);
  ctx.beginPath(); ctx.ellipse(0, 0, L, H, 0, 0, Math.PI * 2); ctx.fillStyle = '#f6f4ee'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = '#ff8a2e';
  for (i = 0; i < 3; i++) ctx.fillRect(-L * 0.78 + i * L * 0.55, -H, L * 0.2, H * 2);
  ctx.fillStyle = '#2f7f86'; ctx.fillRect(L * 0.8, -H, L * 0.3, H * 2);
  ctx.restore();
  ctx.strokeStyle = '#59646e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, L, H, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
};
Forest.mnDraw1 = function (ctx, e) {
  var f = e.fly, a = f.a, i, R = e.r, ca = Math.cos(a), sa = Math.sin(a), zz = f.s === 0 && e.zz, w = e.flash > 0;
  ctx.save();
  if (e.type === 'aerostat') {
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(e.x + 26, e.y + 40, 78, 36, a, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    if (w) ctx.filter = 'brightness(1.6)';
    this.arHull2(ctx, e.x, e.y, a, 1);
    ctx.restore();
    return;
  }
  ctx.lineCap = 'round';
  for (i = 0; i < 4; i++) {
    var b = a + (i < 2 ? 0.85 : Math.PI - 0.85) * (i % 2 ? 1 : -1), s = Math.abs(e.vx) + Math.abs(e.vy) > 4 ? Math.sin(Game.time * 7 + i * 1.6) * 7 : 0, l = R * (zz ? 1.5 : 1.9) + s;
    ctx.strokeStyle = '#7d858c'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(b) * l, e.y + Math.sin(b) * l); ctx.stroke();
    ctx.fillStyle = '#ff5a3a'; ctx.beginPath(); ctx.arc(e.x + Math.cos(b) * l * 0.65, e.y + Math.sin(b) * l * 0.65, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(e.x, e.y); ctx.rotate(a);
  ctx.strokeStyle = '#aeb6bc'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, R * 0.5); ctx.lineTo(R * 2.6 - f.rec * 10, R * 0.5); ctx.stroke();
  ctx.fillStyle = w ? '#ffffff' : '#6f6040'; ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 2; ctx.fillRect(-R * 0.8, -R * 0.5, R * 1.5, R); ctx.strokeRect(-R * 0.8, -R * 0.5, R * 1.5, R);
  ctx.fillStyle = w ? '#ffffff' : '#a8683c'; ctx.beginPath(); ctx.arc(zz ? 8 : 4, 0, R * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff4a2e'; ctx.beginPath(); ctx.arc(zz ? 8 : 4, 0, R * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = w ? '#ffffff' : '#b9764a'; ctx.beginPath(); ctx.arc(zz ? 8 : 4, 0, R * 0.38, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!zz) return;
  ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#f3e4cc'; ctx.font = '700 16px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('z z', e.x, e.y - R - 16); ctx.restore();
};
