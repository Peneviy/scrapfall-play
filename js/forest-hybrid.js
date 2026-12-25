
Forest.K.hybrid = {
  c: '#ff4a32', core: '#3ff2dc', gold: '#ffd27d', soil: '#8a7552',
  ring: 600, near: 130, n: 74, w: 54, pad: 90, grow: 0.9, fall: 1.5, at: 290,
  g: [0.92, 1.1, 1.29], r: 48, legR: 27, rest: 116,
  body: 0.25, open: 1.6, down: 5.5, floor: [0.58, 0.26, 0], keep: [0.08, 0.08, 0.14], leg: 0.115, legV: 0.115, bodyV: 0.03, cut: 0.1,
  cap: 0.42, lamp: 1.3, lampV: 0.72, turn: 1.15, walk: [54, 62, 70], hold: 96,
  tFall: 0.95, tGrow: 2.4,
  step: { beat: [1.4, 1.25, 1.1], tell: [0.8, 0.74, 0.68], r: 44, reach: 205, dmg: 0.62, wave: 0.28, wr: 58, ws: 150, wb: 22 },
  kov: { tell: 0.9, back: 0.62, r: [112, 172], w: 88, da: 2.2, t: 0.2, dmg: 0.95, cd: [4.6, 5.8], at: [70, 236] },
  kor: { n: [3, 3, 4], gap: 0.36, tell: 0.8, len: 470, w: 48, t: 0.12, stay: 0.65, dmg: 0.75, cd: [6, 7.5] },
  sbr: { n: [2, 2, 3], tell: 1.15, r: 40, dmg: 0.4, cd: [12, 14], cap: 5 },
  stv: { tell: 1.2, off: 112, r: 118, dmg: 1, sp: 340, max: 560, band: 40, ha: 1.15, wave: 0.55, cd: [8, 10], at: 330 },
  up: { tell: 1.2, r: 135, dmg: 0.6 },
  pause: [1.9, 1.5, 1.1],
  dome: { r: 390, h: 1.08, open: 0.9, off: 0.8, out: 4, again: 2.6, n: [5, 6, 7], gap: 0.2, tell: 1.05, sr: 56, dmg: 0.5, lead: [0.1, 1, 0.5], miss: 34 },
  cam: { z: [0.82, 0.78, 0.74], k: 0.38, x: 90, y: 135, up: 90 }
};
Forest.foes.hyleg = { hp: 100, speed: 0, dmg: 0, r: 27, coins: 0, xp: 0, body: '#6b5138', trim: '#3ff2dc', from: 1e9, w: 0, pylon: true, heavy: true, hyl: true, ru: 'Нога', en: 'Leg' };
Forest.bossDefs.push({
  id: 'hybrid', map: 'forest', fin: true, shape: 8, hpMul: 0.43, dmgMul: 0.75, speed: 54, r: 40, tier: 4,
  body: '#6b5138', trim: '#3ff2dc',
  ru: { n: 'ГИБРИД', d: 'Последний опыт лаборатории: старое дерево, в которое вросла военная машина. Пока стоит, держит купол: снаружи не пробить, заезжай внутрь и руби ноги. Упадёт - откроет ядро (урон x1.6). Три круга, в каждом крупнее и злее' },
  en: { n: 'HYBRID', d: 'The last experiment of the lab: an old tree with a war machine grown into it. While it stands, it holds a dome: nothing gets in from outside, so drive under it and cut the legs. It falls and opens its core (damage x1.6). Three rounds, bigger and angrier in each' },
  ai: function (e, dt) { Forest.hyWalk(e, dt); },
  onReset: function (e) { Forest.hyReset(e); }
});

Forest.hy = null; Forest.dc = null; Forest.camX = 0; Forest.camY = 0;
Forest.hyClean = function () { this.hy = null; this.dc = null; this.hyW = null; this.rem = 0; this.camX = this.camY = 0; if (window.Game && Game.zf && Game.zf !== 1) this.hyZoom(1); };
Forest.hyZoom = function (z) { Game.zf = z; Game.rescale(); if (window.View3D && View3D.on) View3D.resize(Game.w, Game.h, Game.dpr, true); Game.redraw = true; };
Forest.hyCam = function (H, dt) {
  var C = this.K.hybrid.cam, e = H.e, p = Game.player, end = H.st === 2, z = end ? 1 : C.z[H.c], q = Math.min(1, dt * 1.8);
  this.camX += ((end ? 0 : U.clamp((e.x - p.x) * C.k, -C.x, C.x)) - this.camX) * q;
  this.camY += ((end ? 0 : U.clamp((e.y - C.up * H.G - p.y) * C.k, -C.y, C.y)) - this.camY) * q;
  if ((H.zt = (H.zt || 0) - dt) > 0) return;
  var f = Game.zf || 1;
  if (Math.abs(f - z) < 0.001) return;
  H.zt = 0.03;
  this.hyZoom(Math.abs(f - z) < 0.006 ? z : f + (z > f ? 0.005 : -0.005));
};

Forest.hySpot = function (p) {
  var K = this.K.hybrid, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), B = [], best = null, bs = 1e12, i, j;
  for (i = 0; i < A.length; i++) B = B.concat(this.basesOf(A[i]));
  for (i = 0; i < 24; i++) {
    var a = -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12, x = p.x + Math.cos(a) * K.at, y = p.y + Math.sin(a) * K.at, s = Math.abs(a + Math.PI / 2) * 60;
    for (j = 0; j < B.length; j++) { var g = K.ring + B[j].R - U.dist(x, y, B[j].x, B[j].y); if (g > 0) s += 300 + g; }
    if (World.wet(x, y, 60)) s += 150;
    if (s < bs) { bs = s; best = { x: x, y: y }; }
  }
  return best;
};
Forest.hySpawn = function () {
  var bd = Bosses.byId('hybrid'), p = Game.player, K = this.K.hybrid, pos = this.hySpot(p), i;
  Finale.stage = 'queen';
  Finale.marks.queen = Math.round(Game.time);
  var e = Enemies.spawn('boss', pos.x, pos.y, false);
  e.bd = bd;
  e.r = K.r;
  e.speed = bd.speed;
  var auto = Bosses.auto(bd);
  e.dmg *= bd.dmgMul * auto;
  e.hp = e.maxHp = e.maxHp * bd.hpMul * auto;
  e.coins = Math.floor(e.coins * 3);
  e.anchorX = pos.x; e.anchorY = pos.y;
  e.zz = false; e.state = 'rise'; e.riseT = 2.4; e.hunt = true;
  Bosses.fit(e);
  e.lairT = Game.time; e.sleepT = 0; e.farT = 0; e.hk = 1;
  e.baseHp = e.maxHp; e.baseDmg = e.dmg;
  e.ang = e.sleepAng = U.angleTo(pos.x, pos.y, p.x, p.y);
  e.t1 = 2; e.t2 = 4; e.aim = 0; e.charge = 0; e.chargeAng = 0; e.shield = 0; e.beamA = 0;
  e.idx = -1;
  e.ph = 0; e.m = {}; e.pyl = []; e.twin = null;
  e.hyb = true;
  this.hyArena(e);
  FX.ring(e.x, e.y, 10, 460, bd.trim, 1.1, 8, true);
  FX.shake(16);
  Snd.play('queen'); Snd.play('quake');
  UI.banner(I18N.t('queenKind'), I18N.name(bd));
  UI.toast(I18N.t('hyHint'));
  Bosses.emit('lair', e);
  Bosses.emit('wake', e);
  return e;
};
Forest.hyArena = function (e) {
  var K = this.K.hybrid, p = Game.player, L = Game.enemies, i, a;
  var H = this.hy = { e: e, x: e.x, y: e.y, ring: K.ring, R: K.ring, Rx: K.ring, st: 1, walls: [], gate: [], gateA: 0, boxes: [], boss: e, segs: [], roots: [], up: 0, t: 0, sw: 0,
    s: 'rise', sT: 2.4, c: 0, G: K.g[0], G0: K.g[0], G1: K.g[0], a: e.ang, legs: [], bt: 0.9, par: 0, act: null, last: '', rest: 1.6, cd: { kov: 1.5, kor: 4, sbr: 5, stv: 3 },
    wv: [], sp: [], pod: [], db: [], fk: 0, lx: 0, ly: 0, ag: 2, die: 0,
    dn: false, dk: 0, dR: 0, dOut: false, dT: 0, rip: [], dz: null, zs: [], zf: -9, said: false };
  for (i = 0; i < K.n; i++) {
    a = i / K.n * Math.PI * 2;
    var rx = H.x + Math.cos(a) * K.ring, ry = H.y + Math.sin(a) * K.ring;
    H.segs.push({ x: rx - K.w / 2, y: ry - K.w / 2, w: K.w, h: K.w, kind: 'tproot', inst: true });
    H.roots.push({ x: rx, y: ry, a: a, d: Math.random() * 0.45, s: U.rand(1, 1.45), f: i % 2, r: U.rand(-0.35, 0.35) });
  }
  World.shut = H; e.arena = H;
  for (i = 0; i < L.length; i++) {
    var o = L[i];
    if (o !== e && !o.dead && !o.boss && !o.air && U.dist2(o.x, o.y, H.x, H.y) < (K.ring + 60) * (K.ring + 60)) World.outside(o);
  }
  this.hyLegs(H);
  this.hyKeep(H);
};
Forest.hyLegs = function (H) {
  var K = this.K.hybrid, e = H.e, i, L, r;
  H.legs.length = 0;
  for (i = 0; i < 4; i++) {
    r = this.hyRest(H, i, 0, 0);
    L = { i: i, x: r.x, y: r.y, h: 0, x0: r.x, y0: r.y, x1: r.x, y1: r.y, st: 0, t: 0, T: 1, k: 0, cut: false, e: null, mk: null, hot: 0 };
    var g = Enemies.spawn('hyleg', r.x, r.y, false, true);
    if (g) { g.owner = e; g.pylon = g.hyb = true; g.r = K.legR * H.G1; g.hp = g.maxHp = e.maxHp * K.leg; g.inv = true; g.ang = 0; g.coins = 0; }
    L.e = g;
    H.legs.push(L);
  }
};
Forest.HYA = [-0.72, 0.72, Math.PI - 0.72, -Math.PI + 0.72];
Forest.hyRest = function (H, i, dx, dy) {
  var a = H.a + this.HYA[i], R = this.K.hybrid.rest * H.G;
  return { x: H.e.x + dx + Math.cos(a) * R, y: H.e.y + dy + Math.sin(a) * R };
};
Forest.hyKeep = function (H) {
  var K = this.K.hybrid, p = Game.player, lim = K.ring - K.w / 2 - 4, d = U.dist(p.x, p.y, H.x, H.y);
  if (d > lim - p.r + 14) { var a = Math.atan2(p.y - H.y, p.x - H.x); p.x = H.x + Math.cos(a) * (lim - p.r - 6); p.y = H.y + Math.sin(a) * (lim - p.r - 6); this.lx = p.x; this.ly = p.y; }
};
Forest.hyClear = function (H, R) {
  var b = World.block, V = window.View3D, M = R + 60, fx = 0, x = H.x, y = H.y;
  for (var cx = Math.floor((x - M) / b); cx <= Math.floor((x + M) / b); cx++) for (var cy = Math.floor((y - M) / b); cy <= Math.floor((y + M) / b); cy++) {
    var c = World.chunk(cx, cy), hit = false;
    for (var j = c.walls.length - 1; j >= 0; j--) {
      var w = c.walls[j], mx = w.x + w.w / 2, my = w.y + w.h / 2, rr = w.rw ? w.rw.m : Math.max(w.w, w.h) / 2;
      if (U.dist(mx, my, x, y) > R + rr) continue;
      if (w.kind !== 'trunk' && !(w.low && !w.bs && !w.fell)) continue;
      if (w.kind === 'trunk') this.felled[Math.round(w.tx) + ':' + Math.round(w.ty)] = 2;
      else this.broken[Math.round(w.x) + ':' + Math.round(w.y)] = 1;
      c.walls.splice(j, 1);
      var ni = World.near.indexOf(w);
      if (ni >= 0) World.near.splice(ni, 1);
      if (fx++ < 14) { FX.burst(mx, my, w.kind === 'trunk' ? 12 : 6, this.K.hybrid.soil, 230, 0.6, 5); if (w.kind === 'trunk') FX.burst(mx, my, 8, '#5f8a3a', 200, 0.6, 5); }
      hit = true;
    }
    if (hit && V && V.decoCache) { delete V.decoCache[cx + ':' + cy]; V.decoKey = null; }
  }
  if (fx) Snd.play('crack');
};
Forest.hyEnd = function (H) {
  var i;
  if (H.st === 2) return;
  World.arenaBreak(H);
  H.st = 2;
  if (H.e.arena === H) H.e.arena = null;
  H.s = 'dead'; H.die = 0; H.act = null; H.dUp = H.up;
  for (i = 0; i < H.legs.length; i++) this.hyDrop(H, H.legs[i]);
  H.wv.length = 0; H.pod.length = 0; if (H.dn) this.hyPop(H);
  for (i = 0; i < 6; i++) { var a = i / 6 * 6.28; FX.burst(H.e.x + Math.cos(a) * 60 * H.G, H.e.y + Math.sin(a) * 60 * H.G, 12, i % 2 ? '#3ff2dc' : this.K.hybrid.soil, 320, 0.8, 6); }
  FX.ring(H.e.x, H.e.y, 20, 420, '#3ff2dc', 0.9, 9, true);
  FX.shake(18);
  Snd.play('kaboom');
};
Forest.hyReset = function (e) {
  var H = this.hy;
  if (e.dead && H && H.e === e) this.hyEnd(H);
};

Forest.hyCap = function (e, amount, v) {
  var q = Math.min(e.maxHp * v, (e.hyQ === undefined ? 1e9 : e.hyQ) + (Game.time - (e.hyT || 0)) * e.maxHp * v);
  e.hyT = Game.time; amount = Math.min(amount, q); e.hyQ = q - amount;
  return amount < 0.5 ? -1 : amount;
};
Forest.hyHit = function (e, amount, x, y) {
  var H = this.hy, K = this.K.hybrid;
  if (this.hyW && (e.def.hyl || H.e === e) && (this.rem || !this.hyIn(x, y, 10))) { var q = this.rem ? Game.player : null; this.hyRip(H, Math.atan2((q ? q.y : y) - H.e.y, (q ? q.x : x) - H.e.x)); return -1; }
  if (e.def.hyl) return this.hyCap(e, amount, K.legV);
  if (!H || H.e !== e || H.st === 2) return amount;
  var down = H.s === 'down', fl = K.floor[H.c] + (down ? 0 : K.keep[H.c]), left = e.hp - e.maxHp * fl;
  if (!down) {
    amount *= K.body;
    if (Math.random() < 0.35) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, '#9aa3ab', 170);
  }
  if (fl > 0 && left <= 0.5) { if (!down) e.flash = 0.04; return -1; }
  if (fl > 0) amount = Math.min(amount, left);
  return down ? this.hyCap(e, amount, K.bodyV) : amount;
};
Forest.hyCut = function (H, L) {
  var K = this.K.hybrid, e = H.e, i, n = 0, two = false, C = H.legs;
  this.hyDrop(H, L);
  L.cut = true;
  for (i = 0; i < 4; i++) if (C[i].cut) { n++; if (C[(i + 1) % 4].cut) two = true; }
  e.hp = Math.max(e.hp - e.maxHp * K.cut, Math.min(e.hp, e.maxHp * (K.floor[H.c] + K.keep[H.c])));
  FX.text(L.x, L.y - 60, I18N.t('hyLeg'), K.gold, 18);
  FX.burst(L.x, L.y, 26, K.soil, 320, 0.7, 6);
  FX.burst(L.x, L.y, 10, K.core, 260, 0.5, 4);
  FX.ring(L.x, L.y, 10, 110, K.gold, 0.45, 5);
  FX.shake(9);
  Snd.play('krCut');
  if (n >= 3 || two) this.hyFall(H);
};
Forest.hyDrop = function (H, L) {
  if (L.cut) return;
  if (L.mk) { L.mk.t = 0; L.mk = null; }
  if (L.e) L.e.dead = true;
  if (L.k > 0.3) H.db.push({ i: L.i, x: L.x, y: L.y, bx: H.e.x, by: H.e.y, h: L.h, g: H.G, t: 0, T: 1.5, a: Math.atan2(L.y - H.e.y, L.x - H.e.x) });
  L.cut = true;
};
Forest.hyStop = function (H) {
  var M = Bosses.marks, i;
  for (i = 0; i < M.length; i++) if (M[i].hy) M[i].t = 0;
  H.act = null; H.wv.length = 0;
  for (i = H.sp.length - 1; i >= 0; i--) if (H.sp[i].t < 0) H.sp.splice(i, 1);
  H.pod.length = 0; H.zs.length = 0;
};
Forest.hyFall = function (H) {
  var i;
  this.hyStop(H);
  for (i = 0; i < 4; i++) this.hyDrop(H, H.legs[i]);
  H.s = 'fall'; H.sT = this.K.hybrid.tFall;
  Snd.play('crack');
};
Forest.hyGrow = function (H) {
  var K = this.K.hybrid, e = H.e;
  this.hyStop(H);
  e.openT = 0; e.openK = 1; e.openW = ''; e.inv = true;
  H.c++; H.G0 = H.G; H.G1 = K.g[H.c];
  H.s = 'grow'; H.sT = K.tGrow; H.hit = false;
  this.hyMark(H, { k: 'disc', x: e.x, y: e.y, r: K.up.r * H.G1, t: K.up.tell, c: K.c });
  FX.ring(e.x, e.y, 20, 260, K.core, 0.8, 7);
  this.moveTag(e, 'grow');
  Snd.play('phase'); Snd.play('krGrow');
};
Forest.hyMark = function (H, m) { m.o = H.e; m.hy = true; return Bosses.mark(m); };
Forest.hyHurt = function (k) { var p = Game.player, h = this.hy; if (p.alive && p.dashT <= 0 && p.inv <= 0) p.hurt(Math.min(h.e.dmg * k, this.K.hybrid.cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor)))); };

Forest.hyW = null; Forest.rem = 0;
Forest.hyIn = function (x, y, m) { var H = this.hy, R = H.dR - (m || 0); return U.dist2(x, y, H.e.x, H.e.y) < R * R; };
Forest.hyNo = function (e) { return !!this.hyW && this.hyIn(e.x, e.y); };
Forest.hyCross = function (x0, y0, x1, y1) {
  var H = this.hy, fx = x0 - H.e.x, fy = y0 - H.e.y, dx = x1 - x0, dy = y1 - y0, a = dx * dx + dy * dy || 1, b = fx * dx + fy * dy, q = b * b - a * (fx * fx + fy * fy - H.dR * H.dR);
  return q < 0 ? 1 : U.clamp((-b - Math.sqrt(q)) / a, 0, 1);
};
Forest.hyWall = function (x0, y0, x1, y1) {
  var H = this.hyW;
  if (!H || this.hyIn(x0, y0, 3) || !this.hyIn(x1, y1)) return null;
  var u = this.hyCross(x0, y0, x1, y1);
  this.hyRip(H, Math.atan2(y0 + (y1 - y0) * u - H.e.y, x0 + (x1 - x0) * u - H.e.x));
  return H;
};
Forest.hyRip = function (H, a) {
  var C = this.K.hybrid.core, x = H.e.x + Math.cos(a) * H.dR, y = H.e.y + Math.sin(a) * H.dR, L = H.rip, q = L[L.length - 1];
  if (!H.said) { H.said = true; FX.text(x, y - 40, I18N.t('hyOut'), C, 20); FX.texts[FX.texts.length - 1].life = 1.7; }
  if (q && q.t < 0.06 && Math.abs(this.tpWrap(q.a - a)) < 0.12) return;
  FX.spray(x, y, a, 2, C, 140);
  Snd.play('cableBlock');
  if (q && q.t < 0.06) return;
  if (L.length > 5) L.shift();
  L.push({ a: a, t: 0 });
};
Forest.hyGate = function (H) {
  var S = Spells, F = this, W = this.hyW, e = H.e, L, i, q, a = 0, u, v, B = this.sk.plasma ? this.sk.plasma.balls : [];
  var cross = function (q, mute) {
    if (!F.hyIn(q.x, q.y)) { q.hyi = 0; return false; }
    if (!W || q.hyi) { q.hyi = 1; return false; }
    a = Math.atan2(q.y - e.y, q.x - e.x);
    if (!mute) F.hyRip(H, a);
    return true;
  };
  var out = function (q, k) { q.x = e.x + Math.cos(a) * (H.dR + k); q.y = e.y + Math.sin(a) * (H.dR + k); };
  for (L = S.saws, i = L.length - 1; i >= 0; i--) if (cross(q = L[i])) {
    out(q, 3);
    v = q.vx * Math.cos(a) + q.vy * Math.sin(a);
    if (v < 0) { q.vx -= 2 * v * Math.cos(a); q.vy -= 2 * v * Math.sin(a); }
    if (!q.circ && --q.hops < 0) q.life = 0;
  }
  for (L = S.rockets, i = L.length - 1; i >= 0; i--) if (cross(q = L[i])) { out(q, 16); q.life = 0; }
  for (L = S.tires, i = L.length - 1; i >= 0; i--) if (cross(q = L[i])) { out(q, q.r); S.tireOff(q, Math.cos(a), Math.sin(a)); }
  for (i = B.length - 1; i >= 0; i--) if (cross(q = B[i])) { out(q, 4); q.a = 2 * a + Math.PI - q.a; }
  for (L = S.buds, i = L.length - 1; i >= 0; i--) if (cross(q = L[i], L[i].st !== 1)) {
    out(q, q.r);
    if (q.st === 1) { q.st = 2; q.t = S.N.buddy.recoil; q.vx = Math.cos(a) * 200; q.vy = Math.sin(a) * 200; q.tg = null; q.cd = 1.2; }
  }
  if (!W) return;
  for (L = S.gaffs, i = L.length - 1; i >= 0; i--) { q = L[i]; if (q.ph === 0 && this.hyIn(q.hx, q.hy)) { this.hyRip(H, Math.atan2(q.hy - e.y, q.hx - e.x)); S.gaffBack(Game.player, q); } }
  var clip = function (q) {
    if (!F.hyIn(q.tx, q.ty) || F.hyIn(q.x0, q.y0)) return;
    u = F.hyCross(q.x0, q.y0, q.tx, q.ty) * 0.97; q.tx = q.x0 + (q.tx - q.x0) * u; q.ty = q.y0 + (q.ty - q.y0) * u;
  };
  for (L = S.swirls, i = L.length - 1; i >= 0; i--) if (!L[i].on) clip(L[i]);
  for (L = S.sacks, i = L.length - 1; i >= 0; i--) {
    q = L[i];
    if (q.t < 0 || this.hyIn(q.x0, q.y0) || !this.hyIn(q.e ? q.e.x : q.tx, q.e ? q.e.y : q.ty)) continue;
    if (q.e) { q.tx = q.e.x; q.ty = q.e.y; q.e = null; }
    clip(q);
  }
};
Forest.hyDome = function (H, dt) {
  var K = this.K.hybrid, D = K.dome, e = H.e, p = Game.player, i, q, w,
    on = H.s === 'walk' || (H.s === 'grow' && H.sT < K.tGrow * 0.35) || (H.s === 'rise' && e.riseT < 0.8);
  H.dR = D.r * H.G;
  w = U.dist(p.x, p.y, e.x, e.y);
  if (on && !H.dn) {
    H.dn = true; H.dk = 0; H.dT = 0; H.dOut = w > H.dR;
    if (!H.c) UI.toast(I18N.t('hyDome'));
    FX.ring(e.x, e.y, 60, H.dR, K.core, 0.7, 6, true);
    Snd.play('dome');
  } else if (!on && H.dn) this.hyPop(H);
  if (H.dn) H.dk = Math.min(1, H.dk + dt / D.open);
  if (H.dOut !== w > H.dR + (H.dOut ? -6 : 6)) H.dOut = !H.dOut;
  this.hyW = H.dn && H.dk > 0.5 && H.dOut ? H : null;
  if (H.dn) this.hyGate(H);
  if (this.hyW && H.s === 'walk' && p.alive && this.see() === p) {
    if ((H.dT += dt) > D.out) { H.dT = D.out - D.again; for (i = 0; i < D.n[H.c]; i++) H.zs.push({ i: i, t: -0.15 - i * D.gap }); this.moveTag(e, 'zalp'); Snd.play('tell'); }
  } else H.dT = Math.max(0, H.dT - dt * 2.5);
  for (i = H.zs.length - 1; i >= 0; i--) {
    q = H.zs[i]; w = q.t; q.t += dt;
    if (w < 0 && q.t >= 0) this.hyShot(H, q);
    if (q.t < D.tell) continue;
    H.zs.splice(i, 1);
    if (U.dist(p.x, p.y, q.x, q.y) < D.sr + p.r * 0.4) this.hyHurt(D.dmg);
    FX.ring(q.x, q.y, 12, D.sr + 16, K.c, 0.35, 5); FX.burst(q.x, q.y, 10, K.gold, 260, 0.4, 4); FX.burst(q.x, q.y, 8, K.soil, 200, 0.5, 5);
    FX.shake(4, q.x, q.y); Snd.play('boom');
  }
};
Forest.hyShot = function (H, q) {
  var K = this.K.hybrid, D = K.dome, e = H.e, p = this.see(), ca = Math.cos(H.a) * H.G, sa = Math.sin(H.a) * H.G, l = D.lead[q.i % D.lead.length] * D.tell, a = Math.random() * 6.28, r = Math.random() * D.miss, d, m = K.ring - 40;
  q.x0 = e.x + ca * 95 + sa * 65; q.y0 = e.y + sa * 95 - ca * 65; q.z0 = 182 * H.G;
  q.x = p.x + this.vx * l + Math.cos(a) * r; q.y = p.y + this.vy * l + Math.sin(a) * r;
  if ((d = U.dist(q.x, q.y, H.x, H.y)) > m) { q.x = H.x + (q.x - H.x) / d * m; q.y = H.y + (q.y - H.y) / d * m; }
  this.hyMark(H, { k: 'disc', x: q.x, y: q.y, r: D.sr, t: D.tell, c: K.c });
  H.zf = Game.time;
  Snd.play('shotBig');
};
Forest.hyPop = function (H) {
  var e = H.e, C = this.K.hybrid.core, i, a;
  H.dn = false; H.dk = 0; H.dT = 0; this.hyW = null;
  H.dz = { x: e.x, y: e.y, R: H.dR, t: 0 };
  FX.ring(e.x, e.y, H.dR * 0.96, H.dR * 1.12, C, 0.5, 6, true);
  for (i = 0; i < 14; i++) { a = i / 14 * 6.28; FX.burst(e.x + Math.cos(a) * H.dR, e.y + Math.sin(a) * H.dR, 4, C, 150, 0.6, 3); }
  Snd.play('overload');
};

Forest.hyTick = function (dt) {
  if (this.dc) this.dcTick(dt);
  var H = this.hy, K = this.K.hybrid, e, p = Game.player, i, L, k;
  if (!H) return;
  e = H.e; H.t += dt;
  this.hyThings(H, dt); this.hyCam(H, dt);
  if (H.st !== 2 && (e.dead || Game.enemies.indexOf(e) < 0)) this.hyEnd(H);
  if (H.st !== 2) this.hyDome(H, dt);
  if (H.st === 2) { H.die += dt; H.up = Math.max(0, (H.dUp || 1) * (1 - H.die / K.fall)); if (H.die >= K.fall + 0.4 && (Game.zf || 1) === 1) { this.hy = null; this.camX = this.camY = 0; } return; }
  H.up = Math.min(1, H.t / K.grow);
  this.hyKeep(H);
  if (H.sw < K.ring + K.pad && H.t > 0.25) { var s0 = Math.floor(H.sw / 140); H.sw = Math.min(K.ring + K.pad, H.sw + 780 * dt); if (Math.floor(H.sw / 140) > s0 || H.sw >= K.ring + K.pad) this.hyClear(H, H.sw); }
  e.atkCd = 1;
  e.r = K.r * H.G;
  H.sT -= dt;
  for (i = 0; i < H.legs.length && H.s !== 'fall' && H.s !== 'down'; i++) {
    L = H.legs[i];
    if (L.cut) continue;
    if (!L.e || L.e.dead) { if (H.s === 'walk') { this.hyCut(H, L); if (H.s !== 'walk') break; } else L.cut = true; continue; }
    this.hyLegStep(H, L, dt);
  }
  if (H.s === 'rise') {
    k = 1 - Math.max(0, e.riseT) / 2.4;
    if (Math.random() < dt * 26) { var a = Math.random() * 6.28, r = U.rand(20, 90); FX.burst(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 5, K.soil, 220, 0.6, 6); }
    this.hyRaise(H, U.clamp((k - 0.3) / 0.6, 0, 1));
    if (e.state === 'fight') { this.hyRaise(H, 1); H.s = 'walk'; H.bt = 0.5; FX.shake(8); }
  } else if (H.s === 'fall') {
    e.vx = e.vy = 0;
    k = 1 - Math.max(0, H.sT) / K.tFall; H.fk = k * k * k;
    if (H.sT <= 0) {
      H.fk = 1; H.s = 'down'; H.ag = 1.6;
      Bosses.open(e, H.c < 2 ? K.down : 1e4, K.open, 'hyb');
      FX.text(e.x, e.y - 70, I18N.t('hyCore'), K.gold, 22);
      FX.burst(e.x, e.y, 34, K.soil, 380, 0.8, 7);
      FX.ring(e.x, e.y, 30, 300 * H.G, K.soil, 0.7, 9);
      FX.shake(16);
      Snd.play('collapse');
    }
  } else if (H.s === 'down') {
    if (H.c < 2) { if (!(e.openT > 0) || e.hp <= e.maxHp * K.floor[H.c] + 1) this.hyGrow(H); }
    else this.hyAgony(H, dt);
  } else if (H.s === 'grow') {
    k = 1 - Math.max(0, H.sT) / K.tGrow;
    if (H.sT <= K.tGrow - K.up.tell && !H.hit) {
      H.hit = true;
      if (U.dist(p.x, p.y, e.x, e.y) < K.up.r * H.G1 + p.r * 0.4) this.hyHurt(K.up.dmg);
      FX.ring(e.x, e.y, 30, K.up.r * H.G1 + 40, K.soil, 0.5, 9);
      FX.burst(e.x, e.y, 30, K.soil, 380, 0.7, 7);
      FX.shake(13); Snd.play('quake');
      H.G = H.G1; this.hyLegs(H); H.G = H.G0;
    }
    var q = U.clamp((k - 0.5) / 0.42, 0, 1);
    H.fk = 1 - q * q * (3 - 2 * q); H.G = U.lerp(H.G0, H.G1, q);
    if (H.hit) this.hyRaise(H, q);
    if (H.sT <= 0) { H.fk = 0; H.G = H.G1; this.hyRaise(H, 1); e.inv = false; H.s = 'walk'; H.bt = 0.4; H.rest = 1; H.cd.kor = 1.5; H.cd.sbr = 3.5; H.cd.stv = 2.5; }
  }
};
Forest.hyRaise = function (H, k) {
  for (var i = 0; i < H.legs.length; i++) {
    var L = H.legs[i];
    if (L.cut || !L.e) continue;
    L.k = k;
    L.e.inv = k < 1;
    if (k < 1) { var r = this.hyRest(H, i, 0, 0); L.x = L.x0 = L.x1 = r.x; L.y = L.y0 = L.y1 = r.y; L.e.x = r.x; L.e.y = r.y; }
  }
};
Forest.hyLegStep = function (H, L, dt) {
  var K = this.K.hybrid, S = K.step, p = Game.player;
  L.e.r = K.legR * H.G;
  if (L.hot > 0) L.hot -= dt;
  if (L.st) {
    L.t += dt;
    var k = Math.min(1, L.t / L.T), q = Math.min(1, k / 0.72); q = q * q * (3 - 2 * q);
    L.x = U.lerp(L.x0, L.x1, q); L.y = U.lerp(L.y0, L.y1, q);
    L.h = 78 * H.G * (k < 0.8 ? Math.sin(Math.min(1, k / 0.5) * Math.PI / 2) : Math.cos((k - 0.8) / 0.2 * Math.PI / 2));
    if (k >= 1) this.hyLand(H, L);
  } else if (L.k >= 1 && H.s === 'walk') Bosses.pushRound(p, L.x, L.y, 15 * H.G);
  L.e.x = L.x; L.e.y = L.y;
};
Forest.hyLand = function (H, L) {
  var K = this.K.hybrid, S = K.step, p = Game.player, r = S.r * H.G, N = World.near, i;
  L.st = 0; L.h = 0; L.x = L.x1; L.y = L.y1; L.mk = null; L.hot = 0.3;
  if (U.dist(p.x, p.y, L.x, L.y) < r + p.r * 0.4) this.hyHurt(S.dmg);
  this.hyWave(H, L.x, L.y, r, r + S.wr * H.G, S.ws, S.wb, S.wave, 0, 9);
  for (i = N.length - 1; i >= 0; i--) { var w = N[i]; if (w && w.low && !w.bs && w.kind !== 'tproot' && U.dist2(w.x + w.w / 2, w.y + w.h / 2, L.x, L.y) < (r + w.w / 2) * (r + w.w / 2)) this.smash(w); }
  FX.ring(L.x, L.y, r * 0.5, r + 26, K.soil, 0.35, 6);
  FX.burst(L.x, L.y, 9, K.soil, 210, 0.45, 5);
  FX.shake(L.near ? 5 : 3);
  Snd.play('rockLand');
};
Forest.hyWave = function (H, x, y, r, max, sp, band, dmg, a, ha) { H.wv.push({ x: x, y: y, r: r, r0: r, max: max, sp: sp, band: band, dmg: dmg, a: a, ha: ha, hit: false }); };
Forest.hyThings = function (H, dt) {
  var K = this.K.hybrid, p = Game.player, i, w, d, live = H.st !== 2;
  for (i = H.wv.length - 1; i >= 0; i--) {
    w = H.wv[i];
    w.r += w.sp * dt;
    if (!w.hit && live) {
      d = U.dist(w.x, w.y, p.x, p.y);
      if (Math.abs(d - w.r) < w.band / 2 + p.r * 0.5 && (w.ha > 3.1 || Math.abs(this.tpWrap(Math.atan2(p.y - w.y, p.x - w.x) - w.a)) < w.ha) && p.alive && p.dashT <= 0 && p.inv <= 0) { w.hit = true; this.hyHurt(w.dmg); }
    }
    if (w.r >= w.max) H.wv.splice(i, 1);
  }
  for (i = H.sp.length - 1; i >= 0; i--) {
    var s = H.sp[i], KR = K.kor;
    s.t += dt;
    if (s.t < 0) continue;
    if (!s.go) { s.go = true; FX.shake(5); Snd.play('crack'); }
    if (s.t < KR.t + 0.03 && !s.hit && live) {
      var ca = Math.cos(s.a), sa = Math.sin(s.a), al = (p.x - s.x) * ca + (p.y - s.y) * sa, ac = Math.abs(-(p.x - s.x) * sa + (p.y - s.y) * ca);
      if (al > -p.r * 0.4 && al < s.len * Math.min(1, s.t / KR.t) + p.r * 0.4 && ac < s.w / 2 + p.r * 0.4) { if (p.dashT <= 0) { s.hit = true; this.hyHurt(KR.dmg); } }
    }
    if (s.t > KR.t + KR.stay + 0.35) H.sp.splice(i, 1);
  }
  for (i = H.pod.length - 1; i >= 0; i--) {
    var o = H.pod[i];
    o.t += dt;
    if (o.t < o.T) continue;
    H.pod.splice(i, 1);
    if (!live) continue;
    if (U.dist(p.x, p.y, o.x, o.y) < K.sbr.r + p.r * 0.4) this.hyHurt(K.sbr.dmg);
    FX.ring(o.x, o.y, 8, K.sbr.r + 20, K.core, 0.4, 5); FX.burst(o.x, o.y, 12, '#c9d0d4', 230, 0.5, 4);
    Snd.play('crateBreak');
    if (this.airN() < K.sbr.cap) { this.pairing = true; Enemies.spawn('probe', o.x, o.y, false, true); this.pairing = false; }
  }
  for (i = H.db.length - 1; i >= 0; i--) if ((H.db[i].t += dt) >= H.db[i].T) H.db.splice(i, 1);
  for (i = H.rip.length - 1; i >= 0; i--) if ((H.rip[i].t += dt) > 0.9) H.rip.splice(i, 1);
  if (H.dz && (H.dz.t += dt) > K.dome.off) H.dz = null;
};

Forest.hyWalk = function (e, dt) {
  var H = this.hy, K = this.K.hybrid, p = this.see();
  e.vx = e.vy = 0;
  if (!H || H.e !== e || H.s !== 'walk') return;
  var d = U.dist(e.x, e.y, p.x, p.y), a = U.angleTo(e.x, e.y, p.x, p.y), A = H.act, i, n = 0, k;
  for (k in H.cd) H.cd[k] -= dt;
  for (i = 0; i < 4; i++) if (H.legs[i].cut) n++;
  var still = A && (A.k === 'kov' || A.k === 'stv');
  if (!still) H.a = U.turn(H.a, a, K.turn * dt * (d < 60 ? 0.3 : 1));
  e.ang = H.a;
  if (!still) {
    var v = K.walk[H.c] * Math.pow(K.lampV, n), ox = e.x - H.x, oy = e.y - H.y, od = Math.sqrt(ox * ox + oy * oy), lim = K.ring - 150 * H.G;
    if (d > K.hold * H.G) { e.vx = Math.cos(a) * v; e.vy = Math.sin(a) * v; }
    if (od > lim) { var rv = (e.vx * ox + e.vy * oy) / od; if (rv > -10) { e.vx -= ox / od * (rv + 10); e.vy -= oy / od * (rv + 10); } }
    H.bt -= dt;
    if (H.bt <= 0) { H.bt = K.step.beat[H.c] * Math.pow(K.lamp, n); this.hyStep(H, d); }
  }
  if (A) { this.hyAct(H, A, dt); return; }
  H.rest -= dt;
  if (H.rest <= 0) this.hyPick(H, d, a);
};
Forest.hyStep = function (H, d) {
  var K = this.K.hybrid, S = K.step, e = H.e, p = this.see(), C = H.legs, T = S.tell[H.c], i, L, up = [], r;
  for (var tr = 0; tr < 2 && !up.length; tr++) {
    H.par ^= 1;
    for (i = H.par; i < 4; i += 2) if (!C[i].cut && !C[i].st && C[i].k >= 1) up.push(C[i]);
  }
  if (!up.length) return;
  up.sort(function (x, y) { return U.dist2(x.x, x.y, p.x, p.y) - U.dist2(y.x, y.y, p.x, p.y); });
  for (i = 0; i < up.length; i++) {
    L = up[i];
    r = this.hyRest(H, L.i, e.vx * (T + 0.3), e.vy * (T + 0.3));
    if (d < S.reach * H.G && (!i || H.c > 1)) {
      var ld = i ? 0.55 : 0.12;
      r.x = p.x + this.vx * ld; r.y = p.y + this.vy * ld;
      var q = U.dist(r.x, r.y, e.x, e.y) || 1, m = U.clamp(q, 62 * H.G, S.reach * H.G);
      r.x = e.x + (r.x - e.x) / q * m; r.y = e.y + (r.y - e.y) / q * m;
    }
    var wl = K.ring - K.w / 2 - 12, wd = U.dist(r.x, r.y, H.x, H.y);
    if (wd > wl) { r.x = H.x + (r.x - H.x) / wd * wl; r.y = H.y + (r.y - H.y) / wd * wl; }
    L.near = U.dist(r.x, r.y, p.x, p.y) < 240;
    L.st = 1; L.t = 0; L.T = T; L.x0 = L.x; L.y0 = L.y; L.x1 = r.x; L.y1 = r.y;
    L.mk = this.hyMark(H, { k: 'disc', x: r.x, y: r.y, r: S.r * H.G, t: T, c: K.c });
  }
};
Forest.hyPick = function (H, d, a) {
  var K = this.K.hybrid, L = [], G = H.G, k;
  if (H.cd.kov <= 0 && d > K.kov.at[0] * G && d < K.kov.at[1] * G) L.push('kov');
  if (H.c > 0 && H.cd.kor <= 0 && d > 60 * G) L.push('kor');
  if (H.c > 0 && H.cd.sbr <= 0) L.push('sbr');
  if (H.c > 1 && H.cd.stv <= 0 && d < K.stv.at * G && Math.abs(this.tpWrap(a - H.a)) < 0.7) L.push('stv');
  if (L.length > 1 && (k = L.indexOf(H.last)) >= 0) L.splice(k, 1);
  if (!L.length) return;
  this.hyGo(H, L[Math.floor(Math.random() * L.length)], a, d);
};
Forest.hyGo = function (H, k, a, d) {
  var K = this.K.hybrid, N = K[k], e = H.e, p = this.see(), A = H.act = { k: k, t: 0, n: 0, a: a, x: e.x, y: e.y }, i;
  H.last = k; H.cd[k] = U.rand(N.cd[0], N.cd[1]);
  this.moveTag(e, k);
  if (k === 'kov') { H.a = a; A.dir = Math.random() < 0.5 ? 1 : -1; A.sw = H.c > 1 ? 2 : 1; this.hyKov(H, A, a, d, N.tell); Snd.play('tell'); }
  else if (k === 'stv') {
    H.a = a; A.cx = e.x + Math.cos(a) * N.off * H.G; A.cy = e.y + Math.sin(a) * N.off * H.G;
    this.hyMark(H, { k: 'disc', x: A.cx, y: A.cy, r: N.r * H.G, t: N.tell, c: K.c, shrink: true });
    Snd.play('titanTell');
  } else if (k === 'sbr') {
    Snd.play('hiveTell');
    for (i = 0; i < N.n[H.c]; i++) {
      var q = Math.random() * 6.28 + i * 2.1, r = U.rand(90, 220), x = p.x + Math.cos(q) * r, y = p.y + Math.sin(q) * r, od = U.dist(x, y, H.x, H.y), lim = K.ring - 90;
      if (od > lim) { x = H.x + (x - H.x) / od * lim; y = H.y + (y - H.y) / od * lim; }
      var T = N.tell + i * 0.22;
      H.pod.push({ x: x, y: y, x0: e.x + Math.cos(q) * 70 * H.G, y0: e.y + Math.sin(q) * 70 * H.G, h: 330 * H.G, t: 0, T: T });
      this.hyMark(H, { k: 'disc', x: x, y: y, r: N.r, t: T, c: K.c });
    }
  } else Snd.play('quake');
};
Forest.hyKov = function (H, A, a, d, T) {
  var K = this.K.hybrid, N = K.kov, G = H.G;
  A.a = a; A.r = U.clamp(d, N.r[0] * G, N.r[1] * G); A.T = T; A.t = 0; A.hit = false; A.done = false;
  A.mk = this.hyMark(H, { k: 'ring', x: H.e.x, y: H.e.y, r: A.r, w: N.w * G, t: T + N.t, tell: T, a0: a - N.da / 2, da: N.da, c: K.c });
};
Forest.hyAct = function (H, A, dt) {
  var K = this.K.hybrid, N = K[A.k], e = H.e, p = Game.player, s = this.see(), d, i, q;
  A.t += dt;
  if (A.k === 'kov') {
    if (A.t < A.T) return;
    q = Math.min(1, (A.t - A.T) / N.t);
    if (!A.snd) { A.snd = 1; Snd.play('gaffSlam'); }
    d = U.dist(p.x, p.y, A.x, A.y);
    var pa = this.tpWrap(Math.atan2(p.y - A.y, p.x - A.x) - A.a) * A.dir;
    if (!A.hit && Math.abs(d - A.r) < N.w * H.G / 2 + p.r * 0.4 && Math.abs(pa) < N.da / 2 && pa < (q * 1.15 - 0.5) * N.da && p.dashT <= 0) { A.hit = true; this.hyHurt(N.dmg); FX.shake(8); }
    if (q < 1) return;
    if (!A.done) {
      A.done = true; A.snd = 0; FX.shake(6);
      FX.burst(A.x + Math.cos(A.a + A.dir * N.da / 2) * A.r, A.y + Math.sin(A.a + A.dir * N.da / 2) * A.r, 14, K.soil, 260, 0.5, 5);
    }
    if (A.t < A.T + N.t + 0.18) return;
    if (--A.sw > 0) { A.dir = -A.dir; H.a = U.turn(H.a, U.angleTo(e.x, e.y, s.x, s.y), 0.7); this.hyKov(H, A, H.a, U.dist(e.x, e.y, s.x, s.y), N.back); return; }
  } else if (A.k === 'kor') {
    var n = N.n[H.c];
    while (A.n < n && A.t >= A.n * N.gap) { this.hyRoot(H, U.angleTo(e.x, e.y, s.x + this.vx * 0.35 * (A.n % 2), s.y + this.vy * 0.35 * (A.n % 2)) + (A.n ? (A.n % 2 ? 0.3 : -0.3) * U.rand(0.4, 1) : 0)); A.n++; }
    if (A.t < (n - 1) * N.gap + N.tell + 0.2) return;
  } else if (A.k === 'sbr') {
    if (A.t < N.tell + 0.5) return;
  } else if (A.k === 'stv') {
    if (A.t < N.tell) return;
    if (!A.done) {
      A.done = true;
      if (U.dist(p.x, p.y, A.cx, A.cy) < N.r * H.G + p.r * 0.4) this.hyHurt(N.dmg);
      this.hyWave(H, e.x, e.y, N.off * H.G, N.max, N.sp, N.band, N.wave, A.a, N.ha);
      FX.ring(A.cx, A.cy, 30, N.r * H.G + 40, K.soil, 0.5, 10); FX.burst(A.cx, A.cy, 36, K.soil, 420, 0.8, 7);
      FX.shake(18); Snd.play('quake'); Snd.play('collapse');
    }
    if (A.t < N.tell + 0.7) return;
  }
  H.act = null; H.rest = K.pause[H.c];
};
Forest.hyRoot = function (H, a) {
  var K = this.K.hybrid, N = K.kor, e = H.e, b = 40 * H.G, x = e.x + Math.cos(a) * b, y = e.y + Math.sin(a) * b, len = Math.min(N.len, this.tpEdge({ x: H.x, y: H.y, ring: K.ring }, x, y, a));
  if (len < 60) return;
  this.hyMark(H, { k: 'line', x: x, y: y, a: a, len: len, w: N.w, t: N.tell + N.t, c: K.c, edge: true });
  H.sp.push({ x: x, y: y, a: a, len: len, w: N.w, t: -N.tell, hit: false, go: false, s: Math.random() * 9 });
};
Forest.hyAgony = function (H, dt) {
  var e = H.e, p = this.see();
  H.cd.sbr -= dt;
  if (H.act) { H.act.t += dt; if (H.act.t > this.K.hybrid.sbr.tell + 0.6) H.act = null; }
  if ((H.ag -= dt) > 0) return;
  H.ag = 1.7;
  if (H.cd.sbr <= 0 && !H.act) this.hyGo(H, 'sbr', 0, 0);
  else { this.hyRoot(H, U.angleTo(e.x, e.y, p.x, p.y)); Snd.play('tell'); }
};

Forest.lurers = [function (e) { var D = this.dc; return D && D.t < D.T && U.dist2(e.x, e.y, D.x, D.y) < D.R * D.R ? D : null; }];
Forest.lureAt = function (e) {
  if (!this.dc && this.lurers.length < 2) return null;
  if (e.boss || e.mini || e.air || e.zz || e.camp || e.lk || e.chain || e.cast || e.roll || e.hop || e.kon || e.fuse > 0 || e.def.pylon || e.def.nest || e.def.roller || e.def.caster || e.def.fo || e.def.mb || e.def.larva) return null;
  for (var i = 0; i < this.lurers.length; i++) { var r = this.lurers[i].call(this, e); if (r) return r; }
  return null;
};
Forest.trDecoy = function (p) {
  var N = Trophy.N.decoy, L = Game.enemies, i, j, best = null, bn = N.min - 1, o, q, n;
  for (i = 0; i < L.length; i++) {
    o = L[i];
    if (o.dead || o.boss || o.zz || o.air || o.def.pylon || U.dist2(o.x, o.y, p.x, p.y) > N.range * N.range) continue;
    for (n = 0, j = 0; j < L.length; j++) { q = L[j]; if (!q.dead && !q.boss && !q.zz && !q.air && !q.def.pylon && U.dist2(o.x, o.y, q.x, q.y) < N.near * N.near) n++; }
    if (n > bn) { bn = n; best = o; }
  }
  if (!best) return false;
  var a = U.angleTo(p.x, p.y, best.x, best.y);
  for (i = 0; i < 9; i++) {
    var b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.6, x = best.x + Math.cos(b) * N.off, y = best.y + Math.sin(b) * N.off;
    if (World.blocked(x, y) || U.dist2(x, y, p.x, p.y) < 130 * 130) continue;
    this.dc = { x: x, y: y, t: 0, T: N.life, R: N.pull, n: 0, ht: 0, hit: 0 };
    FX.ring(x, y, 10, 120, this.K.hybrid.core, 0.5, 5); FX.burst(x, y, 16, this.K.hybrid.soil, 220, 0.5, 5);
    Snd.play('buddy');
    return true;
  }
  return false;
};
Forest.dcTick = function (dt) {
  var D = this.dc, L = Game.enemies, B = Game.ebullets, i, n = 0, N = Trophy.N.decoy;
  D.t += dt;
  if (D.hit > 0) D.hit -= dt;
  if (D.t >= D.T) {
    FX.burst(D.x, D.y, 18, '#5f8a3a', 240, 0.5, 5); FX.burst(D.x, D.y, 10, this.K.hybrid.core, 200, 0.4, 4); FX.ring(D.x, D.y, 10, 90, this.K.hybrid.core, 0.4, 4);
    Snd.play('buddyBreak');
    this.dc = null;
    return;
  }
  for (i = B.length - 1; i >= 0; i--) if (U.dist2(B[i].x, B[i].y, D.x, D.y) < N.r * N.r) { FX.burst(B[i].x, B[i].y, 3, CFG.col.spit, 120, 0.25, 3); B.splice(i, 1); D.hit = 0.2; }
  if ((D.ht -= dt) > 0) return;
  D.ht = 0.35;
  for (i = 0; i < L.length; i++) if (!L[i].dead && !L[i].boss && U.dist2(L[i].x, L[i].y, D.x, D.y) < (N.r + L[i].r + 6) * (N.r + L[i].r + 6)) n++;
  D.n = n;
  if (n) { D.hit = 0.3; FX.burst(D.x + U.rand(-16, 16), D.y + U.rand(-16, 16), 3 + Math.min(5, n), '#8a6547', 170, 0.35, 4); }
};

(function () {
  var W = {
    ru: { hyHint: 'Руби ноги: упадёт и откроет ядро', hyDome: 'Держись под куполом: снаружи его не пробить', hyOut: 'СНАРУЖИ НЕ ПРОБИТЬ', winSubForest: 'Гибрид выкорчеван', hyLeg: 'НОГА СРУБЛЕНА', hyCore: 'ЯДРО ОТКРЫТО' },
    en: { hyHint: 'Cut the legs: it falls and opens its core', hyDome: 'Stay under the dome: nothing gets in from outside', hyOut: 'CAN\'T HIT FROM OUTSIDE', winSubForest: 'The Hybrid has been uprooted', hyLeg: 'LEG CUT', hyCore: 'CORE OPEN' },
    tr: { hyHint: 'Bacaklarını kes: düşünce çekirdeği açılır', hyDome: 'Kubbenin altında kal: dışarıdan delinmez', hyOut: 'DIŞARIDAN DELİNMEZ', winSubForest: 'Melez kökünden söküldü', hyLeg: 'BACAK KESİLDİ', hyCore: 'ÇEKİRDEK AÇIK' },
    de: { hyHint: 'Fälle die Beine: Er stürzt und öffnet den Kern', hyDome: 'Bleib unter der Kuppel: von außen geht nichts durch', hyOut: 'VON AUSSEN GEHT NICHTS DURCH', winSubForest: 'Der Hybride ist entwurzelt', hyLeg: 'BEIN GEFÄLLT', hyCore: 'KERN OFFEN' },
    es: { hyHint: 'Corta las patas: cae y abre su núcleo', hyDome: 'Quédate bajo la cúpula: desde fuera no entra nada', hyOut: 'DESDE FUERA NO ENTRA', winSubForest: 'El Híbrido fue arrancado de raíz', hyLeg: 'PATA CORTADA', hyCore: 'NÚCLEO ABIERTO' },
    pt: { hyHint: 'Corte as pernas: ele cai e abre o núcleo', hyDome: 'Fique sob a cúpula: de fora nada atravessa', hyOut: 'DE FORA NÃO ATRAVESSA', winSubForest: 'O Híbrido foi arrancado pela raiz', hyLeg: 'PERNA CORTADA', hyCore: 'NÚCLEO ABERTO' }
  };
  for (var l in W) { if (!I18N[l]) continue; for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k]; }
})();

(function () {
  var X = Forest.V, HALF = Math.PI / 2, TAU = Math.PI * 2;
  X.hyMat = function (glow) {
    var U = this.hyU || (this.hyU = { hP: { value: new THREE.Vector2(1e6, 0) }, hB: { value: new THREE.Vector3() } });
    var m = glow ? new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }) : new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
    m.onBeforeCompile = function (s) {
      s.uniforms.hP = U.hP; s.uniforms.hB = U.hB;
      s.vertexShader = 'varying vec3 vHy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' +
        ' vec4 hW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n hW = instanceMatrix * hW;\n#endif\n vHy = (modelMatrix * hW).xyz;\n');
      s.fragmentShader = 'uniform vec2 hP;\nuniform vec3 hB;\nvarying vec3 vHy;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' +
        ' vec2 hg = cameraPosition.xz + (vHy.xz - cameraPosition.xz) * cameraPosition.y / max(80.0, cameraPosition.y - vHy.y);\n' +
        ' float hd = length((hg - hP) * vec2(1.0, 1.15));\n' +
        ' float ha = vHy.z > hP.y + 6.0 && vHy.y > 14.0 ? mix(0.08, 1.0, smoothstep(58.0, 118.0, hd)) : 1.0;\n' +
        ' ha = min(ha, 1.0 - 0.82 * hB.z * smoothstep(hB.y * 0.62, hB.y, vHy.y));\n' +
        ' vec2 hq = floor(gl_FragCoord.xy);\n' +
        ' float hb2 = fract(dot(floor(hq * 0.5), vec2(0.5, floor(hq.y * 0.5) * 0.75)));\n' +
        ' if (ha < 0.999 && ha <= hb2 * 0.25 + fract(dot(hq, vec2(0.5, hq.y * 0.75)))) discard;\n');
    };
    m.customProgramCacheKey = function () { return 'hybrid' + (glow ? 1 : 0); };
    return m;
  };
  X.hyTube = function (T, P, R, n, C, rg, seed, cap) {
    var i, k, rings = [], u = null, s = null, rnd = function (q) { var v = Math.sin(q * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (i = 0; i < P.length; i++) {
      var a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (!s) s = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0);
      s = s.clone().addScaledVector(d, -s.dot(d)).normalize();
      u = new THREE.Vector3().crossVectors(d, s);
      var ring = [];
      for (k = 0; k < n; k++) {
        var an = k / n * TAU, r = R[i] * (1 + (rg || 0) * ((k % 2 ? 0.5 : -0.5) + (rnd(k * 3.3 + i * 1.7) - 0.5) * 0.8)), c = Math.cos(an) * r, q = Math.sin(an) * r;
        ring.push([P[i][0] + s.x * c + u.x * q, P[i][1] + s.y * c + u.y * q, P[i][2] + s.z * c + u.z * q]);
      }
      rings.push(ring);
    }
    for (i = 0; i < rings.length - 1; i++) for (k = 0; k < n; k++) {
      var k2 = (k + 1) % n, h = rnd(k * 5.1 + i * 0.37), ym = (rings[i][k][1] + rings[i][k2][1]) / 2 - P[i][1];
      T.q(rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k], C[ym < -R[i] * 0.45 ? 0 : (h < 0.3 ? 0 : (h < 0.75 ? 1 : 2))]);
    }
    if (cap) { var e = rings[rings.length - 1], z = P[P.length - 1]; for (k = 0; k < n; k++) T.t(e[k], e[(k + 1) % n], z, C[2]); }
  };
  X.HYC = ['#7a7a7a', '#b4b4b4', '#e6e6e6'];
  X.hyBark = function (C) {
    var T = this.tri(), i;
    this.hyTube(T, [[0, 22, 0], [0, 48, 0], [-3, 80, 2], [-1, 114, -2], [4, 152, 0], [2, 190, 3], [-5, 222, 0], [-6, 240, -4]], [14, 42, 53, 44, 49, 45, 35, 22], 12, C, 0.2, 1);
    for (i = 0; i < 7; i++) {
      var a = i / 7 * TAU + 0.3, c = Math.cos(a), s = Math.sin(a), l = i % 2 ? 1 : 0.7;
      this.hyTube(T, [[c * 24, 66, s * 24], [c * 40, 38, s * 40], [c * (44 + 8 * l), 16, s * (44 + 8 * l)], [c * (36 + 20 * l), 1, s * (36 + 20 * l)]], [11, 8, 5.5, 1], 5, C, 0.1, i + 3);
    }
    for (i = -1; i <= 1; i += 2) this.hyTube(T, [[2, 150, i * 22], [8, 168, i * 46], [12, 178, i * 62]], [26, 22, 13], 7, C, 0.16, 11 + i, true);
    return T.geo();
  };
  X.HYB = [
    [[[0, 0, 0], [44, 44, -6], [98, 72, -8], [146, 104, -22], [170, 142, -34]], [26, 19, 13, 9, 3]],
    [[[0, 0, 0], [-46, 40, -4], [-104, 62, -4], [-150, 96, -14], [-182, 128, -20]], [28, 20, 14, 9, 3]],
    [[[0, 4, -4], [18, 62, -26], [10, 122, -48], [34, 172, -66], [28, 214, -84]], [27, 21, 15, 9, 3]],
    [[[0, 2, -6], [-40, 52, -46], [-66, 98, -84], [-62, 140, -112]], [22, 16, 10, 3]],
    [[[2, 2, -4], [48, 40, -50], [84, 84, -88], [104, 128, -104]], [21, 15, 9, 3]],
    [[[98, 70, -8], [128, 78, 14], [156, 104, 26]], [9, 6, 2]],
    [[[-104, 62, -4], [-130, 60, 24], [-162, 84, 38]], [10, 6, 2]],
    [[[10, 122, -48], [-22, 158, -52], [-36, 198, -58]], [10, 7, 2]],
    [[[0, 0, 6], [22, 30, 34], [50, 44, 50]], [12, 8, 2]],
    [[[-4, 0, 6], [-28, 26, 30], [-54, 48, 42]], [12, 7, 2]],
    [[[44, 44, -6], [60, 88, -2], [54, 122, 6]], [10, 6, 2]],
    [[[-46, 40, -4], [-66, 90, -10], [-92, 124, -4]], [10, 7, 2]]
  ];
  X.hyBough = function (C) {
    var T = this.tri(), i, B = this.HYB;
    for (i = 0; i < B.length; i++) this.hyTube(T, B[i][0], B[i][1], i < 5 ? 7 : 5, C, 0.12, i + 20);
    return T.geo();
  };
  X.HYL = [
    [[150, 112, -24, 50], [-162, 104, -14, 54], [30, 196, -78, 56], [-66, 128, -104, 44], [102, 116, -100, 42]],
    [[104, 84, 4, 34], [-112, 74, 8, 36], [-20, 168, -58, 40], [54, 118, 0, 30], [-88, 122, -8, 32], [66, 150, -96, 34]]
  ];
  X.hyLeaf = function (v, C) {
    var L = this.HYL[v], T = this.tri(), i, j, k, g = new THREE.IcosahedronGeometry(1, v ? 1 : 2).toNonIndexed().attributes.position;
    for (i = 0; i < L.length; i++) {
      var c = L[i], P = [];
      for (j = 0; j < g.count; j++) {
        var x = g.getX(j), y = g.getY(j), z = g.getZ(j), q = Math.sin(x * 7.1 + i * 2.3) * Math.sin(y * 6.3 + i) * Math.sin(z * 8.7 + v * 4), w = c[3] * (1 + 0.3 * q + (v ? 0 : 0.14 * Math.sin(x * 17 + i) * Math.sin(z * 19 + y * 13)));
        P.push([c[0] + x * w * 1.15, c[1] + (y > 0 ? y * 0.72 : y * 0.42) * w, c[2] + z * w]);
      }
      for (j = 0; j < P.length; j += 3) {
        k = (P[j][1] + P[j + 1][1] + P[j + 2][1]) / 3 - c[1];
        T.t(P[j], P[j + 1], P[j + 2], C[k < -c[3] * 0.08 ? 0 : (k < c[3] * 0.36 ? 1 : 2)]);
      }
    }
    return T.geo();
  };
  X.hyMach = function () {
    var M = Models, B = M.B, C = M.C, S = M.S, T = M.T, self = this, H1 = '#5d6f6c', H2 = '#8fa19a', H3 = '#3c4a49', D = '#24282b', MT = '#aab4ba', Y = '#ffb02e', W = '#f0f3f2', CY = '#3ff2dc', i, s;
    var trk = M.build(function (raw) { var a = self.kit(raw); a.trk(0, 0, 3.1, 0.95, 0.62, 13, 4); a(B(2.0, 0.34, 0.5), H3, 0, 0.48, 0); }).geo;
    trk.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(-0.62, 3.05, 1.02), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0.5, 1.12, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    var m = M.build(function (raw) {
      var a = self.kit(raw);
      a.s(self.oct(2.0, 1.5, 0.42), self.oct(1.46, 1.02, 0.32), 0.62, H1, -0.12, 4.62, -1.36, 0, 0, -0.3, 0.12, 0.06);
      a.s(self.oct(2.16, 1.66, 0.46), self.oct(2.16, 1.66, 0.46), 0.14, H3, -0.12, 4.3, -1.28, 0, 0, -0.3, 0.12, 0.06);
      a(C(0.34, 0.38, 0.16, 10), H2, -0.42, 5.0, -1.42, -0.3); a(C(0.24, 0.24, 0.08, 8), D, -0.42, 5.1, -1.45, -0.3);
      a(B(0.5, 0.36, 0.44), H3, 0.86, 4.66, -1.42, -0.3, 0.12, 0);
      a.seg(0.15, 0.13, 8, H2, 0.95, 4.68, -1.42, 2.15, 4.98, -1.6); a.seg(0.2, 0.2, 8, D, 2.0, 4.94, -1.58, 2.38, 5.04, -1.63);
      var sg = [[0, -1, 1], [0.5, -0.5, 0], [0.5, 0.5, 0], [0, 1, 1], [-0.5, 0.5, 0], [-0.5, -0.5, 0]];
      for (s = 0; s < 2; s++) for (i = 0; i < (s ? 3 : 6); i++) {
        var nu = 0.12 + s * 0.62 + sg[i][0] * 0.4, nv = sg[i][1] * 0.32 + 0.06;
        a(sg[i][2] ? B(0.46, 0.04, 0.1) : B(0.1, 0.04, 0.36), W, -0.12 + nu - 0.36, 4.94 + nv * 0.2955, -1.455 + nv * 0.955, -0.3);
      }
      a.q(0.1, 0.34, Y, 0.82, 4.9, -1.36, 0.12);
      a.ant(-0.9, 4.9, -1.5, 1.6, -0.3, '#d9dfe3'); a.ant(-0.7, 4.9, -1.7, 1.15, -0.2, '#d9dfe3');
      for (i = 0; i < 3; i++) a.g(B(0.16, 0.16, 0.2), '#ffcf6a', 0.72 + i * 0.02, 4.5, -0.92 - i * 0.28, 0, 0.12);
      a(B(0.26, 1.7, 1.7), H1, -1.34, 3.5, -0.18, 0, 0, 0.14); a(B(0.3, 0.9, 1.3), H3, -1.38, 2.3, 0.1, 0, 0, -0.2);
      for (i = 0; i < 4; i++) a(B(0.1, 0.12, 1.2), D, -1.5 + i * 0.02, 3.1 + i * 0.26, -0.18, 0, 0, 0.14);
      for (s = 0; s < 2; s++) { a.seg(0.13, 0.15, 7, MT, -1.3, 4.3, -0.5 + s * 0.42, -1.72, 5.5, -0.56 + s * 0.5); a.seg(0.19, 0.19, 7, D, -1.66, 5.32, -0.55 + s * 0.49, -1.76, 5.62, -0.57 + s * 0.51); }
      for (s = 0; s < 2; s++) { a(C(0.36, 0.36, 1.3, 10), s ? H2 : Y, -1.02 - s * 0.36, 2.5 + s * 0.3, -1.1 + s * 0.12, 0.25, 0, 0.16); a(C(0.38, 0.38, 0.14, 10), D, -1.02 - s * 0.36, 2.5 + s * 0.3, -1.1 + s * 0.12, 0.25, 0, 0.16); }
      for (s = 0; s < 2; s++) {
        var ry = s ? 4.98 : 2.66, rr = s ? 1.18 : 1.26;
        a(T(rr, 0.11, 5, 20), MT, s ? 0.02 : -0.04, ry, 0.02, HALF, 0, 0);
        for (i = 0; i < 6; i++) { var an = i / 6 * TAU + 0.35 + s * 0.4; a(B(0.24, 0.36, 0.3), i % 3 ? H3 : Y, Math.cos(an) * (rr + 0.05), ry, Math.sin(an) * (rr + 0.05), 0, -an, 0); }
      }
      a(C(0.94, 1.1, 0.42, 16), H3, 1.12, 3.82, 0, 0, 0, -HALF);
      a(T(0.86, 0.13, 5, 18), MT, 1.34, 3.82, 0, 0, HALF, 0);
      for (i = 0; i < 8; i++) { an = i / 8 * TAU + 0.2; a(C(0.1, 0.1, 0.14, 6), i % 2 ? MT : Y, 1.42, 3.82 + Math.sin(an) * 0.98, Math.cos(an) * 0.98, 0, 0, HALF); }
      a.g(S(0.7, 14, 10), CY, 1.12, 3.82, 0, 0, 0, 0, 0.62, 1, 1); a.g(S(0.4, 10, 8), '#ffffff', 1.36, 3.82, 0, 0, 0, 0, 0.62, 1, 1);
      var cb = [[[1.2, 3.1, 0.5], [1.35, 2.5, 0.75], [1.15, 2.0, 1.0]], [[1.2, 3.1, -0.5], [1.38, 2.45, -0.7], [1.15, 1.95, -1.0]], [[1.15, 4.5, -0.5], [1.2, 4.75, -0.85], [0.7, 4.7, -1.2]], [[1.15, 3.6, 0.95], [0.8, 3.3, 1.35], [0.1, 3.0, 1.5]]];
      for (i = 0; i < cb.length; i++) for (s = 0; s < 2; s++) a.seg(0.085, 0.085, 5, i % 2 ? D : '#d8662a', cb[i][s][0], cb[i][s][1], cb[i][s][2], cb[i][s + 1][0], cb[i][s + 1][1], cb[i][s + 1][2]);
      for (s = -1; s <= 1; s += 2) a.g(B(0.07, 0.62, 0.07), CY, 1.17, 2.28, s * 0.32, 0, 0, 0.1);
      a(C(0.46, 0.5, 0.62, 10), H3, 0.36, 4.55, 1.5, HALF); a(C(0.34, 0.34, 0.74, 10), Y, 0.36, 4.55, 1.52, HALF); a(C(0.14, 0.14, 0.86, 8), D, 0.36, 4.55, 1.54, HALF);
    });
    var g = THREE.mergeGeometries([m.geo, trk]);
    g.scale(40, 40, 40); m.glow.scale(40, 40, 40);
    return { geo: g, glow: m.glow };
  };
  X.hyLid = function () {
    var M = Models, g = M.build(function (raw) {
      var c = new THREE.CylinderGeometry(33, 33, 6, 12, 1, false, 0, Math.PI);
      raw(c, '#8fa19a', 0, 0, 0, 0, 0, -HALF);
      raw(M.B(4, 6, 40), '#ffb02e', 4.5, -7, 0); raw(M.B(4, 5, 26), '#24282b', 4.6, -18, 0);
    }).geo;
    return g;
  };
  X.hySeg = function (C) {
    var T = this.tri();
    this.hyTube(T, [[-0.56, 0, 0], [-0.3, 0.05, 0.03], [0, -0.03, 0.04], [0.3, 0.04, -0.04], [0.56, 0, 0]], [1.12, 1.02, 0.94, 1, 0.96], 9, C, 0.2, 5);
    return T.geo();
  };
  X.hyFoot = function (C) {
    var T = this.tri(), i, D = ['#3a3a3a', '#565656', '#8a8a8a'];
    this.hyTube(T, [[0, 0.2, 0], [0, 0.8, 0], [0.04, 1.5, 0], [0, 2.0, 0]], [0.95, 0.92, 0.7, 0.55], 8, C, 0.2, 2, true);
    for (i = 0; i < 6; i++) {
      var a = i / 6 * TAU + 0.26 * (i % 2), c = Math.cos(a), s = Math.sin(a), l = i % 2 ? 0.86 : 1.06;
      this.hyTube(T, [[c * 0.3, 1.0, s * 0.3], [c * 0.95 * l, 0.95, s * 0.95 * l], [c * 1.5 * l, 0.5, s * 1.5 * l]], [0.5, 0.42, 0.3], 6, C, 0.12, i + 40);
      this.hyTube(T, [[c * 1.44 * l, 0.56, s * 1.44 * l], [c * 1.8 * l, 0.24, s * 1.8 * l], [c * 2.05 * l, -0.05, s * 2.05 * l]], [0.27, 0.17, 0.03], 5, D, 0, i + 60);
    }
    return T.geo();
  };
  X.hyBand = function () {
    var M = Models;
    return M.build(function (raw) {
      raw(M.C(1.16, 1.16, 0.34, 12), '#aab4ba', -0.3, 0, 0, 0, 0, HALF); raw(M.C(1.16, 1.16, 0.34, 12), '#3c4a49', 0.3, 0, 0, 0, 0, HALF);
      for (var i = 0; i < 4; i++) raw(M.B(0.9, 0.3, 0.42), '#ffb02e', 0, Math.sin(i * HALF + 0.6) * 1.16, Math.cos(i * HALF + 0.6) * 1.16, -(i * HALF + 0.6) + HALF);
      raw(M.C(1.12, 1.12, 0.26, 12), '#3ff2dc', 0, 0, 0, 0, 0, HALF, 1, 1, 1, 'glow');
    });
  };
  X.hyBeam = function () {
    var M = Models;
    return M.build(function (raw) {
      raw(M.B(1, 1, 0.8), '#ffb41e', 0, 0, 0); raw(M.B(0.86, 0.62, 0.86), '#d98a12', 0, 0, 0);
      raw(M.B(0.1, 1.12, 0.92), '#24282b', -0.44, 0, 0); raw(M.B(0.1, 1.12, 0.92), '#24282b', 0.44, 0, 0);
      raw(M.B(0.5, 0.26, 0.26), '#e8edf0', 0.12, 0.72, 0); raw(M.B(0.34, 0.38, 0.38), '#3c4a49', -0.24, 0.72, 0);
      for (var i = 0; i < 3; i++) raw(M.B(0.045, 0.3, 0.83), '#24282b', -0.1 + i * 0.1, -0.26, 0);
    }).geo;
  };
  X.hyJoint = function () { var M = Models; return M.build(function (raw) { raw(M.C(1, 1, 1.7, 10), '#3c4a49', 0, 0, 0, HALF); raw(M.C(0.55, 0.55, 2, 8), '#aab4ba', 0, 0, 0, HALF); }).geo; };
  X.hyBucket = function () {
    var M = Models, B = M.B, self = this, Y = '#ffb41e', D = '#24282b', I = '#5a4420';
    return M.build(function (raw) {
      var a = self.kit(raw), s, i, P = [[-0.62, -0.42], [-0.72, 0.1], [-0.42, 0.62], [0.2, 0.78], [0.86, 0.62], [0.2, -0.36]];
      for (s = -1; s <= 1; s += 2) a.s(P, 0, 0.12, Y, 0, 0, s * 0.66, 0, 0, HALF);
      a(B(0.14, 0.62, 1.3), Y, -0.7, 0.14, 0, 0, 0, 0.18); a(B(0.14, 0.66, 1.3), '#d98a12', -0.58, -0.34, 0, 0, 0, 0.56); a(B(0.76, 0.14, 1.3), Y, -0.12, -0.7, 0, 0, 0, -0.22); a(B(0.8, 0.14, 1.36), '#d98a12', 0.52, -0.7, 0, 0, 0, 0.22);
      a(B(0.5, 0.9, 1.2), I, -0.38, -0.1, 0);
      for (i = -2; i <= 2; i++) a(M.K(0.13, 0.5, 4), '#e8edf0', 1.08, -0.56, i * 0.28, 0, 0, -HALF + 0.22);
      a(B(0.3, 0.44, 0.7), D, -0.4, 0.5, 0); a(M.C(0.16, 0.16, 0.9, 8), '#aab4ba', -0.4, 0.62, 0, HALF);
    }).geo;
  };
  X.hySpike = function (C) {
    var T = this.tri(), D = ['#d8c8a0', '#f0e4c4', '#ffffff'];
    this.hyTube(T, [[-14, -12, 0], [-10, 18, 2], [2, 44, 0], [20, 60, -3]], [12, 10, 7, 3.4], 6, C, 0.14, 71);
    this.hyTube(T, [[19, 59, -3], [28, 64, -4], [38, 64, -5]], [3.5, 2.2, 0.3], 5, D, 0, 72);
    this.hyTube(T, [[-4, -12, 14], [4, 12, 16], [18, 28, 14], [32, 30, 12]], [8, 7, 4.5, 0.5], 5, C, 0.12, 73);
    this.hyTube(T, [[-10, -12, -14], [-8, 14, -18], [4, 32, -18], [18, 38, -20]], [8, 7, 4, 0.5], 5, C, 0.12, 74);
    return T.geo();
  };
  X.hyPod = function () {
    var M = Models;
    return M.build(function (raw) {
      raw(M.C(9, 9, 22, 8), '#e9ecea', 0, 0, 0); raw(M.K(9, 12, 8), '#e2503a', 0, -17, 0, Math.PI); raw(M.C(5, 9, 7, 8), '#59646e', 0, 14, 0);
      for (var i = 0; i < 4; i++) raw(M.B(9, 12, 1.6), '#59646e', Math.cos(i * HALF) * 11, 11, Math.sin(i * HALF) * 11, 0, -i * HALF);
      raw(M.C(9.5, 9.5, 4, 8), '#3ff2dc', 0, 2, 0, 0, 0, 0, 1, 1, 1, 'glow');
    });
  };
  X.dcM = function () {
    var M = Models, B = M.B, C = M.C, self = this, T = this.tri(), L = ['#2f7a4a', '#46a85e', '#7ddc86'], i, j, g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position, P;
    [[0, 62, 0, 34], [-16, 84, -8, 25], [14, 92, 6, 21]].forEach(function (c, n) {
      for (i = 0; i < g.count; i += 3) { P = []; for (j = 0; j < 3; j++) P.push([c[0] + g.getX(i + j) * c[3], c[1] + g.getY(i + j) * c[3] * 0.62, c[2] + g.getZ(i + j) * c[3]]); j = (P[0][1] + P[1][1] + P[2][1]) / 3 - c[1]; T.t(P[0], P[1], P[2], L[j < -2 ? 0 : (j < c[3] * 0.3 ? 1 : 2)]); }
    });
    var m = M.build(function (raw) {
      var a = self.kit(raw), q;
      a(C(9, 13, 24, 8), '#7a5a3a', 0, 14, 0); a(C(7, 9, 26, 8), '#94704a', 0, 38, 0); a(C(10, 10, 4, 10), '#aab4ba', 0, 26, 0);
      for (i = 0; i < 3; i++) { q = i / 3 * TAU + 0.5; a.seg(3.4, 2.6, 5, '#3c4a49', Math.cos(q) * 8, 16, Math.sin(q) * 8, Math.cos(q) * 30, 1, Math.sin(q) * 30); a(C(6, 6, 3, 8), '#ffb02e', Math.cos(q) * 30, 1.5, Math.sin(q) * 30); }
      a.seg(2.2, 1.6, 5, '#aab4ba', 0, 90, 0, 2, 122, 0); a(C(7, 8, 5, 8), '#24282b', 2, 122, 0);
      a.g(M.S(8, 8, 6), '#3ff2dc', 2, 129, 0); a.g(C(10.6, 10.6, 1.8, 10), '#3ff2dc', 0, 28.5, 0);
    });
    return { geo: THREE.mergeGeometries([m.geo, T.geo()]), glow: m.glow };
  };
  X.hyDye = function (g, hex) { var c = Models.color(hex), a = g.attributes.color; for (var i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); return g; };

  X.hyM = function () {
    var M = Models, G = this.HYC, L = ['#8c8c8c', '#c8c8c8', '#ffffff'], self = this, P = [], m = this.hyMach(), i, k = 1 / 105, up = new THREE.Vector3(0, 224, 0);
    var put = function (g, o) { g.applyMatrix4(o); P.push(g); }, seg = function (g, a, b, w, h) {
      var x = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = x.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), x.normalize());
      put(g, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(len, h, w)));
    };
    P.push(this.hyDye(this.hyBark(G), '#8a6547'));
    var cr = new THREE.Matrix4().makeRotationY(HALF).setPosition(up);
    put(this.hyDye(this.hyBough(G), '#8a6547'), cr); put(this.hyDye(this.hyLeaf(0, L), '#5a9a3a'), cr); put(this.hyDye(this.hyLeaf(1, L), '#3f7a2e'), cr);
    P.push(m.geo);
    for (i = 0; i < 4; i++) {
      var a = this.HYLA[i], c = Math.cos(a), s = Math.sin(a), h = [c * 40, 88, s * 40], n = [c * 84, 118, s * 84], f = [c * 118, 34, s * 118];
      seg(this.hyDye(this.hySeg(G), '#8a6547'), h, n, 24, 24); seg(this.hyDye(this.hySeg(G), '#8a6547'), n, f, 20, 20);
      put(this.hyDye(this.hyFoot(G), '#8a6547'), new THREE.Matrix4().makeScale(25, 25, 25).setPosition(c * 118, 0, s * 118));
    }
    seg(this.hyBeam(), [14, 182, 62], [104, 236, 74], 22, 26); seg(this.hyBeam(), [104, 236, 74], [164, 146, 70], 17, 20);
    put(this.hyJoint(), new THREE.Matrix4().makeScale(13, 13, 13).setPosition(104, 236, 74));
    put(this.hyBucket(), new THREE.Matrix4().makeScale(32, 32, 32).setPosition(168, 124, 70));
    P = P.map(function (g) { if (g.attributes.uv) g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; });
    var geo = THREE.mergeGeometries(P);
    geo.scale(k, k, k); m.glow.scale(k, k, k);
    return { main: { geo: geo, glow: m.glow }, fit: 3.4, thumb: null };
  };
  X.HYLA = [-0.72, 0.72, Math.PI - 0.72, -Math.PI + 0.72];

  X.hyBatches = function (V, add) {
    var B = View3D.Batch, G = this.HYC, L = ['#8c8c8c', '#c8c8c8', '#ffffff'], P = this.hyb = {}, self = this, i, m, b;
    var lit = P.lit = this.hyMat(0), leaf = this.hyMat(0), gl = this.hyMat(1);
    var mk = function (geo, mat, n, sh) { var x = add(new B(geo, mat, n, true)); x.mesh.castShadow = sh !== false; x.mesh.renderOrder = 2; return x; };
    P.bark = mk(this.hyBark(G), lit, 1); P.bough = mk(this.hyBough(G), lit, 1);
    P.leaf = [mk(this.hyLeaf(0, L), leaf, 1), mk(this.hyLeaf(1, L), leaf, 1)];
    m = this.hyMach(); P.mach = mk(m.geo, lit, 1); P.machG = add(new B(m.glow, gl, 1, true, P.mach)); P.machG.mesh.renderOrder = 2;
    P.lid = mk(this.hyLid(), lit, 2);
    P.seg = mk(this.hySeg(G), lit, 16); P.foot = mk(this.hyFoot(G), lit, 8);
    b = this.hyBand(); P.band = mk(b.geo, lit, 8); P.bandG = add(new B(b.glow, gl, 8, true, P.band)); P.bandG.mesh.renderOrder = 2;
    P.beam = mk(this.hyBeam(), lit, 2); P.joint = mk(this.hyJoint(), lit, 2); P.bucket = mk(this.hyBucket(), lit, 1);
    P.spike = mk(this.hySpike(G), V.matLit, 96); P.root = [mk(this.tpRoot(0), V.matLit, 40), mk(this.tpRoot(1), V.matLit, 40)];
    m = this.hyPod(); P.pod = mk(m.geo, V.matLit, 4); add(new B(m.glow, V.matGlow, 4, false, P.pod));
    m = this.dcM(); P.dc = mk(m.geo, V.matLit, 2); add(new B(m.glow, V.matGlow, 2, false, P.dc));
    P.dome = add(new B(this.hyDomeG(), this.hyDomeM(), 1, false)); P.dome.mesh.renderOrder = 3.4;
  };
  X.hyDomeG = function () {
    var g = new THREE.IcosahedronGeometry(1, 8), P, A = [], C = [], S = [], o = new THREE.BufferGeometry(), i, j, k;
    if (g.index) g = g.toNonIndexed();
    P = g.attributes.position;
    var hs = function (n) { var v = Math.sin(Math.round(P.getX(n) * 400) * 12.9898 + Math.round(P.getY(n) * 400) * 78.233 + Math.round(P.getZ(n) * 400) * 37.719) * 43758.5453; return v - Math.floor(v); };
    for (i = 0; i < P.count; i += 3) {
      if (P.getY(i) <= 0 && P.getY(i + 1) <= 0 && P.getY(i + 2) <= 0) continue;
      for (j = 0; j < 3; j++) { A.push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); C.push(j ? 0 : 1, j === 1 ? 1 : 0, j > 1 ? 1 : 0); for (k = 0; k < 3; k++) S.push(hs(i + k)); }
    }
    o.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); o.setAttribute('aB', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('aH', new THREE.Float32BufferAttribute(S, 3));
    return o;
  };
  X.hyDomeM = function () {
    var K = Forest.K.hybrid, R = [], i;
    for (i = 0; i < 6; i++) R.push(new THREE.Vector4(0, 1, 0, 9));
    var u = this.hyDu = { uT: { value: 0 }, uK: { value: 1 }, uF: { value: 0 }, uHot: { value: 0 }, uA: { value: 0.35 }, uC: { value: new THREE.Color(K.core) }, uC2: { value: new THREE.Color(K.c) }, uR: { value: R } };
    return new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: ['attribute vec3 aB;', 'attribute vec3 aH;', 'uniform float uF;', 'varying vec3 vB;', 'varying vec3 vH;', 'varying vec3 vD;', 'varying vec3 vN;', 'varying vec3 vW;',
        'void main() {',
        ' vB = aB; vH = aH; vD = position;',
        ' vec4 w = instanceMatrix * vec4(position * (1.0 + 0.1 * uF), 1.0); w.y -= 60.0 * uF * uF; vW = w.xyz;',
        ' vN = normalize(position / vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)));',
        ' gl_Position = projectionMatrix * viewMatrix * w;',
        '}'].join('\n'),
      fragmentShader: ['uniform float uT;', 'uniform float uK;', 'uniform float uF;', 'uniform float uHot;', 'uniform float uA;', 'uniform vec3 uC;', 'uniform vec3 uC2;', 'uniform vec4 uR[6];', 'varying vec3 vB;', 'varying vec3 vH;', 'varying vec3 vD;', 'varying vec3 vN;', 'varying vec3 vW;',
        'void main() {',
        ' if (vD.y < 0.0) discard;',
        ' vec3 d = normalize(vD); float nv = dot(normalize(vN), normalize(cameraPosition - vW)), f = 1.0 - abs(nv), far = step(nv, 0.0), rim = f * f * f;',
        ' float m = max(vB.x, max(vB.y, vB.z)), lo = min(vB.x, min(vB.y, vB.z)), ed = 2.0 * m + lo - 1.0;',
        ' float h = vB.x >= m ? vH.x : (vB.y >= m ? vH.y : vH.z), px = fwidth(ed);',
        ' float g = clamp((uF * 1.25 - h * 0.6) / 0.5, 0.0, 1.0); if (uF > 0.0 && ed < g) discard;',
        ' float q = d.y + (h - 0.5) * 0.14 - uK * 1.16, lead = uK < 1.0 ? smoothstep(-0.12, 0.0, q) : 0.0; if (uK < 1.0 && q > 0.0) discard;',
        ' float line = 1.0 - smoothstep(px * 0.7 + g, px * 2.0 + 0.03 + g, ed), foot = exp(-d.y * 13.0);',
        ' float wave = max(0.0, 1.0 - abs(d.y - fract(uT * 0.2) * 1.3) * 7.0); wave *= wave;',
        ' float rip = 0.0;',
        ' for (int i = 0; i < 6; i++) { vec4 r = uR[i]; if (r.w > 0.9) continue; float a = acos(clamp(dot(d, r.xyz), -1.0, 1.0)), b = a - 0.05 - r.w * 0.75, k = 1.0 - r.w / 0.9; rip += (exp(-b * b * 420.0) * 0.8 + exp(-a * a * 90.0) * k * k) * k; }',
        ' float cell = 0.55 + 0.45 * sin(h * 40.0 + uT * 1.6);',
        ' float I = mix(0.02, 0.05, far) * (0.5 + cell) + rim * mix(0.2, 0.3, far) + line * (mix(0.07, 0.17, far) + 0.3 * rim + 0.35 * foot + 0.14 * wave) + foot * (0.16 + 0.1 * uHot);',
        ' I += rip * (0.22 + 0.7 * line) + lead * (0.35 + 0.6 * line) + step(0.001, uF) * (1.0 - g) * (0.1 + 0.5 * line);',
        ' I *= 1.0 - uF * uF;',
        ' float u = uHot * (0.8 + 0.2 * sin(uT * 14.0)); vec3 am = vec3(1.0, 0.62, 0.1), c = u < 0.5 ? mix(uC, am, u * 2.0) : mix(am, uC2, u * 2.0 - 1.0);',
        ' gl_FragColor = vec4(c * I + vec3(0.9, 1.0, 0.98) * (rip * 0.12 + lead * 0.25), min(0.9, I * uA));',
        '}'].join('\n') });
  };
  X.HYT = { mix: ['#8f6a4a', '#69ab45', '#417f33'], spring: ['#75628f', '#35c0a0', '#b45cb4'], summer: ['#b08a62', '#c9b250', '#98903e'], autumn: ['#a5674a', '#ee8230', '#c8402c'], winter: ['#8d827c', '#eef4fc', '#b4c6dc'] };
  X.hyTint = function (x, y) {
    var w = Forest.bioAt(x, y), C = this._hyt || (this._hyt = [new THREE.Color(), new THREE.Color(), new THREE.Color()]), s = 0, i, k;
    for (i = 0; i < 3; i++) C[i].setRGB(0, 0, 0);
    for (k in this.HYT) { var v = w[k] || 0; if (!(v > 0)) continue; s += v; for (i = 0; i < 3; i++) { var c = Models.color(this.HYT[k][i]); C[i].r += c.r * v; C[i].g += c.g * v; C[i].b += c.b * v; } }
    if (s > 0) for (i = 0; i < 3; i++) C[i].multiplyScalar(1 / s);
    return C;
  };

  X.hySync = function (V) {
    var P = this.hyb, H = Forest.hy, t = Game.time, p = Game.player, W = V.markCol('#ffffff'), q;
    if (!P) return;
    this.dcSync(V);
    if (!H) return;
    var K = Forest.K.hybrid, e = H.e, dt = Math.min(0.05, Math.max(0, t - (H.vt === undefined ? t : H.vt))), G = H.G, i, L, k, s, j;
    H.vt = t;
    var gone = H.st === 2 ? Math.min(1, H.die / K.fall) : 0, rise = H.s === 'rise' ? Math.min(1, 1 - Math.max(0, e.riseT) / 2.4) : 1;
    var y0 = -(1 - (1 - (1 - rise) * (1 - rise))) * 330 * G - gone * gone * 300 * G, C = H.tc && Math.abs(H.tx - e.x) + Math.abs(H.ty - e.y) < 40 ? H.tc : null;
    if (!C) { C = this.hyTint(e.x, e.y); H.tc = C; H.tx = e.x; H.ty = e.y; }
    var cz = V.camera.position.z - V.off.z;
    this.hyU.hP.value.set(p.x, p.y);
    this.hyU.hB.value.set(e.x, 260 * G, U.clamp((e.y - cz + 40) / 190, 0, 1) * (1 - H.fk));
    P.lit.emissive.setScalar(e.flash > 0 ? (H.s === 'down' ? 0.16 : 0.035) : 0);

    for (i = 0; i < H.roots.length; i++) {
      var r = H.roots[i], g = U.clamp(H.up * (1 + r.d) - r.d, 0, 1);
      if (g <= 0 || U.dist2(r.x, r.y, V.camera.position.x, cz) > 1.7e6) continue;
      g = 1 - (1 - g) * (1 - g);
      q = P.root[r.f].putR(r.x, -(1 - g) * 90, r.y, 0, -(r.a + HALF) + r.r * 0.4, 0, r.s * (0.7 + 0.3 * g));
      P.root[r.f].tint(q, C[0], 1);
    }
    this.hyFx(V, H, P, C, t);

    var tx = 0, ty = 0, A = H.act, rear = 0, a = H.a;
    if (H.s === 'walk') for (i = 0; i < 4; i++) if (H.legs[i].cut) { var la = a + Forest.HYA[i]; tx += Math.cos(la) * 0.17; ty += Math.sin(la) * 0.17; }
    H.lx += (tx - H.lx) * Math.min(1, dt * 5); H.ly += (ty - H.ly) * Math.min(1, dt * 5);
    if (A && A.k === 'stv') { k = A.t / K.stv.tell; rear = k < 1 ? (k < 0.82 ? Math.sin(k / 0.82 * HALF) : 1 - 1.35 * (k - 0.82) / 0.18) : -0.35 * Math.max(0, 1 - (A.t - K.stv.tell) / 0.6); }
    var sway = H.s === 'walk' ? Math.sin(t * 2.6) * 0.02 : 0, th = 1.24 * H.fk + 0.42 * rear + (H.s === 'fall' ? Math.sin(t * 60) * 0.01 : 0);
    var Q = this._hq || (this._hq = { q: new THREE.Quaternion(), l: new THREE.Quaternion(), y: new THREE.Quaternion(), z: new THREE.Quaternion(), ax: new THREE.Vector3(), p: new THREE.Vector3(), s: new THREE.Vector3(), m: new THREE.Matrix4(), v: new THREE.Vector3(), Y: new THREE.Vector3(0, 1, 0), Z: new THREE.Vector3(0, 0, 1) });
    var lm = Math.sqrt(H.lx * H.lx + H.ly * H.ly);
    if (lm > 0.001) Q.l.setFromAxisAngle(Q.ax.set(H.ly / lm, 0, -H.lx / lm), Math.min(0.3, lm)); else Q.l.identity();
    Q.y.setFromAxisAngle(Q.Y, -a); Q.z.setFromAxisAngle(Q.Z, th + sway);
    Q.q.copy(Q.l).multiply(Q.y).multiply(Q.z);
    var off = 126 * G * H.fk, bob = H.s === 'walk' ? Math.sin(t * 5.2) * 1.6 * G - 12 * lm * G : 0;
    Q.p.set(e.x + Math.cos(a) * off, y0 + bob + 24 * G * H.fk - 8 * G * Math.max(0, -rear), e.y + Math.sin(a) * off + 56 * G * H.fk);
    Q.s.set(G, 0.9 * G, G);
    Q.m.compose(Q.p, Q.q, Q.s);
    var at = function (x, y, z) { return Q.v.set(x, y, z).applyMatrix4(Q.m); };
    P.bark.tint(P.bark.putM(Q.m), C[0], 1); P.mach.tint(P.mach.putM(Q.m), W, 1);
    var down = H.s === 'down', opn = H.fk > 0.5 ? 1 : 0, hot = down ? 1.15 + 0.2 * Math.sin(t * 9) : 0.7 + 0.12 * Math.sin(t * 3);
    H.op = (H.op || 0) + ((down ? 1 : 0) - (H.op || 0)) * Math.min(1, dt * 9);
    P.machG.tint(0, W, gone ? Math.max(0.12, 1 - gone * 3) : hot);
    var ml = Q.ml || (Q.ml = new THREE.Matrix4()), mr = Q.mr || (Q.mr = new THREE.Matrix4());
    for (s = 0; s < 2; s++) { mr.makeRotationX(s ? Math.PI : 0).setPosition(57 + 4 * H.op, 152.8 + (s ? 1 : -1) * (3 + 40 * H.op), 0); ml.multiplyMatrices(Q.m, mr); P.lid.tint(P.lid.putM(ml), W, 1); }
    at(-5, 224, 0); var nx = Q.v.x, ny = Q.v.y, nz = Q.v.z, cw = 0.16 * Math.sin(a);
    H.cs = (H.cs || 0) + ((e.vx || 0) * 0.0011 - (H.cs || 0)) * Math.min(1, dt * 3);
    Q.y.setFromAxisAngle(Q.Y, a - cw); Q.z.setFromAxisAngle(Q.Z, H.cs + Math.sin(t * 1.7) * 0.022);
    Q.q.multiply(Q.y).multiply(Q.z);
    Q.p.set(nx, ny, nz); Q.s.y = 0.74 * G; ml.compose(Q.p, Q.q, Q.s);
    P.bough.tint(P.bough.putM(ml), C[0], 1); P.leaf[0].tint(P.leaf[0].putM(ml), C[1], 1); P.leaf[1].tint(P.leaf[1].putM(ml), C[2], 1);

    for (i = 0; i < H.legs.length; i++) {
      L = H.legs[i];
      var ha = Forest.HYA[i], hx = Math.cos(ha) * 40, hz = Math.sin(ha) * 40;
      at(hx, 86, hz); var x0 = Q.v.x, h0 = Q.v.y, z0 = Q.v.z;
      if (L.cut || !L.e) { if (H.fk < 0.4 && !gone) { at(hx * 1.75, 80, hz * 1.75); q = P.seg.putSeg(x0, h0, z0, Q.v.x, Q.v.y, Q.v.z, 21 * G, 21 * G); P.seg.tint(q, C[0], 0.9); } continue; }
      if (L.k <= 0) continue;
      var lk = L.k, fx = U.lerp(e.x, L.x, 0.35 + 0.65 * lk), fz = U.lerp(e.y, L.y, 0.35 + 0.65 * lk), fh = L.h;
      if (rear > 0 && i < 2) { fh = 120 * G * rear; fx = U.lerp(fx, e.x + Math.cos(a + ha * 0.7) * 150 * G, rear); fz = U.lerp(fz, e.y + Math.sin(a + ha * 0.7) * 150 * G, rear); }
      this.hyLeg(V, P, C, x0, h0, z0, fx, fh + Math.min(0, y0 + 60 * (1 - rise)), fz, G, lk, L.e.flash > 0, L.e.inv, L.hot > 0);
      if (fh < 30) { q = V.shadows.put(fx, 0.8, fz, 0, 54 * G, 1, 54 * G); V.shadows.disc(q, V.markCol('#0c120e'), 0, 0.8, 1, 0.42 * lk); }
    }
    this.hyArm(V, H, P, W, at, A, dt, t);
    this.hyDomeS(V, H, P, at, t);
    if (gone < 0.6) { q = V.shadows.put(e.x, 0.7, e.y, 0, 100 * G, 1, 100 * G); V.shadows.disc(q, V.markCol('#0c120e'), 0, 0.7, 1, 0.42 * rise); }
    at(60, 152.8, 0);
    if (!gone) V.halo(Q.v.x, Q.v.y, Q.v.z, (down ? 92 : 40) * G * (1 + 0.08 * Math.sin(t * 8)), V.markCol(K.core), (down ? 0.85 : 0.4) * rise);
    if (down) {
      var gd = V.markCol(K.gold), pr = (t * 0.9) % 1, R0 = e.r + 58 * G;
      q = V.rings.put(e.x, 2, e.y, 0, R0 + 5, 1, R0 + 5); V.rings.disc(q, gd, 8 / R0, 0, 0, 0.95);
      q = V.rings.put(e.x, 2, e.y, 0, R0 + 60 * (1 - pr), 1, R0 + 60 * (1 - pr)); V.rings.disc(q, gd, 0.05, 0, 0, 0.7 * pr);
      if (H.c < 2) { var fr = U.clamp(e.openT / K.down, 0, 1), n = Math.ceil(26 * fr); for (j = 0; j < n; j++) { var b0 = -HALF + j / 26 * TAU, b1 = b0 + TAU / 26; q = V.lines.line(e.x + Math.cos(b0) * (R0 + 14), e.y + Math.sin(b0) * (R0 + 14), e.x + Math.cos(b1) * (R0 + 14), e.y + Math.sin(b1) * (R0 + 14), 9, 2.4); V.lines.strip(q, V.markCol(K.core), 20, 0, 0, 0.95); } }
    }
  };
  X.hyDomeS = function (V, H, P, at, t) {
    var K = Forest.K.hybrid, D = K.dome, E = H.e, z = H.dz, u = this.hyDu, i, q, r, k;
    if (H.dn || z) {
      var R = z ? z.R : H.dR, x = z ? z.x : E.x, y = z ? z.y : E.y, f = z ? z.t / D.off : 0, hot = z ? 0 : U.clamp((H.dT - 1.2) / (D.out - 1.2), 0, 1), al = z ? 1 - f : H.dk;
      u.uT.value = t; u.uK.value = z ? 1 : H.dk; u.uF.value = f; u.uHot.value = hot; u.uA.value = 0.35 + 0.6 * (this.wC ? this.wC.winter : 0);
      for (i = 0; i < 6; i++) { r = H.rip[i]; if (r) u.uR.value[i].set(Math.cos(r.a) * 0.988, 0.155, Math.sin(r.a) * 0.988, r.t); else u.uR.value[i].w = 9; }
      P.dome.put(x, 0, y, 0, R, R * D.h, R);
      var c = this.hyC || (this.hyC = new THREE.Color()); c.copy(V.markCol(hot < 0.5 ? K.core : '#ffb02e')).lerp(V.markCol(hot < 0.5 ? '#ffb02e' : K.c), hot < 0.5 ? hot * 2 : hot * 2 - 1);
      q = V.rings.put(x, 1.5, y, 0, R + 5, 1, R + 5); V.rings.disc(q, V.markCol('#0f2622'), 14 / R, 0, 0, 0.4 * al);
      q = V.rings.put(x, 1.8, y, 0, R + 2, 1, R + 2); V.rings.disc(q, c, 6 / R, 0, 0, (0.8 + 0.2 * hot) * al);
    }
    k = 1 - (t - H.zf) / 0.18;
    if (k > 0) { q = at(104, 204, -67); V.halo(q.x, q.y, q.z, 95 * H.G * k, V.markCol(K.gold), k); }
    for (i = 0; i < H.zs.length; i++) {
      q = H.zs[i];
      if (q.t < 0) continue;
      k = q.t / D.tell; r = Math.max(0, k - 0.1);
      var px = U.lerp(q.x0, q.x, k), py = U.lerp(q.y0, q.y, k), ph = 8 + (q.z0 - 8) * (1 - k) + 480 * k * (1 - k), o = V.strips.putSeg(U.lerp(q.x0, q.x, r), 8 + (q.z0 - 8) * (1 - r) + 480 * r * (1 - r), U.lerp(q.y0, q.y, r), px, ph, py, 9);
      V.strips.strip(o, V.markCol('#ff9a4a'), 60, 0, 1, 0.8);
      o = V.motes.put(px, ph, py, t * 9 + i, 13, 11, 13); V.motes.tint(o, V.markCol('#2b2018'), 1);
      V.halo(px, ph, py, 36, V.markCol('#ff9a4a'), 0.85);
      o = V.shadows.put(px, 1, py, 0, 16, 1, 16); V.shadows.disc(o, V.markCol('#0c120e'), 0, 0.6, 1, 0.5);
    }
  };
  X.hyLeg = function (V, P, C, x0, h0, z0, x1, h1, z1, G, k, fl, inv, hot) {
    var kx = x0 + (x1 - x0) * 0.56, kz = z0 + (z1 - z0) * 0.56, kh = Math.max(h0, h1 + 60 * G) + 30 * G * k, w = G * (0.35 + 0.65 * k), b = fl ? 1.9 : 1, q, W = V.markCol('#ffffff');
    if (Math.abs(x1 - kx) + Math.abs(z1 - kz) < 1) x1 += 1;
    var ah = h1 + 34 * G * k, mx = U.lerp(kx, x1, 0.45), mz = U.lerp(kz, z1, 0.45), mh = U.lerp(kh, ah, 0.45), m2 = 0.62, ex = U.lerp(kx, x1, m2), ez = U.lerp(kz, z1, m2), eh = U.lerp(kh, ah, m2);
    q = P.seg.putSeg(x0, h0, z0, kx, kh, kz, 25 * w, 25 * w); P.seg.tint(q, C[0], b);
    q = P.seg.putSeg(kx, kh, kz, x1, ah, z1, 20 * w, 20 * w); P.seg.tint(q, C[0], b * 0.96);
    q = P.band.putSeg(mx, mh, mz, ex, eh, ez, 20.5 * w, 20.5 * w); P.band.tint(q, W, b); P.bandG.tint(q, W, inv ? 0.35 : (hot ? 1.3 : 0.95));
    q = P.foot.putR(x1, h1, z1, 0, x0 * 0.01, 0, 25 * w); P.foot.tint(q, C[0], b);
  };
  X.hyArm = function (V, H, P, W, at, A, dt, t) {
    var K = Forest.K.hybrid, G = H.G, e = H.e, m = H.arm || (H.arm = { z: 0.6, r: 130, h: 70, c: 0, s: 1 }), z = 0.62 + Math.sin(t * 1.1) * 0.05, r = 134, h = 66 + Math.sin(t * 1.6) * 8, c = 0, sp = 5, dir = 1;
    if (H.s === 'dead' || H.s === 'down' || H.s === 'fall') { z = 1.15; r = 128; h = 14; sp = 6; }
    else if (A && A.k === 'kov') {
      var N = K.kov, q = A.t / A.T; dir = A.dir; r = A.r / G;
      if (q < 1) { z = -dir * (N.da / 2 + 0.3 * q); h = 40 + 74 * Math.sin(Math.min(1, q * 1.3) * HALF); c = 0; sp = 9; if (q > 0.88) h *= (1 - q) / 0.12; }
      else { q = Math.min(1, (A.t - A.T) / N.t); z = dir * (q - 0.5) * N.da; h = 20; c = 1; sp = 60; }
    } else if (A && A.k === 'stv') { z = 0.8; r = 150; h = A.t < K.stv.tell ? 190 : 40; sp = 7; }
    var kk = Math.min(1, dt * sp);
    m.z += (z - m.z) * kk; m.r += (r - m.r) * kk; m.h += (h - m.h) * kk; m.c += (c - m.c) * Math.min(1, dt * 14); m.s = dir;
    var a = H.a + m.z, v = at(14, 182, 66), sx = v.x, sy = v.y, sz = v.z, wx = e.x + Math.cos(a) * m.r * G, wy = m.h * G + 26 * G, wz = e.y + Math.sin(a) * m.r * G;
    if (H.s === 'rise' || H.s === 'dead') wy = Math.min(wy, sy + 20 * G);
    var l1 = 122 * G, l2 = 112 * G, dx = wx - sx, dy = wy - sy, dz = wz - sz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, lim = (l1 + l2) * 0.985;
    dx /= d; dy /= d; dz /= d;
    if (d > lim) { d = lim; wx = sx + dx * d; wy = sy + dy * d; wz = sz + dz * d; }
    var a1 = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a1 * a1)), ul = Math.sqrt(Math.max(1e-4, 1 - dy * dy)), ex = sx + dx * a1 - dx * dy / ul * hh, ey = sy + dy * a1 + ul * hh, ez = sz + dz * a1 - dz * dy / ul * hh, q2;
    q2 = P.beam.putSeg(sx, sy, sz, ex, ey, ez, 22 * G, 27 * G); P.beam.tint(q2, W, 1);
    q2 = P.beam.putSeg(ex, ey, ez, wx, wy, wz, 17 * G, 21 * G); P.beam.tint(q2, W, 1);
    var yaw = -(a + (0.15 + (HALF - 0.15) * m.c) * m.s);
    q2 = P.joint.putR(ex, ey, ez, 0, -a, 0, 13 * G); P.joint.tint(q2, W, 1);
    q2 = P.joint.putR(wx, wy, wz, 0, -a, 0, 9 * G); P.joint.tint(q2, W, 1);
    q2 = P.bucket.putR(wx + Math.cos(-yaw) * 10 * G, wy - 26 * G, wz + Math.sin(-yaw) * 10 * G, 0, yaw, -0.35 + 0.3 * m.c, 34 * G); P.bucket.tint(q2, W, 1);
    if (A && A.k === 'kov' && A.t > A.T && A.t < A.T + K.kov.t + 0.18) {
      var N2 = K.kov, f = Math.min(1, (A.t - A.T) / N2.t), fd = A.t < A.T + N2.t ? 1 : 1 - (A.t - A.T - N2.t) / 0.18, n = Math.ceil(12 * f), j;
      for (j = 0; j < n; j++) { var b0 = A.a + A.dir * (j / 12 - 0.5) * N2.da, b1 = b0 + A.dir * N2.da / 12; q2 = V.strips.line(A.x + Math.cos(b0) * A.r, A.y + Math.sin(b0) * A.r, A.x + Math.cos(b1) * A.r, A.y + Math.sin(b1) * A.r, N2.w * G * 0.8 * (0.4 + 0.6 * j / 12), 8); V.strips.strip(q2, V.markCol('#ffb41e'), 30, 0, 1, 0.75 * fd * (j + 3) / 15); }
    }
  };
  X.hyFx = function (V, H, P, C, t) {
    var K = Forest.K.hybrid, i, j, q, k, so = V.markCol('#e8c890'), dk = V.markCol('#241a12'), rd = V.markCol(K.c), W = V.markCol('#ffffff');
    for (i = 0; i < H.wv.length; i++) {
      var w = H.wv[i], al = Math.min(1, (1 - (w.r - w.r0) / (w.max - w.r0)) * 2.4);
      if (w.ha > 3.1) {
        q = V.rings.put(w.x, 1.9, w.y, 0, w.r + w.band / 2, 1, w.r + w.band / 2); V.rings.disc(q, rd, Math.min(0.9, w.band / (w.r + w.band / 2)), 0, 0, 0.6 * al);
        q = V.shockwalls.put(w.x, 0, w.y, 0, w.r, 24, w.r); V.shockwalls.wall(q, so, 0.6 * al);
        continue;
      }
      var n = Math.max(8, Math.ceil(w.r * w.ha / 26)), st = 2 * w.ha / n;
      for (j = 0; j < n; j++) {
        var a0 = w.a - w.ha + j * st, a1 = a0 + st, ax = w.x + Math.cos(a0) * w.r, ay = w.y + Math.sin(a0) * w.r;
        q = V.lines.line(ax, ay, w.x + Math.cos(a1) * w.r, w.y + Math.sin(a1) * w.r, w.band, 2); V.lines.strip(q, rd, st * w.r, 0, 0, 0.62 * al);
        q = V.strips.line(ax, ay, w.x + Math.cos(a1) * w.r, w.y + Math.sin(a1) * w.r, 7, 5); V.strips.strip(q, W, st * w.r, 0, 0, 0.8 * al);
        var hs = 9 + 7 * Math.abs(Math.sin(j * 2.7)), my = 10 + 12 * Math.abs(Math.sin(j * 1.9 + w.r * 0.05));
        q = V.motes.put(ax, my, ay, a0 + j, hs * 1.6, hs * 1.3, hs); V.motes.tint(q, V.markCol(j % 3 ? '#6b4a30' : '#9a7a52'), al);
      }
    }
    for (i = 0; i < H.sp.length; i++) {
      var s = H.sp[i], KR = K.kor, ca = Math.cos(s.a), sa = Math.sin(s.a);
      if (s.t < 0) {
        k = 1 + s.t / KR.tell;
        for (j = 0; j < 7; j++) { var u0 = (j + 0.5) / 7 * s.len * Math.min(1, k * 1.25), hb = 7 + 3 * Math.sin(j * 5 + t * 30); q = V.motes.put(s.x + ca * u0 + Math.sin(j * 7) * 9 * -sa, 1, s.y + sa * u0 + Math.sin(j * 7) * 9 * ca, j, hb * 2, hb, hb * 1.7); V.motes.tint(q, V.markCol('#6b4a30'), 1); }
        continue;
      }
      var front = s.len * Math.min(1, s.t / KR.t), out = Math.max(0, (s.t - KR.t - KR.stay) / 0.35);
      q = V.lines.line(s.x, s.y, s.x + ca * front, s.y + sa * front, s.w * 0.9, 1.6); V.lines.strip(q, dk, front, 0, 1, 0.7 * (1 - out));
      for (j = 0; j * 40 + 16 < front; j++) {
        var u1 = j * 40 + 16, ag = s.t - KR.t * u1 / s.len, rs = Math.min(1, ag / 0.1) * (1 - out), sd = Math.sin(j * 4.3 + s.s);
        if (rs <= 0) continue;
        q = P.spike.putR(s.x + ca * u1 - sa * sd * 8, -(1 - rs) * 66, s.y + sa * u1 + ca * sd * 8, 0, -s.a + sd * 0.7, 0, 0.82 + 0.28 * Math.abs(Math.sin(j * 3.1 + s.s))); P.spike.tint(q, C[0], 1.1);
      }
    }
    for (i = 0; i < H.pod.length; i++) {
      var o = H.pod[i]; k = Math.min(1, o.t / o.T); var px = U.lerp(o.x0, o.x, Math.min(1, k * 1.6)), py = U.lerp(o.y0, o.y, Math.min(1, k * 1.6)), ph = 16 + o.h * (1 - k * k);
      P.pod.tint(P.pod.putR(px, ph, py, 0, t * 5, 0.12 * Math.sin(t * 9 + i), 1.25), W, 1);
      V.halo(px, ph, py, 34, V.markCol(K.core), 0.6);
      q = V.shadows.put(px, 1, py, 0, 22, 1, 22); V.shadows.disc(q, V.markCol('#0c120e'), 0, 0.6, 1, 0.5);
    }
    for (i = 0; i < H.db.length; i++) {
      var b = H.db[i], f = Math.min(1, b.t / 0.42), tl = f * f * 1.45, sk = Math.max(0, (b.t - 0.75) / (b.T - 0.75)) * 46 * b.g, L = 92 * b.g, bx = b.x + Math.cos(b.a + 1.2) * L * Math.sin(tl), by = b.y + Math.sin(b.a + 1.2) * L * Math.sin(tl), bh = 18 * b.g + L * Math.cos(tl) - sk;
      q = P.seg.putSeg(b.x, 20 * b.g + b.h * (1 - f) - sk, b.y, bx, bh, by, 20 * b.g, 20 * b.g); P.seg.tint(q, C[0], 1);
      q = P.foot.putR(b.x, b.h * (1 - f) - sk, b.y, 0, b.a, tl * 0.5, 25 * b.g); P.foot.tint(q, C[0], 1);
    }
  };
  X.dcSync = function (V) {
    var D = Forest.dc, P = this.hyb, K = Forest.K.hybrid, q, j, t = Game.time;
    if (!D) return;
    var up = Math.min(1, D.t / 0.25), out = Math.min(1, (D.T - D.t) / 0.25), s = up * out, sh = D.hit > 0 ? Math.sin(t * 55) * 0.09 : 0, c = V.markCol(K.core), dk = V.markCol('#0f2622'), n = 30, m = Math.ceil(n * (1 - D.t / D.T)), R = 52;
    s = up < 1 ? up * (1.7 - 0.7 * up) : s;
    P.dc.tint(P.dc.putR(D.x, 0, D.y, sh, t * 0.25, sh * 0.7, 1.12 * s), V.markCol('#ffffff'), D.hit > 0.2 ? 1.35 : 1);
    q = V.shadows.put(D.x, 0.8, D.y, 0, 46, 1, 46); V.shadows.disc(q, V.markCol('#0c120e'), 0, 0.7, 1, 0.45);
    q = V.rings.put(D.x, 1.6, D.y, 0, R + 9, 1, R + 9); V.rings.disc(q, dk, 0.26, 0, 0, 0.75);
    for (j = 0; j < m; j++) { var a0 = -HALF + j / n * TAU, a1 = a0 + TAU / n * 0.82; q = V.lines.line(D.x + Math.cos(a0) * R, D.y + Math.sin(a0) * R, D.x + Math.cos(a1) * R, D.y + Math.sin(a1) * R, 9, 2.4); V.lines.strip(q, c, 10, 0, 0, 1); }
    var b = (D.t * 1.2) % 1, rr = 60 + 260 * b;
    V.halo(D.x + 2, 144 * s, D.y, 40 + 34 * (1 - b), c, 0.5 + 0.5 * (1 - b));
    q = V.rings.put(D.x, 1.8, D.y, 0, rr, 1, rr); V.rings.disc(q, c, 5 / rr, 0, 0, 0.55 * (1 - b) * out);
  };
})();

Forest.HY2 = { mix: ['#6b4c33', '#4f8f36'], spring: ['#57486e', '#2a9c86'], summer: ['#8f6f4c', '#a9983f'], autumn: ['#8a4f34', '#d8702c'], winter: ['#6f645e', '#dbe6f0'] };
Forest.drawHy = function (ctx, e) {
  var H = this.hy, TAU = Math.PI * 2, i, L, G, w, b = 'mix', k;
  if (!H || H.e !== e) return;
  G = H.G; w = this.bioAt(e.x, e.y);
  for (k in w) if (w[k] > (w[b] || 0)) b = k;
  var C = this.HY2[b], down = H.s === 'down' || H.s === 'fall', a = H.a, up = H.s === 'rise' ? 1 - Math.max(0, e.riseT) / 2.4 : 1;
  ctx.save();
  ctx.lineCap = 'round'; ctx.globalAlpha = up;
  for (i = 0; i < H.legs.length; i++) {
    L = H.legs[i];
    if (L.cut || !L.e || L.k <= 0) continue;
    ctx.strokeStyle = '#20170f'; ctx.lineWidth = 30 * G * L.k; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(L.x, L.y); ctx.stroke();
    ctx.strokeStyle = C[0]; ctx.lineWidth = 22 * G * L.k; ctx.stroke();
    var R = L.e.r * (1 + L.h / 260);
    ctx.fillStyle = '#20170f'; ctx.beginPath(); ctx.arc(L.x, L.y, R + 4, 0, TAU); ctx.fill();
    ctx.fillStyle = L.e.flash > 0 ? '#ffffff' : C[0]; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = L.e.inv ? '#4b6a66' : '#3ff2dc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(L.x, L.y, R * 0.6, 0, TAU); ctx.stroke();
    if (!L.e.inv) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(L.x - 28, L.y - R - 16, 56, 6); ctx.fillStyle = '#3ff2dc'; ctx.fillRect(L.x - 28, L.y - R - 16, 56 * Math.max(0, L.e.hp / L.e.maxHp), 6); }
  }
  var az = a + 0.62, ar = 134 * G, A = H.act;
  if (A && A.k === 'kov') { az = A.t < A.T ? A.a - A.dir * 1.3 : A.a + A.dir * (Math.min(1, (A.t - A.T) / this.K.hybrid.kov.t) - 0.5) * this.K.hybrid.kov.da; ar = A.r; }
  ctx.strokeStyle = '#24282b'; ctx.lineWidth = 18 * G; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a + 1.2) * 36 * G, e.y + Math.sin(a + 1.2) * 36 * G); ctx.lineTo(e.x + Math.cos(az) * ar, e.y + Math.sin(az) * ar); ctx.stroke();
  ctx.strokeStyle = '#ffb41e'; ctx.lineWidth = 12 * G; ctx.stroke();
  ctx.fillStyle = '#ffb41e'; ctx.beginPath(); ctx.arc(e.x + Math.cos(az) * ar, e.y + Math.sin(az) * ar, 17 * G, 0, TAU); ctx.fill();
  ctx.fillStyle = C[1]; ctx.globalAlpha = 0.55 * up;
  for (i = 0; i < 6; i++) { var q = down ? a + Math.PI + (i - 2.5) * 0.28 : i / 6 * TAU + 0.3, r = down ? 150 * G : 62 * G; ctx.beginPath(); ctx.arc(e.x + Math.cos(q) * r, e.y + Math.sin(q) * r, (34 + 6 * (i % 2)) * G, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = up;
  ctx.fillStyle = '#20170f'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, 0, TAU); ctx.fill();
  ctx.fillStyle = e.flash > 0 ? '#ffffff' : C[0]; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8fa19a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.78, 0, TAU); ctx.stroke();
  var cr = down ? e.r * 0.55 : e.r * 0.26, cx = down ? 0 : e.r * 0.6;
  ctx.fillStyle = '#3ff2dc'; ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * cx, e.y + Math.sin(a) * cx, cr, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * cx, e.y + Math.sin(a) * cx, cr * 0.5, 0, TAU); ctx.fill();
  if (H.s === 'down') { ctx.strokeStyle = this.K.hybrid.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 24, -Math.PI / 2, -Math.PI / 2 + TAU * (H.c < 2 ? U.clamp(e.openT / this.K.hybrid.down, 0, 1) : 1)); ctx.stroke(); }
  ctx.restore();
};
Forest.hyDraw = function (ctx) {
  var H = this.hy, D = this.dc, K = this.K.hybrid, TAU = Math.PI * 2, i, j;
  ctx.save();
  ctx.lineCap = 'round';
  if (D) {
    ctx.fillStyle = '#5a3f28'; ctx.beginPath(); ctx.arc(D.x, D.y, 14, 0, TAU); ctx.fill();
    ctx.fillStyle = D.hit > 0.2 ? '#b8ffc4' : '#46a85e';
    for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(D.x + Math.cos(i * 1.257) * 17, D.y + Math.sin(i * 1.257) * 17, 15, 0, TAU); ctx.fill(); }
    ctx.fillStyle = K.core; ctx.beginPath(); ctx.arc(D.x, D.y, 8 + 3 * Math.sin(D.t * 8), 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(15,38,34,.8)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(D.x, D.y, 50, 0, TAU); ctx.stroke();
    ctx.strokeStyle = K.core; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(D.x, D.y, 50, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - D.t / D.T)); ctx.stroke();
  }
  if (H) {
    for (i = 0; i < H.roots.length; i++) {
      var r = H.roots[i], g = U.clamp(H.up * (1 + r.d) - r.d, 0, 1);
      if (g <= 0) continue;
      var tx = -Math.sin(r.a), ty = Math.cos(r.a), nx = Math.cos(r.a), ny = Math.sin(r.a), L = 38 * r.s * g, b = (r.f ? 26 : -22) * g;
      ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 28 * g;
      ctx.beginPath(); ctx.moveTo(r.x - tx * L, r.y - ty * L); ctx.quadraticCurveTo(r.x + nx * b, r.y + ny * b, r.x + tx * L, r.y + ty * L); ctx.stroke();
      ctx.strokeStyle = r.f ? '#8a6547' : '#75543a'; ctx.lineWidth = 18 * g; ctx.stroke();
    }
    for (i = 0; i < H.sp.length; i++) {
      var s = H.sp[i], f = s.len * Math.min(1, s.t / K.kor.t);
      if (s.t < 0) continue;
      ctx.fillStyle = '#7a5a3a'; ctx.strokeStyle = '#20170f'; ctx.lineWidth = 3;
      for (j = 16; j < f; j += 40) { var x = s.x + Math.cos(s.a) * j, y = s.y + Math.sin(s.a) * j; ctx.beginPath(); ctx.moveTo(x + Math.cos(s.a) * 26, y + Math.sin(s.a) * 26); ctx.lineTo(x + Math.cos(s.a + 2.2) * 20, y + Math.sin(s.a + 2.2) * 20); ctx.lineTo(x + Math.cos(s.a - 2.2) * 20, y + Math.sin(s.a - 2.2) * 20); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    for (i = 0; i < H.wv.length; i++) {
      var w = H.wv[i], al = Math.min(1, (1 - (w.r - w.r0) / (w.max - w.r0)) * 2.4);
      ctx.globalAlpha = 0.7 * al; ctx.strokeStyle = K.c; ctx.lineWidth = w.band; ctx.lineCap = 'butt';
      ctx.beginPath(); if (w.ha > 3.1) ctx.arc(w.x, w.y, w.r, 0, TAU); else ctx.arc(w.x, w.y, w.r, w.a - w.ha, w.a + w.ha); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (H.dn || H.dz) this.hyDraw2(ctx, H);
    for (i = 0; i < H.pod.length; i++) { var o = H.pod[i], k = Math.min(1, o.t / o.T), q = Math.min(1, k * 1.6), ph = o.h * (1 - k * k) * 0.5; ctx.fillStyle = '#e9ecea'; ctx.beginPath(); ctx.arc(U.lerp(o.x0, o.x, q), U.lerp(o.y0, o.y, q) - ph, 11, 0, TAU); ctx.fill(); ctx.strokeStyle = K.core; ctx.lineWidth = 4; ctx.stroke(); }
  }
  ctx.restore();
};
Forest.hyDraw2 = function (ctx, H) {
  var K = this.K.hybrid, D = K.dome, z = H.dz, TAU = Math.PI * 2, x = z ? z.x : H.e.x, y = z ? z.y : H.e.y, f = z ? z.t / D.off : 0, R = (z ? z.R : H.dR * (0.4 + 0.6 * H.dk)) * (1 + 0.1 * f), al = z ? 1 - f : H.dk, hot = !z && H.dT > 1.2 && (H.dT > D.out - 1 || Math.sin(Game.time * 9) > 0), i, q, n = 48;
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.globalAlpha = 0.07 * al; ctx.fillStyle = K.core; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = hot ? K.c : K.core;
  ctx.globalAlpha = 0.9 * al; ctx.lineWidth = 5;
  ctx.beginPath();
  if (z) for (i = 0; i < n; i += 2) { q = i / n * TAU; ctx.moveTo(x + Math.cos(q) * R, y + Math.sin(q) * R); ctx.arc(x, y, R, q, q + TAU / n * (1.6 - 1.5 * f)); }
  else ctx.arc(x, y, R, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.35 * al; ctx.lineWidth = 3; ctx.beginPath();
  for (i = 0; i < n; i++) { q = i / n * TAU + Game.time * 0.03; var a1 = q + TAU / n / 2; ctx.moveTo(x + Math.cos(q) * R, y + Math.sin(q) * R); ctx.lineTo(x + Math.cos(q) * (R - 16), y + Math.sin(q) * (R - 16)); ctx.lineTo(x + Math.cos(a1) * (R - 25), y + Math.sin(a1) * (R - 25)); ctx.lineTo(x + Math.cos(q + TAU / n) * (R - 16), y + Math.sin(q + TAU / n) * (R - 16)); }
  ctx.stroke();
  ctx.strokeStyle = '#d8fffa';
  for (i = 0; i < H.rip.length && !z; i++) {
    q = H.rip[i]; var k = 1 - q.t / 0.9, w = 0.05 + q.t * 0.75;
    ctx.globalAlpha = 0.9 * k; ctx.lineWidth = 9 * k + 1;
    ctx.beginPath(); ctx.arc(x, y, R - 2, q.a - w - 0.07, q.a - w); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R - 2, q.a + w, q.a + w + 0.07); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(q.a) * R, y + Math.sin(q.a) * R, 8 + q.t * 90, q.a + Math.PI / 2, q.a - Math.PI / 2); ctx.stroke();
  }
  for (i = 0; i < H.zs.length; i++) {
    q = H.zs[i];
    if (q.t < 0) continue;
    var u = q.t / D.tell, px = U.lerp(q.x0, q.x, u), py = U.lerp(q.y0, q.y, u);
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(px, py, 7, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#2b2018'; ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py - (q.z0 * (1 - u) + 480 * u * (1 - u)) * 0.4, 8, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};
