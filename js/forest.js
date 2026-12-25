var Forest = {
  K: {
    cell: 3,
    river: 0.5,
    path: 0.62,
    rw: [44, 64],
    lake: [170, 250],
    glade: 0.55,
    gladeR: 240,
    belt: 2400,
    trunkR: [[42, 56], [54, 70], [70, 92], [70, 92]],
    lat: 240, jit: 70,
    dens: [0.7, 0.8, 0.85, 0.85],
    gap: 150,
    pathW: 80,
    low: [5, 6, 6, 6],
    wade: 0.6,
    clear: 360,
    probe: { orbit: 180, spin: 0.9, circle: [1.8, 2.8], hover: 52, dive: 0.7, tell: 0.4, gap: 0.22, reach: 30, chase: 1.8, hold: 0.3, mate: 0.7, alt: 64 },
    airMax: 6,
    courier: { alt: 92, hang: 30, pass: 1.4, tell: 1, w: 44, lead: 0.8, fall: 0.35, open: 1.2, dog: 0.5, r: 72, k: 1, away: [1.1, 1.6], loop: 320, spin: 0.7, cd: [3, 4.5], first: [0, 0], max: [1, 2, 2, 3], c: '#ffd23a' },
    spotter: { alt: 112, keep: 280, spin: 0.35, range: 520, lock: 2.5, dmg: 15, src: 520, cd: [2.5, 3.5], first: [1, 2], max: [1, 1, 2, 2], c: '#ff3b3b' },
    bayonet: { alt: 84, orbit: 240, spin: 0.8, chase: 1.6, circle: [1.4, 2.4], tell: 0.8, w: 34, lead: 0.3, over: 120, dive: 700, k: 1, stuck: 1.5, rise: 0.5, cd: [2.2, 3.2], first: [1, 2], max: [1, 2, 2, 2], c: '#ff4fa0' },
    airdrop: { alt: 132, hang: 80, near: [200, 280], spread: 0.9, tell: 1.5, r: 60, k: 0.8, bunker: 0.5, leave: 3, half: 0.5, drop: 0.45, first: [0, 0], max: [1, 1, 1, 2], c: '#eef4ff' },
    patrol: { n: 3, back: 120, side: 70, ring: 170, far: 330, rear: -0.25, front: 0.2, crouch: 0.5, leap: 160, leapT: 0.26, cd: [2.2, 3.2], k: 1.5, reach: 6, lead: 0.5, w: 24, c: '#ff8a3a' },
    bunker: { turn: 0.55, tur: 1.2, stop: 170, aim: 0.1, range: 540, tell: 1.1, w: 36, speed: 950, k: 1, blast: 34, cd: [2.4, 3.4], first: [1.5, 2.5], arc: 0.5, front: 0.3, rear: 1.6, max: [1, 2, 2, 2], c: '#ff9a2e' },
    howitzer: { keep: 430, near: 220, cd: [5, 6.5], first: [2, 3.5], n: 7, gap: 0.25, step: 80, at: 4, r: 55, tell: 0.9, arc: 200, k: 1, max: [1, 2, 2, 2], c: '#ff5a3a' },
    recon: { keep: 300, range: 470, tell: 0.7, n: 3, gap: 0.16, speed: 460, k: 1, len: 560, w: 8, show: 1.3, cd: [3.2, 4.4], first: [1.5, 3], ripple: 0.14, max: [2, 2, 3, 3], c: '#3fe8d8' },
    barrier: { r: 130, seek: 420, look: 0.5, near: 170, first: [0, 0], max: [1, 1, 2, 2], c: '#c77dff' },
    amphibian: { near: 110, far: 400, T: 0.9, h: 110, lead: 0.25, r: 110, k: 1, wet: 1.4, sit: 1, open: 1.5, cd: [2.2, 3.2], first: [1, 2], max: [2, 2, 3, 3], c: '#ffe04a' },
    pontoon: { n: 3, gap: 100, L: 80, tell: 0.8, roll: 300, rollMax: 760, rollK: 1, range: 560, ahead: 150, len: 240, d: 46, build: 1.5, life: 10, dam: 520, move: 40, cd: [3.5, 5], first: [1.5, 2.5], max: [1, 1, 2, 2], c: '#ffb02e', w: '#9fe0ff' },
    barricade: { turn: 0.9, keep: 170, reach: 560, len: 420, w: 70, tell: 1.2, fall: 0.35, fellK: 1, foeK: 2, life: 12, seg: 40, box: 50, d: 56, own: 380, back: 0.8, over: 260, cross: [0.9, 2.25],
      saw: 2.1, sawR: 150, sawTell: 0.7, sweep: 0.4, sawK: 0.8, stuck: 2.5, stuckK: 1.6, catchAt: 0.8, catchR: 0.45, catchCd: 5,
      rollTell: 0.6, roll: 380, rollMax: 1100, range: 640, rollL: 110, rollR: 22, rollK: 0.6,
      cd: [1.4, 2.0], cd2: [1.0, 1.5], fellCd: 3.4, sawCd: 2.6, rollCd: 2.6, c: '#ff5a3a', cr: '#ffb43a' },
    altitude: { z: 112, airMin: 40, orbit: 260, spin: 0.45, fly: 3.2, heat: 4, hot: 1.3, fallT: 0.55, down: 5, downK: 1.5, upT: 0.9, landT: 0.6, self: 25,
      cd: [1.5, 2.2], cd2: [1.2, 1.8], first: [1.2, 2],
      dive: { len: 700, w: 80, tell: 0.9, T: 0.5, k: 1, lead: 0.25, low: 22, range: 560 },
      fan: { n: 5, r: 45, tell: 1, spread: 0.3, k: 0.5, fly: 0.35, range: 560, min: 160 },
      claw: { r: 60, tell: 0.9, follow: 110, carry: 1, dist: 240, k: 0.9, low: 34, lift: 70, range: 480 },
      wing: { R: 170, tell: 0.8, gap: 0.45, k: 0.7 },
      c: '#ff4a3a', cf: '#7fe6ff', cc: '#ffd23a', cw: '#ff8a3a' },
    sluice: { R: 760, min: 4, cr: 105, step: 70, back: 380, fwd: 1150, stray: 520, first: 6, lvl: 14, lvl2: 10, trans: 2, pad: 170, bed: 20, stall: 0.15, float: [4, 6, 7],
      turn: 0.7, keep: 230, cover: 70, ahead: 420,
      wave: { tell: 1, band: 56, half: 320, sp: 300, len: 1100, k: 0.9, knock: 260, open: 3, openK: 1.6, gap2: 0.8, range: 1000 },
      jet: { tell: 0.8, T: 1.4, side: 2.1, fwd: 0.85, len: 620, w: 46, sweep: 0.5, sweep2: 0.8, k: 0.45, push: 170, range: 560 },
      gate: { half: 0.95, len: 2.6, dwell: 0.25, tell: 0.8, k: 1 },
      cd: [1.6, 2.3], cd2: [1.2, 1.8], waveCd: 7, jetCd: 3.5, gateCd: 4,
      c: '#3fa8ff', cw: '#e8fbff', cj: '#7fd0ff', cg: '#ff3b2a' },
    convoy: { out: 30, R0: 300, Rmin: 240, Rmax: 320, road: 58, look: 0.45, slow: 0.5, fast: 1.6, turn: 3, gap: 92, stray: 260, far: 560, farT: 3,
      share: [0.35, 0.25, 0.2, 0.2], r: [38, 34, 34, 34], catchUp: 150,
      ram: { tell: 0.9, len: 760, w: 90, sp: 620, k: 1.15, cd: 6.5, range: 650, min: 120, knock: 240 },
      rk: { n: 6, at: 3, step: 80, gap: 0.22, k: 0.7, cd: 5, first: 2.5, range: 780 },
      dome: { k: 0.4 }, fix: { rate: 0.015 }, side: { k: 0.6, cd: 1, push: 200 }, open: { T: 2, k: 1.4 },
      last: { n: 3, tell: 0.9, tell2: 0.55, len: 700, sp: 720, w: 84, k: 0.9, cd: 5, range: 700 },
      cd: [1.2, 1.8], wreck: 4,
      c: '#ff4a3a', cs: '#c77dff', cf: '#6dff8a', cy: '#ffcf3a', cRoad: '#7a6648' },
    base: { p: [0, 0.35, 0.6, 0.6], max: 2, at: [0.15, 0.8, 0.15, 0.06], edge: 60, pad: 40, gap: 80, R: [0, 170, 190, 215], clr: 1.3, lab: [0, 0.25, 0.5, 0.75], wake: 70,
            lead: 1.3, labLead: 0.35, tierHp: 0.3, dogs: [0, 2, 3, 3], guards: 3, guardEvery: 3, guardsMax: 4, guardHp: 0.2,
            scrap: 1.5, buff: [0, 1, 1, 2], two: [0, 0, 0.1, 0.2], labScrap: 0.35, co: '#ff9a3a', ct: '#3ff2dc' }
  },
  cells: {},
  nCells: 0,

  reset: function () {
    this.cells = {}; this.nCells = 0; this.shots.length = 0; this.air.length = 0; this.aa = 0; this.nets.length = 0; this.pops.length = 0;
    this.q.length = 0; this.rk.length = 0; this.sh.length = 0; this.broken = {}; for (var nk in this.n) this.n[nk] = 0; this.lx = null; this.hd = 0; this.vx = this.vy = 0; this.domes.length = 0;
    this.logs.length = 0; this.rolls.length = 0; this.felled = {}; this.pk.length = 0; this.fea.length = 0;
    this.bst = { spawn: 0, wake: 0, clear: 0, open: 0, cards: 0, two: 0 };
    this.sl = null; this.waves.length = 0; this.jets.length = 0;
    this.kon = null; this.wrecks.length = 0; this.eq.length = 0; this.wag = null; this.konRoad = null; this.tpClean(); this.mnClean(); this.skClean(); this.hyClean(); this.alClean(); this.moClean();
    this.bioRot = World.forest ? Math.random() * 4 : 0;
    var V = window.View3D; if (World.forest && V && V.decoCache) { V.decoCache = {}; V.decoKey = null; }
  },
  belt: function (x, y) { return Math.min(3, Math.floor(Math.sqrt(x * x + y * y) / this.K.belt)); },

  edge: function (gx, gy, east, salt, p) {
    var r = World.rng(gx * 2 + (east ? 1 : 0) + salt * 101, gy * 3 - salt * 57);
    if (r() >= p) return null;
    var S = this.K.cell * World.block, t = 0.22 + 0.56 * r();
    return east ? { x: (gx + 1) * S, y: (gy + t) * S } : { x: (gx + t) * S, y: (gy + 1) * S };
  },
  cellDef: function (gx, gy) {
    var key = gx + ':' + gy, d = this.cells[key];
    if (d) return d;
    d = this.cells[key] = this.netCell(gx, gy);
    if (++this.nCells > 400) { this.cells = {}; this.nCells = 1; this.cells[key] = d; this.waters = {}; }
    return d;
  },

  raw: function (i, j) {
    var K = this.K, S = K.lat, r = World.rng(i * 3 + 17, j * 5 - 23);
    var x = (i + 0.5) * S + (r() - 0.5) * 2 * K.jit, y = (j + 0.5) * S + (r() - 0.5) * 2 * K.jit;
    var belt = this.belt(x, y), RR = K.trunkR[belt], R = RR[0] + r() * (RR[1] - RR[0]);
    var o = { x: x, y: y, R: R, form: Math.floor(r() * 3), a: r() * 6.28, pr: r(), on: r() < K.dens[belt] };
    if (o.on && x * x + y * y < (K.clear + R + 60) * (K.clear + R + 60)) o.on = false;
    if (o.on) {
      var cx = Math.floor(x / World.block), cy = Math.floor(y / World.block), A = this.around(cx, cy), k, q;
      for (k = 0; k < A.length && o.on; k++) {
        if (this.wetIn(A[k].pools, x, y, R * 1.3 + 16)) o.on = false;
        for (q = 0; q < A[k].paths.length && o.on; q++) if (this.pathD2(A[k].paths[q], x, y) < (K.pathW + R * 0.9) * (K.pathW + R * 0.9)) o.on = false;
        var g = A[k].glade;
        if (g && U.dist2(x, y, g.x, g.y) < (g.r + R) * (g.r + R)) o.on = false;
        if (o.on && (g = this.hiveOf(A[k])) && U.dist2(x, y, g.x, g.y) < (g.r + R) * (g.r + R)) o.on = false;
        if (o.on && this.inBase(this.basesOf(A[k]), x, y, R)) o.on = false;
      }
    }
    return o;
  },
  trunkAt: function (i, j) {
    var o = this.raw(i, j);
    if (!o.on) return null;
    for (var di = -1; di <= 1; di++) for (var dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue;
      var n = this.raw(i + di, j + dj), need = (o.R + n.R) * 0.9 + this.K.gap;
      if (n.on && n.pr > o.pr && U.dist2(o.x, o.y, n.x, n.y) < need * need) return null;
    }
    o.form = this.formBio(o.x, o.y, o.form);
    return o;
  },

  wetIn: function (L, x, y, pad) {
    for (var i = 0; i < L.length; i++) {
      var q = L[i], rr = q.r + pad, dx = x - q.x, dy = y - q.y;
      if (dx * dx + dy * dy < rr * rr) return true;
    }
    return false;
  },
  pathD2: function (pts, x, y) {
    var best = 1e12;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], ex = b.x - a.x, ey = b.y - a.y, l2 = ex * ex + ey * ey || 1;
      var t = Math.max(0, Math.min(1, ((x - a.x) * ex + (y - a.y) * ey) / l2)), qx = a.x + ex * t - x, qy = a.y + ey * t - y;
      var d2 = qx * qx + qy * qy;
      if (d2 < best) best = d2;
    }
    return best;
  },

  around: function (cx, cy) {
    var C = this.K.cell, gx = Math.floor(cx / C), gy = Math.floor(cy / C), o = [];
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) o.push(this.cellDef(gx + i, gy + j));
    return o;
  },

  fill: function (c, cx, cy) {
    var K = this.K, b = World.block, ox = cx * b, oy = cy * b, i, j, n;
    var r = World.rng(cx * 7 - 191, cy * 11 + 433);
    var A = this.around(cx, cy), wet = [], paths = [], glades = [];
    c.pools = []; c.bridges = []; wet.br = [];
    for (i = 0; i < A.length; i++) {
      var P = A[i].pools, br = A[i].bridges;
      for (j = 0; j < br.length; j++) { q = br[j]; if (q.x > ox - 260 && q.x < ox + b + 260 && q.y > oy - 260 && q.y < oy + b + 260) wet.br.push(q); if (q.x >= ox && q.x < ox + b && q.y >= oy && q.y < oy + b) c.bridges.push(q); }
      for (j = 0; j < P.length; j++) {
        var q = P[j];
        if (q.x + q.r > ox - 40 && q.x - q.r < ox + b + 40 && q.y + q.r > oy - 40 && q.y - q.r < oy + b + 40) wet.push(q);
        if (q.x >= ox && q.x < ox + b && q.y >= oy && q.y < oy + b) c.pools.push(q);
      }
      for (j = 0; j < A[i].paths.length; j++) paths.push(A[i].paths[j]);
      if (A[i].glade) glades.push(A[i].glade);
      if (q = this.hiveOf(A[i])) glades.push(q);
    }
    c.paths = paths; c.glades = glades; c.wet = wet;
    var bz = c.bases = [];
    for (i = 0; i < A.length; i++) { var B9 = this.basesOf(A[i]); for (j = 0; j < B9.length; j++) if (bz.indexOf(B9[j]) < 0) bz.push(B9[j]); }
    var mx = ox + b / 2, my = oy + b / 2, belt = this.belt(mx, my), RR = K.trunkR[belt];
    var start = function (x, y, pad) { return x * x + y * y < (K.clear + pad) * (K.clear + pad); };
    var onPath = function (x, y, pad) {
      for (var k = 0; k < paths.length; k++) if (Forest.pathD2(paths[k], x, y) < (K.pathW + pad) * (K.pathW + pad)) return true;
      return false;
    };
    var inGlade = function (x, y, pad) {
      for (var k = 0; k < glades.length; k++) { var g = glades[k]; if (U.dist2(x, y, g.x, g.y) < (g.r + pad) * (g.r + pad)) return true; }
      return false;
    };
    var S = K.lat, i0 = Math.floor((ox - K.jit) / S - 0.5), i1 = Math.ceil((ox + b + K.jit) / S - 0.5), j0 = Math.floor((oy - K.jit) / S - 0.5), j1 = Math.ceil((oy + b + K.jit) / S - 0.5);
    for (var li = i0; li <= i1; li++) for (var lj = j0; lj <= j1; lj++) {
      var t = this.trunkAt(li, lj);
      if (!t || t.x < ox || t.x >= ox + b || t.y < oy || t.y >= oy + b) continue;
      var s = t.R * 1.75;
      var fz = this.felled[Math.round(t.x) + ':' + Math.round(t.y)]; if (fz === 2) continue;
      c.walls.push(fz ? this.stumpOf(t.x, t.y, t.R, t.a) : { x: t.x - s / 2, y: t.y - s / 2, w: s, h: s, kind: 'trunk', inst: true, tx: t.x, ty: t.y, R: t.R, form: t.form, a: t.a, rw: this.barkOf(t.x, t.y, t.R, t.form, t.a) });
    }
    n = K.low[belt];
    for (i = 0; i < n; i++) {
      var kind = r() < 0.55 ? 'stone' : 'log', lw, lh, hz = r() < 0.5;
      if (kind === 'stone') { lw = 44 + r() * 40; lh = lw * (0.7 + r() * 0.3); }
      else { lw = 140 + r() * 90; lh = 30 + r() * 8; }
      var ww = hz ? lw : lh, wh = hz ? lh : lw;
      var x2 = ox + 50 + r() * (b - ww - 100), y2 = oy + 50 + r() * (b - wh - 100), cx2 = x2 + ww / 2, cy2 = y2 + wh / 2, rad = Math.max(ww, wh) / 2;
      if (start(cx2, cy2, rad + 40) || this.wetIn(wet, cx2, cy2, rad * 0.8) || onPath(cx2, cy2, rad * 0.5) || inGlade(cx2, cy2, rad) || this.inBase(bz, cx2, cy2, rad)) continue;
      var free = true;
      for (j = 0; j < c.walls.length && free; j++) {
        var v = c.walls[j], gp = v.kind === 'trunk' ? 110 : 70;
        if (x2 < v.x + v.w + gp && x2 + ww > v.x - gp && y2 < v.y + v.h + gp && y2 + wh > v.y - gp) free = false;
      }
      if (!free) continue;
      var sd = Math.floor(r() * 1000);
      if (!this.broken[Math.round(x2) + ':' + Math.round(y2)]) c.walls.push({ x: x2, y: y2, w: ww, h: wh, kind: kind, inst: true, low: true, a: hz ? 0 : Math.PI / 2, seed: sd });
    }
    for (i = 0; i < glades.length; i++) {
      var gd = glades[i];
      if (gd.hv) continue;
      if (gd.x >= ox && gd.x < ox + b && gd.y >= oy && gd.y < oy + b) {
        var sr = 34;
        var sa = r() * 6.28;
        if (!this.broken[Math.round(gd.x - sr) + ':' + Math.round(gd.y - sr)]) c.walls.push({ x: gd.x - sr, y: gd.y - sr, w: sr * 2, h: sr * 2, kind: 'stump', inst: true, low: true, a: sa, rw: this.stumpRw(gd.x, gd.y, sr) });
      }
    }
    if (c.walls.length && r() < 0.6) {
      var base = c.walls[Math.floor(r() * c.walls.length)], side = r() < 0.5 ? -1 : 1;
      var kx = base.x + base.w / 2 + side * (base.kind === 'trunk' ? base.rw.m + 18 : base.w / 2 + 28), ky = base.y + base.h / 2 + (r() - 0.5) * base.h * 0.6;
      if (!World.inWalls(c.walls, kx, ky, 16) && !this.wetIn(wet, kx, ky, 20)) c.crates.push({ x: kx, y: ky, r: 15, hp: 40, dead: false, hit: 0 });
    }
    if (r() < 0.35) {
      var bx = ox + 60 + r() * (b - 120), by = oy + 60 + r() * (b - 120);
      if (!World.inWalls(c.walls, bx, by, 24) && !this.wetIn(wet, bx, by, 24) && !start(bx, by, 0)) {
        c.crates.push({ x: bx, y: by, r: 11, hp: 12, dead: false, hit: 0, ex: true });
        if (r() < 0.4 && !World.inWalls(c.walls, bx + 22, by + 8, 10)) c.crates.push({ x: bx + 22, y: by + 8, r: 11, hp: 12, dead: false, hit: 0, ex: true });
      }
    }
    for (i = 0; i < c.crates.length; i++) {
      if (c.crates[i].ex) continue;
      var roll = r() * 12;
      c.crates[i].loot = roll < 4 ? 'scrap' : (roll < 7 ? 'heal' : (roll < 9 ? 'rage' : (roll < 11 ? 'haste' : 'shield')));
    }
    if (bz.length) this.baseFill(c, bz, ox, oy);
  },

  wetAt: function (x, y, pad) { if (World.bridges.length && this.onBridge(World.bridges, x, y, 0)) return false; return this.sl ? this.slWet(this.sl, x, y, pad || 0) > 0 : this.wetIn(World.pools, x, y, -(pad || 0)); },
  wade: function (e) {
    if (e.boss || e.air || e.hop || (World.bridges.length && this.onBridge(World.bridges, e.x, e.y, 0))) return 1;
    if (!this.sl) return this.wetIn(World.pools, e.x, e.y, -e.r * 0.5) ? this.K.wade : 1;
    var w = this.slWet(this.sl, e.x, e.y, e.r * 0.5), S = this.K.sluice;
    return !w ? 1 : (w === 2 && S.float.indexOf(e.def.fo) < 0 ? S.stall : this.K.wade);
  }
};

Forest.K.bio = { W: 5000, r1: 600, r2: 1200, edge: 0.75, n1: 1500, a1: 1.4, n2: 600, a2: 0.4, kPh: 0.45, kR: 300 };
Forest.BIO = ['spring', 'summer', 'autumn', 'winter'];
Forest.bioRot = 0;
Forest.bioFix = (function () { try { var m = /[?&]biome=(winter|spring|summer|autumn|mix)\b/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } })();
Forest.bioN = function (x, y, S, salt) {
  x /= S; y /= S;
  var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  var h = function (a, b) { var q = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(salt, 974711) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  var a = h(i, j), b = h(i, j + 1);
  a += (h(i + 1, j) - a) * u; b += (h(i + 1, j + 1) - b) * u;
  return a + (b - a) * v;
};
Forest.bioAt = function (x, y, out) {
  out = out || {};
  out.mix = out.spring = out.summer = out.autumn = out.winter = 0;
  if (this.bioFix) { out[this.bioFix] = 1; return out; }
  var K = this.K.bio, r = Math.sqrt(x * x + y * y);
  var n = K.a1 * (this.bioN(x, y, K.n1, 1) - 0.5) + K.a2 * (this.bioN(x, y, K.n2, 2) - 0.5);
  var m = U.clamp((r + n * K.kR - K.r1) / (K.r2 - K.r1), 0, 1); m = m * m * (3 - 2 * m);
  out.mix = 1 - m;
  if (!m) return out;
  var ph = Math.atan2(y, x) * 0.6366198 + r / K.W + n * K.kPh + this.bioRot;
  ph -= Math.floor(ph / 4) * 4;
  var i = Math.floor(ph) & 3, t = U.clamp((ph - Math.floor(ph) - 0.5) / K.edge + 0.5, 0, 1); t = t * t * (3 - 2 * t);
  out[this.BIO[i]] = m * (1 - t); out[this.BIO[(i + 1) & 3]] += m * t;
  return out;
};
Forest.bioP = { x: null, y: 0, r: 0, w: {} };
Forest.biomeW = function () {
  if (!World.forest) return null;
  var p = window.Game && Game.player, B = this.bioP, x = p ? p.x : 0, y = p ? p.y : 0;
  if (B.x !== x || B.y !== y || B.r !== this.bioRot) { B.x = x; B.y = y; B.r = this.bioRot; this.bioAt(x, y, B.w); }
  return B.w;
};
Forest.bioT = {};
Forest.bioPick = function (x, y, cell) {
  var w = this.bioAt(x, y, this.bioT), a = cell ? Math.floor(x / cell) : Math.round(x), b = cell ? Math.floor(y / cell) : Math.round(y);
  var q = Math.imul(a, 73856093) ^ Math.imul(b, 19349663); q = Math.imul(q ^ (q >>> 13), 1274126177);
  var u = ((q ^ (q >>> 16)) >>> 0) / 4294967296, i;
  for (i = 0; i < 4; i++) { u -= w[this.BIO[i]]; if (u < 0) return this.BIO[i]; }
  return 'mix';
};
Forest.BF = { winter: [3, 4, 5], spring: [6, 7, 8], summer: [12, 13, 14, 15, 16], autumn: [9, 10, 11] };
Forest.formBio = function (x, y, f) { var q = this.bioPick(x, y), F = this.BF[q]; return q === 'summer' ? this.mesaForm(x, y, f) : (F ? F[f % F.length] : this.mixForm(x, y, f)); };
Forest.GUEST = { tree: 0.15, heap: 0.26, cell: 260, from: 0.6, full: 0.9, saltT: 1546, saltH: 36844,
  trees: [['autumn', 10], ['winter', 3], ['summer', 12]], heaps: ['spring', 'winter', 'autumn', 'spring', 'winter'] };
Forest.guestH = function (x, y, salt) {
  var q = Math.imul(Math.round(x), 73856093) ^ Math.imul(Math.round(y), 83492791) ^ Math.imul(salt, 2654435); q = Math.imul(q ^ (q >>> 13), 1274126177); q = Math.imul(q ^ (q >>> 15), 974711);
  return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
};
Forest.guestAt = function (x, y, p, n, salt, of) {
  var u = this.guestH(x, y, salt) / p, G = this.GUEST, w, i;
  if (u >= 1) return -1;
  w = this.bioAt(x, y, this.bioT); i = Math.floor(u * n);
  return u * n - i < U.clamp((w.mix - G.from) / (G.full - G.from), 0, 1) || w[of(i)] > 0 ? i : -1;
};
Forest.mixForm = function (x, y, f) { var G = this.GUEST, i = this.guestAt(x, y, G.tree, G.trees.length, G.saltT, function (i) { return G.trees[i][0]; }); return i < 0 ? f : G.trees[i][1]; };
Forest.TONE = {
  mix: { moss: ['#3f7a2e', 0.3], lawn: ['#c8e27a', 0.24], litter: ['#a87a3a', 0.24], glade: ['#b8e070', 0.4], crown: ['#1f3d1c', 1], sunny: ['#fff4b8', 0.16], foot: ['#8a6a34', 0.2],
         shore: ['#b39a62', 16], water: ['#3fb3ad', 1], deep: ['#2a8f98', 1], yard: ['#9a7a4a', 0.4], lab: ['#eef2ec', 0.5],
         floor2: ['#142010', 1], shore2: ['#2c3a22', 1], water2: ['#1f5a6a', 1], deep2: ['#2a7088', 1] },
  winter: { moss: ['#9db8e0', 0.12], lawn: ['#f6faff', 0.2], litter: ['#a8543a', 0.13], glade: ['#ffffff', 0.22], crown: ['#4a6496', 0.62], sunny: ['#fff2d2', 0.2], foot: ['#a2482e', 0.12],
         shore: ['#a9c3da', 5], water: ['#2b6f98', 1], deep: ['#1c4f7a', 1], yard: ['#8d8276', 0.4], lab: ['#8398b4', 0.42],
         floor2: ['#39434f', 1], shore2: ['#8fa3b5', 1], water2: ['#1c4a60', 1], deep2: ['#235d78', 1] },
  spring: { moss: ['#0f6f5e', 0.36], lawn: ['#57d3a6', 0.2], litter: ['#7a3fb8', 0.13], glade: ['#8af0c8', 0.22], crown: ['#0a3338', 1.35], sunny: ['#b8ffdc', 0.06], foot: ['#123f48', 0.4],
         shore: ['#3f7f78', 11], water: ['#14a3a2', 1], deep: ['#0c7888', 1], yard: ['#6f7a5a', 0.4], lab: ['#d2ece6', 0.45],
         floor2: ['#0c2426', 1], shore2: ['#1f4a48', 1], water2: ['#12706e', 1], deep2: ['#178a8a', 1] },
  summer: { moss: ['#cf8a68', 0.2], lawn: ['#f4e0a0', 0.24], litter: ['#c99a58', 0.16], glade: ['#f6e6b4', 0.26], crown: ['#c08a72', 0.42], sunny: ['#fff2cc', 0.1], foot: ['#b9785a', 0.26],
         shore: ['#c99a6a', 7], water: ['#3b918c', 1], deep: ['#29747a', 1], yard: ['#b08a5e', 0.4], lab: ['#ece4d4', 0.45],
         floor2: ['#3a2f1d', 1], shore2: ['#7a5638', 1], water2: ['#256264', 1], deep2: ['#2f7a7a', 1] },
  autumn: { moss: ['#4c6a24', 0.3], lawn: ['#d39a4a', 0.14], litter: ['#6e3a1c', 0.26], glade: ['#d8a055', 0.2], crown: ['#33221a', 0.9], sunny: ['#ffcf80', 0.14], foot: ['#6a3a20', 0.34],
         shore: ['#7a6238', 13], water: ['#35524e', 1], deep: ['#263c3a', 1], yard: ['#8a6644', 0.4], lab: ['#e2ddd0', 0.45],
         floor2: ['#26190f', 1], shore2: ['#3e3120', 1], water2: ['#26403e', 1], deep2: ['#2f504c', 1] }
};
Forest.toneO = { h: '', a: 0 };
Forest.rgbC = {};
Forest.rgbOf = function (h) { return this.rgbC[h] || (this.rgbC[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); };
Forest.tone = function (x, y, key) {
  var w = this.bioAt(x, y, this.bioT), R = 0, G = 0, B = 0, A = 0, k;
  for (k in w) {
    if (!(w[k] > 0)) continue;
    var T = (this.TONE[k] && this.TONE[k][key]) || this.TONE.mix[key], c = this.rgbOf(T[0]);
    R += c[0] * w[k]; G += c[1] * w[k]; B += c[2] * w[k]; A += T[1] * w[k];
  }
  this.toneO.h = '#' + (16777216 + (Math.round(R) << 16) + (Math.round(G) << 8) + Math.round(B)).toString(16).slice(1);
  this.toneO.a = A;
  return this.toneO;
};
Forest.tone2 = function (key) { var c = window.Game && Game.cam; var h = this.tone(c ? c.x : 0, c ? c.y : 0, key).h; return this.al > 0 ? this.alTone(h, key) : h; };
Forest.FELL = { mix: {},
  spring: { '#7a4a2c': '#5c4a68', '#5e3a22': '#3f3050', '#3f7a2e': '#1c8a7c', '#5a9a3a': '#35c09a', '#4f8f36': '#a0509c' },
  summer: { '#7a4a2c': '#a08a62', '#5e3a22': '#7c6848', '#3f7a2e': '#a9824a', '#5a9a3a': '#c4a062', '#4f8f36': '#93713f' },
  autumn: { '#7a4a2c': '#b86a34', '#5e3a22': '#7a4626', '#3f7a2e': '#2f5a34', '#5a9a3a': '#47743c', '#4f8f36': '#386838' },
  winter: { '#7a4a2c': '#756a68', '#5e3a22': '#4c4643', '#3f7a2e': '#9c2f2c', '#5a9a3a': '#c04a38', '#4f8f36': '#dbe6f0' } };
Forest.BARK2 = { winter: ['#4c4643', '#8d837c', '#dbe6f0'], spring: ['#2c2540', '#65536c', '#35c09a'], summer: ['#a8603f', '#e2bc80', '#f4e2b4'], dry: ['#6a5238', '#a08a62', '#d0bc90'], autumn: ['#6a4630', '#c87a3c', '#e8a04a'] };

World.forest = false;
World.pools = [];
World.fillForest = function (c, cx, cy) { Forest.fill(c, cx, cy); };
World.wet = function (x, y, pad) { return this.forest && (this.pools.length > 0 || !!Forest.sl) && Forest.wetAt(x, y, pad); };
World.postCol.trunk = ['#3a2a1c', '#5e4630', '#7a5a3a'];
World.postCol.stump = ['#4a3424', '#9a7a52', '#7a5a3a'];
World.postCol.log = World.postCol.blog = ['#4a3020', '#7a5030', '#8a6040'];
World.postCol.kwreck = ['#24272a', '#3e4449', '#555c62'];
World.postCol.stone = ['#4d5250', '#7f8580', '#959b95'];

Forest.barkH = 12;
Forest.barkN = 64;
Forest.barkC = {};
Forest.trunkRad = function (form) {
  var r = World.rng(form * 17 + 3, 91), L = 4 + form, ph = r() * 6;
  if (form > 11) return this.mesaRad(form);
  if (form > 8) return this.pineRad(form);
  if (form > 5) return this.jungleRad(form);
  if (form > 2) {
    L = form + 2;
    return { n: 11, L: L, ph: ph, hs: [-0.05, 0.2, 0.5, 1, 2, 3.4], rad: function (a, h) { var f = Math.exp(-h / 0.42); return (1 + 0.45 * f + Math.sin(a * L + ph) * (0.04 + 0.17 * f)) * (1 - h * 0.045); } };
  }
  return { hs: [-0.05, 0.22, 0.55, 1, 1.7, 3.2, 8, 30], rad: function (a, h) { var f = Math.exp(-h / 0.55); return (1 + 0.55 * f + Math.sin(a * L + ph) * (0.05 + 0.16 * f)) * (1 - h * 0.006); } };
};
Forest.barkProf = function (form, hR) {
  hR = Math.round(hR * 100) / 100;
  var key = form + ':' + hR, P = this.barkC[key];
  if (P) return P;
  var g = this.trunkRad(form), hs = g.hs, n = g.n || 10, N = this.barkN, V = [], i = 0, k, s, rot = g.rot || function (h) { return h * 0.02; };
  while (i < hs.length - 2 && hR > hs[i + 1]) i++;
  var t = (hR - hs[i]) / (hs[i + 1] - hs[i]);
  for (k = 0; k < n; k++) {
    var a0 = k / n * 6.2832 + rot(hs[i]), q0 = g.rad(a0, hs[i]), a1 = k / n * 6.2832 + rot(hs[i + 1]), q1 = g.rad(a1, hs[i + 1]);
    V.push(Math.cos(a0) * q0 * (1 - t) + Math.cos(a1) * q1 * t, Math.sin(a0) * q0 * (1 - t) + Math.sin(a1) * q1 * t);
  }
  P = this.barkC[key] = new Float32Array(N);
  for (s = 0; s < N; s++) {
    var al = s / N * 6.2832, dx = Math.cos(al), dy = Math.sin(al), best = 0;
    for (k = 0; k < n; k++) {
      var ax = V[k * 2], ay = V[k * 2 + 1], ex = V[(k + 1) % n * 2] - ax, ey = V[(k + 1) % n * 2 + 1] - ay, den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      var u = (ax * ey - ay * ex) / den, v = (ax * dy - ay * dx) / den;
      if (u > best && v >= -1e-6 && v <= 1 + 1e-6) best = u;
    }
    P[s] = best;
  }
  return P;
};
Forest.barkOf = function (x, y, R, form, a) {
  var P = this.barkProf(form, this.barkH / R), m = 0;
  for (var i = 0; i < P.length; i++) if (P[i] > m) m = P[i];
  return { x: x, y: y, a: a, s: R, P: P, m: m * R };
};
Forest.stumpRw = function (x, y, s) {
  var P = this.ONE, i;
  if (!P) { P = this.ONE = new Float32Array(this.barkN); for (i = 0; i < P.length; i++) P[i] = 1; }
  var k = s * (1.15 - 0.15 * Math.min(1, this.barkH / s / 0.7));
  return { x: x, y: y, a: 0, s: k, P: P, m: k };
};
Forest.barkNeed = function (W, th, r) {
  var P = W.P, N = P.length, st = 6.2832 / N, al = th - W.a, s = W.s;
  al -= Math.floor(al / 6.2832) * 6.2832;
  var x = al / st, i0 = Math.floor(x), f = x - i0, need = s * (P[i0 % N] * (1 - f) + P[(i0 + 1) % N] * f) + r;
  var K = Math.min(N >> 1, Math.ceil(Math.asin(Math.min(1, r / Math.max(r, W.m * 0.6))) / st) + 1);
  for (var k = -K; k <= K + 1; k++) {
    var q = s * P[((i0 + k) % N + N) % N], da = (i0 + k) * st - al, sn = q * Math.sin(da);
    if (sn > r || sn < -r || Math.cos(da) <= 0) continue;
    var c = q * Math.cos(da) + Math.sqrt(r * r - sn * sn);
    if (c > need) need = c;
  }
  return need;
};
Forest.pushBark = function (o, w) {
  var W = w.rw, dx = o.x - W.x, dy = o.y - W.y, M = W.m + o.r;
  if (dx > M || dx < -M || dy > M || dy < -M) return;
  var d2 = dx * dx + dy * dy;
  if (d2 >= M * M) return;
  var d = Math.sqrt(d2);
  if (d < 0.01) { dx = 1; dy = 0; d = 1; }
  var need = this.barkNeed(W, Math.atan2(dy, dx), o.r);
  if (d >= need) return;
  o.x = W.x + dx / d * need; o.y = W.y + dy / d * need;
};
Forest.barkGap = function (o, w) {
  var W = w.rw, dx = o.x - W.x, dy = o.y - W.y, d = Math.sqrt(dx * dx + dy * dy);
  if (d > W.m + o.r + 40) return d - W.m - o.r;
  return d - this.barkNeed(W, Math.atan2(dy, dx), o.r);
};
Forest.drawBark = function (ctx, w, pc) {
  var W = w.rw, P = W.P, N = P.length, i, k;
  if (w.form > 2) pc = this.BARK2[w.form > 14 ? 'dry' : w.form > 11 ? 'summer' : w.form > 8 ? 'autumn' : (w.form > 5 ? 'spring' : 'winter')];
  for (k = 0; k < 2; k++) {
    ctx.beginPath();
    for (i = 0; i < N; i += 4) { var a = i / N * 6.2832 + W.a, q = W.s * P[i]; ctx.lineTo(W.x + Math.cos(a) * q + (k ? 0 : 6), W.y + Math.sin(a) * q + (k ? 0 : 8)); }
    ctx.closePath();
    ctx.fillStyle = k ? pc[0] : 'rgba(0,0,0,.45)';
    ctx.fill();
  }
  ctx.strokeStyle = pc[2]; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = pc[1]; ctx.beginPath(); ctx.arc(W.x, W.y, W.s * 0.6, 0, 6.2832); ctx.fill();
};

Forest.bst = { spawn: 0, wake: 0, clear: 0, open: 0, cards: 0, two: 0 };
Forest.inBase = function (L, x, y, pad) {
  for (var i = 0; i < L.length; i++) { var o = L[i], rr = o.R * this.K.base.clr + pad; if (U.dist2(x, y, o.x, o.y) < rr * rr) return o; }
  return null;
};
Forest.basesOf = function (d) {
  if (d.bases) return d.bases;
  var K = this.K.base, S = this.K.cell * World.block, b = World.block, ox = d.gx * S, oy = d.gy * S, out = d.bases = [], i, j, gi, gj, t;
  var r = World.rng(d.gx * 31 - 7, d.gy * 19 + 613), gl = [];
  for (gi = -1; gi <= 1; gi++) for (gj = -1; gj <= 1; gj++) { var g = this.cellDef(d.gx + gi, d.gy + gj).glade; if (g) gl.push(g); }
  for (i = 0; i < d.paths.length; i++) {
    var P = d.paths[i], roll = r(), t0 = K.at[0] + r() * K.at[2], lab = r(), sd = Math.floor(r() * 1e6);
    if (out.length >= K.max || P.length < 3) continue;
    for (t = t0; t <= K.at[1]; t += K.at[3]) {
      var n = Math.max(1, Math.min(P.length - 2, Math.round(t * (P.length - 1)))), q = P[n], belt = this.belt(q.x, q.y), R = K.R[belt], M = K.edge + R * K.clr;
      if (!belt || roll >= K.p[belt]) continue;
      if (q.x < ox + M || q.x > ox + S - M || q.y < oy + M || q.y > oy + S - M || this.wetIn(d.pools, q.x, q.y, R * K.clr + K.pad)) continue;
      var ok = true;
      for (j = 0; j < gl.length && ok; j++) if (U.dist(q.x, q.y, gl[j].x, gl[j].y) < gl[j].r + R * K.clr + K.gap) ok = false;
      for (j = 0; j < out.length && ok; j++) {
        var o2 = out[j];
        if (U.dist(q.x, q.y, o2.x, o2.y) < (R + o2.R) * K.clr + K.gap || (Math.floor(q.x / b) === Math.floor(o2.x / b) && Math.floor(q.y / b) === Math.floor(o2.y / b))) ok = false;
      }
      if (!ok) continue;
      var a = P[n + 1], z = P[n - 1];
      out.push(this.baseMake(q.x, q.y, R, belt, lab < K.lab[belt] ? 2 : 1, Math.abs(a.x - z.x) >= Math.abs(a.y - z.y), sd));
      break;
    }
  }
  return out;
};
Forest.baseMake = function (X, Y, R, T, fb, hz, sd) {
  var o = { x: X, y: Y, R: R, T: T, fb: fb, hz: hz, seed: sd, walls: [], lights: [] }, h = R - 34, i;
  var wall = function (kind, cu, cv, lu, lv) {
    var w = hz ? { x: X + cu - lu / 2, y: Y + cv - lv / 2, w: lu, h: lv } : { x: X + cv - lv / 2, y: Y + cu - lu / 2, w: lv, h: lu };
    w.kind = kind; w.inst = true; w.low = true; w.bs = o; w.a = w.w >= w.h ? 0 : Math.PI / 2;
    o.walls.push(w);
  };
  var lamp = function (cu, cv, lh, post) { o.lights.push({ x: X + (hz ? cu : cv), y: Y + (hz ? cv : cu), h: lh, post: post, ph: (sd % 97) * 0.13 + o.lights.length * 1.7 }); };
  var run = function (a0, a1, fix, alongU) {
    var n = Math.max(1, Math.round((a1 - a0) / 82)), s = (a1 - a0) / n;
    for (var k = 0; k < n; k++) { var m = a0 + s * (k + 0.5); if (alongU) wall('bag', m, fix, s + 2, 26); else wall('bag', fix, m, 26, s + 2); }
  };
  if (fb === 1) {
    var G = 60, D = 13, sg = sd % 2 ? 1 : -1, gp = ((sd >> 1) % 3 - 1) * 40;
    for (i = -1; i <= 1; i += 2) { run(-h - D, -G, i * h, false); run(G, h + D, i * h, false); }
    run(-h + D, gp - 35, sg * h, true); run(gp + 35, h - D, sg * h, true);
    run(-h + D, h - D, -sg * h, true);
    wall('tower', h - 42, -sg * (h - 42), 40, 40);
    wall('ammo', -h + 44, -sg * (h - 38), 46, 30);
    lamp(h - 42, -sg * (h - 42), 70, false);
    for (i = 0; i < 4; i++) lamp((i & 1 ? 1 : -1) * (h + 22), (i & 2 ? 1 : -1) * (G + 12), 38, true);
    lamp(gp, sg * (h + 24), 38, true);
  } else {
    var lu = Math.min(160, h * 0.95), mv = h - 25;
    wall('lab', -h * 0.4, -mv, lu, 50); wall('lab', h * 0.4, mv, lu, 50);
    wall('pod', h * 0.58, -mv, 46, 46); wall('dish', -h * 0.58, mv, 44, 44);
    for (i = 0; i < 8; i++) { var an = (i + 0.5) / 8 * 6.283; lamp(Math.cos(an) * h * 1.12, Math.sin(an) * h * 1.12, 24, true); }
    lamp(-h * 0.58, mv, 58, false); lamp(h * 0.58, -mv, 40, false);
  }
  return o;
};
Forest.baseFill = function (c, bz, ox, oy) {
  var b = World.block, K = this.K.base, i, j;
  for (i = 0; i < bz.length; i++) {
    var o = bz[i], W = o.walls, rr = o.R * K.clr;
    for (j = c.crates.length - 1; j >= 0; j--) if (U.dist2(c.crates[j].x, c.crates[j].y, o.x, o.y) < rr * rr) c.crates.splice(j, 1);
    for (j = 0; j < W.length; j++) {
      var w = W[j], mx = w.x + w.w / 2, my = w.y + w.h / 2;
      if (mx >= ox && mx < ox + b && my >= oy && my < oy + b && !this.broken[Math.round(w.x) + ':' + Math.round(w.y)]) c.walls.push(w);
    }
    if (o.x >= ox && o.x < ox + b && o.y >= oy && o.y < oy + b) c.camp = { x: o.x, y: o.y, st: 0, list: [], crates: c.crates, tier: o.T, seed: o.seed, fb: o.fb, bs: o, wk: o.R + K.wake };
  }
};
Forest.postGuard = ['brute', 'runner', 'charger', 'roller', 'hooker'];
Forest.labGuard = ['grunt', 'spitter', 'shellback', 'medic'];
Forest.baseSpawn = function (c) {
  var K = this.K.base, o = c.bs, T = c.tier || 1, h = o.R - 34, sd = c.seed || 0, lab = c.fb === 2, L = c.list, i, e;
  L.length = 0;
  var put = function (type, u, v, elite) {
    Forest.pairing = true;
    var e = Enemies.spawn(type, c.x + (o.hz ? u : v), c.y + (o.hz ? v : u), !!elite, true);
    Forest.pairing = false;
    if (e) L.push(e);
    return e;
  };
  e = put(lab ? 'shellback' : 'bunker', 0, 0);
  if (e) { e.hp *= K.lead * (1 + K.tierHp * (T - 1)) * (lab ? K.labLead : 1); e.maxHp = e.hp; e.r *= 1.1; e.coins *= 2 + T; e.xp *= 2 + T; e.mini = true; }
  if (lab) { put('barrier', -h * 0.3, 0); if (T >= 2) put('medic', h * 0.3, h * 0.2); if (T >= 3) put('spitter', h * 0.3, -h * 0.2, true); }
  else { if (T >= 2) put('howitzer', -h * 0.4, 0); if (T >= 3) put('bunker', h * 0.4, 0); }
  for (i = 0; i < (lab ? 0 : K.dogs[T]); i++) { e = put('patrol', h * 0.45 * Math.cos(i * 2.1 + 1), h * 0.45 * Math.sin(i * 2.1 + 1)); if (e && e.fly) e.fly.side = i % 2 ? 1 : -1; }
  var kinds = lab ? this.labGuard : this.postGuard, nk = Math.min(kinds.length, (lab ? 1 : 2) + T);
  var n = K.guards + Math.min(K.guardsMax, Math.floor(Game.time / 60 / K.guardEvery)) + T - 1 + (lab ? 1 : 0);
  for (i = 0; i < n; i++) {
    var a = i / n * 6.283 + 0.4 + (sd % 10) * 0.1, rad = h * (0.3 + (i % 3) * 0.12);
    e = put(kinds[(i + sd) % nk], Math.cos(a) * rad, Math.sin(a) * rad);
    if (e) e.ang = a;
  }
  for (i = 0; i < L.length; i++) {
    if (i) { L[i].hp *= 1 + K.guardHp * T; L[i].maxHp = L[i].hp; }
    L[i].zz = true; L[i].camp = c;
  }
  c.st = L.length ? 1 : 0;
  if (L.length) this.bst.spawn++;
};
Forest.baseWake = function (c) {
  c.st = 2;
  for (var i = 0; i < c.list.length; i++) c.list[i].zz = false;
  FX.text(c.x, c.y - 44, I18N.t(c.fb === 2 ? 'baseWake2' : 'baseWake1'), CFG.col.debuff, 16);
  FX.ring(c.x, c.y, 20, c.bs.R, c.fb === 2 ? this.K.base.ct : this.K.base.co, 0.5, 3);
  Snd.play('aggro');
  this.bst.wake++;
};
Forest.chest = function (c) { if (c.fb === 3) return this.mnOpen(c);
  var K = this.K.base, KC = World.K.camp, T = c.tier || 1, p = Game.player, lab = c.fb === 2, col = lab ? K.ct : '#ffd27d', i;
  c.dead = true;
  for (i = 0; i < World.camps.length; i++) if (World.camps[i].crates.indexOf(c) >= 0) World.camps[i].st = 4;
  FX.blast(c.x, c.y, 70, col); FX.burst(c.x, c.y, 26, col, 280, 0.8, 4); FX.ring(c.x, c.y, 8, 110, col, 0.5, 4); FX.shake(2);
  Snd.play('crateBreak');
  var n = Math.round(Math.min(KC.chestMax + KC.tierMax * T, Math.round((KC.chest + Game.time / 60 * KC.chestPerMin) * (1 + KC.tierChest * T))) * (lab ? K.labScrap : K.scrap));
  var hold = p ? p.st.hold : 0;
  for (i = 0; i < n; i++) {
    var a = i / n * 6.283, rad = 30 + (i % (n > 14 ? 3 : 2)) * 16;
    Game.drops.push({ x: c.x + Math.cos(a) * rad, y: c.y + Math.sin(a) * rad, r: 13, t: 'scrap', life: 45, bob: i, crate: true });
    if (hold > 0 && Math.random() < hold) Game.drops.push({ x: c.x + Math.cos(a + 0.2) * (rad + 22), y: c.y + Math.sin(a + 0.2) * (rad + 22), r: 13, t: 'scrap', life: 45, bob: i + 1, crate: true });
  }
  Game.drops.push({ x: c.x, y: c.y, r: 13, t: 'heal', life: 45, bob: 0, crate: true });
  if (!lab) {
    var bf = ['rage', 'haste', 'shield'], b0 = Math.floor(Math.random() * 3);
    for (i = 0; i < K.buff[T]; i++) Game.drops.push({ x: c.x + (i ? 24 : -24), y: c.y - 84, r: 13, t: World.freshBuff(bf[(b0 + i) % 3]), life: 45, bob: i * 2, crate: true });
  }
  this.bst.open++;
  if (!lab || !p || !p.alive) return;
  Player.grantLevel(p); this.bst.cards++;
  FX.text(c.x, c.y - 62, I18N.t('campCard'), CFG.col.tech, 18);
  var two = K.two[T] + (p.g2 && p.g2.k ? p.g2.k.stash : 0);
  if (Math.random() < two) { Player.grantLevel(p); this.bst.two++; FX.text(c.x, c.y - 86, I18N.t('baseCard2'), CFG.col.tech, 18); }
};
Forest.drawBases = function (ctx) {
  for (var i = 0; i < World.camps.length; i++) {
    var o = World.camps[i].bs;
    if (!o) continue;
    ctx.fillStyle = o.fb === 2 ? 'rgba(226,232,226,.32)' : 'rgba(140,108,62,.3)';
    ctx.beginPath(); ctx.arc(o.x, o.y, o.R * 1.1, 0, 6.283); ctx.fill();
    if (o.fb === 2) { ctx.strokeStyle = 'rgba(63,242,220,.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, (o.R - 34) * 1.12, 0, 6.283); ctx.stroke(); }
  }
};
Forest.drawBaseLights = function (ctx) {
  var K = this.K.base, t = Game.time || 0;
  for (var i = 0; i < World.camps.length; i++) {
    var c = World.camps[i], o = c.bs;
    if (!o) continue;
    for (var j = 0; j < o.lights.length; j++) {
      var l = o.lights[j], lab = o.fb === 2;
      if (lab || c.st !== 2 || (t * 2 + l.ph) % 1 < 0.5) GlowCache.draw(ctx, lab ? 'rgba(63,242,220,.5)' : 'rgba(255,154,58,.5)', l.x, l.y, l.post ? 18 : 26, 0.8);
      ctx.fillStyle = lab ? K.ct : K.co;
      ctx.beginPath(); ctx.arc(l.x, l.y, 3.5, 0, 6.283); ctx.fill();
    }
  }
};
World.postCol.bag = ['#6e5e3a', '#b9a06a', '#8a7648'];
World.postCol.tower = ['#3b424a', '#566a7c', '#ff8a3a'];
World.postCol.ammo = ['#3e4632', '#5f6b4a', '#ff8a3a'];
World.postCol.lab = ['#9aa4ab', '#e9edf0', '#3ff2dc'];
World.postCol.pod = ['#9aa4ab', '#e3e8eb', '#3ff2dc'];
World.postCol.dish = ['#7f8a90', '#d0d8dc', '#3ff2dc'];

Forest.aa = 0;
Forest.air = [];
Forest.shots = [];
Forest.nets = [];
Forest.pops = [];

Forest.probeDef = { hp: 10, speed: 120, dmg: 6, r: 14, coins: 0.6, xp: 2, body: '#d9443a', trim: '#ffe04a', from: 100, w: 0, air: true, ru: 'Зонд', en: 'Probe' };

Forest.airN = function () {
  var L = Game.enemies, n = 0;
  for (var i = 0; i < L.length; i++) if (L[i].air && !L[i].dead && !(L[i].toss > 0)) n++;
  return n;
};

Forest.born = function (e) {
  if (e.def.mb) return this.mnBorn(e); if (e.def.fo) return e.def.air ? this.airBorn(e) : this.ground(e);
  var K = this.K.probe, p = Game.player;
  e.air = 1;
  e.fly = { s: 0, t: U.rand(K.circle[0], K.circle[1]), a: Math.atan2(e.y - p.y, e.x - p.x), dir: U.chance(0.5) ? 1 : -1, n: 0, mate: null };
  if (this.pairing) return;
  this.pairing = true;
  var m = Enemies.spawn(e.type, e.x + 36, e.y + 24, false);
  this.pairing = false;
  if (m) { m.fly.mate = e; e.fly.mate = m; m.fly.a = e.fly.a + K.mate * e.fly.dir; m.fly.t = e.fly.t; m.fly.dir = e.fly.dir; }
  Enemies.firstSeen(e.type);
};

Forest.fly = function (e, dt, d, sp) {
  if (e.toss > 0) { e.vx = e.vy = 0; return; }
  if (e.def.mb) return this.arStep(e, dt, d, sp); if (this.ar && this.arDrone(e, dt, sp)) return; if (e.def.fo) return this.fly10(e, dt, d, sp);
  var K = this.K.probe, f = e.fly, p = this.see(), v = sp * K.chase, R = K.orbit;
  f.t -= dt;
  if (f.s === 0) {
    f.a += K.spin * f.dir * dt;
    if (f.t <= 0 && d < R * 1.5) { f.s = 1; f.t = K.dive; }
  } else if (f.s === 1) {
    R = K.hover; v *= 1.3;
    if (f.t <= 0 || U.dist2(e.x, e.y, p.x + Math.cos(f.a) * R, p.y + Math.sin(f.a) * R) < 144) { f.s = 2; f.t = K.tell; }
  } else if (f.s === 2) {
    R = K.hover; v = sp * K.hold;
    if (f.t <= 0) { f.s = 3; f.n = 2; f.t = 0; }
  } else {
    R = K.hover * 0.6; v = sp * K.hold * 2;
    if (f.t <= 0) {
      if (f.n > 0) {
        f.n--; f.t = K.gap;
        var hit = p.alive !== false && d < e.r + p.r + K.reach;
        FX.spray(e.x + (p.x - e.x) * 0.6, e.y + (p.y - e.y) * 0.6, e.ang, hit ? 5 : 2, '#ffe04a', 160);
        if (hit) p.hurt(e.dmg * (1 - p.st.parry));
      } else { f.s = 0; f.t = U.rand(K.circle[0], K.circle[1]); R = K.orbit; }
    }
  }
  var tx = p.x + Math.cos(f.a) * R - e.x, ty = p.y + Math.sin(f.a) * R - e.y, L = Math.sqrt(tx * tx + ty * ty) || 1;
  var k = Math.min(v, L / Math.max(dt, 0.001)) / L;
  e.vx = tx * k; e.vy = ty * k;
  e.ang = Math.atan2(p.y - e.y, p.x - e.x);
};

Forest.knock = function (e, x, y) {
  var f = e.fly; if (!f || e.dead || e.toss > 0) return;
  if (e.def.mb) return; if (e.def.fo) return this.knock10(e, f, x, y);
  var a = Math.atan2(e.y - y, e.x - x);
  e.x += Math.cos(a) * 40; e.y += Math.sin(a) * 40;
  if (f.s > 0) { f.s = 0; f.t = this.K.probe.circle[0]; }
};

Forest.airArea = function (x, y, R, dmg, kb, cd, hit) {
  var A = this.air, i, e;
  this.aa = 1;
  for (i = 0; i < A.length; i++) {
    e = A[i];
    if (e.dead || U.dist2(x, y, e.x, e.y) > (R + e.r) * (R + e.r)) continue;
    if (hit) { if (hit.indexOf(e) >= 0) continue; hit.push(e); }
    if (cd) { if (e.orbCd > Game.time) continue; e.orbCd = Game.time + cd; }
    Enemies.damage(e, dmg, false, x, y, 0);
    if (kb) this.knock(e, x, y);
  }
  this.aa = 0;
};

Forest.hiSeg = function (x0, y0, x1, y1) {
  var N = World.near, dx = x1 - x0, dy = y1 - y0;
  for (var i = 0; i < N.length; i++) {
    var w = N[i], t0 = 0, t1 = 1, a, b, c;
    if (w.low) continue;
    if (Math.abs(dx) < 1e-6) { if (x0 <= w.x || x0 >= w.x + w.w) continue; }
    else { a = (w.x - x0) / dx; b = (w.x + w.w - x0) / dx; if (a > b) { c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
    if (Math.abs(dy) < 1e-6) { if (y0 <= w.y || y0 >= w.y + w.h) continue; }
    else { a = (w.y - y0) / dy; b = (w.y + w.h - y0) / dy; if (a > b) { c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
    return true;
  }
  return false;
};

Forest.pick = function (p, R, thru) {
  var R2 = R * R, A = this.air, best = null, bd = R2, i, e, d;
  for (i = 0; i < A.length; i++) {
    e = A[i]; d = U.dist2(p.x, p.y, e.x, e.y);
    if (d >= R2 || e.dead || (e.calm && d > this.K.aerostat.near * this.K.aerostat.near)) continue;
    if (e.def.fo && ((e.type === 'spotter' && e.fly.lock > 0) || (e.type === 'courier' && e.fly.has))) d *= 0.11;
    else if (e.boss) d *= 0.25;
    if (d < bd && (thru || !this.hiSeg(p.x, p.y, e.x, e.y))) { bd = d; best = e; }
  }
  if (best) return best;
  var L = Game.enemies, t1 = p.target;
  for (i = 0; i < L.length; i++) {
    e = L[i];
    if (e === t1 || e.air || e.dead || e.zz || e.inv || e.calm || e.def.decoy) continue;
    d = U.dist2(p.x, p.y, e.x, e.y);
    if (d < bd) { bd = d; best = e; }
  }
  if (best && (thru || !this.hiSeg(p.x, p.y, best.x, best.y))) return best;
  return t1 && !t1.dead && !t1.air && U.dist2(p.x, p.y, t1.x, t1.y) < R2 ? t1 : null;
};

Forest.g2k = function () {
  var d = Save.data, m = d ? Save.mult() : null;
  return { g: Content.gun2(d && d.gun2), dmg: m ? m.g2dmg : 1, cd: m ? m.g2cd / (m.cd || 1) : 1, rng: m ? m.g2rng : 1, susp: m ? m.g2susp : 1, stash: m ? m.g2stash : 0 };
};
Forest.g2new = function (p) {
  var k = this.g2k();
  p.st.speed *= k.susp;
  return { a: p.ang + Math.PI, cd: 0.5, tg: null, look: 0, kick: 0, n: 0, g: k.g, k: k, ht: null, hold: 0, beam: 0 };
};

Forest.pew = function (x, y, ang, dmg, crit, tg, h, g, rk) {
  g = g || Content.guns2[0];
  var sp = g.speed, R = g.range * (rk || 1);
  var b = { x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: R * (g.home ? 1.8 : 1.15) / sp, dmg: dmg, crit: crit,
    h0: h, h1: this.alt2(tg), d0: tg ? Math.max(40, U.dist(x, y, tg.x, tg.y)) : R, tr: 0, sp: sp, gr: g.ground };
  if (g.splash) b.boom = g.splash;
  if (g.home) { b.home = g.home; b.tg = tg; }
  if (g.net) b.net = g.net;
  this.shots.push(b);
  return b;
};
Forest.alt2 = function (t) { return t && t.air ? (t.toss > 0 ? t.lift : t.boss ? t.m.z : t.def.fo ? t.fly.z : this.K.probe.alt) : 12; };

Forest.gun2 = function (p, dt) {
  var A = this.air, L = Game.enemies, i;
  A.length = 0;
  for (i = 0; i < L.length; i++) if (L[i].air && !L[i].dead) A.push(L[i]);
  var G = p.g2 || (p.g2 = this.g2new(p)), g = G.g, R = g.range * G.k.rng;
  var t = G.tg;
  if ((G.look -= dt) <= 0 || !t || t.dead || t.zz) { G.look = 0.1; t = G.tg = p.alive === false ? null : this.pick(p, R, g.home); if (t && p.skills.twin) t = G.tg = this.twinT(p, t, R, g.home); }
  this.twinOn = p.skills.twin > 0 && !!t && t === p.target;
  G.cd -= dt; G.kick = Math.max(0, G.kick - dt * 8); G.beam = 0;
  if (t !== G.ht) { G.ht = t; G.hold = 0; }
  if (t) {
    var lt = g.speed ? U.dist(p.x, p.y, t.x, t.y) / g.speed : 0, want = U.angleTo(p.x, p.y, t.x + t.vx * lt, t.y + t.vy * lt), dd = want - G.a;
    G.a = U.turn(G.a, want, g.turn * G.k.rng * dt);
    dd = Math.atan2(Math.sin(dd), Math.cos(dd));
    if (Math.abs(dd) >= g.cone) G.hold = 0;
    else if (g.beam) this.beamStep(p, G, t, dt);
    else if (G.cd <= 0) this.fire2(p, G, t);
  } else G.a = U.turn(G.a, p.ang, 3 * dt);
  if (G.cd < -0.05) G.cd = -0.05;
  this.shotStep(dt);
};
Forest.g2cd = function (p, G) { return G.g.cd * G.k.cd * p.st.rate * (p.buffs.haste > 0 ? 1 - p.bf.haste : 1); };
Forest.g2dmg = function (p, G, crit) { return G.g.dmg * G.k.dmg * p.st.dmg * (crit ? 2 : 1) * (p.buffs.rage > 0 ? 1 + p.bf.rage : 1) * this.gunK(p, 1); };
Forest.fire2 = function (p, G, t) {
  var g = G.g, n = g.n || 1, i;
  G.cd += this.g2cd(p, G);
  var crit = U.chance(p.st.crit), dmg = this.g2dmg(p, G, crit) / n, ca = Math.cos(G.a), sa = Math.sin(G.a), sd = g.side || 0;
  for (i = 0; i < n; i++) {
    var o = n > 1 ? (i * 2 / (n - 1) - 1) * sd : 0;
    this.pew(p.x + ca * 10 + sa * o, p.y + sa * 10 - ca * o, G.a + U.rand(-1, 1) * (g.spread || 0.02), dmg, crit, t, p.r * 1.3, g, G.k.rng);
  }
  G.kick = 1; G.n += g.cd / 0.33;
  Snd.play(g.n === 2 || g.spread ? 'shot' : 'shotBig', true);
};
Forest.beamStep = function (p, G, t, dt) {
  var g = G.g;
  if (this.hiSeg(p.x, p.y, t.x, t.y)) { G.hold = 0; return; }
  G.hold += dt;
  var heat = 1 + (g.heat - 1) * Math.min(1, G.hold / g.heatT);
  G.beam = heat;
  if (G.cd > 0) return;
  G.cd += this.g2cd(p, G);
  if (this.domes.length || this.hyW) { G.bd = this.domeCut(p.x, p.y, t.x, t.y); if (G.bd) { G.beam = -heat; return; } }
  var crit = U.chance(p.st.crit);
  this.aa = 1;
  Enemies.damage(t, this.g2dmg(p, G, crit) * heat * (t.air ? this.airK(t) : g.ground), crit, t.x, t.y, 0);
  this.aa = 0;
  G.kick = 0.35; G.n += g.cd / 0.33;
  if ((G.bz = (G.bz || 0) + 1) % 3 === 0) Snd.play('shot', true);
};

Forest.shotStep = function (dt) {
  var S = this.shots, A = this.air, near = this._near || (this._near = []), i, j, e;
  for (i = S.length - 1; i >= 0; i--) {
    var b = S[i], ox = b.x, oy = b.y;
    if ((b.life -= dt) <= 0) { if (b.boom) this.boom(b); S.splice(i, 1); continue; }
    if (b.home) this.homeStep(b, dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.tr += b.sp * dt;
    if (this.hiSeg(ox, oy, b.x, b.y) && !(b.home && this.dodge(b, ox, oy, dt))) {
      if (b.boom) { b.x = ox; b.y = oy; this.boom(b); } else FX.spray(b.x, b.y, Math.atan2(-b.vy, -b.vx), 2, '#9ee8ff', 110);
      S.splice(i, 1); continue;
    }
    if ((this.domes.length || this.hyW) && this.domeCut(ox, oy, b.x, b.y)) { S.splice(i, 1); continue; }
    var hit = null, pad = b.boom ? 10 : 4;
    for (j = 0; j < A.length && !hit; j++) { e = A[j]; if (!e.dead && U.dist2(b.x, b.y, e.x, e.y) < (e.r + pad) * (e.r + pad)) hit = e; }
    if (!hit) {
      Game.grid.query(b.x, b.y, 34, near);
      for (j = 0; j < near.length && !hit; j++) { e = near[j]; if (!e.dead && !e.zz && !e.hid && U.dist2(b.x, b.y, e.x, e.y) < (e.r + 3) * (e.r + 3)) hit = e; }
    }
    if (b.boom) { if (hit || b.tr >= b.d0) { this.boom(b); S.splice(i, 1); } continue; }
    if (!hit) continue;
    this.aa = 1;
    Enemies.damage(hit, b.dmg * (hit.air ? this.airK(hit) : b.gr), b.crit, b.x, b.y, hit.air ? 0 : 3);
    this.aa = 0;
    if (b.net) this.netOn(hit, b.net);
    FX.spray(b.x, b.y, Math.atan2(-b.vy, -b.vx), 3, b.home ? '#ffd27d' : '#5aa8ff', 170);
    S.splice(i, 1);
  }
};
Forest.boom = function (b) {
  var R = b.boom, A = this.air, nb = this._nb || (this._nb = []), i, e;
  this.aa = 1;
  for (i = 0; i < A.length; i++) { e = A[i]; if (!e.dead && U.dist2(b.x, b.y, e.x, e.y) < (R + e.r) * (R + e.r)) Enemies.damage(e, b.dmg * this.airK(e), b.crit, b.x, b.y, 0); }
  Game.grid.query(b.x, b.y, R + 30, nb);
  for (i = 0; i < nb.length; i++) { e = nb[i]; if (!e.dead && !e.zz && !e.hid && U.dist2(b.x, b.y, e.x, e.y) < (R + e.r) * (R + e.r)) Enemies.damage(e, b.dmg * b.gr, b.crit, b.x, b.y, 2); }
  this.aa = 0;
  FX.burst(b.x, b.y, 10, '#ffd27d', 200, 0.35, 3);
  this.pops.push({ x: b.x, y: b.y, h: U.lerp(b.h0, b.h1, Math.min(1, b.tr / b.d0)), t: 0.3, r: R });
};
Forest.homeStep = function (b, dt) {
  var t = b.tg, A = this.air, i, d, bd = 260 * 260;
  if (!t || t.dead) {
    t = b.tg = null;
    for (i = 0; i < A.length; i++) if (!A[i].dead && (d = U.dist2(b.x, b.y, A[i].x, A[i].y)) < bd) { bd = d; t = b.tg = A[i]; }
    if (t) b.h1 = this.alt2(t);
  }
  if (!t) return;
  var a = U.turn(Math.atan2(b.vy, b.vx), Math.atan2(t.y - b.y, t.x - b.x), b.home * dt);
  b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp;
};
Forest.dodge = function (b, ox, oy, dt) {
  var a = Math.atan2(b.vy, b.vx), t = b.tg, s = t && Math.cos(a) * (t.y - oy) - Math.sin(a) * (t.x - ox) < 0 ? -1 : 1, k, q, a2, nx, ny;
  for (k = 1; k <= 4; k++) for (q = 0; q < 2; q++) {
    a2 = a + (q ? -s : s) * k * 0.45; nx = ox + Math.cos(a2) * b.sp * dt; ny = oy + Math.sin(a2) * b.sp * dt;
    if (!this.hiSeg(ox, oy, nx, ny)) { b.x = nx; b.y = ny; b.vx = Math.cos(a2) * b.sp; b.vy = Math.sin(a2) * b.sp; return true; }
  }
  return false;
};
Forest.netOn = function (e, T) {
  if (!e.air || e.toss > 0 || e.boss || e.mini || e.dead || e.netNo > Game.time) return;
  e.air = 0; e.net = T; e.frz = Math.max(e.frz || 0, T);
  if (this.nets.indexOf(e) < 0) this.nets.push(e);
  FX.ring(e.x, e.y, 6, e.r * 2, '#f4f1e6', 0.4, 3);
};
Forest.netTick = function (dt) {
  var N = this.nets, e;
  for (var i = N.length - 1; i >= 0; i--) {
    e = N[i];
    if ((e.net -= dt) > 0 && !e.dead) continue;
    if (!e.dead) e.air = 1;
    e.net = 0; e.netNo = Game.time + 2; N.splice(i, 1);
  }
  for (i = this.pops.length - 1; i >= 0; i--) if ((this.pops[i].t -= dt) <= 0) this.pops.splice(i, 1);
};

Forest.foes = {
  patrol: { hp: 26, speed: 108, dmg: 9, r: 13, coins: 0.6, xp: 2.5, body: '#4b5563', trim: '#ff8a3a', from: 0, w: 0, fo: 1, ru: 'Дозор', en: 'Patrol' },
  bunker: { hp: 320, speed: 34, dmg: 26, r: 27, coins: 3.6, xp: 14, body: '#b9a06a', trim: '#ff9a2e', from: 450, w: 0, fo: 2, heavy: true, ru: 'Бункер', en: 'Bunker' },
  howitzer: { hp: 150, speed: 40, dmg: 15, r: 24, coins: 2.5, xp: 8, body: '#a5493a', trim: '#ffd23a', from: 550, w: 0, fo: 3, heavy: true, ru: 'Гаубица', en: 'Howitzer' },
  recon: { hp: 60, speed: 78, dmg: 12, r: 16, coins: 1.2, xp: 5, body: '#33415a', trim: '#58f0e0', from: 150, w: 0, fo: 4, ru: 'Разведчик', en: 'Recon' },
  barrier: { hp: 140, speed: 46, dmg: 0, r: 20, coins: 1.8, xp: 7, body: '#e6e0d0', trim: '#c77dff', from: 250, w: 0, fo: 5, ranged: true, ru: 'Заслон', en: 'Barrier' },
  amphibian: { hp: 130, speed: 50, dmg: 18, r: 20, coins: 1.8, xp: 7, body: '#2f7f86', trim: '#ffe04a', from: 300, w: 0, fo: 6, ru: 'Амфибия', en: 'Amphibian' },
  pontoon: { hp: 220, speed: 40, dmg: 20, r: 24, coins: 2.6, xp: 10, body: '#8a5a38', trim: '#ffb02e', from: 350, w: 0, fo: 7, heavy: true, ru: 'Понтон', en: 'Pontoon' },
  courier: { hp: 45, speed: 140, dmg: 16, r: 18, coins: 1, xp: 4, body: '#e9edf0', trim: '#ffd23a', from: 250, w: 0, fo: 8, air: true, ru: 'Курьер', en: 'Courier' },
  spotter: { hp: 55, speed: 90, dmg: 0, r: 18, coins: 1.2, xp: 5, body: '#6e7f8f', trim: '#ff3b3b', from: 350, w: 0, fo: 9, air: true, ranged: true, ru: 'Наводчик', en: 'Spotter' },
  bayonet: { hp: 70, speed: 130, dmg: 20, r: 18, coins: 1.4, xp: 6, body: '#566a7c', trim: '#c8ff4a', from: 500, w: 0, fo: 10, air: true, ru: 'Штык', en: 'Bayonet' },
  airdrop: { hp: 160, speed: 70, dmg: 0, r: 26, coins: 2.4, xp: 9, body: '#e9edf0', trim: '#ff6a3a', from: 600, w: 0, fo: 11, air: true, heavy: true, ranged: true, ru: 'Десант', en: 'Airdrop' },
  kcar: { hp: 100, speed: 0, dmg: 0, r: 34, coins: 0.3, xp: 3, body: '#6b7886', trim: '#ff4a3a', from: 1e9, w: 0, pylon: true, heavy: true, kon: true, ru: 'Конвой', en: 'Convoy' }
};
Forest.crowd = {
  grunt: { b: '#d9dfe3', t: '#3ff2dc' },
  runner: { b: '#d8402e', t: '#ffb03a' },
  spitter: { b: '#c9d2d8', t: '#6cc8ff' },
  brute: { b: '#566a7c', t: '#ff9a3a' },
  charger: { b: '#6e7f8f', t: '#ffd23a', ru: 'Штурм', en: 'Assault' },
  shellback: { b: '#e3e8eb', t: '#3ff2dc', ru: 'Кокон', en: 'Cocoon' },
  nest: { b: '#c3cbd1', t: '#5ff0c8', ru: 'Капсула', en: 'Capsule' },
  beetle: { b: '#d8402e', t: '#ff4a2a', ru: 'Запал', en: 'Fuse' },
  link: { b: '#e9edf0', t: '#6cc8ff', ru: 'Контур', en: 'Circuit' },
  roller: { b: '#566a7c', t: '#ffd23a', ru: 'Гироскоп', en: 'Gyro' },
  medic: { b: '#f2f4f5', t: '#6dffb0', ru: 'Санитар', en: 'Paramedic' },
  hooker: { b: '#5d6c7a', t: '#ffd84a', ru: 'Трос', en: 'Cable' },
  muter: { b: '#3b424a', t: '#c58bff', ru: 'Помеха', en: 'Jammer' }
};
Forest.q = [];
Forest.rk = [];
Forest.sh = [];
Forest.n = { bunker: 0, howitzer: 0, recon: 0, barrier: 0, amphibian: 0, pontoon: 0, courier: 0, spotter: 0, bayonet: 0, airdrop: 0 };
Forest.pk = [];
Forest.domes = [];
Forest.broken = {};
Forest.lx = null; Forest.ly = 0; Forest.hd = 0; Forest.vx = 0; Forest.vy = 0;

Forest.may = function (k) {
  var K = this.K[k], p = Game.player;
  return !K || !K.max || this.n[k] < K.max[p ? this.belt(p.x, p.y) : 0] + this.bioMax(k);
};

Forest.ground = function (e) {
  var d = e.def, p = Game.player, h = Math.atan2(p.y - e.y, p.x - e.x), K;
  e.fly = { s: 0, t: 0, cd: 0, a: h, h: h, ta: h, side: 0, mk: null, L: 0, hit: false, px: e.x, py: e.y };
  Enemies.firstSeen(e.type);
  if (d.fo > 1) {
    K = this.K[e.type];
    this.n[e.type]++;
    e.fly.cd = U.rand(K.first[0], K.first[1]);
    if (e.type === 'recon') this.hide(e, true);
    return;
  }
  K = this.K.patrol;
  e.fly.cd = U.rand(0.4, 1.2);
  if (this.pairing) return;
  this.pairing = true;
  for (var i = 1; i < K.n; i++) {
    var m = Enemies.spawn(e.type, e.x + U.rand(-36, 36), e.y + U.rand(-36, 36), false);
    if (m) m.fly.side = i === 1 ? -1 : 1;
  }
  this.pairing = false;
};

Forest.tick = function (dt) {
  var p = Game.player, L = Game.enemies, N = this.n, i, e;
  if (p && dt > 0) {
    var mx = this.lx === null ? 0 : p.x - this.lx, my = this.lx === null ? 0 : p.y - this.ly;
    if (mx * mx + my * my > 160000) mx = my = 0;
    this.lx = p.x; this.ly = p.y;
    var k = Math.min(1, dt * 8);
    this.vx += (mx / dt - this.vx) * k; this.vy += (my / dt - this.vy) * k; if (this.eye) { this.vx = this.vy = 0; this.eye.alive = p.alive; }
    if (mx * mx + my * my > 0.04) this.hd = U.turn(this.hd, Math.atan2(my, mx), 9 * dt);
  }
  for (var nk in N) N[nk] = 0;
  this.domes.length = 0; this.rem = 1;
  for (i = 0; i < L.length; i++) {
    e = L[i];
    if (e.boss && e.openT > 0 && e.openW === 'land' && e.m && e.m.st === 'ground') this.hawkGround(e, dt);
    if (e.boss && e.openT > 0 && e.openW === 'down' && !e.ph && e.hp < e.maxHp * Nakal.phase(e.bd.phases[0])) e.openT = 0.001;
    if (e.boss && e.bd && e.bd.id === 'convoy' && !e.dead && (!this.kon || this.kon.e !== e)) this.konMake(e);
    if (e.dead || !e.def.fo) continue;
    if (e.def.fo > 1 && !e.def.mb && !e.camp) N[e.type]++;
    if (e.def.fo === 5) this.domes.push(e);
    if (e.frz > 0 && e.fly && e.fly.mk) e.fly.mk.t += dt;
  }
  if (p && p.dashT > 0 && this.logs.length) this.damBreak(p);
  if (this.nets.length || this.pops.length) this.netTick(dt);
  if (this.q.length) this.volley(dt);
  if (this.rk.length) this.rkStep(dt);
  if (this.sh.length) this.shStep(dt);
  if (this.logs.length) this.logStep(dt);
  if (this.rolls.length) this.rollStep(dt);
  if (this.pk.length) this.pkStep(dt);
  if (this.fea.length) this.feaStep(dt);
  if (this.sl || this.waves.length || this.jets.length) this.slTick(dt);
  if (this.kon || this.wrecks.length || this.eq.length) this.konTick(dt); if (this.tpB || this.tp || this.px || this.tpF.length) this.tpTick(dt); this.mnTick(dt); this.rem = 0; if (this.tossed.length) this.skTick(dt); if (this.hy || this.dc) this.hyTick(dt); this.moTick(dt);
};

Forest.step = function (e, dt, d, dx, dy, sp) {
  var f = e.fly; if (e.def.mb) return this.egStep(e, dt, d, sp);
  if (!f) { e.vx = dx / d * sp; e.vy = dy / d * sp; return; }
  if (f.drop > 0) return this.fall(e, f, dt);
  if (e.def.air) { f.t -= dt; f.cd -= dt; return this.stab(e, f, dt, d, sp); }
  if (f.s && U.dist2(e.x, e.y, f.px, f.py) > 300 * 300) { f.s = 0; if (f.mk) f.mk.t = 0; f.mk = null; e.hop = 0; e.lift = 0; e.openT = 0; if (e.type === 'recon') this.hide(e, true); }
  f.px = e.x; f.py = e.y;
  f.t -= dt; f.cd -= dt;
  var T = e.type;
  if (T === 'patrol') this.dog(e, f, dt, d, dx, dy, sp);
  else if (T === 'bunker') this.tank(e, f, dt, d, dx, dy, sp);
  else if (T === 'howitzer') this.truck(e, f, dt, d, dx, dy, sp);
  else if (T === 'recon') this.sneak(e, f, dt, d, dx, dy, sp);
  else if (T === 'barrier') this.brolly(e, f, dt, d, dx, dy, sp);
  else if (T === 'amphibian') this.toad(e, f, dt, d, dx, dy, sp);
  else this.beaver(e, f, dt, d, dx, dy, sp);
};

Forest.dog = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.patrol, p = this.see(), hx = Math.cos(this.hd), hy = Math.sin(this.hd);
  var back = -(dx * hx + dy * hy) / d;
  if (f.s === 1) {
    e.vx = e.vy = 0; e.ang = f.a;
    if (back > K.front || !p.alive) { f.s = 0; f.cd = 0.6; if (f.mk) f.mk.t = 0; f.mk = null; }
    else if (f.t <= 0) { f.s = 2; f.t = K.leapT; f.hit = false; f.mk = null; Snd.play('leap'); }
    return;
  }
  if (f.s === 2) {
    var v = K.leap / K.leapT;
    e.vx = Math.cos(f.a) * v; e.vy = Math.sin(f.a) * v; e.ang = f.a;
    if (!f.hit && p.alive && d < e.r + p.r + K.reach) {
      f.hit = true; e.atkCd = 0.8;
      FX.spray(p.x, p.y, f.a + Math.PI, 5, K.c, 160);
      p.hurt(e.dmg * K.k * (1 - p.st.parry));
    }
    if (f.t <= 0) { f.s = 0; f.cd = U.rand(K.cd[0], K.cd[1]); FX.burst(e.x, e.y, 5, '#b8a27a', 110, 0.3, 3); }
    return;
  }
  var tx, ty;
  if (d > K.far) {
    tx = p.x - hx * K.back - hy * f.side * K.side - e.x; ty = p.y - hy * K.back + hx * f.side * K.side - e.y;
  } else if (back > K.rear) {
    var rx = -dx / d, ry = -dy / d, sg = hx * ry - hy * rx >= 0 ? 1 : -1, rad = U.clamp((d - K.ring) / 120, -1, 1);
    tx = -ry * sg - rx * rad; ty = rx * sg - ry * rad;
  } else { tx = dx; ty = dy; }
  var L = Math.sqrt(tx * tx + ty * ty) || 1;
  e.vx = tx / L * sp; e.vy = ty / L * sp;
  if (f.cd > 0 || back > K.rear || d > K.leap + p.r || d < e.r + p.r + 4 || !p.alive) return;
  var lt = (K.crouch + K.leapT * 0.5) * K.lead;
  f.a = Math.atan2(p.y + this.vy * lt - e.y, p.x + this.vx * lt - e.x);
  f.s = 1; f.t = K.crouch; e.vx = e.vy = 0;
  f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: f.a, len: K.leap + e.r, w: K.w, t: K.crouch, c: K.c, o: e });
  Snd.play('leapTell');
};

Forest.tank = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.bunker, p = Game.player, want = Math.atan2(dy, dx);
  f.h = U.turn(f.h, want, K.turn * (f.s ? 0.5 : 1) * dt);
  e.ang = f.h;
  if (f.s === 1) {
    e.vx = e.vy = 0;
    if (f.t <= 0) this.fire(e, f);
    return;
  }
  f.ta = U.turn(f.ta, want, K.tur * dt);
  var go = d > K.stop ? sp : 0;
  e.vx = Math.cos(f.h) * go; e.vy = Math.sin(f.h) * go;
  var da = want - f.ta;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  if (f.cd > 0 || d > K.range || Math.abs(da) > K.aim || !p.alive) return;
  var c = Math.cos(f.ta), s = Math.sin(f.ta), x0 = e.x + c * e.r * 1.1, y0 = e.y + s * e.r * 1.1;
  var L = K.range * this.hiT(x0, y0, x0 + c * K.range, y0 + s * K.range);
  if (L < d * 0.6) { f.cd = 0.6; return; }
  f.s = 1; f.t = K.tell; f.L = L; f.a = f.ta; e.vx = e.vy = 0;
  f.mk = Bosses.mark({ k: 'line', x: x0, y: y0, a: f.a, len: L, w: K.w, t: K.tell, c: K.c, o: e });
  Snd.play('rockTell');
};

Forest.fire = function (e, f) {
  var K = this.K.bunker, c = Math.cos(f.a), s = Math.sin(f.a), x0 = e.x + c * e.r * 1.1, y0 = e.y + s * e.r * 1.1;
  this.sh.push({ x: x0, y: y0, a: f.a, left: f.L, dmg: e.dmg * K.k, h: e.r * 1.35 });
  f.s = 0; f.mk = null; f.cd = U.rand(K.cd[0], K.cd[1]);
  FX.burst(x0 + c * e.r, y0 + s * e.r, 8, '#ffd9a0', 180, 0.35, 4);
  FX.shake(2);
  Snd.play('shotBig');
};

Forest.truck = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.howitzer, p = this.see();
  if (f.s === 1) { e.vx = e.vy = 0; e.ang = f.a; if (f.t <= 0) f.s = 0; return; }
  Enemies.keepMove(e, d, dx, dy, sp, K.keep);
  if (f.cd > 0 || d < K.near || d > K.keep + 260 || !p.alive) return;
  f.cd = U.rand(K.cd[0], K.cd[1]);
  var a = Math.atan2(dy, dx), c = Math.cos(a), s = Math.sin(a);
  for (var i = 0; i < K.n; i++) {
    var o = (i - K.at) * K.step;
    this.q.push({ o: e, t: i * K.gap, x: p.x + c * o, y: p.y + s * o, dmg: e.dmg * K.k });
  }
  f.s = 1; f.t = (K.n - 1) * K.gap + 0.3; f.a = a;
};

Forest.volley = function (dt) {
  var Q = this.q, K = this.K.howitzer;
  for (var i = Q.length - 1; i >= 0; i--) {
    var v = Q[i], e = v.o;
    if (e.dead) { Q.splice(i, 1); continue; }
    if ((v.t -= dt) > 0) continue;
    Q.splice(i, 1);
    var k = this.hiT(e.x, e.y, v.x, v.y), wall = k < 1, tx = e.x + (v.x - e.x) * k, ty = e.y + (v.y - e.y) * k;
    var sx = v.sx === undefined ? e.x : v.sx, sy = v.sx === undefined ? e.y : v.sy;
    if (!wall) Bosses.mark({ k: 'disc', x: v.x, y: v.y, r: K.r, t: K.tell, c: v.c || K.c, o: null, foe: true });
    this.rk.push({ x0: sx, y0: sy, x: sx, y: sy, tx: tx, ty: ty, k: 0, T: K.tell * (wall ? Math.max(0.35, k) : 1), h: 0, dmg: v.dmg, wall: wall, al: v.al });
    if (v.sx === undefined) FX.burst(e.x, e.y, 4, '#d8d2c8', 110, 0.4, 3);
    Snd.play('rocket');
  }
};

Forest.rkStep = function (dt) {
  var R = this.rk, K = this.K.howitzer, p = Game.player;
  for (var i = R.length - 1; i >= 0; i--) {
    var s = R[i];
    s.k = Math.min(1, s.k + dt / s.T);
    s.x = s.x0 + (s.tx - s.x0) * s.k; s.y = s.y0 + (s.ty - s.y0) * s.k;
    s.h = Math.sin(Math.PI * s.k) * K.arc * (s.wall ? 0.35 : 1) + (s.wall ? 30 * s.k : 0);
    if (s.k < 1) continue;
    R.splice(i, 1);
    if (s.wall) { FX.burst(s.x, s.y, 10, '#c98d5a', 170, 0.45, 4); FX.blast(s.x, s.y, 22, K.c); Snd.play('crack'); continue; }
    if (s.own) { this.echHit(s); continue; }
    FX.blast(s.x, s.y, K.r, K.c);
    FX.ring(s.x, s.y, 10, K.r, '#fff0d0', 0.4, 4);
    FX.burst(s.x, s.y, 10, '#ffd8a0', 190, 0.45, 4);
    FX.shake(2);
    Snd.play('rockLand');
    var pr = K.r + p.r * 0.5;
    if (p.alive && U.dist2(s.x, s.y, p.x, p.y) < pr * pr) p.hurt(s.al ? this.alHurt(s) : s.dmg);
  }
};

Forest.shStep = function (dt) {
  var S = this.sh, K = this.K.bunker, p = Game.player, hw = K.w / 2 + p.r * 0.6;
  for (var i = S.length - 1; i >= 0; i--) {
    var s = S[i], st = Math.min(s.left, K.speed * dt), c = Math.cos(s.a), sn = Math.sin(s.a), x1 = s.x + c * st, y1 = s.y + sn * st;
    this.lowBreak(s.x, s.y, x1, y1);
    var hit = p.alive && this.segD2(p.x, p.y, s.x, s.y, x1, y1) < hw * hw;
    s.x = x1; s.y = y1; s.left -= st;
    if (!hit && s.left > 0.5) continue;
    S.splice(i, 1);
    FX.blast(s.x, s.y, K.blast, K.c);
    FX.burst(s.x, s.y, 12, '#e8dcc0', 200, 0.45, 4);
    FX.shake(3);
    Snd.play('rockLand');
    if (hit) p.hurt(s.dmg);
  }
};

Forest.segD2 = function (px, py, x0, y0, x1, y1) {
  var ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey || 1, u = U.clamp(((px - x0) * ex + (py - y0) * ey) / l2, 0, 1), qx = x0 + ex * u - px, qy = y0 + ey * u - py;
  return qx * qx + qy * qy;
};

Forest.segT = function (w, x0, y0, dx, dy) {
  var t0 = 0, t1 = 1, a, b, c;
  if (Math.abs(dx) < 1e-6) { if (x0 <= w.x || x0 >= w.x + w.w) return -1; }
  else { a = (w.x - x0) / dx; b = (w.x + w.w - x0) / dx; if (a > b) { c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return -1; }
  if (Math.abs(dy) < 1e-6) { if (y0 <= w.y || y0 >= w.y + w.h) return -1; }
  else { a = (w.y - y0) / dy; b = (w.y + w.h - y0) / dy; if (a > b) { c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return -1; }
  return t0;
};

Forest.hiT = function (x0, y0, x1, y1) {
  var N = World.near, dx = x1 - x0, dy = y1 - y0, best = 1;
  for (var i = 0; i < N.length; i++) {
    if (N[i].low) continue;
    var t = this.segT(N[i], x0, y0, dx, dy);
    if (t >= 0 && t < best) best = t;
  }
  return best;
};

Forest.lowBreak = function (x0, y0, x1, y1) {
  var N = World.near, dx = x1 - x0, dy = y1 - y0;
  for (var i = N.length - 1; i >= 0; i--) if (N[i].low && this.segT(N[i], x0, y0, dx, dy) >= 0) this.smash(N[i]);
};

Forest.smash = function (w) {
  if (w.fl) { w.fl.life = Math.min(w.fl.life, 0.05); return; }
  var b = World.block, mx = w.x + w.w / 2, my = w.y + w.h / 2, cx = Math.floor(mx / b), cy = Math.floor(my / b), c = World.chunk(cx, cy), j = c.walls.indexOf(w);
  if (j >= 0) c.walls.splice(j, 1);
  j = World.near.indexOf(w);
  if (j >= 0) World.near.splice(j, 1);
  this.broken[Math.round(w.x) + ':' + Math.round(w.y)] = 1;
  var col = w.kind === 'stone' ? '#a8a69c' : '#8d5a34';
  FX.burst(mx, my, 16, col, 230, 0.6, 5);
  FX.burst(mx, my, 8, '#5f8a3a', 160, 0.5, 3);
  FX.ring(mx, my, 10, Math.max(w.w, w.h) * 0.7, col, 0.4, 4);
  Snd.play('crack');
  if (this.V.unwall) this.V.unwall(w, cx, cy);
};

Forest.hurtK = function (e, x, y) {
  var f = e.fly, dx = x - e.x, dy = y - e.y, L = Math.sqrt(dx * dx + dy * dy);
  if (!f || !(L > e.r * 0.3)) return 1;
  var K = this.K.bunker, c = (dx * Math.cos(f.h) + dy * Math.sin(f.h)) / L;
  if (c > K.arc) { FX.spray(x, y, Math.atan2(dy, dx), 1, '#d6d9dc', 150); return K.front; }
  return c < -K.arc ? K.rear : 1;
};

Forest.hide = function (e, quiet) {
  e.hid = 1; e.inv = true;
  if (quiet) return;
  FX.burst(e.x, e.y, 10, this.K.recon.c, 130, 0.4, 3);
  Snd.play('blink');
};
Forest.unhide = function (e) {
  e.hid = 0; e.inv = false;
  FX.ring(e.x, e.y, e.r, e.r + 34, this.K.recon.c, 0.35, 3);
  Snd.play('blinkTell');
};
Forest.ripple = function (e) {
  var c = Math.cos(e.ang), s = Math.sin(e.ang);
  if (this.wetAt(e.x, e.y, 0)) { FX.ring(e.x - c * e.r, e.y - s * e.r, 4, e.r * 1.5, '#e8fbff', 0.6, 2); return; }
  FX.spray(e.x - c * e.r * 0.5, e.y - s * e.r * 0.5, e.ang + Math.PI + U.rand(-1, 1), 3, Math.random() < 0.5 ? '#6f9e3e' : '#a8d070', 80);
};

Forest.sneak = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.recon, p = this.see();
  if (f.s === 1 || f.s === 2) {
    e.vx = e.vy = 0; e.ang = f.a;
    if (f.t > 0) return;
    if (f.s === 1) { f.s = 2; f.n = K.n; f.mk = null; }
    if (f.n > 0) {
      f.n--; f.t = K.gap;
      var c = Math.cos(f.a), s = Math.sin(f.a);
      Game.spawnEnemyBullet(e.x + c * e.r, e.y + s * e.r, f.a + U.rand(-0.03, 0.03), K.speed, e.dmg * K.k, K.c, { spear: true, life: K.len / K.speed });
      FX.spray(e.x + c * e.r * 1.2, e.y + s * e.r * 1.2, f.a, 3, K.c, 160);
      Snd.play('spit');
    } else { f.s = 3; f.t = K.show; }
    return;
  }
  Enemies.keepMove(e, d, dx, dy, sp, K.keep);
  if (f.s === 3) { if (f.t <= 0) { f.s = 0; f.cd = U.rand(K.cd[0], K.cd[1]); this.hide(e); } return; }
  if (!e.hid) this.hide(e, true);
  if ((f.L -= dt) <= 0 && (e.vx || e.vy)) { f.L = K.ripple; this.ripple(e); }
  if (f.cd > 0 || d > K.range || !p.alive || this.hiT(e.x, e.y, p.x, p.y) < 1) return;
  this.unhide(e);
  f.s = 1; f.t = K.tell; f.a = Math.atan2(dy, dx); e.vx = e.vy = 0;
  f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: f.a, len: K.len, w: K.w, t: K.tell, c: K.c, o: e });
};

Forest.brolly = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.barrier, p = this.see();
  if (f.cd <= 0 || f.tx === undefined) {
    f.cd = K.look;
    var near = this._bn || (this._bn = []), sx = 0, sy = 0, n = 0;
    Game.grid.query(e.x, e.y, K.seek, near);
    for (var i = 0; i < near.length && n < 12; i++) {
      var o = near[i];
      if (o === e || o.dead || o.boss || o.def.fo === 5) continue;
      sx += o.x; sy += o.y; n++;
    }
    f.tx = n ? sx / n : p.x; f.ty = n ? sy / n : p.y;
  }
  var tx = f.tx, ty = f.ty, qx = tx - p.x, qy = ty - p.y, ql = Math.sqrt(qx * qx + qy * qy) || 1, R = K.near + 30;
  if (ql < R) { tx = p.x + qx / ql * R; ty = p.y + qy / ql * R; }
  var gx = tx - e.x, gy = ty - e.y, gl = Math.sqrt(gx * gx + gy * gy) || 1;
  if (d < K.near) { e.vx = -dx / d * sp; e.vy = -dy / d * sp; }
  else if (gl > 24) { e.vx = gx / gl * sp; e.vy = gy / gl * sp; }
  else e.vx = e.vy = 0;
};
Forest.domeCut = function (x0, y0, x1, y1) {
  var D = this.domes, K = this.K.barrier, r2 = K.r * K.r, W = this.hyW && this.hyWall(x0, y0, x1, y1);
  if (W) return W;
  for (var i = 0; i < D.length; i++) {
    var q = D[i];
    if (q.dead || U.dist2(x0, y0, q.x, q.y) <= r2 || U.dist2(x1, y1, q.x, q.y) > r2) continue;
    var a = Math.atan2(y0 - q.y, x0 - q.x);
    FX.spray(q.x + Math.cos(a) * K.r, q.y + Math.sin(a) * K.r, a, 2, K.c, 120);
    q.domeHit = Game.time;
    return q;
  }
  return null;
};
Forest.domeBar = function (e) { var p = Game.player, R = this.K.barrier.r + 12; return !e.dead && !e.zz && (e.hp < e.maxHp || !!p && U.dist2(p.x, p.y, e.x, e.y) < R * R); };
Forest.blt = function (b, ox, oy) { this.lb = b;
  if ((this.domes.length || this.hyW) && this.domeCut(ox, oy, b.x, b.y)) return true;
  var R = this.rolls, rr = this.K.barricade.rollR + (b.r || 4);
  for (var i = R.length - 1; i >= 0; i--) {
    var o = R[i];
    if (!o.pop) continue;
    var sp = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1, px = -o.vy / sp * o.L / 2, py = o.vx / sp * o.L / 2;
    if (this.segD2(b.x, b.y, o.x + px, o.y + py, o.x - px, o.y - py) > rr * rr) continue;
    R.splice(i, 1);
    FX.burst(o.x, o.y, 16, '#9a6238', 240, 0.5, 5);
    FX.burst(o.x, o.y, 8, '#ffd8a0', 200, 0.35, 3);
    FX.ring(o.x, o.y, 8, 46, '#ffd8a0', 0.3, 3);
    Snd.play('crack');
    return true;
  }
  return false;
};

Forest.toad = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.amphibian, p = this.see();
  if (f.s === 2) {
    if (f.t <= 0) { this.land(e, f); return; }
    var left = Math.max(f.t + dt, dt);
    e.vx = (f.tx - e.x) / left; e.vy = (f.ty - e.y) / left; e.ang = f.a; e.atkCd = Math.max(e.atkCd, 0.8);
    e.lift = Math.sin(Math.PI * U.clamp(1 - f.t / K.T, 0, 1)) * K.h;
    return;
  }
  if (f.s === 3) {
    e.vx = e.vy = 0; e.openT = Math.max(0.01, f.t);
    if (f.t <= 0) { f.s = 0; e.openT = 0; e.openK = 1; f.cd = U.rand(K.cd[0], K.cd[1]); }
    return;
  }
  e.vx = dx / d * sp; e.vy = dy / d * sp;
  if (f.cd > 0 || d < K.near || d > K.far || !p.alive) return;
  var tx = p.x + this.vx * K.lead, ty = p.y + this.vy * K.lead;
  f.s = 2; f.t = K.T; f.tx = tx; f.ty = ty; f.a = Math.atan2(ty - e.y, tx - e.x); e.hop = 1; e.vx = e.vy = 0;
  f.mk = Bosses.mark({ k: 'disc', x: tx, y: ty, r: K.r * (this.wetAt(tx, ty, 0) ? K.wet : 1), t: K.T, c: K.c, o: e });
  FX.burst(e.x, e.y, 6, '#b8a27a', 120, 0.35, 3);
  Snd.play('leap');
};
Forest.land = function (e, f) {
  var K = this.K.amphibian, p = Game.player, wet = this.wetAt(f.tx, f.ty, 0), R = K.r * (wet ? K.wet : 1), pr = R + p.r * 0.5;
  e.x = f.tx; e.y = f.ty; e.vx = e.vy = 0; e.hop = 0; e.lift = 0; f.mk = null;
  FX.ring(e.x, e.y, 16, R, wet ? '#e8fbff' : K.c, 0.45, wet ? 7 : 5);
  if (wet) { FX.ring(e.x, e.y, R * 0.5, R * 1.15, '#bfe8ff', 0.6, 4); FX.burst(e.x, e.y, 18, '#e8fbff', 230, 0.55, 4); }
  else FX.burst(e.x, e.y, 12, '#b8a27a', 200, 0.45, 4);
  FX.shake(3);
  Snd.play(wet ? 'splash' : 'rockLand');
  if (p.alive && U.dist2(e.x, e.y, p.x, p.y) < pr * pr) p.hurt(e.dmg * K.k * (1 - p.st.parry));
  f.s = 3; f.t = K.sit; e.openT = K.sit; e.openK = K.open;
};

Forest.beaver = function (e, f, dt, d, dx, dy, sp) {
  var K = this.K.pontoon, p = this.see();
  if (f.s === 1) {
    e.vx = e.vy = 0; e.ang = f.a;
    if ((f.L -= dt) <= 0) { f.L = 0.09; for (var i = 0; i < f.lanes.length; i += 2) FX.spray(f.lanes[i], f.lanes[i + 1], f.a + U.rand(-0.6, 0.6), 2, '#e8fbff', 140); }
    if (f.t <= 0) { this.logsGo(e, f); f.s = 0; f.cd = U.rand(K.cd[0], K.cd[1]); }
    return;
  }
  if (f.s === 2) {
    e.vx = e.vy = 0;
    if ((f.L -= dt) <= 0) { f.L = 0.12; FX.spray(e.x, e.y, Math.atan2(f.ty - e.y, f.tx - e.x) + U.rand(-0.3, 0.3), 2, '#c98d5a', 220); }
    if (f.t <= 0) { f.s = 0; f.cd = U.rand(K.cd[0], K.cd[1]); }
    return;
  }
  e.vx = dx / d * sp; e.vy = dy / d * sp;
  if (f.cd > 0 || !p.alive || d < e.r + p.r + 40) return;
  var wet = this.wetAt(e.x, e.y, 0), v = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
  if (wet && d < K.range) this.logsPlan(e, f, dx, dy);
  else if (!wet && d < K.dam && v > K.move) this.damPlan(e, f, v);
};
Forest.logsPlan = function (e, f, dx, dy) {
  var K = this.K.pontoon, a = Math.atan2(dy, dx), c = Math.cos(a), s = Math.sin(a);
  f.s = 1; f.t = K.tell; f.a = a; f.L = 0; f.lanes = [];
  for (var i = 0; i < K.n; i++) {
    var o = (i - (K.n - 1) / 2) * K.gap, x = e.x - s * o + c * (e.r + 30), y = e.y + c * o + s * (e.r + 30);
    if (World.blocked(x, y)) continue;
    f.lanes.push(x, y);
    Bosses.mark({ k: 'line', x: x, y: y, a: a, len: K.range, w: K.L, t: K.tell, c: K.w, o: e });
  }
  e.vx = e.vy = 0;
  Snd.play('wave');
};
Forest.logsGo = function (e, f) {
  var K = this.K.pontoon, c = Math.cos(f.a), s = Math.sin(f.a), L = f.lanes;
  for (var i = 0; i < L.length; i += 2) {
    this.rolls.push({ x: L[i], y: L[i + 1], vx: c * K.roll, vy: s * K.roll, left: K.rollMax, b: 0, hit: false, spin: 0, dmg: e.dmg * K.rollK, pop: true, L: K.L });
    FX.ring(L[i], L[i + 1], 6, 50, '#e8fbff', 0.4, 3);
  }
  f.lanes = null;
  Snd.play('roll');
};
Forest.damPlan = function (e, f, v) {
  var K = this.K.pontoon, p = Game.player, h = this.hd, A = U.clamp(v * K.build + 100, K.ahead, 420), cx = p.x + Math.cos(h) * A, cy = p.y + Math.sin(h) * A;
  if (this.wetAt(cx, cy, 30) || World.blocked(cx, cy)) { f.cd = 0.5; return; }
  var a = h + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), x0 = cx - c * K.len / 2, y0 = cy - s * K.len / 2;
  this.logs.push({ x0: x0, y0: y0, a: a, len: K.len, d: K.d, t: K.build, T: K.build, f: 0, life: K.life, own: false, src: e, tree: null, R: K.d / 2, dmg: 0, foe: 0, segs: null, dam: true });
  Bosses.mark({ k: 'line', x: x0, y: y0, a: a, len: K.len, w: K.d + 12, t: K.build, c: K.c, o: e });
  f.s = 2; f.t = K.build; f.tx = cx; f.ty = cy; f.L = 0; e.vx = e.vy = 0;
  Snd.play('rollTell');
};
Forest.damUp = function (g) {
  var K = this.K.barricade, c = Math.cos(g.a), s = Math.sin(g.a), b = K.box, i;
  for (i = 0; i <= 4; i++) FX.burst(g.x0 + c * g.len * i / 4, g.y0 + s * g.len * i / 4, 5, '#9a6238', 150, 0.4, 4);
  FX.shake(2);
  Snd.play('crack');
  g.segs = [];
  for (var u = 0; u <= g.len - b * 0.3; u += K.seg) g.segs.push({ x: g.x0 + c * u - b / 2, y: g.y0 + s * u - b / 2, w: b, h: b, kind: 'blog', inst: true, low: true, fl: g });
};
Forest.damBreak = function (p) {
  var L = this.logs, rr = p.r + this.K.pontoon.d / 2 + 10;
  for (var i = 0; i < L.length; i++) {
    var g = L[i];
    if (!g.dam || !g.segs || g.life <= 0.05) continue;
    if (this.segD2(p.x, p.y, g.x0, g.y0, g.x0 + Math.cos(g.a) * g.len, g.y0 + Math.sin(g.a) * g.len) > rr * rr) continue;
    g.life = 0.05;
    FX.burst(p.x, p.y, 16, '#c98d5a', 240, 0.5, 5);
    FX.shake(4);
  }
};

Forest.airBorn = function (e) {
  var K = this.K[e.type], p = Game.player, f;
  e.air = 1;
  f = e.fly = { s: 0, t: K.circle ? U.rand(K.circle[0], K.circle[1]) : 0, cd: U.rand(K.first[0], K.first[1]), a: Math.atan2(e.y - p.y, e.x - p.x), dir: U.chance(0.5) ? 1 : -1,
    z: K.alt, px: e.x, py: e.y, mk: null, has: e.type === 'courier' ? 1 : 0, lock: 0, br: 0, bk: 1, v: 0, L: 0, go: 0, x0: 0, y0: 0, sx: 0, sy: 0, tx: 0, ty: 0, ta: null, R: 0, z0: 0, hit: false, cargo: null };
  this.n[e.type]++;
  if (e.type === 'airdrop') f.cargo = this.may('bunker') && U.chance(K.bunker) ? 'bunker' : 'amphibian';
  Enemies.firstSeen(e.type);
};

Forest.fly10 = function (e, dt, d, sp) {
  var f = e.fly;
  if (f.s && U.dist2(e.x, e.y, f.px, f.py) > 300 * 300) this.lose(e, f);
  f.px = e.x; f.py = e.y;
  f.t -= dt; f.cd -= dt;
  if (e.type === 'courier') this.post(e, f, dt, d, sp);
  else if (e.type === 'spotter') this.spot(e, f, dt, d, sp);
  else if (e.type === 'bayonet') this.stab(e, f, dt, d, sp);
  else this.carry(e, f, dt, d, sp);
};
Forest.lose = function (e, f) {
  if (f.mk) f.mk.t = 0;
  f.mk = null; f.lock = 0;
  if (e.type === 'airdrop' && f.s === 2) { e.dead = true; return; }
  f.s = 0; f.t = 0.6; f.z = this.K[e.type].alt;
};
Forest.orb = function (e, f, R, v, dt, spin) {
  var p = this.see();
  f.a += spin * f.dir * dt;
  var tx = p.x + Math.cos(f.a) * R - e.x, ty = p.y + Math.sin(f.a) * R - e.y, L = Math.sqrt(tx * tx + ty * ty) || 1;
  var k = Math.min(v, L / Math.max(dt, 0.001)) / L;
  e.vx = tx * k; e.vy = ty * k;
};
Forest.knock10 = function (e, f, x, y) {
  if (e.type === 'bayonet' && f.s >= 2) return;
  var a = Math.atan2(e.y - y, e.x - x), k = e.type === 'airdrop' ? 12 : 40;
  e.x += Math.cos(a) * k; e.y += Math.sin(a) * k;
  if (e.type === 'spotter') f.lock = 0;
  else if ((e.type === 'courier' || e.type === 'bayonet') && f.s === 1) { if (f.mk) f.mk.t = 0; f.mk = null; f.s = 0; f.t = 0.6; f.cd = Math.max(f.cd, 0.8); }
};

Forest.post = function (e, f, dt, d, sp) {
  var K = this.K.courier, p = this.see();
  if (f.s) {
    e.vx = Math.cos(f.a) * f.v; e.vy = Math.sin(f.a) * f.v; e.ang = f.a;
    if (f.t > 0) return;
    if (f.s === 1) { this.parcel(e, f); f.s = 2; f.t = U.rand(K.away[0], K.away[1]); f.v = sp * K.pass; return; }
    f.s = 0; f.a = Math.atan2(e.y - p.y, e.x - p.x);
    return;
  }
  if (!f.has && f.cd <= 0) f.has = 1;
  if (!f.has || f.cd > 0) { this.orb(e, f, K.loop, sp, dt, K.spin); e.ang = Math.atan2(e.vy, e.vx); return; }
  e.vx = (p.x - e.x) / d * sp; e.vy = (p.y - e.y) / d * sp; e.ang = Math.atan2(e.vy, e.vx);
  if (d > sp * K.pass * K.tell + 30 || !p.alive) return;
  var tx = p.x + this.vx * K.lead, ty = p.y + this.vy * K.lead, L = U.dist(e.x, e.y, tx, ty);
  f.s = 1; f.t = K.tell; f.a = Math.atan2(ty - e.y, tx - e.x); f.v = Math.max(sp, L / K.tell);
  f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: f.a, len: L + 140, w: K.w, t: K.tell, c: K.c, o: e });
  Snd.play('rushTell');
};
Forest.parcel = function (e, f) {
  var K = this.K.courier, h = K.alt - K.hang;
  f.has = 0; f.mk = null; f.cd = U.rand(K.cd[0], K.cd[1]);
  this.pk.push({ x: e.x, y: e.y, h0: h, h: h, k: 0, t: K.open, dog: U.chance(K.dog), dmg: e.dmg * K.k, a: e.ang, land: false });
  Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: K.r, t: K.open, c: K.c, o: null, foe: true });
  Snd.play('anchorDrop');
};
Forest.pkStep = function (dt) {
  var P = this.pk, K = this.K.courier, p = Game.player;
  for (var i = P.length - 1; i >= 0; i--) {
    var o = P[i];
    o.t -= dt; o.k = Math.min(1, o.k + dt / K.fall); o.h = o.h0 * (1 - o.k * o.k);
    if (o.k >= 1 && !o.land) { o.land = true; FX.burst(o.x, o.y, 8, '#b8a27a', 140, 0.35, 3); Snd.play('scrapLand'); }
    if (o.t > 0) continue;
    P.splice(i, 1);
    FX.burst(o.x, o.y, 12, '#dfe4e8', 220, 0.45, 4); FX.burst(o.x, o.y, 8, '#e2403a', 180, 0.4, 3);
    if (o.dog) {
      this.pairing = true;
      Enemies.spawn('patrol', o.x, o.y, false);
      this.pairing = false;
      Snd.play('pop');
      continue;
    }
    FX.blast(o.x, o.y, K.r, K.c); FX.ring(o.x, o.y, 10, K.r, '#fff0d0', 0.4, 4); FX.shake(3);
    Snd.play('beetleBoom');
    var pr = K.r + p.r * 0.5;
    if (p.alive && U.dist2(o.x, o.y, p.x, p.y) < pr * pr) p.hurt(o.dmg);
  }
};

Forest.spot = function (e, f, dt, d, sp) {
  var K = this.K.spotter, H = this.K.howitzer, p = this.see();
  this.orb(e, f, K.keep, sp, dt, K.spin);
  e.ang = Math.atan2(p.y - e.y, p.x - e.x);
  f.br = Math.max(0, f.br - dt);
  if (f.cd > 0 || d > K.range || !p.alive) { f.lock = 0; return; }
  var k = this.hiT(e.x, e.y, p.x, p.y);
  if (k < 1) {
    if (f.lock > 0.2) { f.br = 0.35; f.bk = k; FX.spray(e.x + (p.x - e.x) * k, e.y + (p.y - e.y) * k, Math.atan2(e.y - p.y, e.x - p.x), 3, K.c, 120); Snd.play('snap'); }
    f.lock = 0;
    return;
  }
  if (f.lock === 0 && f.br <= 0) Snd.play('lockClick');
  f.lock += dt;
  if (f.lock < K.lock) return;
  f.lock = 0; f.cd = U.rand(K.cd[0], K.cd[1]);
  var a = Math.atan2(p.y - e.y, p.x - e.x), c = Math.cos(a), s = Math.sin(a), dmg = K.dmg * Enemies.dmgMult() * (e.elite ? 1.5 : 1);
  for (var i = 0; i < H.n; i++) {
    var o = (i - H.at) * H.step;
    this.q.push({ o: e, t: i * H.gap, x: p.x + c * o, y: p.y + s * o, dmg: dmg, sx: e.x - c * K.src, sy: e.y - s * K.src });
  }
  Snd.play('lockDone');
};

Forest.stab = function (e, f, dt, d, sp) {
  var K = this.K.bayonet, p = Game.player, c = Math.cos(f.a), s = Math.sin(f.a);
  if (f.s === 3) {
    if (U.dist2(e.x, e.y, f.sx, f.sy) > 300 * 300) { e.air = 1; f.s = 0; f.t = 0.6; f.z = K.alt; return; }
    e.x = f.sx; e.y = f.sy; e.vx = e.vy = 0; e.ang = f.a; e.atkCd = Math.max(e.atkCd, 0.3);
    if (f.t > 0) return;
    e.air = 1; f.s = 4; f.t = K.rise; f.z0 = 0;
    FX.burst(e.x, e.y, 10, '#7a5a3a', 170, 0.4, 3);
    Snd.play('pop');
    return;
  }
  if (f.s === 4) {
    f.z = U.lerp(f.z0, K.alt, U.clamp(1 - f.t / K.rise, 0, 1));
    e.vx = c * sp * 0.6; e.vy = s * sp * 0.6; e.ang = f.a;
    if (f.t > 0) return;
    f.s = 0; f.z = K.alt; f.t = U.rand(K.circle[0], K.circle[1]); f.cd = U.rand(K.cd[0], K.cd[1]); f.a = Math.atan2(e.y - p.y, e.x - p.x);
    return;
  }
  if (f.s === 1) {
    e.vx = e.vy = 0; e.ang = f.a;
    if (f.t > 0) return;
    f.s = 2; f.go = 0; f.mk = null;
    Snd.play('jet');
    return;
  }
  if (f.s === 2) {
    var x0 = f.x0 + c * f.go, y0 = f.y0 + s * f.go, hw = K.w / 2 + p.r * 0.6, ki = 1 / Math.max(dt, 0.001);
    f.go = Math.min(f.L, f.go + K.dive * dt);
    var x1 = f.x0 + c * f.go, y1 = f.y0 + s * f.go;
    e.vx = (x1 - e.x) * ki; e.vy = (y1 - e.y) * ki; e.ang = f.a;
    f.z = K.alt * (1 - f.go / f.L);
    if (!f.hit && p.alive && this.segD2(p.x, p.y, x0, y0, x1, y1) < hw * hw) {
      f.hit = true; p.hurt(e.dmg * K.k * (1 - p.st.parry));
      FX.burst(p.x, p.y, 10, '#ffd0e4', 200, 0.4, 4); FX.shake(3);
      Snd.play('slash');
      f.s = 4; f.t = K.rise; f.z0 = f.z;
      return;
    }
    if (f.go < f.L - 0.01) return;
    var wet = this.wetAt(x1, y1, 0);
    f.s = 3; f.t = K.stuck; f.z = 0; f.sx = x1; f.sy = y1; f.px = x1; f.py = y1; e.air = 0; e.atkCd = Math.max(e.atkCd, 0.3);
    FX.burst(x1, y1, 16, wet ? '#e8fbff' : '#7a5a3a', 220, 0.5, 4); FX.ring(x1, y1, 8, 44, wet ? '#bfe8ff' : '#b8a27a', 0.4, 4); FX.shake(3);
    Snd.play(wet ? 'splash' : 'rockLand');
    return;
  }
  p = this.see(); this.orb(e, f, K.orbit, sp * K.chase, dt, K.spin);
  e.ang = Math.atan2(p.y - e.y, p.x - e.x);
  if (f.t > 0 || f.cd > 0 || !p.alive || d > K.orbit * 1.6) return;
  var tx = p.x + this.vx * K.lead, ty = p.y + this.vy * K.lead, a = Math.atan2(ty - e.y, tx - e.x), L = U.dist(e.x, e.y, tx, ty) + K.over;
  L *= this.hiT(e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L);
  if (L < 90) { f.t = 0.4; return; }
  f.s = 1; f.t = K.tell; f.a = a; f.L = L; f.x0 = e.x; f.y0 = e.y; f.go = 0; f.hit = false; e.vx = e.vy = 0;
  f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: a, len: L, w: K.w, t: K.tell, c: K.c, o: e });
  Snd.play('rushTell');
};

Forest.carry = function (e, f, dt, d, sp) {
  var K = this.K.airdrop, p = this.see(), gx, gy, gl, v, tx, ty;
  if (f.s === 2) {
    f.z = Math.min(K.alt, f.z + 90 * dt);
    e.vx = Math.cos(f.a) * sp * 1.5; e.vy = Math.sin(f.a) * sp * 1.5; e.ang = f.a;
    if (f.t <= 0) e.dead = true;
    return;
  }
  if (f.s === 1) {
    gx = f.tx - e.x; gy = f.ty - e.y; gl = Math.sqrt(gx * gx + gy * gy) || 1; v = Math.min(sp * 2, gl / Math.max(dt, 0.001));
    e.vx = gx / gl * v; e.vy = gy / gl * v;
    f.z = U.lerp(K.alt, K.hang, U.clamp(1 - f.t / K.tell, 0, 1));
    if (f.t <= 0) this.unload(e, f);
    return;
  }
  if (f.ta === null && d < 520) { f.ta = Math.atan2(e.y - p.y, e.x - p.x) + U.rand(-K.spread, K.spread); f.R = U.rand(K.near[0], K.near[1]); f.go = 0; }
  if (f.ta === null) { e.vx = (p.x - e.x) / d * sp; e.vy = (p.y - e.y) / d * sp; e.ang = Math.atan2(e.vy, e.vx); return; }
  f.go += dt;
  tx = p.x + Math.cos(f.ta) * f.R; ty = p.y + Math.sin(f.ta) * f.R;
  if (f.go > 4 && d < 420) { tx = e.x; ty = e.y; }
  gx = tx - e.x; gy = ty - e.y; gl = Math.sqrt(gx * gx + gy * gy) || 1; v = Math.min(sp, gl / Math.max(dt, 0.001));
  e.vx = gx / gl * v; e.vy = gy / gl * v;
  if (gl > 2) e.ang = Math.atan2(gy, gx);
  if (gl > 40 || !p.alive) return;
  if (World.inWalls(World.near, tx, ty, Enemies.defs[f.cargo].r)) { f.ta += 0.35; f.go = Math.min(f.go, 3); return; }
  f.s = 1; f.t = K.tell; f.tx = tx; f.ty = ty;
  f.mk = Bosses.mark({ k: 'disc', x: tx, y: ty, r: K.r, t: K.tell, c: K.c, o: e });
  Snd.play('anchorDrop');
};
Forest.unload = function (e, f) {
  var K = this.K.airdrop, p = Game.player, m = Enemies.put(f.cargo, f.tx, f.ty);
  f.cargo = null; f.mk = null; f.s = 2; f.t = K.leave; f.a = Math.atan2(e.y - p.y, e.x - p.x);
  if (m) this.thud(m, K.r, true);
};
Forest.thud = function (m, R, hurt) {
  var p = Game.player, pr = R + p.r * 0.5;
  FX.ring(m.x, m.y, 12, R, '#e8e4d8', 0.45, 5); FX.burst(m.x, m.y, 14, '#b8a27a', 210, 0.5, 4); FX.shake(3);
  Snd.play('scrapLand');
  if (hurt && p.alive && U.dist2(m.x, m.y, p.x, p.y) < pr * pr) p.hurt(m.dmg * this.K.airdrop.k * (1 - p.st.parry));
};
Forest.fall = function (e, f, dt) {
  f.drop -= dt; e.vx = e.vy = 0; e.atkCd = Math.max(e.atkCd, 0.2);
  var q = 1 - Math.max(0, f.drop) / this.K.airdrop.drop;
  e.lift = f.dz * (1 - q * q);
  if (f.drop > 0) return;
  f.drop = 0; e.hop = 0; e.lift = 0;
  this.thud(e, e.r * 1.6, false);
};
Forest.down = function (e) {
  var f = e.fly, K = this.K.airdrop;
  if (!f) return;
  if (e.type === 'courier' && f.has) { World.drop(e.x, e.y, null, true); FX.ring(e.x, e.y, 6, 40, this.K.courier.c, 0.35, 3); return; }
  if (e.type !== 'airdrop' || !f.cargo || f.s > 1) return;
  var m = Enemies.put(f.cargo, e.x, e.y);
  f.cargo = null;
  if (!m) return;
  m.hp = m.maxHp * K.half; m.hop = 1; m.fly.drop = K.drop; m.fly.dz = Math.max(0, f.z - K.hang); m.lift = m.fly.dz;
};

Forest.draw = function (ctx) {
  var i, s, R = this.rk, S = this.sh; if (this.alS) this.alDraw(ctx);
  if (this.logs.length || this.rolls.length) this.drawLogs(ctx);
  this.drawAir(ctx);
  if (this.domes.length) this.drawDomes(ctx);
  for (i = 0; i < Game.enemies.length; i++) { s = Game.enemies[i]; if (s.boss && s.bd && s.bd.id === 'altitude' && !s.dead) this.drawHawk(ctx, s); }
  if (this.waves.length || this.jets.length) this.drawWaves(ctx);
  if (this.kon || this.wrecks.length || this.wag) this.drawKon(ctx); if (this.tp || this.px || this.tpF.length) this.tpDraw(ctx); this.mnDraw(ctx); this.skDraw(ctx); if (this.hy || this.dc) this.hyDraw(ctx); this.moDraw(ctx);
  if (!R.length && !S.length) return;
  ctx.save();
  for (i = 0; i < R.length; i++) {
    s = R[i];
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#2b2826'; ctx.strokeStyle = this.K.howitzer.c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x, s.y - s.h * 0.5, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  for (i = 0; i < S.length; i++) {
    s = S[i];
    ctx.fillStyle = '#2b2826'; ctx.strokeStyle = this.K.bunker.c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};

Forest.drawDomes = function (ctx) {
  var D = this.domes, R = this.K.barrier.r;
  ctx.save();
  ctx.strokeStyle = this.K.barrier.c; ctx.fillStyle = this.K.barrier.c; ctx.lineWidth = 3;
  for (var i = 0; i < D.length; i++) {
    var q = D[i], h = Game.time - (q.domeHit || -9), fl = h >= 0 && h < 0.18 ? 1 - h / 0.18 : 0;
    ctx.globalAlpha = 0.1 + 0.15 * fl; ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.75; ctx.stroke();
  }
  ctx.restore();
};
Forest.drawHid = function (ctx, e) {
  ctx.save();
  ctx.globalAlpha = 0.22 + 0.12 * Math.sin(Game.time * 7 + e.phase); ctx.strokeStyle = '#c8fff6'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.3, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
};

Forest.drawWater = function (ctx) {
  var P = World.pools, i, q;
  this.drawRoads(ctx);
  if (this.konRoad) this.drawRoad(ctx);
  ctx.fillStyle = this.tone2('shore2');
  for (i = 0; i < P.length; i++) { q = P[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r + 12, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = this.tone2('water2');
  for (i = 0; i < P.length; i++) { q = P[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = this.tone2('deep2');
  for (i = 0; i < P.length; i++) { q = P[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 0.72, 0, Math.PI * 2); ctx.fill(); }
  if (this.sl) this.drawSl(ctx);
  this.drawBridges(ctx);
};

Forest.drawAir = function (ctx) {
  var L = Game.enemies, S = this.shots, i, e, b;
  ctx.save();
  for (i = 0; i < L.length; i++) {
    e = L[i];
    if (e.dead || e.def.mb || e.toss > 0) continue;
    if (!e.air) { if (e.def.fo > 7 && e.fly && e.fly.s === 3) this.drawStuck(ctx, e); continue; }
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(e.x + 14, e.y + 22, e.r * 0.9, e.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.7, 0, Math.PI * 2); ctx.stroke();
    if (e.def.fo) { this.drawAir10(ctx, e); continue; }
    if (e.fly && e.fly.s >= 2) { ctx.globalAlpha = 1; ctx.strokeStyle = '#ffe04a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 2.2, 0, Math.PI * 2); ctx.stroke(); }
  }
  if (this.pk.length) this.drawPk(ctx);
  ctx.globalAlpha = 1; ctx.lineCap = 'round';
  for (var q = 0; q < 2; q++) {
    ctx.strokeStyle = q ? '#e8f6ff' : '#3d8dff'; ctx.lineWidth = q ? 2 : 6; ctx.beginPath();
    for (i = 0; i < S.length; i++) { b = S[i]; if (b.fe || b.boom || b.home || b.net) continue; e = q ? 0.012 : 0.04; ctx.moveTo(b.x - b.vx * e, b.y - b.vy * e); ctx.lineTo(b.x, b.y); }
    ctx.stroke();
  }
  var pl = Game.player, G2 = pl && pl.g2, tg = G2 && G2.tg;
  if (G2 && G2.kick > 0 && !G2.g.beam && pl.alive) { ctx.globalAlpha = G2.kick; ctx.fillStyle = '#3d8dff'; ctx.beginPath(); ctx.arc(pl.x + Math.cos(G2.a) * 20, pl.y + Math.sin(G2.a) * 20, 5 + 7 * G2.kick, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  if (tg && !tg.dead && tg.air && Game.running) { ctx.strokeStyle = '#3d8dff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * 2.3, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = '#f4fbff'; ctx.lineWidth = 5; ctx.beginPath();
  for (i = 0; i < S.length; i++) { b = S[i]; if (!b.fe) continue; ctx.moveTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); ctx.lineTo(b.x, b.y); }
  ctx.stroke();
  this.draw12(ctx);
  ctx.restore();
};
Forest.draw12 = function (ctx) {
  var S = this.shots, N = this.nets, p = Game.player, i, b, e, R;
  ctx.lineCap = 'round';
  for (i = 0; i < S.length; i++) {
    b = S[i];
    if (b.boom) { ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill(); }
    else if (b.home) {
      ctx.strokeStyle = '#b9b4ad'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.09, b.y - b.vy * 0.09); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.012, b.y - b.vy * 0.012); ctx.lineTo(b.x, b.y); ctx.stroke();
    } else if (b.net) {
      R = 4 + 7 * Math.min(1, b.tr / 120); ctx.strokeStyle = '#f4f1e6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, Math.PI * 2);
      ctx.moveTo(b.x - R, b.y); ctx.lineTo(b.x + R, b.y); ctx.moveTo(b.x, b.y - R); ctx.lineTo(b.x, b.y + R); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#f4f1e6'; ctx.lineWidth = 2;
  for (i = 0; i < N.length; i++) {
    e = N[i]; if (e.dead) continue; R = e.r * 1.5;
    ctx.globalAlpha = 0.6 + 0.3 * Math.sin(Game.time * 9); ctx.beginPath(); ctx.arc(e.x, e.y, R, 0, Math.PI * 2);
    ctx.moveTo(e.x - R * 0.7, e.y - R * 0.7); ctx.lineTo(e.x + R * 0.7, e.y + R * 0.7); ctx.moveTo(e.x + R * 0.7, e.y - R * 0.7); ctx.lineTo(e.x - R * 0.7, e.y + R * 0.7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  var G = p && p.g2, t = G && G.tg;
  if (G && G.beam && t && !t.dead) {
    var g = U.clamp((Math.abs(G.beam) - 1) / ((G.g.heat || 1.8) - 1), 0, 1);
    ctx.strokeStyle = g > 0.5 ? '#ff8a3a' : '#7fe6ff'; ctx.lineWidth = 2 + 3 * g; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(p.x + Math.cos(G.a) * 12, p.y + Math.sin(G.a) * 12); ctx.lineTo(t.x, t.y); ctx.stroke(); ctx.globalAlpha = 1;
  }
};
Forest.drawAir10 = function (ctx, e) {
  var f = e.fly, p = this.see(), K = this.K, g, w;
  ctx.globalAlpha = 1;
  if (e.type === 'courier' && f.has) { this.drawBox(ctx, e.x, e.y + e.r * 0.9, 7); return; }
  if (e.type === 'spotter') {
    if (f.lock > 0) {
      g = f.lock / K.spotter.lock;
      ctx.strokeStyle = K.spotter.c; ctx.globalAlpha = 0.35 + 0.6 * g; ctx.lineWidth = 1.5 + 2.5 * g;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (3.2 - 2 * g), 0, Math.PI * 2); ctx.stroke();
    } else if (f.br > 0) {
      ctx.strokeStyle = K.spotter.c; ctx.globalAlpha = f.br * 2; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + (p.x - e.x) * f.bk, e.y + (p.y - e.y) * f.bk); ctx.stroke();
      ctx.setLineDash([]);
    }
    return;
  }
  if (e.type === 'airdrop' && f.cargo) {
    var cd = Enemies.defs[f.cargo], cy = e.y + e.r * 0.9 + (K.airdrop.alt - f.z) * 0.3, r = cd.r * 0.8;
    ctx.strokeStyle = '#1c2a24'; ctx.lineWidth = 1.5;
    for (w = -1; w <= 1; w += 2) { ctx.beginPath(); ctx.moveTo(e.x + w * e.r * 0.4, e.y); ctx.lineTo(e.x + w * r * 0.7, cy - r * 0.6); ctx.stroke(); }
    ctx.fillStyle = cd.body; ctx.strokeStyle = cd.trim; ctx.lineWidth = 2;
    ctx.fillRect(e.x - r, cy - r * 0.6, r * 2, r * 1.2); ctx.strokeRect(e.x - r, cy - r * 0.6, r * 2, r * 1.2);
  }
};
Forest.drawStuck = function (ctx, e) {
  ctx.globalAlpha = 0.7; ctx.fillStyle = '#5a4230';
  ctx.beginPath(); ctx.ellipse(e.x + Math.cos(e.fly.a) * e.r * 0.8, e.y + Math.sin(e.fly.a) * e.r * 0.8, e.r * 0.9, e.r * 0.6, e.fly.a, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.6 + 0.3 * Math.sin(Game.time * 10); ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.8, 0, Math.PI * 2); ctx.stroke();
};
Forest.drawBox = function (ctx, x, y, s, hot) {
  ctx.fillStyle = hot ? '#ffffff' : '#dfe4e8'; ctx.fillRect(x - s, y - s, s * 2, s * 2);
  ctx.fillStyle = '#e2403a'; ctx.fillRect(x - s * 0.22, y - s, s * 0.44, s * 2); ctx.fillRect(x - s, y - s * 0.22, s * 2, s * 0.44);
};
Forest.drawPk = function (ctx) {
  var P = this.pk;
  for (var i = 0; i < P.length; i++) {
    var o = P[i];
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 4, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    this.drawBox(ctx, o.x, o.y - o.h * 0.5, 8, o.t < 0.35 && Math.sin(Game.time * 40) > 0);
  }
};

Forest.bossDefs = [{
  id: 'barricade', map: 'forest', fem: true, shape: 4, hpMul: 0.55, dmgMul: 1.4, speed: 36, r: 50, tier: 0,
  body: '#f0a82a', trim: '#ff6a3a',
  ru: { n: 'ЗАСЕКА', d: 'Лесная машина на гусеницах: подпиливает дерево - по полосе тени падает ствол и лежит стеной. Пила бьёт кругом перед ней, у кормы безопасно. Клешня бросает бревно, от стены оно отскакивает один раз. Пила застряла в бревне - бей, урон x1.6' },
  en: { n: 'BARRICADE', d: 'A tracked forest machine: it saws a tree and the trunk falls along a shadow lane, then lies as a wall. Its saw hits a circle in front, the stern is safe. The claw throws a log that bounces off a wall once. Saw stuck in a log - hit it, x1.6 damage' },
  phases: [0.5],
  ai: function (e, dt, d) { Forest.bossStep(e, dt, d); },
  onPhase: function (e) { e.t1 = 0.6; if (e.m) e.m.cdF = 0; },
  onReset: function (e) { Forest.bossReset(e); }
}, {
  id: 'altitude', map: 'forest', fem: true, shape: 3, hpMul: 0.5, dmgMul: 1.3, speed: 85, r: 46, mdl: 0.6, tier: 0,
  body: '#dfe5e8', trim: '#4fd8ff',
  ru: { n: 'ВЫСОТА', d: 'Лабораторная птица-машина с турбинами в крыльях: почти весь бой в воздухе, первая пушка её не достаёт. Вторая пушка глушит турбину - она падает на 5 секунд, урон x1.5. Пике по полосе тени, перья веером кругов, когти хватают машину и бросают - рывок в круге спасает. С половины здоровья садится сама и бьёт крыльями' },
  en: { n: 'ALTITUDE', d: 'A lab bird-machine with turbines in its wings: it spends most of the fight in the air, out of reach of your main gun. The second gun stalls a turbine - it falls for 5 seconds, x1.5 damage. It dives along a shadow lane, throws feathers in a fan of circles, and its claws grab your car and throw it - a dash inside the circle saves you. From half health it lands by itself and strikes with its wings' },
  phases: [0.5],
  ai: function (e, dt, d) { Forest.hawkStep(e, dt, d); },
  onPhase: function (e) { e.t1 = 0.8; },
  onReset: function (e) { Forest.hawkReset(e); }
}, {
  id: 'sluice', map: 'forest', shape: 4, hpMul: 0.49, dmgMul: 1.4, speed: 34, r: 58, mdl: 0.7, tier: 0,
  body: '#6e7f8f', trim: '#3fa8ff',
  ru: { n: 'ШЛЮЗ', d: 'Ходячие ворота в русле: раз в 14 секунд, а с половины здоровья раз в 10, поднимают или спускают воду. В высокой пойма залита и враги без поплавков глохнут, в низкой по сухому дну можно подъехать вплотную. Вал идёт по руслу - уйди на берег или за камень; пока щит поднят, урон x1.6. Водомёты режут полосами и сносят вбок. Встал между башнями - щит падает' },
  en: { n: 'SLUICE', d: 'Walking floodgates in a riverbed: every 14 seconds, or every 10 below half health, it raises or drains the water. At high water the floodplain floods and enemies without floats stall, at low water you can drive right up along the dry bed. Its wave rolls down the riverbed - get onto the bank or behind a rock; while the shield is up, x1.6 damage. Water cannons cut lanes and push you sideways. Stand between the towers and the shield drops' },
  phases: [0.5],
  ai: function (e, dt, d) { Forest.slStep(e, dt, d); },
  onPhase: function (e) { e.t1 = 0.8; },
  onReset: function (e) { Forest.slReset(e); }
}, {
  id: 'convoy', map: 'forest', shape: 4, hpMul: 0.66, dmgMul: 1.4, speed: 110, r: 32, tier: 0,
  body: '#6b7886', trim: '#ffcf3a',
  ru: { n: 'КОНВОЙ', d: 'Колонна из четырёх машин на кольцевой дороге, здоровье общее. Головная таранит по полосе, без неё колонна ползёт вдвое медленнее. Ракетная кладёт дорожку из шести кругов, щитовая держит купол над соседями (урон по ним x0.4), ремонтная чинит самую битую. Подбитая машина встаёт стеной, остальные 2 секунды открыты бортом - урон x1.4. Последняя разгоняется и бросается трижды подряд' },
  en: { n: 'CONVOY', d: 'A column of four vehicles on a ring road, sharing one health pool. The lead one rams along a lane; without it the column crawls at half speed. The rocket one lays a track of six circles, the shield one keeps a dome over its neighbours (x0.4 damage to them), the repair one fixes the most damaged. A destroyed vehicle becomes a wall, the rest show their sides for 2 seconds - x1.4 damage. The last one speeds up and charges three times in a row' },
  phases: null,
  ai: function (e, dt, d) { Forest.konStep(e, dt, d); },
  onPhase: function (e) { e.t1 = 0.6; },
  onReset: function (e) { Forest.konReset(e); }
}];
Forest.K.tag = { T: 1.2, in: 0.12, out: 0.28, s: 18, s1: 14 };
Forest.tags = [];
Forest.moves = {
  barricade: {
    fell: { ru: 'ВАЛИТ ДЕРЕВО', en: 'FALLING TREE', tr: 'AĞAÇ DEVRİLİYOR', de: 'BAUM FÄLLT', es: 'CAE UN ÁRBOL', pt: 'ÁRVORE CAINDO' },
    saw: { ru: 'ПИЛА ПО КРУГУ', en: 'SAW SWEEP', tr: 'TESTERE TURU', de: 'SÄGE IM KREIS', es: 'SIERRA CIRCULAR', pt: 'SERRA CIRCULAR' },
    roll: { ru: 'БРОСОК БРЕВНА', en: 'LOG THROW', tr: 'KÜTÜK ATIŞI', de: 'STAMMWURF', es: 'LANZA UN TRONCO', pt: 'LANÇA UM TRONCO' }
  },
  altitude: {
    dive: { ru: 'ПИКЕ', en: 'DIVE', tr: 'DALIŞ', de: 'STURZFLUG', es: 'PICADO', pt: 'MERGULHO' },
    fan: { ru: 'ВЕЕР ПЕРЬЕВ', en: 'FEATHER FAN', tr: 'TÜY YELPAZESİ', de: 'FEDERFÄCHER', es: 'ABANICO DE PLUMAS', pt: 'LEQUE DE PENAS' },
    claw: { ru: 'ХВАТ КОГТЯМИ', en: 'CLAW GRAB', tr: 'PENÇE', de: 'KRALLENGRIFF', es: 'GARRAS', pt: 'GARRAS' },
    wing: { ru: 'УДАР КРЫЛОМ', en: 'WING STRIKE', tr: 'KANAT DARBESİ', de: 'FLÜGELSCHLAG', es: 'GOLPE DE ALA', pt: 'GOLPE DE ASA' }
  },
  sluice: {
    wave: { ru: 'ВАЛ ВОДЫ', en: 'FLOOD WAVE', tr: 'SU DALGASI', de: 'FLUTWELLE', es: 'GRAN OLA', pt: 'GRANDE ONDA' },
    jet: { ru: 'ВОДОМЁТЫ', en: 'WATER CANNONS', tr: 'SU TOPLARI', de: 'WASSERWERFER', es: 'CAÑONES DE AGUA', pt: 'CANHÕES DE ÁGUA' },
    gate: { ru: 'ЩИТ ПАДАЕТ', en: 'GATE DROP', tr: 'KAPAK İNİYOR', de: 'TOR FÄLLT', es: 'CAE LA COMPUERTA', pt: 'COMPORTA CAINDO' },
    up: { ru: 'ВОДА ПОДНИМАЕТСЯ', en: 'WATER RISES', tr: 'SU YÜKSELİYOR', de: 'WASSER STEIGT', es: 'SUBE EL AGUA', pt: 'ÁGUA SUBINDO' },
    down: { ru: 'ВОДА УХОДИТ', en: 'WATER DRAINS', tr: 'SU ÇEKİLİYOR', de: 'WASSER SINKT', es: 'BAJA EL AGUA', pt: 'ÁGUA BAIXANDO' }
  },
  convoy: {
    ram: { ru: 'ТАРАН', en: 'RAM', tr: 'KOÇBAŞI', de: 'RAMMSTOSS', es: 'EMBESTIDA', pt: 'INVESTIDA' },
    rk: { ru: 'РАКЕТЫ', en: 'ROCKETS', tr: 'ROKETLER', de: 'RAKETEN', es: 'COHETES', pt: 'FOGUETES' },
    last: { ru: 'ТРИ ТАРАНА', en: 'TRIPLE RAM', tr: 'ÜÇLÜ KOÇBAŞI', de: 'DREI RAMMSTÖSSE', es: 'TRIPLE EMBESTIDA', pt: 'INVESTIDA TRIPLA' },
    dome: { ru: 'КУПОЛ СОСЕДЯМ', en: 'SHIELDS ALLIES', tr: 'KOMŞULARA KUBBE', de: 'KUPPEL FÜR NACHBARN', es: 'CÚPULA A VECINOS', pt: 'CÚPULA AOS VIZINHOS' },
    fix: { ru: 'РЕМОНТ', en: 'REPAIRS', tr: 'ONARIM', de: 'REPARATUR', es: 'REPARACIÓN', pt: 'REPARO' }
  },
  teleport: {
    volley: { ru: 'ЗАЛП ИЗ ВОРОТ', en: 'GATE VOLLEY', tr: 'KAPIDAN YAYLIM', de: 'SALVE AUS DEM TOR', es: 'SALVA DEL PORTAL', pt: 'SALVA DO PORTAL' },
    pull: { ru: 'ТЯНЕТ К СЕБЕ', en: 'PULLS YOU IN', tr: 'KENDİNE ÇEKİYOR', de: 'SOG', es: 'TE ATRAE', pt: 'PUXA VOCÊ' },
    beam: { ru: 'ЛУЧ МЕЖДУ ВОРОТАМИ', en: 'BEAM BETWEEN GATES', tr: 'KAPILAR ARASI IŞIN', de: 'STRAHL VON TOR ZU TOR', es: 'RAYO ENTRE PORTALES', pt: 'RAIO ENTRE PORTAIS' },
    move: { ru: 'ВОРОТА ПЕРЕЕЗЖАЮТ', en: 'GATE MOVES', tr: 'KAPI TAŞINIYOR', de: 'TOR WANDERT', es: 'EL PORTAL SE MUEVE', pt: 'O PORTAL SE MOVE' }
  },
  hybrid: {
    kov: { ru: 'УДАР КОВШОМ', en: 'SCOOP SWING', tr: 'KEPÇE DARBESİ', de: 'SCHAUFELHIEB', es: 'GOLPE DE PALA', pt: 'GOLPE DE CAÇAMBA' },
    kor: { ru: 'КОРНИ ИЗ ЗЕМЛИ', en: 'ROOTS ERUPT', tr: 'YERDEN KÖKLER', de: 'WURZELN BRECHEN AUS', es: 'BROTAN RAÍCES', pt: 'RAÍZES DO CHÃO' },
    sbr: { ru: 'СБРОС КАПСУЛ', en: 'POD DROP', tr: 'KAPSÜL YAĞMURU', de: 'KAPSELABWURF', es: 'LLUVIA DE CÁPSULAS', pt: 'CHUVA DE CÁPSULAS' },
    stv: { ru: 'УДАР СТВОЛОМ', en: 'TRUNK SLAM', tr: 'GÖVDE DARBESİ', de: 'STAMMHIEB', es: 'GOLPE DE TRONCO', pt: 'GOLPE DE TRONCO' },
    zalp: { ru: 'ЗАЛП ПО ТЕБЕ', en: 'SHELLS INCOMING', tr: 'SANA YAYLIM ATEŞİ', de: 'SALVE AUF DICH', es: 'SALVA HACIA TI', pt: 'SALVA EM VOCÊ' },
    grow: { ru: 'ВСТАЁТ КРУПНЕЕ', en: 'GROWS BIGGER', tr: 'BÜYÜYOR', de: 'WIRD GRÖSSER', es: 'CRECE', pt: 'FICA MAIOR' }
  }
};
Forest.moveName = function (e, key) { var M = e.bd ? e.bd.moves || this.moves[e.bd.id] : e.def.moves, n = M && M[key]; return n ? n[I18N.lang] || n.en || n.ru : ''; };
Forest.moveTag = function (e, key, at, soft) {
  var D = e.tagD || (e.tagD = {}), L = this.tags, T = Game.time, i;
  if (D[key] || soft && !D.n) return;
  for (i = L.length - 1; i >= 0; i--) {
    var q = L[i], a = T - q.t;
    if (a >= 0 && a < this.K.tag.T && q.e === e && soft) return;
    if (a < 0 || a >= this.K.tag.T || q.e === e) L.splice(i, 1); else continue;
    if (q.soft && q.e === e && a >= 0 && a < 0.8) { D[q.key] = 0; D.n--; }
  }
  D[key] = 1; D.n = (D.n || 0) + 1;
  L.push({ e: e, at: at || e, key: key, t: T, soft: soft });
};
Forest.tagDraw = function (ctx) {
  var L = this.tags, K = this.K.tag, W = Game.w, H = Game.h, s = this._tgS || (this._tgS = {}), B = null, i, j;
  if (!L.length) return;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (i = L.length - 1; i >= 0; i--) {
    var q = L[i], a = Game.time - q.t, o = q.at, n = this.moveName(q.e, q.key);
    if (a < 0 || a >= K.T || q.e.dead || o.dead || !n) { L.splice(i, 1); continue; }
    if (window.View3D && View3D.on) { View3D.toScreen(o.x, o.y, o.r * 2.4 + 6, s); s.y -= 20; }
    else { s.x = (o.x - Game.cam.x) * Game.scale + W / 2; s.y = (o.y - o.r * 1.5 - Game.cam.y) * Game.scale + H / 2 - 22; }
    var fs = W < 560 ? K.s1 : K.s, k = Math.min(1, a / K.in), al = Math.min(k, (K.T - a) / K.out);
    ctx.font = '900 ' + fs + 'px Verdana, sans-serif';
    var w = ctx.measureText(n).width / 2 + 10, h = fs / 2 + 6, x = U.clamp(s.x, w + 8, W - w - 8), y = U.clamp(s.y, h + 8, H - h - 8);
    B = B || Game.hudBoxes();
    for (j = 0; j < B.length * 2; j += 4) {
      var b = j % B.length;
      if (x + w < B[b] - 6 || x - w > B[b + 2] + 6) continue;
      if (B[b + 3] < H * 0.45) y = Math.max(y, B[b + 3] + h + 6); else if (B[b + 1] > H * 0.55) y = Math.min(y, B[b + 1] - h - 6);
    }
    ctx.globalAlpha = al;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(Game.dpr, Game.dpr);
    ctx.translate(x, y); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
    ctx.fillStyle = 'rgba(15,12,9,.74)';
    ctx.beginPath(); ctx.moveTo(-w + 5, -h); ctx.lineTo(w, -h); ctx.lineTo(w - 5, h);
    if (Math.abs(x - s.x) < 2 && Math.abs(y - s.y) < 2) { ctx.lineTo(6, h); ctx.lineTo(0, h + 7); ctx.lineTo(-6, h); }
    ctx.lineTo(-w, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = (q.e.bd || q.e.def).trim;
    ctx.fillRect(-w + 5, -h, w * 2 - 5, 2);
    ctx.fillText(n, 0, 1);
  }
  ctx.restore();
};
Forest.logs = [];
Forest.rolls = [];
Forest.felled = {};

Forest.lair = function (pos, p, bd) {
  if (bd && bd.id === 'sluice') return this.slLair(pos, p);
  var ml = this.moLair(pos, p, bd); if (ml) return ml; if (bd && bd.id === 'convoy') return this.konLair(pos, p); if (bd && bd.id === 'teleport') return this.tpLair(pos, p);
  var L = CFG.boss.lair, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i;
  for (i = 0; i < A.length; i++) {
    var g = A[i].glade;
    if (!g) continue;
    var d = U.dist(p.x, p.y, g.x, g.y);
    if (d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
    var s = Math.abs(d - (L.dMin + L.dMax) / 2);
    if (s < bs) { bs = s; best = g; }
  }
  if (!best) return this.offBase(pos);
  var a = Math.atan2(p.y - best.y, p.x - best.x);
  return { x: best.x + Math.cos(a) * 120, y: best.y + Math.sin(a) * 120 };
};

Forest.offBase = function (pos) {
  var b = World.block, o = this.inBase(this.around(Math.floor(pos.x / b), Math.floor(pos.y / b)).reduce(function (L, d) { return L.concat(Forest.basesOf(d)); }, []), pos.x, pos.y, 80);
  if (!o) return pos;
  var a = Math.atan2(pos.y - o.y, pos.x - o.x), d = o.R * this.K.base.clr + 120;
  return { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d };
};
Forest.slLair = function (pos, p) {
  var L = CFG.boss.lair, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i, j;
  for (i = 0; i < A.length; i++) for (j = 0; j < A[i].pools.length; j++) {
    var q = A[i].pools[j], d = U.dist(p.x, p.y, q.x, q.y);
    if (q.r < 50 || d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
    var s = Math.abs(d - (L.dMin + L.dMax) / 2);
    if (s < bs) { bs = s; best = q; }
  }
  return best ? { x: best.x, y: best.y } : this.offBase(pos);
};
Forest.bossCd = function (e) { var K = this.K.barricade, c = e.ph > 0 ? K.cd2 : K.cd; return U.rand(c[0], c[1]); };
Forest.bossReset = function (e) {
  var m = e.m;
  if (m) { m.act = 0; m.cdF = m.cdF || 0; m.cdS = m.cdS || 0; m.cdR = m.cdR || 0; if (m.jam) { this.unjam(m.jam); m.jam = null; } }
  e.aim = 0;
  for (var i = this.logs.length - 1; i >= 0; i--) {
    var g = this.logs[i];
    if (g.src === e && g.t > 0) { if (g.tree) g.tree.cut = false; this.logs.splice(i, 1); }
  }
};

Forest.bossStep = function (e, dt, d) {
  var K = this.K.barricade, p = this.see(), m = e.m, want = Math.atan2(p.y - e.y, p.x - e.x);
  if (m.act === undefined) this.bossReset(e);
  if (m.jam) { this.unjam(m.jam); m.jam = null; }
  m.cdF -= dt; m.cdS -= dt; m.cdR -= dt; m.cdJ = (m.cdJ || 0) - dt;
  if (m.act) {
    e.vx = e.vy = 0;
    m.t -= dt;
    e.aim = m.act === 3 ? 0 : Math.max(0.01, m.t);
    if (m.act === 1) {
      if ((m.dust -= dt) <= 0) { m.dust = 0.16; this.sawdust(e); }
      if (m.t <= 0) { m.act = 0; e.aim = 0; e.t1 = this.bossCd(e); }
    } else if (m.act === 2) { if (m.t <= 0) this.sawGo(e); }
    else if (m.act === 3) { if (m.t <= 0) { m.act = 0; e.t1 = this.bossCd(e); } }
    else if (m.t <= 0) this.rollGo(e);
    return;
  }
  e.ang = U.turn(e.ang, want, K.turn * dt);
  var go = d > K.keep ? e.speed : 0;
  e.vx = Math.cos(e.ang) * go; e.vy = Math.sin(e.ang) * go;
  if (go && m.cdJ <= 0 && p.alive) {
    var fx = e.x + Math.cos(e.ang) * e.r * K.catchAt, fy = e.y + Math.sin(e.ang) * e.r * K.catchAt, jw = this.sawLog(fx, fy, e.r * K.catchR);
    if (jw && jw.fl && jw.fl.src === e) { m.cdJ = K.catchCd; this.jam(e, jw, fx, fy); return; }
  }
  if ((e.t1 -= dt) > 0 || !p.alive) return;
  var sx = e.x + Math.cos(e.ang) * K.saw * e.r, sy = e.y + Math.sin(e.ang) * K.saw * e.r, sr = K.sawR + p.r * 0.5;
  if (m.cdF <= 0) this.fellPlan(e);
  else if (m.cdS <= 0 && U.dist2(p.x, p.y, sx, sy) < sr * sr) this.sawPlan(e, sx, sy);
  else if (m.cdR <= 0 && d < K.range) this.rollPlan(e, want);
  else e.t1 = 0.25;
};

Forest.sawdust = function (e) {
  for (var i = 0; i < this.logs.length; i++) {
    var g = this.logs[i];
    if (g.src !== e || g.t <= 0) continue;
    var a = g.a + Math.PI + U.rand(-0.8, 0.8);
    FX.spray(g.x0 + Math.cos(a) * g.R, g.y0 + Math.sin(a) * g.R, a, 3, '#e8c98a', 150);
  }
};

Forest.fellPlan = function (e) {
  var K = this.K.barricade, p = this.see(), N = World.near, L = this._fl || (this._fl = []), i, w;
  var toB = Math.atan2(e.y - p.y, e.x - p.x), first = null;
  L.length = 0;
  for (i = 0; i < N.length; i++) {
    w = N[i];
    if (w.kind !== 'trunk' || w.cut || (w.form > 11 && w.form < 15)) continue;
    var db = U.dist2(e.x, e.y, w.tx, w.ty), dp = U.dist(p.x, p.y, w.tx, w.ty);
    if (db > K.reach * K.reach || dp < w.R + p.r + 30 || dp > K.len - 40 || K.len - dp > K.over) continue;
    var a = Math.atan2(p.y - w.ty, p.x - w.tx);
    L.push({ w: w, a: a, s: db, bk: Math.abs(Math.atan2(Math.sin(a - toB), Math.cos(a - toB))) <= K.back });
  }
  L.sort(function (a, b) { return a.s - b.s; });
  for (i = 0; i < L.length && !first; i++) if (L[i].bk) first = L[i];
  var a1 = first ? first.a : toB;
  this.fellAdd(e, first, a1);
  if (e.ph > 0) {
    var sec = null;
    for (i = 0; i < L.length && !sec; i++) {
      var da = Math.abs(Math.atan2(Math.sin(L[i].a - a1), Math.cos(L[i].a - a1)));
      if (L[i] !== first && da > K.cross[0] && da < K.cross[1]) sec = L[i];
    }
    this.fellAdd(e, sec, sec ? sec.a : a1 + (Math.random() < 0.5 ? -1 : 1) * Math.PI / 2);
  }
  var m = e.m;
  m.act = 1; m.t = K.tell; m.dust = 0; m.cdF = K.fellCd;
  e.vx = e.vy = 0;
  this.moveTag(e, 'fell');
  Snd.play('saw');
  return true;
};
Forest.fellAdd = function (e, c, a) {
  var K = this.K.barricade, p = this.see(), x0, y0;
  if (c) { c.w.cut = true; x0 = c.w.tx; y0 = c.w.ty; }
  else {
    x0 = p.x - Math.cos(a) * K.own; y0 = p.y - Math.sin(a) * K.own;
    if (U.dist2(x0, y0, e.x, e.y) < (e.r + 50) * (e.r + 50)) { a += (Math.random() < 0.5 ? -1 : 1) * 0.6; x0 = p.x - Math.cos(a) * K.own; y0 = p.y - Math.sin(a) * K.own; }
  }
  this.logs.push({ x0: x0, y0: y0, a: a, len: K.len, d: K.d, t: K.tell, T: K.tell, f: 0, life: K.life, own: false, src: e, tree: c ? c.w : null,
    R: c ? c.w.R : K.d * 0.5, dmg: e.dmg * K.fellK, foe: e.dmg * K.foeK, segs: null });
  Bosses.mark({ k: 'line', x: x0, y: y0, a: a, len: K.len, w: K.w, t: K.tell + K.fall, c: K.c, o: e });
};

Forest.stumpOf = function (x, y, R, a) { var s = R * 1.7; return { x: x - s / 2, y: y - s / 2, w: s, h: s, kind: 'stump', inst: true, low: true, a: a, fell: true, rw: this.stumpRw(x, y, s / 2) }; };
Forest.fellTree = function (w) {
  var b = World.block, cx = Math.floor(w.tx / b), cy = Math.floor(w.ty / b), c = World.chunk(cx, cy), st = this.stumpOf(w.tx, w.ty, w.R, w.a), j;
  this.felled[Math.round(w.tx) + ':' + Math.round(w.ty)] = 1;
  for (j = 0; j < c.walls.length; j++) if (c.walls[j].kind === 'trunk' && c.walls[j].tx === w.tx && c.walls[j].ty === w.ty) { c.walls[j] = st; break; }
  j = World.near.indexOf(w);
  if (j >= 0) World.near[j] = st;
  FX.burst(w.tx, w.ty, 16, '#e0c080', 220, 0.5, 4);
  Snd.play('crack');
  var V = window.View3D;
  if (V && V.decoCache) { delete V.decoCache[cx + ':' + cy]; V.decoKey = null; }
};

Forest.logStep = function (dt) {
  var L = this.logs, K = this.K.barricade;
  for (var i = L.length - 1; i >= 0; i--) {
    var g = L[i];
    if (g.t > 0) {
      if (g.dam && g.src && g.src.dead) { L.splice(i, 1); continue; }
      if ((g.t -= dt) <= 0 && g.tree) this.fellTree(g.tree);
      continue;
    }
    if (g.f < 1) {
      g.f = g.dam ? 1 : Math.min(1, g.f + dt / K.fall);
      if (g.f >= 1) this.logLand(g);
      continue;
    }
    if ((g.life -= dt) <= 0) {
      var c = Math.cos(g.a), s = Math.sin(g.a);
      for (var j = 1; j <= 4; j++) FX.burst(g.x0 + c * g.len * j / 5, g.y0 + s * g.len * j / 5, 5, '#9a6238', 160, 0.45, 4);
      if (!g.own) Snd.play('crack');
      L.splice(i, 1);
    }
  }
};
Forest.logLand = function (g) {
  if (g.dam) return this.damUp(g);
  var K = this.K.barricade, p = Game.player, c = Math.cos(g.a), s = Math.sin(g.a), x1 = g.x0 + c * g.len, y1 = g.y0 + s * g.len;
  var mx = (g.x0 + x1) / 2, my = (g.y0 + y1) / 2, near = this._ln || (this._ln = []), i, hw = K.w / 2, TN = window.Trophy && Trophy.N.bar;
  for (i = 1; i <= 5; i++) FX.burst(g.x0 + c * g.len * i / 5.5, g.y0 + s * g.len * i / 5.5, 6, '#b8a27a', 200, 0.5, 5);
  FX.shake(g.own ? 3 : 8);
  Snd.play('rockLand');
  Game.grid.query(mx, my, g.len / 2 + 40, near);
  var k = g.own && p ? p.st.dmg * p.st.tech : 1;
  for (i = 0; i < near.length; i++) {
    var o = near[i], rr = hw + o.r * 0.6;
    if (o.dead || o.zz || o === g.src || (!g.own && o.boss) || this.segD2(o.x, o.y, g.x0, g.y0, x1, y1) > rr * rr) continue;
    var side = (o.x - g.x0) * -s + (o.y - g.y0) * c >= 0 ? 1 : -1;
    if (g.own) Enemies.damage(o, g.dmg * k * (o.boss ? TN.boss : 1), false, o.x + s * side * 20, o.y - c * side * 20, o.boss ? 0 : TN.knock);
    else Enemies.damage(o, g.foe, false, o.x + s * side * 20, o.y - c * side * 20, 30);
  }
  if (g.own) return;
  if (p && p.alive && this.segD2(p.x, p.y, g.x0, g.y0, x1, y1) < (hw + p.r * 0.5) * (hw + p.r * 0.5)) p.hurt(g.dmg);
  g.segs = [];
  var b = K.box;
  for (var u = g.tree ? g.R * 0.9 : 0; u <= g.len - b * 0.3; u += K.seg) g.segs.push({ x: g.x0 + c * u - b / 2, y: g.y0 + s * u - b / 2, w: b, h: b, kind: 'blog', inst: true, low: true, fl: g });
};
Forest.nearLogs = function () {
  var L = this.logs, N = World.near, i, j;
  for (i = 0; i < L.length; i++) { var S = L[i].segs; if (S) for (j = 0; j < S.length; j++) N.push(S[j]); }
  for (i = 0; i < this.wrecks.length; i++) for (j = 0; j < this.wrecks[i].segs.length; j++) N.push(this.wrecks[i].segs[j]); if (this.tp && this.tp.st < 2) for (j = 0; j < this.tp.segs.length; j++) N.push(this.tp.segs[j]); if (this.hy && this.hy.st < 2) for (j = 0; j < this.hy.segs.length; j++) N.push(this.hy.segs[j]); this.moNear(N);
};

Forest.sawPlan = function (e, sx, sy) {
  var K = this.K.barricade, m = e.m;
  m.act = 2; m.t = K.sawTell; m.cdS = K.sawCd; m.sx = sx; m.sy = sy;
  e.vx = e.vy = 0;
  Bosses.mark({ k: 'disc', x: sx, y: sy, r: K.sawR, t: K.sawTell, c: K.c, o: e });
  this.moveTag(e, 'saw');
  Snd.play('tell');
};
Forest.sawLog = function (x, y, R) {
  var N = World.near, rr = R * R;
  for (var i = 0; i < N.length; i++) {
    var w = N[i];
    if (w.kind !== 'blog' && w.kind !== 'log') continue;
    var qx = U.clamp(x, w.x, w.x + w.w) - x, qy = U.clamp(y, w.y, w.y + w.h) - y;
    if (qx * qx + qy * qy < rr) return w;
  }
  return null;
};
Forest.sawGo = function (e) {
  var K = this.K.barricade, m = e.m, p = Game.player, w = this.sawLog(m.sx, m.sy, K.sawR);
  if (w) { this.jam(e, w, m.sx, m.sy); return; }
  var rr = K.sawR + p.r * 0.5;
  if (p.alive && U.dist2(p.x, p.y, m.sx, m.sy) < rr * rr) p.hurt(e.dmg * K.sawK);
  m.act = 3; m.t = K.sweep; m.a0 = e.ang;
  FX.ring(m.sx, m.sy, K.sawR * 0.3, K.sawR, '#ffe0a0', 0.35, 6, true);
  FX.burst(m.sx, m.sy, 14, '#fff2c0', 260, 0.35, 3);
  FX.shake(4);
  Snd.play('saw');
};
Forest.jam = function (e, w, x, y) {
  var K = this.K.barricade, m = e.m;
  m.act = 0; e.t1 = 0.8; m.jam = w; e.vx = e.vy = 0;
  FX.burst(x, y, 18, '#e8c98a', 220, 0.6, 4);
  FX.spray(x, y, e.ang + Math.PI, 8, '#ffe0a0', 260);
  Snd.play('crack');
  Bosses.open(e, K.stuck, K.stuckK, 'stuck');
};
Forest.unjam = function (w) {
  if (w.fl) w.fl.life = Math.min(w.fl.life, 0.05);
  else if (World.near.indexOf(w) >= 0) this.smash(w);
};

Forest.rollPlan = function (e, a) {
  var K = this.K.barricade, m = e.m, x0 = e.x + Math.cos(a) * (e.r + K.rollR + 4), y0 = e.y + Math.sin(a) * (e.r + K.rollR + 4);
  var o = Bosses.ray(x0, y0, a, K.rollMax);
  m.act = 4; m.t = K.rollTell; m.cdR = K.rollCd; m.ra = a;
  e.vx = e.vy = 0;
  Bosses.mark({ k: 'line', x: x0, y: y0, a: a, len: Math.max(60, o.d), w: K.rollL, t: K.rollTell, c: K.cr, o: e });
  this.moveTag(e, 'roll');
  Snd.play('rollTell');
};
Forest.rollGo = function (e) {
  var K = this.K.barricade, m = e.m, a = m.ra, c = Math.cos(a), s = Math.sin(a), off = e.r + K.rollR + 4;
  this.rolls.push({ x: e.x + c * off, y: e.y + s * off, vx: c * K.roll, vy: s * K.roll, left: K.rollMax, b: 0, hit: false, spin: 0, dmg: e.dmg * K.rollK });
  m.act = 0; e.aim = 0; e.t1 = this.bossCd(e);
  FX.burst(e.x + c * off, e.y + s * off, 8, '#b8a27a', 160, 0.4, 4);
  Snd.play('roll');
};
Forest.rollStep = function (dt) {
  var R = this.rolls, K = this.K.barricade, p = Game.player, hl;
  for (var i = R.length - 1; i >= 0; i--) {
    hl = (R[i].L || K.rollL) / 2;
    var o = R[i], sp = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1, ux = o.vx / sp, uy = o.vy / sp, px = -uy * hl, py = ux * hl, mx = o.vx * dt, my = o.vy * dt;
    var hit = false, bx = false, by = false;
    for (var q = -1; q <= 1; q++) {
      var lx = o.x + px * q * 0.9 + ux * K.rollR, ly = o.y + py * q * 0.9 + uy * K.rollR;
      if (!World.blocked(lx + mx, ly + my)) continue;
      hit = true;
      if (World.blocked(lx + mx, ly)) bx = true;
      if (World.blocked(lx, ly + my)) by = true;
    }
    if (hit) {
      if (o.b >= 1) { this.rollBreak(o); R.splice(i, 1); continue; }
      o.b++;
      if (bx) o.vx = -o.vx;
      if (by) o.vy = -o.vy;
      if (!bx && !by) { o.vx = -o.vx; o.vy = -o.vy; }
      FX.burst(o.x + ux * K.rollR, o.y + uy * K.rollR, 8, '#c98d5a', 170, 0.4, 4);
      FX.shake(2);
      Snd.play('rollCrash');
      continue;
    }
    o.x += mx; o.y += my; o.left -= sp * dt; o.spin += sp * dt / K.rollR;
    var rr = K.rollR + p.r * 0.8;
    if (!o.hit && p.alive && this.segD2(p.x, p.y, o.x + px, o.y + py, o.x - px, o.y - py) < rr * rr) {
      o.hit = true;
      FX.burst(p.x, p.y, 8, '#c98d5a', 180, 0.4, 4);
      p.hurt(o.dmg);
    }
    if (o.left <= 0) { this.rollBreak(o); R.splice(i, 1); }
  }
};
Forest.rollBreak = function (o) {
  FX.burst(o.x, o.y, 14, '#9a6238', 210, 0.5, 5);
  FX.burst(o.x, o.y, 6, '#e0bc84', 150, 0.4, 3);
  Snd.play('crack');
};

Forest.trFell = function (p) {
  var N = Trophy.N.bar, list = Game.enemies, pool = this._tp || (this._tp = []), near = this._tn || (this._tn = []), i, j, k;
  pool.length = 0;
  for (i = 0; i < list.length; i++) {
    var e = list[i];
    if (e.dead || e.zz || e.inv || e.air || U.dist2(p.x, p.y, e.x, e.y) > N.range * N.range) continue;
    pool.push(e);
  }
  if (!pool.length) return false;
  var st = Math.max(1, pool.length / N.cand), best = null, bs = -1;
  for (i = 0; i < pool.length; i += st) {
    var c = pool[Math.floor(i)];
    Game.grid.query(c.x, c.y, N.len / 2, near);
    for (k = 0; k < 6; k++) {
      var a = k / 6 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), sc = 0;
      for (j = 0; j < near.length; j++) {
        var o = near[j];
        if (o.dead || o.zz) continue;
        var dx = o.x - c.x, dy = o.y - c.y;
        if (Math.abs(dx * ca + dy * sa) < N.len / 2 && Math.abs(dy * ca - dx * sa) < N.w / 2 + o.r) sc += o.boss ? 3 : 1;
      }
      if (sc > bs) { bs = sc; best = { x: c.x, y: c.y, a: a }; }
    }
  }
  var bc = Math.cos(best.a), bn = Math.sin(best.a), ex = best.x + bc * N.len / 2, ey = best.y + bn * N.len / 2, fx = best.x - bc * N.len / 2, fy = best.y - bn * N.len / 2;
  var far = U.dist2(p.x, p.y, ex, ey) > U.dist2(p.x, p.y, fx, fy), x0 = far ? ex : fx, y0 = far ? ey : fy;
  this.logs.push({ x0: x0, y0: y0, a: far ? best.a + Math.PI : best.a, len: N.len, d: this.K.barricade.d, t: N.tell, T: N.tell, f: 0, life: N.lie, own: true, src: null, tree: null,
    R: this.K.barricade.d * 0.5, dmg: N.dmg, foe: 0, segs: null });
  Snd.play('saw');
  return true;
};

Forest.drawLogs = function (ctx) {
  var L = this.logs, R = this.rolls, K = this.K.barricade, i;
  ctx.save();
  for (i = 0; i < L.length; i++) {
    var g = L[i];
    ctx.save();
    ctx.translate(g.x0, g.y0); ctx.rotate(g.a);
    if (g.t > 0) {
      ctx.globalAlpha = 0.15 + 0.35 * (1 - g.t / g.T); ctx.fillStyle = '#10180c';
      ctx.fillRect(0, -K.w / 2, g.len, K.w);
      ctx.globalAlpha = 1; ctx.fillStyle = '#7a4a2c'; ctx.beginPath(); ctx.arc(0, 0, g.R * 0.8, 0, Math.PI * 2); ctx.fill();
    } else {
      var l = g.len * (g.dam ? 1 : 0.25 + 0.75 * g.f * g.f);
      ctx.globalAlpha = g.own ? Math.min(1, g.life / 0.5) : 1;
      ctx.fillStyle = g.dam ? '#8d5438' : '#7a4a2c'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2;
      ctx.fillRect(0, -g.d / 2, l, g.d); ctx.strokeRect(0, -g.d / 2, l, g.d);
      if (!g.dam) { ctx.fillStyle = this.FELL[this.bioPick(g.x0, g.y0)]['#3f7a2e'] || '#3f7a2e'; ctx.beginPath(); ctx.arc(l, 0, g.d * 0.9, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  for (i = 0; i < R.length; i++) {
    var o = R[i], a = Math.atan2(o.vy, o.vx);
    ctx.save();
    ctx.translate(o.x, o.y); ctx.rotate(a);
    ctx.fillStyle = '#8d5438'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2;
    var rl = o.L || K.rollL;
    ctx.fillRect(-K.rollR, -rl / 2, K.rollR * 2, rl); ctx.strokeRect(-K.rollR, -rl / 2, K.rollR * 2, rl);
    ctx.restore();
  }
  ctx.restore();
};

Forest.fea = [];

Forest.g2dps = function (p) {
  var k = p.g2 ? p.g2.k : this.g2k(), g = k.g;
  return g.dmg * (g.heat || 1) * k.dmg * p.st.dmg * (1 + p.st.crit) / (g.cd * k.cd * p.st.rate);
};
Forest.hawkReset = function (e) {
  var m = e.m;
  if (!m) return;
  if (m.held) this.hawkLet(e, false);
  this.fea.length = 0;
  m.act = 0; m.mk = null; m.wa = null; e.aim = 0;
  if (m.st !== undefined && m.st !== 'air' && m.st !== 'up' && !e.dead) { m.st = 'up'; m.t = this.K.altitude.upT; m.z0 = m.z; }
};
Forest.hawkStop = function (e) {
  var M = Bosses.marks, m = e.m;
  for (var i = M.length - 1; i >= 0; i--) if (M[i].o === e) M.splice(i, 1);
  if (m.held) this.hawkLet(e, false);
  this.fea.length = 0;
  m.act = 0; m.mk = null; e.aim = 0;
};
Forest.hawkLet = function (e, thr) {
  var K = this.K.altitude, p = Game.player;
  e.m.held = false; p.talon = 0; p.pinchT = 0;
  if (!thr) return;
  p.pinchT = 0.15;
  World.resolve(p);
  FX.burst(p.x, p.y, 16, '#d8c8a8', 220, 0.5, 4);
  FX.ring(p.x, p.y, 10, 80, K.cc, 0.4, 4);
  FX.shake(7);
  Snd.play('rockLand');
  p.hurt(e.dmg * K.claw.k);
};
Forest.hawkUp = function (e) {
  var m = e.m;
  m.st = 'up'; m.t = this.K.altitude.upT; m.z0 = m.z; e.aim = 0; m.wa = null;
  FX.ring(e.x, e.y, e.r, e.r + 130, '#e8f4ff', 0.5, 4, true);
  Snd.play('fanUp');
};
Forest.hawkGo = function (e, tx, ty, v, dt) {
  var dx = tx - e.x, dy = ty - e.y, L = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(v, L / Math.max(dt, 0.001)) / L;
  e.vx = dx * k; e.vy = dy * k;
  if (L > 6) e.ang = U.turn(e.ang, Math.atan2(dy, dx), 3 * dt);
};

Forest.hawkStep = function (e, dt, d) {
  var K = this.K.altitude, p = Game.player, m = e.m, k;
  if (m.st === undefined) { m.st = 'up'; m.t = K.upT; m.z = 0; m.z0 = 0; m.hb = [0, 0]; m.cap = 1; m.tA = 0; m.bag = []; m.dir = 1; m.act = 0; m.hp0 = e.hp; m.wa = null; Snd.play('fanUp'); }
  var lost = m.hp0 - e.hp;
  m.hp0 = e.hp;
  m.ht = Math.min(m.cap * 0.25, (m.ht || 0) + m.cap / K.heat * K.hot * dt);
  if (lost > 0 && m.st === 'air') { k = Math.min(lost, m.ht); m.ht -= k; m.hb[Math.cos(e.ang) * (p.y - e.y) - Math.sin(e.ang) * (p.x - e.x) > 0 ? 1 : 0] += k; }
  var ey = this.see(), want = Math.atan2(ey.y - e.y, ey.x - e.x);
  if (m.st === 'up') {
    m.t -= dt; k = 1 - Math.max(0, m.t) / K.upT;
    m.z = m.z0 + (K.z - m.z0) * (1 - (1 - k) * (1 - k));
    e.vx = e.vy = 0; e.ang = U.turn(e.ang, want, 2 * dt);
    if (m.t <= 0) {
      m.st = 'air'; m.z = K.z; m.hb[0] = m.hb[1] = 0; m.tA = 0; m.ht = 0;
      m.cap = Math.max(10, K.heat * this.g2dps(p));
      m.oa = Math.atan2(e.y - p.y, e.x - p.x); m.dir = Math.random() < 0.5 ? 1 : -1;
      e.t1 = U.rand(K.first[0], K.first[1]);
    }
  } else if (m.st === 'air') this.hawkAir(e, dt, d);
  else if (m.st === 'fall') {
    m.t -= dt; k = 1 - Math.max(0, m.t) / K.fallT;
    m.z = m.z0 * (1 - k * k);
    e.vx = Math.cos(e.ang) * 70 * (1 - k); e.vy = Math.sin(e.ang) * 70 * (1 - k);
    if ((m.sm = (m.sm || 0) - dt) <= 0) { m.sm = 0.05; FX.spray(e.x, e.y, e.ang + Math.PI, 2, '#6a7078', 120); }
    if (m.t <= 0) {
      m.z = 0; m.st = 'down'; e.vx = e.vy = 0;
      FX.burst(e.x, e.y, 26, '#cfc6b4', 260, 0.6, 5);
      FX.ring(e.x, e.y, e.r, e.r + 150, '#ffd27d', 0.5, 5, true);
      FX.shake(10);
      Snd.play('quake');
      Bosses.open(e, K.down, K.downK, 'down');
    }
  } else if (m.st === 'down') this.hawkUp(e);
  else if (m.st === 'land') {
    m.t -= dt; k = 1 - Math.max(0, m.t) / K.landT;
    m.z = m.z0 * (1 - k);
    e.vx = e.vy = 0; e.ang = U.turn(e.ang, want, 2 * dt);
    if (m.t <= 0) {
      m.z = 0; m.st = 'ground'; m.gt = K.down; m.wn = 0; m.wt = 0.35; m.wa = null;
      FX.burst(e.x, e.y, 18, '#cfc6b4', 220, 0.5, 4);
      FX.ring(e.x, e.y, e.r, e.r + 110, '#e8f4ff', 0.4, 4, true);
      Snd.play('rockLand');
      Bosses.open(e, K.down, K.downK, 'land');
    }
  } else if (m.st === 'ground') this.hawkGround(e, dt);
  e.air = m.z > K.airMin || (m.st === 'air' && m.act > 0) ? 1 : 0;
};

Forest.hawkAir = function (e, dt, d) {
  var K = this.K.altitude, p = Game.player, ey = this.see(), m = e.m, k, a;
  m.tA += dt;
  var stall = m.hb[0] >= m.cap || m.hb[1] >= m.cap;
  if ((stall || m.tA >= K.self) && m.act !== 2) {
    this.hawkStop(e);
    m.z0 = m.z; m.sd = m.hb[1] > m.hb[0] ? 1 : 0; e.vx = e.vy = 0;
    if (stall) { FX.burst(e.x, e.y, 14, '#4a4f56', 200, 0.6, 5); Snd.play('overload'); }
    if (stall && !e.ph) { m.st = 'fall'; m.t = K.fallT; }
    else { m.st = 'land'; m.t = K.landT; }
    return;
  }
  if (m.act === 0) {
    m.oa += K.spin * m.dir * dt;
    this.hawkGo(e, ey.x + Math.cos(m.oa) * K.orbit, ey.y + Math.sin(m.oa) * K.orbit, e.speed * K.fly, dt);
    m.z += (K.z - m.z) * Math.min(1, dt * 3);
    if ((e.t1 -= dt) <= 0 && p.alive) this.hawkPick(e, d);
    return;
  }
  m.t -= dt;
  if (m.act === 1) {
    var KD = K.dive;
    e.vx = e.vy = 0; e.ang = U.turn(e.ang, m.a, 6 * dt); e.aim = Math.max(0.01, m.t);
    m.z = K.z + 16 * (1 - Math.max(0, m.t) / KD.tell);
    if (m.t <= 0) { m.act = 2; m.t = KD.T; m.zs = m.z; e.ang = m.a; Snd.play('jet'); }
  } else if (m.act === 2) {
    var D = K.dive, ca = Math.cos(m.a), sa = Math.sin(m.a), v = D.len / D.T;
    var s0 = (e.x - m.x0) * ca + (e.y - m.y0) * sa, al = (p.x - m.x0) * ca + (p.y - m.y0) * sa, pp = -(p.x - m.x0) * sa + (p.y - m.y0) * ca;
    if (!m.hit && p.alive && al >= s0 - 30 && al <= s0 + v * dt + 30 && Math.abs(pp) < D.w / 2 + p.r * 0.5) {
      m.hit = true;
      FX.burst(p.x, p.y, 14, '#ffe0c0', 240, 0.4, 4); FX.shake(6);
      p.hurt(e.dmg * D.k);
    }
    k = U.clamp(s0 / D.len, 0, 1);
    m.z = m.zs - (m.zs - D.low) * Math.sin(Math.PI * k);
    e.vx = ca * v; e.vy = sa * v; e.aim = 0.01;
    if ((m.sm = (m.sm || 0) - dt) <= 0) { m.sm = 0.04; FX.spray(e.x, e.y, m.a + Math.PI, 2, '#e8f4ff', 140); }
    if (m.t <= 0) { m.act = 0; e.aim = 0; e.vx = e.vy = 0; m.oa = Math.atan2(e.y - p.y, e.x - p.x); e.t1 = this.hawkCd(e); }
  } else if (m.act === 3) {
    var F = K.fan, j;
    e.vx = e.vy = 0; e.ang = U.turn(e.ang, m.a, 4 * dt); e.aim = Math.max(0.01, m.t);
    if (!m.ff && m.t <= F.fly) {
      m.ff = true;
      for (j = 0; j < m.fp.length; j++) this.fea.push({ x0: e.x, y0: e.y, h0: m.z, x1: m.fp[j].x, y1: m.fp[j].y, t: F.fly, T: F.fly });
      Snd.play('slash');
    }
    if (m.t <= 0) {
      var hit = false, rr = F.r + p.r * 0.5;
      for (j = 0; j < m.fp.length; j++) {
        FX.burst(m.fp[j].x, m.fp[j].y, 8, K.cf, 180, 0.35, 3);
        if (p.alive && U.dist2(p.x, p.y, m.fp[j].x, m.fp[j].y) < rr * rr) hit = true;
      }
      if (hit) p.hurt(e.dmg * F.k);
      m.act = 0; e.aim = 0; e.t1 = this.hawkCd(e);
    }
  } else if (m.act === 4) {
    var C = K.claw, mk = m.mk, fd = U.dist(mk.x, mk.y, ey.x, ey.y), st = C.follow * dt;
    if (fd > 0.5) { mk.x += (ey.x - mk.x) * Math.min(1, st / fd); mk.y += (ey.y - mk.y) * Math.min(1, st / fd); }
    k = U.clamp(1 - (m.t - dt) / C.tell, 0, 1);
    var gx = m.x0 + (mk.x - m.x0) * k * k, gy = m.y0 + (mk.y - m.y0) * k * k;
    e.vx = (gx - e.x) / Math.max(dt, 0.001); e.vy = (gy - e.y) / Math.max(dt, 0.001);
    e.ang = U.turn(e.ang, Math.atan2(mk.y - e.y, mk.x - e.x), 5 * dt); e.aim = Math.max(0.01, m.t);
    m.z = m.z0 + (C.low - m.z0) * k * k;
    if (m.t <= 0) {
      var cr = C.r + p.r * 0.5;
      e.vx = e.vy = 0; e.aim = 0;
      if (p.alive && p.dashT <= 0 && U.dist2(p.x, p.y, mk.x, mk.y) < cr * cr) {
        var a0 = Math.atan2(mk.y - m.y0, mk.x - m.x0), best = a0, bd = -1, q;
        for (q = 0; q < 9; q++) {
          a = a0 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.7;
          var o = Bosses.ray(p.x, p.y, a, C.dist + 60);
          if (!o.hit) { best = a; bd = C.dist; break; }
          if (o.d - 60 > bd) { bd = o.d - 60; best = a; }
        }
        m.act = 5; m.t = C.carry; m.ca = best; m.cdist = Math.max(0, bd); m.held = true;
        e.x = p.x; e.y = p.y;
        FX.burst(p.x, p.y, 12, K.cc, 200, 0.4, 4);
        Snd.play('krGrab');
      } else {
        FX.burst(mk.x, mk.y, 12, '#cfc6b4', 200, 0.4, 4);
        Snd.play('pinch');
        m.act = 0; e.t1 = this.hawkCd(e);
      }
      m.mk = null;
    }
  } else if (m.act === 5) {
    var CC = K.claw, vv = m.cdist / CC.carry;
    e.vx = Math.cos(m.ca) * vv; e.vy = Math.sin(m.ca) * vv; e.ang = U.turn(e.ang, m.ca, 6 * dt);
    m.z += (CC.lift - m.z) * Math.min(1, dt * 5);
    p.x = e.x + e.vx * dt; p.y = e.y + e.vy * dt; p.pinchT = 0.1; p.talon = Math.max(0, m.z - 34);
    if (m.t <= 0) { e.vx = e.vy = 0; this.hawkLet(e, true); m.act = 0; e.t1 = this.hawkCd(e); }
  }
};
Forest.hawkCd = function (e) { var K = this.K.altitude, c = e.ph > 0 ? K.cd2 : K.cd; return U.rand(c[0], c[1]); };
Forest.hawkPick = function (e, d) {
  var K = this.K.altitude, m = e.m, B = m.bag, i, j, x;
  if (!B.length) { B.push('dive', 'fan', 'claw'); for (i = 2; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = B[i]; B[i] = B[j]; B[j] = x; } }
  for (i = B.length - 1; i >= 0; i--) {
    x = B[i];
    if (x === 'dive' ? d < K.dive.range : x === 'fan' ? d < K.fan.range && d > K.fan.min : d < K.claw.range) { B.splice(i, 1); this['hawk_' + x](e); this.moveTag(e, x); return; }
  }
  e.t1 = 0.25;
};
Forest.hawk_dive = function (e) {
  var K = this.K.altitude, D = K.dive, m = e.m, p = this.see();
  var a = Math.atan2(p.y + this.vy * D.lead - e.y, p.x + this.vx * D.lead - e.x);
  m.act = 1; m.t = D.tell; m.x0 = e.x; m.y0 = e.y; m.a = a; m.hit = false;
  e.vx = e.vy = 0; e.aim = D.tell;
  Bosses.mark({ k: 'line', x: e.x, y: e.y, a: a, len: D.len, w: D.w, t: D.tell, c: K.c, o: e, edge: 1 });
  Snd.play('rushTell');
};
Forest.hawk_fan = function (e) {
  var K = this.K.altitude, F = K.fan, m = e.m, p = this.see(), a = Math.atan2(p.y - e.y, p.x - e.x), D = Math.max(F.min, U.dist(e.x, e.y, p.x, p.y));
  m.act = 3; m.t = F.tell; m.a = a; m.ff = false; m.fp = [];
  for (var i = 0; i < F.n; i++) {
    var q = a + (i - (F.n - 1) / 2) * F.spread, c = { x: e.x + Math.cos(q) * D, y: e.y + Math.sin(q) * D };
    m.fp.push(c);
    Bosses.mark({ k: 'disc', x: c.x, y: c.y, r: F.r, t: F.tell, c: K.cf, o: e });
  }
  e.vx = e.vy = 0; e.aim = F.tell;
  Snd.play('tell');
};
Forest.hawk_claw = function (e) {
  var K = this.K.altitude, C = K.claw, m = e.m, p = this.see();
  m.act = 4; m.t = C.tell; m.x0 = e.x; m.y0 = e.y; m.z0 = m.z;
  m.mk = Bosses.mark({ k: 'disc', x: p.x, y: p.y, r: C.r, t: C.tell, c: K.cc, o: e });
  e.aim = C.tell;
  Snd.play('krGrabTell');
};
Forest.hawkGround = function (e, dt) {
  var K = this.K.altitude, W = K.wing, m = e.m, p = Game.player;
  m.gt -= dt; e.vx = e.vy = 0;
  if (m.wa !== null) {
    e.aim = Math.max(0.01, m.wtl -= dt);
    if (m.wtl <= 0) {
      var dx = p.x - e.x, dy = p.y - e.y, rr = W.R + p.r * 0.5, ca = Math.cos(m.wa), sa = Math.sin(m.wa);
      if (p.alive && dx * dx + dy * dy < rr * rr && dx * ca + dy * sa > -p.r * 0.5) p.hurt(e.dmg * W.k);
      for (var i = -2; i <= 2; i++) { var q = m.wa + i * 0.6; FX.spray(e.x + Math.cos(q) * W.R * 0.6, e.y + Math.sin(q) * W.R * 0.6, q, 3, K.cw, 220); }
      FX.shake(5);
      Snd.play('gust');
      m.wa = null; m.wn++; m.wt = W.gap; e.aim = 0;
    }
  } else if (e.ph > 0 && p.alive && (m.wt -= dt) <= 0 && m.gt > W.tell + 0.2) {
    m.wa = m.wn % 2 ? m.wl + Math.PI : Math.atan2(this.see().y - e.y, this.see().x - e.x); m.wl = m.wa; m.wtl = W.tell;
    Bosses.mark({ k: 'ring', x: e.x, y: e.y, r: W.R / 2, w: W.R, a0: m.wa - Math.PI / 2, da: Math.PI, t: W.tell, c: K.cw, o: e });
    this.moveTag(e, 'wing');
    Snd.play('tell');
  } else e.ang = U.turn(e.ang, Math.atan2(this.see().y - e.y, this.see().x - e.x), 1.5 * dt);
  if (m.gt <= 0 && m.wa === null) this.hawkUp(e);
};
Forest.feaStep = function (dt) {
  for (var i = this.fea.length - 1; i >= 0; i--) if ((this.fea[i].t -= dt) <= 0) this.fea.splice(i, 1);
};

Forest.trTriad = function (p) {
  var N = Trophy.N.triad, A = this.air, L = Game.enemies, R2 = N.range * N.range, T = this._tt || (this._tt = []), G = this._tg || (this._tg = []), i, e;
  var byD = function (a, b) { return U.dist2(p.x, p.y, a.x, a.y) - U.dist2(p.x, p.y, b.x, b.y); };
  T.length = 0; G.length = 0;
  for (i = 0; i < A.length; i++) { e = A[i]; if (!e.dead && U.dist2(p.x, p.y, e.x, e.y) < R2 && !this.hiSeg(p.x, p.y, e.x, e.y)) T.push(e); }
  T.sort(byD);
  if (T.length < N.n) {
    for (i = 0; i < L.length; i++) {
      e = L[i];
      if (e.air || e.dead || e.zz || e.inv || e.hid || e.calm || e.def.decoy || U.dist2(p.x, p.y, e.x, e.y) > R2 || this.hiSeg(p.x, p.y, e.x, e.y)) continue;
      G.push(e);
    }
    G.sort(byD);
    for (i = 0; i < G.length && T.length < N.n; i++) T.push(G[i]);
  }
  if (!T.length) return false;
  var sp = Content.guns2[0].speed, rage = p.buffs.rage > 0 ? 1 + p.bf.rage : 1;
  for (i = 0; i < N.n; i++) {
    e = T[i % T.length];
    var crit = U.chance(p.st.crit), lt = U.dist(p.x, p.y, e.x, e.y) / sp, a = U.angleTo(p.x, p.y, e.x + e.vx * lt, e.y + e.vy * lt) + (i - 1) * 0.03;
    this.pew(p.x, p.y, a, N.dmg * p.st.dmg * rage * (crit ? 2 : 1), crit, e, p.r * 1.3);
    this.shots[this.shots.length - 1].fe = 1;
  }
  Snd.play('slash');
  return true;
};

Forest.drawHawk = function (ctx, e) {
  var m = e.m, K = this.K.altitude, i;
  if (!m || m.st === undefined) return;
  ctx.save();
  if (m.st === 'air' && (m.hb[0] > 0 || m.hb[1] > 0)) {
    for (i = 0; i < 2; i++) {
      var f = Math.min(1, m.hb[i] / m.cap), x = e.x + (i ? 4 : -40), y = e.y + e.r + 10;
      ctx.globalAlpha = 0.7; ctx.fillStyle = '#1a1f24'; ctx.fillRect(x, y, 36, 6);
      ctx.globalAlpha = 1; ctx.fillStyle = f > 0.75 ? '#ff3b2a' : (f > 0.4 ? '#ffb02e' : K.cf); ctx.fillRect(x, y, 36 * f, 6);
    }
  }
  if ((m.st === 'fall' || (e.openT > 0 && e.openW === 'down')) && Math.random() < 0.5) FX.spray(e.x, e.y, -Math.PI / 2 + U.rand(-0.5, 0.5), 1, '#6a7078', 70);
  var Fe = this.fea;
  ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (i = 0; i < Fe.length; i++) {
    var o = Fe[i], k = 1 - o.t / o.T, px = o.x0 + (o.x1 - o.x0) * k, py = o.y0 + (o.y1 - o.y0) * k, L = U.dist(o.x0, o.y0, o.x1, o.y1) || 1;
    ctx.moveTo(px, py); ctx.lineTo(px - (o.x1 - o.x0) / L * 16, py - (o.y1 - o.y0) / L * 16);
  }
  ctx.stroke();
  ctx.restore();
};

Forest.sl = null;
Forest.slN = 0;
Forest.srgN = 0;
Forest.waves = [];
Forest.jets = [];

Forest.slMake = function (e) {
  var K = this.K.sluice, p = Game.player, S = this.sl, P = World.pools, C = [], i;
  if (!S || S.e !== e) S = this.sl = { e: e, ph: 'lo', t: K.first, dry: true, hi: false, kd: 0 };
  S.id = ++this.slN; S.x = e.x; S.y = e.y; S.C = C;
  for (i = 0; i < P.length; i++) if (U.dist2(P[i].x, P[i].y, e.x, e.y) < K.R * K.R) { P[i].sl = S.id; C.push(P[i]); }
  S.own = C.length < K.min;
  if (S.own) {
    var a = Math.atan2(p.y - e.y, p.x - e.x), ca = Math.cos(a), sa = Math.sin(a);
    for (var s = -K.back; s <= K.fwd; s += K.step) {
      var w = Math.sin(s * 0.0045 + S.id) * 46;
      C.push({ x: e.x + ca * s - sa * w, y: e.y + sa * s + ca * w, r: K.cr * (0.92 + 0.12 * Math.sin(s * 0.017 + S.id)), own: 1 });
    }
  }
};
Forest.slEnd = function () { this.sl = null; this.slN++; };
Forest.slWet = function (S, x, y, pad) {
  var P = World.pools, C = S.C, i, q, rr, dx, dy;
  if (S.hi) {
    var fp = this.K.sluice.pad - pad;
    for (i = 0; i < C.length; i++) { q = C[i]; rr = q.r + fp; dx = x - q.x; dy = y - q.y; if (dx * dx + dy * dy < rr * rr) return 2; }
  }
  for (i = 0; i < P.length; i++) {
    q = P[i];
    if (S.dry && q.sl === S.id) continue;
    rr = q.r - pad; dx = x - q.x; dy = y - q.y;
    if (rr > 0 && dx * dx + dy * dy < rr * rr) return 1;
  }
  return 0;
};
Forest.hullIn = [24, 16];
Forest.hullWet = function (x, y, pad) {
  var S = this.sl, P = World.pools, i, q, rr, dx, dy;
  if (World.bridges.length && this.onBridge(World.bridges, x, y, pad)) return false;
  if (S) {
    var e = this.slK(S), C = S.C, fp = this.K.sluice.pad * e.f;
    if (e.s > 0) for (i = 0; i < C.length; i++) { q = C[i]; rr = q.r * e.s + pad - 8; dx = x - q.x; dy = y - q.y; if (rr > 0 && dx * dx + dy * dy < rr * rr) return false; }
    if (e.f > 0 || e.w > 0) for (i = 0; i < C.length; i++) { q = C[i]; rr = q.r * (q.own ? e.w : 1) + fp - pad; dx = x - q.x; dy = y - q.y; if (rr > 0 && dx * dx + dy * dy < rr * rr) return true; }
  }
  for (i = 0; i < P.length; i++) { q = P[i]; rr = q.r - pad; dx = x - q.x; dy = y - q.y; if (rr > 0 && dx * dx + dy * dy < rr * rr) return true; }
  return false;
};
Forest.slChan = function (x, y) {
  var S = this.sl, K = this.K.sluice, i, q, rr;
  if (!S) return false;
  if (S.hi) return this.slWet(S, x, y, 0) > 0;
  for (i = 0; i < S.C.length; i++) { q = S.C[i]; rr = q.r + K.bed; if (U.dist2(x, y, q.x, q.y) < rr * rr) return true; }
  return false;
};
Forest.slGoal = function (S, p) {
  var C = S.C, best = C[0], bs = 1e12;
  for (var i = 0; i < C.length; i++) { var d = U.dist2(C[i].x, C[i].y, p.x, p.y); if (d < bs) { bs = d; best = C[i]; } }
  return best;
};
Forest.slCd = function (e) { var K = this.K.sluice, c = e.ph > 0 ? K.cd2 : K.cd; return U.rand(c[0], c[1]); };
Forest.slReset = function (e) {
  var m = e.m, i;
  if (m) { m.act = 0; m.cdW = m.cdW || 0; m.cdJ = m.cdJ || 0; m.cdG = m.cdG || 0; m.gw = 0; m.lift = m.lift || 0; }
  e.aim = 0;
  for (i = this.jets.length - 1; i >= 0; i--) if (this.jets[i].o === e) this.jets.splice(i, 1);
  if (e.dead) {
    if (this.sl && this.sl.e === e) this.slEnd();
    for (i = this.waves.length - 1; i >= 0; i--) if (this.waves[i].o === e) this.waves.splice(i, 1);
  }
};
Forest.slInGate = function (e, p) {
  var G = this.K.sluice.gate, ms = e.r * (e.bd.mdl || 1), ca = Math.cos(e.ang), sa = Math.sin(e.ang), dx = p.x - e.x, dy = p.y - e.y;
  return Math.abs(dx * ca + dy * sa) < G.len * ms + p.r * 0.5 && Math.abs(dy * ca - dx * sa) < G.half * ms + p.r * 0.5;
};
Forest.slNoz = function (e, s, o) {
  var J = this.K.sluice.jet, ms = e.r * (e.bd.mdl || 1), ca = Math.cos(e.ang), sa = Math.sin(e.ang), f = J.fwd * ms, l = s * J.side * ms;
  o.x = e.x + ca * f - sa * l; o.y = e.y + sa * f + ca * l;
  return o;
};

Forest.slStep = function (e, dt, d) {
  var K = this.K.sluice, p = this.see(), m = e.m, S = this.sl;
  if (m.act === undefined) this.slReset(e);
  if (!S || S.e !== e || U.dist2(e.x, e.y, S.x, S.y) > K.stray * K.stray) { this.slMake(e); S = this.sl; }
  m.cdW -= dt; m.cdJ -= dt; m.cdG -= dt;
  var want = Math.atan2(p.y - e.y, p.x - e.x);
  if (m.act) {
    e.vx = e.vy = 0;
    m.t -= dt;
    e.aim = Math.max(0.01, m.t);
    if (m.act === 1) { m.lift = 1 - Math.max(0, m.t) / K.wave.tell; if (m.t <= 0) this.slWave(e); }
    else if (m.act === 2) { if (m.t <= 0) this.slJetGo(e); }
    else if (m.act === 3) { if (m.t <= 0) { m.act = 0; e.aim = 0; e.t1 = this.slCd(e); } }
    else if (m.act === 4) { m.lift = Math.min(1, m.lift + dt * 2.5); if (m.t <= 0) this.slGate(e); }
    return;
  }
  m.lift = Math.max(0, m.lift - dt * 2);
  e.ang = U.turn(e.ang, want, K.turn * dt);
  var g = this.slGoal(S, p), go = d > K.keep && U.dist2(e.x, e.y, g.x, g.y) > 400 ? e.speed : 0;
  if (go) { var ga = Math.atan2(g.y - e.y, g.x - e.x); e.vx = Math.cos(ga) * go; e.vy = Math.sin(ga) * go; }
  else e.vx = e.vy = 0;
  if (p.alive && this.slInGate(e, p)) { if ((m.gw += dt) > K.gate.dwell && m.cdG <= 0) { this.slGatePlan(e); return; } }
  else m.gw = 0;
  if ((e.t1 -= dt) > 0 || !p.alive) return;
  if (m.cdW <= 0 && d < K.wave.range) this.slWavePlan(e, want);
  else if (m.cdJ <= 0 && d < K.jet.range) this.slJetPlan(e);
  else e.t1 = 0.25;
};
Forest.slWavePlan = function (e, a) {
  var W = this.K.sluice.wave, m = e.m;
  m.act = 1; m.t = W.tell; m.wa = a; e.ang = a; e.vx = e.vy = 0; e.aim = W.tell; m.cdW = this.K.sluice.waveCd;
  Bosses.mark({ k: 'line', x: e.x + Math.cos(a) * e.r * 0.6, y: e.y + Math.sin(a) * e.r * 0.6, a: a, len: W.len, w: W.half * 2, t: W.tell, c: this.K.sluice.c, o: e, edge: 1 });
  this.moveTag(e, 'wave');
  Snd.play('tell');
};
Forest.slWave = function (e) {
  var K = this.K.sluice, W = K.wave, m = e.m, ca = Math.cos(m.wa), sa = Math.sin(m.wa);
  for (var i = 0; i < (e.ph > 0 ? 2 : 1); i++) this.waves.push({ x: e.x + ca * e.r * 0.6, y: e.y + sa * e.r * 0.6, a: m.wa, d: 0, sp: W.sp, len: W.len, half: W.half, band: W.band, pre: i * W.gap2, hit: false, o: e, own: 0 });
  FX.burst(e.x + ca * e.r, e.y + sa * e.r, 24, K.cw, 260, 0.5, 4);
  FX.shake(6);
  Snd.play('surge');
  m.act = 0; m.lift = 1; e.t1 = this.slCd(e);
  Bosses.open(e, W.open, W.openK, 'shield');
};
Forest.slJetPlan = function (e) {
  var K = this.K.sluice, J = K.jet, m = e.m, p = this.see(), o = this._sn || (this._sn = {});
  m.act = 2; m.t = J.tell; m.cdJ = K.jetCd; e.vx = e.vy = 0; e.aim = J.tell; m.j = [];
  var sw = e.ph > 0 ? J.sweep2 : J.sweep;
  for (var s = -1; s <= 1; s += 2) {
    this.slNoz(e, s, o);
    var a = Math.atan2(p.y - o.y, p.x - o.x), a0 = a + s * sw / 2, da = -s * sw;
    m.j.push({ s: s, a0: a0, da: da });
    Bosses.mark({ k: 'ring', x: o.x, y: o.y, r: J.len / 2, w: J.len, a0: Math.min(a0, a0 + da), da: Math.abs(da), t: J.tell, c: K.cj, o: e });
    Bosses.mark({ k: 'line', x: o.x, y: o.y, a: a0, len: J.len, w: J.w, t: J.tell, c: K.cj, o: e });
  }
  this.moveTag(e, 'jet');
  Snd.play('rushTell');
};
Forest.slJetGo = function (e) {
  var J = this.K.sluice.jet, m = e.m;
  m.act = 3; m.t = J.T;
  for (var i = 0; i < m.j.length; i++) this.jets.push({ o: e, s: m.j[i].s, a0: m.j[i].a0, da: m.j[i].da, a: m.j[i].a0, t: J.T, T: J.T, L: J.len, x: e.x, y: e.y });
  Snd.play('gust');
};
Forest.slGatePlan = function (e) {
  var K = this.K.sluice, G = K.gate, m = e.m, ms = e.r * (e.bd.mdl || 1), ca = Math.cos(e.ang), sa = Math.sin(e.ang);
  m.act = 4; m.t = G.tell; m.cdG = K.gateCd; m.gw = 0; e.vx = e.vy = 0; e.aim = G.tell;
  Bosses.mark({ k: 'line', x: e.x - ca * G.len * ms, y: e.y - sa * G.len * ms, a: e.ang, len: G.len * ms * 2, w: G.half * ms * 2, t: G.tell, c: K.cg, o: e });
  this.moveTag(e, 'gate');
  Snd.play('rushTell');
};
Forest.slGate = function (e) {
  var K = this.K.sluice, p = Game.player, m = e.m;
  m.lift = 0; m.act = 0; e.aim = 0; e.t1 = this.slCd(e);
  FX.burst(e.x, e.y, 22, K.cw, 240, 0.45, 4);
  FX.ring(e.x, e.y, e.r * 0.5, e.r * 2.4, K.cg, 0.35, 4);
  FX.shake(8);
  Snd.play('rockLand');
  if (p.alive && this.slInGate(e, p)) p.hurt(e.dmg * K.gate.k);
};

Forest.slTick = function (dt) {
  var S = this.sl, K = this.K.sluice, p = Game.player, i, w;
  if (S) {
    var e = S.e;
    if (e.dead || e.state !== 'fight' && e.state !== 'rise' || Game.enemies.indexOf(e) < 0) this.slEnd();
    else {
      if (S.dry) S.kd = Math.min(1, S.kd + dt * 2);
      if ((S.ph === 'up' || S.ph === 'down') && S.t > this.K.tag.T) this.moveTag(e, S.ph, null, true);
      if ((S.t -= dt) <= 0) {
        var L = e.ph > 0 ? K.lvl2 : K.lvl;
        if (S.ph === 'lo') { S.ph = 'up'; S.t = K.trans; Snd.play('surge'); }
        else if (S.ph === 'up') { S.ph = 'hi'; S.t = L - K.trans; S.dry = false; S.hi = true; }
        else if (S.ph === 'hi') { S.ph = 'down'; S.t = K.trans; }
        else { S.ph = 'lo'; S.t = L - K.trans; S.dry = true; S.hi = false; S.kd = 0; }
      }
    }
  }
  var W = this.waves;
  for (i = W.length - 1; i >= 0; i--) {
    w = W[i];
    if (w.pre > 0) { w.pre -= dt; continue; }
    var ca = Math.cos(w.a), sa = Math.sin(w.a);
    if (!w.own && !w.mk) w.mk = Bosses.mark({ k: 'line', x: w.x, y: w.y, a: w.a, len: K.ahead, w: w.half * 2, t: w.len / w.sp, c: K.c, o: w.o, keep: true, pale: true });
    w.d += w.sp * dt;
    if (w.d >= w.len || (!w.own && w.o.dead)) { if (w.mk) w.mk.t = 0; W.splice(i, 1); continue; }
    if (w.mk) { w.mk.x = w.x + ca * w.d; w.mk.y = w.y + sa * w.d; w.mk.len = Math.min(K.ahead, w.len - w.d); }
    if (w.own) { this.srgHit(w, ca, sa); continue; }
    if (w.hit || !p.alive || p.dashT > 0) continue;
    var qx = p.x - w.x, qy = p.y - w.y, al = qx * ca + qy * sa - w.d, pp = qy * ca - qx * sa;
    if (Math.abs(al) < w.band / 2 + p.r * 0.5 && Math.abs(pp) < w.half + p.r * 0.5 && this.slChan(p.x, p.y) && !World.segBlocked(p.x - ca * K.cover, p.y - sa * K.cover, p.x, p.y)) {
      w.hit = true;
      p.hurt(w.o.dmg * K.wave.k);
      Enemies.shove(w.a, K.wave.knock, 0.35);
      FX.burst(p.x, p.y, 20, K.cw, 260, 0.5, 4);
      FX.shake(8);
      Snd.play('splash');
    }
  }
  var Jt = this.jets, o = this._sj || (this._sj = {}), J = K.jet;
  for (i = Jt.length - 1; i >= 0; i--) {
    var j = Jt[i];
    if ((j.t -= dt) <= 0 || j.o.dead) { Jt.splice(i, 1); continue; }
    var k = 1 - j.t / j.T;
    j.a = j.a0 + j.da * k;
    this.slNoz(j.o, j.s, o); j.x = o.x; j.y = o.y;
    j.L = Bosses.ray(o.x, o.y, j.a, J.len).d;
    if (!p.alive) continue;
    var c = Math.cos(j.a), s = Math.sin(j.a), dx = p.x - o.x, dy = p.y - o.y, along = dx * c + dy * s, side = dy * c - dx * s;
    if (along > 0 && along < j.L && Math.abs(side) < J.w / 2 + p.r * 0.5) {
      p.hurt(j.o.dmg * J.k * dt, true);
      if (p.dashT <= 0) { p.x += c * J.push * dt; p.y += s * J.push * dt; World.resolve(p); }
      if (Math.random() < dt * 20) FX.spray(p.x, p.y, j.a + U.rand(-0.5, 0.5), 2, K.cw, 200);
    }
  }
};

Forest.trSurge = function (p) {
  var N = Trophy.N.surge;
  this.waves.push({ x: p.x, y: p.y, a: p.dashAng, d: 0, sp: N.sp, len: N.len, half: N.half, band: N.band, pre: 0, hit: false, o: null, own: 1, n: ++this.srgN, k: p.st.dmg * p.st.tech });
  FX.burst(p.x + Math.cos(p.dashAng) * 30, p.y + Math.sin(p.dashAng) * 30, 14, '#e8fbff', 220, 0.4, 4);
  Snd.play('splash');
};
Forest.srgHit = function (w, ca, sa) {
  var N = Trophy.N.surge, near = this._sh || (this._sh = []), cx = w.x + ca * w.d, cy = w.y + sa * w.d;
  Game.grid.query(cx, cy, w.half + 40, near);
  for (var i = 0; i < near.length; i++) {
    var o = near[i];
    if (o.dead || o.zz || o.air || o.srg === w.n) continue;
    var qx = o.x - w.x, qy = o.y - w.y, al = qx * ca + qy * sa - w.d, pp = qy * ca - qx * sa;
    if (Math.abs(al) > w.band / 2 + o.r || Math.abs(pp) > w.half + o.r) continue;
    o.srg = w.n;
    Enemies.damage(o, N.dmg * w.k * (o.boss ? N.boss : 1), false, o.x - ca * 20, o.y - sa * 20, o.boss ? 0 : N.knock);
  }
};

Forest.drawSl = function (ctx) {
  var S = this.sl, K = this.K.sluice, C = S.C, i, q, e = this.slK(S);
  ctx.save();
  if (e.f > 0) {
    ctx.fillStyle = '#2c3a22';
    for (i = 0; i < C.length; i++) { q = C[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * e.w + K.pad * e.f + 12, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#1f5a6a';
    for (i = 0; i < C.length; i++) { q = C[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * e.w + K.pad * e.f, 0, Math.PI * 2); ctx.fill(); }
  }
  if (e.s > 0) {
    ctx.fillStyle = '#8a7a52';
    for (i = 0; i < C.length; i++) { q = C[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * e.s, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#6f6242';
    for (i = 0; i < C.length; i++) { q = C[i]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * e.s * 0.55, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
};
Forest.slK = function (S) {
  var K = this.K.sluice, o = this._slk || (this._slk = {}), q = S.ph === 'up' || S.ph === 'down' ? 1 - Math.max(0, S.t) / K.trans : 0, ez = q * q * (3 - 2 * q);
  if (S.ph === 'up') { o.f = ez; o.w = Math.min(1, ez * 2); o.s = S.kd * (1 - ez); }
  else if (S.ph === 'hi') { o.f = 1; o.w = 1; o.s = 0; }
  else if (S.ph === 'down') { o.f = 1 - ez; o.w = 1 - ez; o.s = 0; }
  else { o.f = 0; o.w = 0; o.s = S.kd; }
  return o;
};
Forest.soft2 = function (ctx, x0, y0, x1, y1, rgb, a, e0, e1) {
  var g = ctx.createLinearGradient(x0, y0, x1, y1), c0 = 'rgba(' + rgb + ',0)', c1 = 'rgba(' + rgb + ',' + a + ')';
  g.addColorStop(0, e0 ? c0 : c1); if (e0) g.addColorStop(e0, c1); if (e1) g.addColorStop(1 - e1, c1); g.addColorStop(1, e1 ? c0 : c1);
  return g;
};
Forest.drawWaves = function (ctx) {
  var i, W = this.waves, Jt = this.jets, K = this.K.sluice;
  ctx.save();
  for (i = 0; i < W.length; i++) {
    var w = W[i], b2;
    if (w.pre > 0) continue;
    var ca = Math.cos(w.a), sa = Math.sin(w.a), cx = w.x + ca * w.d, cy = w.y + sa * w.d, hx = -sa * w.half, hy = ca * w.half;
    for (b2 = 0; b2 < 3; b2++) { ctx.strokeStyle = this.soft2(ctx, cx - hx, cy - hy, cx + hx, cy + hy, w.own ? '159,232,255' : '92,184,255', [0.18, 0.3, 0.5][b2], 0.3, 0.3); ctx.lineWidth = w.band * [1.7, 1.15, 0.6][b2]; var bk = w.band * [-0.6, -0.15, 0.1][b2]; ctx.beginPath(); ctx.moveTo(cx - hx + ca * bk, cy - hy + sa * bk); ctx.quadraticCurveTo(cx + ca * (bk + 26), cy + sa * (bk + 26), cx + hx + ca * bk, cy + hy + sa * bk); ctx.stroke(); }
    ctx.strokeStyle = this.soft2(ctx, cx - hx, cy - hy, cx + hx, cy + hy, '255,255,255', 0.95, 0.3, 0.3); ctx.lineWidth = 5;
    var fx = cx + ca * w.band * 0.4, fy = cy + sa * w.band * 0.4;
    ctx.beginPath(); ctx.moveTo(fx - hx, fy - hy); ctx.quadraticCurveTo(fx + ca * 26, fy + sa * 26, fx + hx, fy + hy); ctx.stroke();
  }
  for (i = 0; i < Jt.length; i++) {
    var j = Jt[i], c = Math.cos(j.a), s = Math.sin(j.a);
    var je = j.L < K.jet.len - 4 ? 0.04 : 0.35, jx = j.x + c * j.L, jy = j.y + s * j.L;
    ctx.strokeStyle = this.soft2(ctx, j.x, j.y, jx, jy, '127,208,255', 0.28, 0.02, je); ctx.lineWidth = K.jet.w * 1.35;
    ctx.beginPath(); ctx.moveTo(j.x, j.y); ctx.lineTo(jx, jy); ctx.stroke();
    ctx.strokeStyle = this.soft2(ctx, j.x, j.y, jx, jy, '127,208,255', 0.5, 0.02, je); ctx.lineWidth = K.jet.w * 0.8;
    ctx.beginPath(); ctx.moveTo(j.x, j.y); ctx.lineTo(jx, jy); ctx.stroke();
    ctx.strokeStyle = this.soft2(ctx, j.x, j.y, jx, jy, '255,255,255', 0.9, 0.02, je); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(j.x, j.y); ctx.lineTo(j.x + c * j.L, j.y + s * j.L); ctx.stroke();
  }
  ctx.restore();
};

Forest.kon = null;
Forest.konN = 0;
Forest.konRoad = null;
Forest.wrecks = [];
Forest.eq = [];
Forest.wag = null;
Forest.konR = function (g) { var K = this.K.convoy; return U.clamp(g.r + K.out, K.Rmin, K.Rmax); };
Forest.konLair = function (pos, p) {
  var L = CFG.boss.lair, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i;
  for (i = 0; i < A.length; i++) {
    var g = A[i].glade;
    if (!g) continue;
    var d = U.dist(p.x, p.y, g.x, g.y);
    if (d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
    var s = Math.abs(d - (L.dMin + L.dMax) / 2);
    if (s < bs) { bs = s; best = g; }
  }
  if (!best) return this.offBase(pos);
  var a = Math.atan2(p.y - best.y, p.x - best.x), R = this.konR(best);
  return { x: best.x + Math.cos(a) * R, y: best.y + Math.sin(a) * R };
};
Forest.konRing = function (S, e) {
  var K = this.K.convoy, p = Game.player, b = World.block, A = this.around(Math.floor(e.x / b), Math.floor(e.y / b)), best = null, bs = 1e12, i;
  for (i = 0; i < A.length; i++) {
    var g = A[i].glade;
    if (!g) continue;
    var R = this.konR(g), d = Math.abs(U.dist(e.x, e.y, g.x, g.y) - R);
    if (d < 160 && d < bs && U.dist(p.x, p.y, g.x, g.y) < R + K.far) { bs = d; best = g; }
  }
  var a = Math.atan2(p.y - e.y, p.x - e.x);
  var q = S.ring = best ? { x: best.x, y: best.y, R: this.konR(best) } : { x: e.x + Math.cos(a) * K.R0, y: e.y + Math.sin(a) * K.R0, R: K.R0 };
  var ta = Math.atan2(e.y - q.y, e.x - q.x) + Math.PI / 2;
  q.dir = Math.cos(ta) * Math.cos(e.ang) + Math.sin(ta) * Math.sin(e.ang) >= 0 ? 1 : -1;
  q.id = ++this.konN;
  S.farT = 0;
  this.konRoad = q;
  this.konClear(q);
};
Forest.konClear = function (q) {
  var K = this.K.convoy, b = World.block, V = window.View3D, M = q.R + 260;
  for (var cx = Math.floor((q.x - M) / b); cx <= Math.floor((q.x + M) / b); cx++) for (var cy = Math.floor((q.y - M) / b); cy <= Math.floor((q.y + M) / b); cy++) {
    var c = World.chunk(cx, cy), hit = false;
    for (var j = c.walls.length - 1; j >= 0; j--) {
      var w = c.walls[j], mx = w.x + w.w / 2, my = w.y + w.h / 2, rr = w.rw ? w.rw.m : Math.max(w.w, w.h) / 2;
      if (Math.abs(U.dist(mx, my, q.x, q.y) - q.R) > K.road + rr + 10) continue;
      if (w.kind === 'trunk') this.felled[Math.round(w.tx) + ':' + Math.round(w.ty)] = 2;
      else if (w.low && !w.bs && !w.fell) this.broken[Math.round(w.x) + ':' + Math.round(w.y)] = 1;
      else continue;
      c.walls.splice(j, 1);
      var ni = World.near.indexOf(w);
      if (ni >= 0) World.near.splice(ni, 1);
      FX.burst(mx, my, 6, '#8a7552', 140, 0.4, 3);
      hit = true;
    }
    if (hit && V && V.decoCache) { delete V.decoCache[cx + ':' + cy]; V.decoKey = null; }
  }
};
Forest.konMake = function (e) {
  var K = this.K.convoy, S = this.kon = { e: e, ring: null, T: [], cars: [], open: 0, fix: null, farT: 0, last: false }, i;
  this.konRing(S, e);
  var q = S.ring, th = Math.atan2(e.y - q.y, e.x - q.x), n = Math.ceil((K.gap * 4 + 200) / 12);
  e.ang = e.sleepAng = e.kh = th + q.dir * Math.PI / 2;
  for (i = n; i >= 1; i--) { var a = th - q.dir * i * 12 / q.R; S.T.push({ x: q.x + Math.cos(a) * q.R, y: q.y + Math.sin(a) * q.R, o: -i * 12 }); }
  S.T.push({ x: e.x, y: e.y, o: 0 });
  for (i = 0; i < 4; i++) {
    var c = { i: i, e: null, f: 1, d: i * K.gap, x: e.x, y: e.y, a: e.ang, r: K.r[i], tc: 0, sh: false, dead: false };
    if (!i) { c.e = e; e.kon = c; e.r = c.r; }
    else {
      this.konAt(S, c.d, c);
      var h = Enemies.spawn('kcar', c.x, c.y, false, true);
      h.kon = c; h.owner = e; h.r = c.r; h.ang = c.a; h.zz = e.zz; h.hp = h.maxHp = K.share[i] * e.maxHp;
      c.e = h;
    }
    S.cars.push(c);
  }
};
Forest.konAt = function (S, d, o) {
  var T = S.T, e = S.e, n = T.length, last = T[n - 1], ex = e.x - last.x, ey = e.y - last.y, el = Math.sqrt(ex * ex + ey * ey), q = last.o + el - d, j, k;
  if (q >= last.o) {
    if (el < 1) { o.x = e.x; o.y = e.y; o.a = e.kh !== undefined ? e.kh : e.ang; }
    else { k = (q - last.o) / el; o.x = last.x + ex * k; o.y = last.y + ey * k; o.a = Math.atan2(ey, ex); }
  } else {
    for (j = n - 2; j > 0 && T[j].o > q; j--);
    var A = T[j], B = T[j + 1], L = B.o - A.o;
    k = L > 0 ? (q - A.o) / L : 0;
    o.x = A.x + (B.x - A.x) * k; o.y = A.y + (B.y - A.y) * k; o.a = Math.atan2(B.y - A.y, B.x - A.x);
  }
  var W = this.wrecks, r = o.r || 34;
  for (j = 0; j < W.length; j++) {
    var w = W[j], dx = o.x - w.x, dy = o.y - w.y, dd = Math.sqrt(dx * dx + dy * dy), need = w.r * 1.3 + r + 8;
    if (dd >= need) continue;
    if (dd < 1) { dx = -Math.sin(o.a); dy = Math.cos(o.a); dd = 1; }
    o.x = w.x + dx / dd * need; o.y = w.y + dy / dd * need;
  }
  return o;
};
Forest.konTrail = function (S, e) {
  var K = this.K.convoy, T = S.T, last = T[T.length - 1], dx = e.x - last.x, dy = e.y - last.y, dl = Math.sqrt(dx * dx + dy * dy), L = K.gap * 4 + 200;
  if (dl > 220) {
    var ka = e.kh !== undefined ? e.kh : e.ang, ca = Math.cos(ka), sa = Math.sin(ka), o = last.o + dl;
    T.length = 0;
    T.push({ x: e.x - ca * L, y: e.y - sa * L, o: o - L }, { x: e.x, y: e.y, o: o });
  } else if (dl >= 10) T.push({ x: e.x, y: e.y, o: last.o + dl });
  var keep = T[T.length - 1].o - L - 60;
  while (T.length > 2 && T[1].o < keep) T.shift();
};
Forest.konCar = function (S, i) { var c = S.cars[i]; return c.dead ? null : c; };
Forest.konReset = function (e) {
  var m = e.m;
  if (m) { m.act = 0; m.n = 0; if (m.cdR === undefined) m.cdR = this.K.convoy.rk.first; if (m.cdT === undefined) m.cdT = 0; }
  e.aim = 0;
  if (e.dead && this.kon && this.kon.e === e) this.konEnd(this.kon);
};
Forest.konStep = function (e, dt, d) {
  if (e.kh !== undefined) e.ang = e.kh;
  this.konGo(e, dt, d);
  e.kh = e.ang;
};
Forest.konGo = function (e, dt, d) {
  var K = this.K.convoy, S = this.kon, m = e.m, p = Game.player;
  if (!S || S.e !== e) return;
  if (m.act === undefined) this.konReset(e);
  m.cdR -= dt; m.cdT -= dt;
  var q = S.ring;
  if (U.dist(p.x, p.y, q.x, q.y) > q.R + K.far) S.farT += dt; else S.farT = 0;
  if (!m.act && (U.dist(e.x, e.y, q.x, q.y) > q.R + K.stray || S.farT > K.farT)) this.konRing(S, e);
  if (m.act) { this.konAct(S, e, dt); return; }
  this.konDrive(S, e, dt);
  if (!p.alive) return;
  var rc = this.konCar(S, 1);
  if (rc && m.cdR <= 0 && U.dist2(rc.x, rc.y, p.x, p.y) < K.rk.range * K.rk.range) { m.cdR = K.rk.cd; this.konRockets(S, rc); }
  if ((e.t1 -= dt) > 0) return;
  if (S.last && m.cdT <= 0 && d < K.last.range) this.konDashPlan(e, K.last, K.last.n, K.last.tell);
  else if (!S.last && e.kon.i === 0 && m.cdT <= 0 && d < K.ram.range && d > K.ram.min) this.konDashPlan(e, K.ram, 1, K.ram.tell);
  else e.t1 = 0.25;
};
Forest.konDrive = function (S, e, dt) {
  var K = this.K.convoy, q = S.ring, ta = Math.atan2(e.y - q.y, e.x - q.x) + q.dir * K.look, tx = q.x + Math.cos(ta) * q.R, ty = q.y + Math.sin(ta) * q.R, W = this.wrecks;
  for (var i = 0; i < W.length; i++) {
    var w = W[i], dd = U.dist(tx, ty, w.x, w.y), need = w.r * 1.3 + e.r + 14;
    if (dd < need) { var ra = Math.atan2(ty - q.y, tx - q.x); tx += Math.cos(ra) * (need - dd + 10); ty += Math.sin(ra) * (need - dd + 10); }
    var ed = U.dist(e.x, e.y, w.x, w.y), en = w.r * 1.1 + e.r;
    if (ed < en && ed > 0.1) { e.x = w.x + (e.x - w.x) / ed * en; e.y = w.y + (e.y - w.y) / ed * en; }
  }
  var sp = e.speed * (S.last ? K.fast : S.cars[0].dead ? K.slow : 1);
  e.ang = U.turn(e.ang, Math.atan2(ty - e.y, tx - e.x), K.turn * dt);
  e.vx = Math.cos(e.ang) * sp; e.vy = Math.sin(e.ang) * sp;
};
Forest.konDashPlan = function (e, P, n, tell) {
  var m = e.m, p = this.see(), a = Math.atan2(p.y - e.y, p.x - e.x);
  m.act = 1; m.t = tell; m.a = a; m.P = P; m.n = n; m.hit = false; e.vx = e.vy = 0; e.aim = tell;
  Bosses.mark({ k: 'line', x: e.x, y: e.y, a: a, len: P.len, w: P.w, t: tell, c: this.K.convoy.c, o: e });
  this.moveTag(e, P === this.K.convoy.last ? 'last' : 'ram');
  Snd.play('rushTell');
};
Forest.konAct = function (S, e, dt) {
  var K = this.K.convoy, m = e.m, p = Game.player, P = m.P, ca = Math.cos(m.a), sa = Math.sin(m.a);
  m.t -= dt;
  if (m.act === 1) {
    e.vx = e.vy = 0; e.aim = Math.max(0.01, m.t);
    e.ang = U.turn(e.ang, m.a, 6 * dt);
    if (m.t <= 0) { m.act = 2; m.left = P.len; e.ang = m.a; m.hit = false; FX.burst(e.x - ca * e.r, e.y - sa * e.r, 12, '#d8d2c8', 200, 0.4, 3); FX.shake(3); Snd.play('ram'); }
    return;
  }
  var st = P.sp * dt;
  e.aim = 0.01; e.ang = m.a; m.left -= st;
  e.vx = ca * P.sp; e.vy = sa * P.sp;
  if (!m.hit && p.alive) {
    var rr = e.r + p.r * 0.6;
    if (this.segD2(p.x, p.y, e.x, e.y, e.x + ca * st, e.y + sa * st) < rr * rr) {
      m.hit = true;
      p.hurt(e.dmg * P.k);
      Enemies.shove(m.a + ((p.x - e.x) * -sa + (p.y - e.y) * ca >= 0 ? 1.1 : -1.1), K.ram.knock, 0.35);
      FX.burst(p.x, p.y, 18, '#ffd8a0', 240, 0.5, 4);
      FX.shake(9);
      Snd.play('rockLand');
    }
  }
  if (Math.random() < dt * 30) FX.burst(e.x - ca * e.r, e.y - sa * e.r, 1, '#b8a27a', 120, 0.5, 5);
  if (m.left <= 0) {
    if (--m.n > 0) { this.konDashPlan(e, P, m.n, K.last.tell2); return; }
    m.act = 0; e.aim = 0; e.vx = e.vy = 0; m.cdT = P.cd; e.t1 = U.rand(K.cd[0], K.cd[1]);
  }
};
Forest.konRockets = function (S, c) {
  var R = this.K.convoy.rk, p = this.see(), a = Math.atan2(p.y - c.y, p.x - c.x), ca = Math.cos(a), sa = Math.sin(a);
  for (var i = 0; i < R.n; i++) { var o = (i - R.at) * R.step; this.q.push({ o: c.e, t: i * R.gap, x: p.x + ca * o, y: p.y + sa * o, dmg: S.e.dmg * R.k }); }
  this.moveTag(S.e, 'rk', c.e);
  Snd.play('tell');
};
Forest.kGold = false;
Forest.konHit = function (h, amount, x, y) {
  var K = this.K.convoy, S = this.kon, c = h.kon;
  this.kGold = false;
  if (!S || !c || c.dead) return amount;
  var B = S.e;
  if (h !== B && B.state !== 'fight' && !B.dead) Bosses.hit(B);
  if (B.f0 < 0) B.f0 = Game.time;
  if (S.open > 0) { amount *= K.open.k; this.kGold = true; }
  if (c.sh) { amount *= K.dome.k; this.moveTag(B, 'dome', S.cars[2].e, true); if (Math.random() < 0.3) FX.spray(h.x, h.y, U.angleTo(h.x, h.y, x, y), 1, K.cs, 140); }
  var cap = K.share[c.i] * B.maxHp, left = c.f * cap, dmg = Math.min(amount, left);
  c.f = Math.max(0, (left - dmg) / cap);
  var sum = this.konSum(S) * B.maxHp;
  if (h === B) return Math.max(0, B.hp - sum);
  B.hp = sum;
  return Math.max(0, h.hp - c.f * cap);
};
Forest.konSum = function (S) {
  var K = this.K.convoy, s = 0;
  for (var i = 0; i < 4; i++) if (!S.cars[i].dead) s += S.cars[i].f * K.share[i];
  return s;
};
Forest.konDown = function (h) {
  var S = this.kon, c = h.kon;
  h.kon = null;
  if (!S || !c || c.dead) return;
  c.dead = true; c.f = 0;
  this.konWreck(S, c);
  this.konLost(S);
};
Forest.konPromote = function (S) {
  var e = S.e, c0 = e.kon, c1 = null, i;
  c0.dead = true; c0.f = 0;
  this.konWreck(S, c0);
  for (i = 0; i < 4; i++) if (!S.cars[i].dead) { c1 = S.cars[i]; break; }
  if (!c1) return;
  var T = S.T, last = T[T.length - 1], Hn = last.o + U.dist(e.x, e.y, last.x, last.y) - c1.d;
  while (T.length > 1 && T[T.length - 1].o > Hn) T.pop();
  if (T.length < 2) T.unshift({ x: c1.x - Math.cos(c1.a) * 300, y: c1.y - Math.sin(c1.a) * 300, o: Hn - 300 });
  T.push({ x: c1.x, y: c1.y, o: Hn });
  for (i = 0; i < 4; i++) if (!S.cars[i].dead && S.cars[i] !== c1) S.cars[i].d -= c1.d;
  c1.d = 0;
  var h = c1.e;
  e.x = c1.x; e.y = c1.y; e.ang = e.kh = c1.a; e.r = c1.r; e.kon = c1; c1.e = e;
  if (h) { h.kon = null; h.dead = true; }
  e.m.act = 0; e.aim = 0; e.vx = e.vy = 0; e.t1 = Math.max(e.t1, 0.8);
  this.konLost(S);
};
Forest.konLost = function (S) {
  var n = 0, i, c;
  for (i = 0; i < 4; i++) if (!S.cars[i].dead) n++;
  if (!n) return;
  S.open = this.K.convoy.open.T;
  for (i = 0; i < 4; i++) { c = S.cars[i]; if (!c.dead) FX.ring(c.x, c.y, c.r, c.r + 50, '#ffd27d', 0.5, 4); }
  Snd.play('open');
  if (n === 1 && !S.last && !S.e.dead) { S.last = true; Bosses.phaseUp(S.e, 1); }
};
Forest.konWreck = function (S, c) {
  var ca = Math.cos(c.a), sa = Math.sin(c.a), b = c.r * 1.15, w = { x: c.x, y: c.y, a: c.a, r: c.r, i: c.i, t: 0, life: 1e9, segs: [] };
  for (var s = -1; s <= 1; s += 2) w.segs.push({ x: c.x + ca * c.r * 0.55 * s - b / 2, y: c.y + sa * c.r * 0.55 * s - b / 2, w: b, h: b, kind: 'kwreck', inst: true, low: true, fl: w });
  this.wrecks.push(w);
  FX.blast(c.x, c.y, c.r * 1.6, '#ff8a3a');
  FX.burst(c.x, c.y, 26, '#ffb060', 260, 0.6, 5);
  FX.burst(c.x, c.y, 14, '#5a636b', 200, 0.7, 6);
  FX.shake(10);
  Snd.play('boom');
};
Forest.konEnd = function (S) {
  var K = this.K.convoy, e = S.e, i, c;
  for (i = 0; i < 4; i++) { c = S.cars[i]; if (c.e && c.e !== e && !c.e.dead) { c.e.dead = true; c.e.kon = null; } }
  if (e.dead && e.kon && !e.kon.dead) { e.kon.dead = true; this.konWreck(S, e.kon); }
  for (i = 0; i < this.wrecks.length; i++) this.wrecks[i].life = Math.min(this.wrecks[i].life, K.wreck + i * 0.4);
  this.kon = null;
};
Forest.konTick = function (dt) {
  var K = this.K.convoy, S = this.kon, p = Game.player, W = this.wrecks, i, c;
  for (i = W.length - 1; i >= 0; i--) {
    var w = W[i];
    w.t += dt;
    if ((w.life -= dt) <= 0) { FX.burst(w.x, w.y, 14, '#5a636b', 200, 0.5, 4); FX.burst(w.x, w.y, 8, '#ff9a3a', 160, 0.4, 3); W.splice(i, 1); continue; }
    if (Math.random() < dt * 2.5) FX.burst(w.x + U.rand(-10, 10), w.y + U.rand(-10, 10), 1, '#45494d', 30, 1.4, 7);
  }
  if (this.eq.length) this.echQ(dt);
  if (!S) return;
  var e = S.e;
  if (e.dead || Game.enemies.indexOf(e) < 0) { this.konEnd(S); return; }
  if (e.kon.f <= 0 && !e.kon.dead) this.konPromote(S);
  this.konTrail(S, e);
  if (S.open > 0) S.open -= dt;
  var fight = e.state === 'fight', A = this._ka || (this._ka = []), fx = null, tg = null;
  A.length = 0;
  for (i = 0; i < 4; i++) if (!S.cars[i].dead) A.push(S.cars[i]);
  for (i = 0; i < A.length; i++) {
    c = A[i];
    c.sh = false;
    if (c.i === 3) fx = c;
    if (c.e === e) { c.d = 0; c.x = e.x; c.y = e.y; c.a = e.chase || e.kh === undefined ? (e.kh = e.ang) : e.kh; continue; }
    var want = i * K.gap;
    c.d = c.d > want ? Math.max(want, c.d - K.catchUp * dt) : want;
    this.konAt(S, c.d, c);
    var h = c.e, cap = K.share[c.i] * e.maxHp;
    h.x = c.x; h.y = c.y; h.ang = c.a; h.r = c.r; h.vx = h.vy = 0; h.zz = e.zz; h.maxHp = cap; h.hp = c.f * cap;
  }
  for (i = 0; i < A.length; i++) if (A[i].i === 2) { if (i > 0) A[i - 1].sh = true; if (i < A.length - 1) A[i + 1].sh = true; }
  S.fix = null;
  if (fx && fight) {
    for (i = 0; i < A.length; i++) { c = A[i]; if (c !== fx && c.f < 0.999 && (!tg || c.f < tg.f)) tg = c; }
    if (tg) { tg.f = Math.min(1, tg.f + K.fix.rate * dt); S.fix = tg; this.moveTag(e, 'fix', fx.e, true); }
  }
  var sum = this.konSum(S);
  if (sum > 0) e.hp = sum * e.maxHp;
  e.atkCd = 1;
  if (!fight || !p.alive) return;
  for (i = 0; i < A.length; i++) {
    c = A[i];
    c.tc -= dt;
    if (c.e === e && e.m.act === 2) continue;
    var rr = c.r + p.r * 0.55;
    if (c.tc > 0 || U.dist2(p.x, p.y, c.x, c.y) > rr * rr) continue;
    c.tc = K.side.cd;
    p.hurt(e.dmg * K.side.k);
    Enemies.shove(Math.atan2(p.y - c.y, p.x - c.x), K.side.push, 0.3);
    FX.burst(p.x, p.y, 10, '#e8dcc0', 180, 0.4, 3);
  }
};

Forest.trEch = function (p, s, dt) {
  var N = Trophy.N.echelon, G = this.wag || (this.wag = { x: p.x - N.lag, y: p.y, a: 0, r: N.wr }), dx = G.x - p.x, dy = G.y - p.y, dl = Math.sqrt(dx * dx + dy * dy);
  if (dl > 400) { G.x = p.x - N.lag; G.y = p.y; }
  else if (dl > N.lag) { G.x = p.x + dx / dl * N.lag; G.y = p.y + dy / dl * N.lag; }
  G.a = Math.atan2(p.y - G.y, p.x - G.x);
  if ((s.ech = (s.ech === undefined ? N.first : s.ech) - dt) > 0) return;
  s.ech = this.echFire(p, G) ? N.cd : 0.5;
};
Forest.echFire = function (p, G) {
  var N = Trophy.N.echelon, list = Game.enemies, pool = this._ep || (this._ep = []), near = this._en || (this._en = []), L = N.step * (N.n - 1), i, j, k;
  pool.length = 0;
  for (i = 0; i < list.length; i++) {
    var e = list[i];
    if (e.dead || e.zz || e.inv || e.air || U.dist2(p.x, p.y, e.x, e.y) > N.range * N.range) continue;
    pool.push(e);
  }
  if (!pool.length) return false;
  var st = Math.max(1, pool.length / N.cand), best = null, bs = -1;
  for (i = 0; i < pool.length; i += st) {
    var c = pool[Math.floor(i)];
    Game.grid.query(c.x, c.y, L / 2 + N.r, near);
    for (k = 0; k < 6; k++) {
      var a = k / 6 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), sc = 0;
      for (j = 0; j < near.length; j++) {
        var o = near[j];
        if (o.dead || o.zz || o.air) continue;
        var dx = o.x - c.x, dy = o.y - c.y;
        if (Math.abs(dx * ca + dy * sa) < L / 2 + N.r * 0.6 && Math.abs(dy * ca - dx * sa) < N.r * 0.8 + o.r) sc += o.boss ? 3 : 1;
      }
      if (sc > bs) { bs = sc; best = { x: c.x, y: c.y, a: a }; }
    }
  }
  var bc = Math.cos(best.a), bn = Math.sin(best.a), x0 = best.x - bc * L / 2, y0 = best.y - bn * L / 2, x1 = best.x + bc * L / 2, y1 = best.y + bn * L / 2, t;
  if (U.dist2(G.x, G.y, x1, y1) < U.dist2(G.x, G.y, x0, y0)) { t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; }
  for (i = 0; i < N.n; i++) { var f = N.n > 1 ? i / (N.n - 1) : 0; this.eq.push({ t: i * N.gap, x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, k: p.st.dmg * p.st.tech }); }
  Snd.play('rocket');
  return true;
};
Forest.echQ = function (dt) {
  var N = Trophy.N.echelon, Q = this.eq, G = this.wag;
  for (var i = Q.length - 1; i >= 0; i--) {
    var v = Q[i];
    if ((v.t -= dt) > 0) continue;
    Q.splice(i, 1);
    if (!G) continue;
    FX.ring(v.x, v.y, N.r * 0.3, N.r, '#ffd23a', N.tell, 3);
    this.rk.push({ x0: G.x, y0: G.y, x: G.x, y: G.y, tx: v.x, ty: v.y, k: 0, T: N.tell, h: 0, dmg: N.dmg * v.k, wall: false, own: 1 });
    FX.burst(G.x, G.y, 4, '#d8d2c8', 110, 0.4, 3);
  }
};
Forest.echHit = function (s) {
  var N = Trophy.N.echelon, near = this._eh || (this._eh = []);
  FX.blast(s.x, s.y, N.r, '#ffd23a');
  FX.burst(s.x, s.y, 10, '#ffe8a0', 190, 0.45, 4);
  Snd.play('rockLand');
  Game.grid.query(s.x, s.y, N.r + 40, near);
  for (var i = 0; i < near.length; i++) {
    var o = near[i], rr = N.r + o.r * 0.6;
    if (o.dead || o.zz || o.air || U.dist2(s.x, s.y, o.x, o.y) > rr * rr) continue;
    Enemies.damage(o, s.dmg * (o.boss ? N.boss : 1), false, s.x, s.y, o.boss ? 0 : N.knock);
  }
};

Forest.drawRoad = function (ctx) {
  var q = this.konRoad, K = this.K.convoy;
  ctx.save();
  ctx.strokeStyle = '#5c4b33'; ctx.lineWidth = K.road * 2;
  ctx.beginPath(); ctx.arc(q.x, q.y, q.R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#46392a'; ctx.lineWidth = 7;
  for (var s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.arc(q.x, q.y, q.R + s * 26, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
};
Forest.drawKon = function (ctx) {
  var S = this.kon, K = this.K.convoy, W = this.wrecks, i, c;
  ctx.save();
  for (i = 0; i < W.length; i++) this.drawCarBox(ctx, W[i].x, W[i].y, W[i].a, W[i].r, '#2e3236', '#4a525a');
  if (S) {
    for (i = 0; i < 4; i++) {
      c = S.cars[i];
      if (c.dead) continue;
      if (c.sh) {
        ctx.globalAlpha = 0.22; ctx.fillStyle = K.cs; ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 1.75, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.75; ctx.strokeStyle = K.cs; ctx.lineWidth = 2; ctx.stroke();
      }
      if (S.open > 0) { ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 14 + 4 * Math.sin(Game.time * 10), 0, Math.PI * 2); ctx.stroke(); }
    }
    if (S.fix) {
      var fc = S.cars[3];
      ctx.globalAlpha = 0.85; ctx.strokeStyle = K.cf; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(fc.x, fc.y); ctx.lineTo(S.fix.x, S.fix.y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  var G = this.wag;
  if (G && World.forest) {
    var p = Game.player;
    ctx.globalAlpha = 1; ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(G.x, G.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    this.drawCarBox(ctx, G.x, G.y, G.a, G.r, '#6b7886', K.c);
  }
  ctx.restore();
};
Forest.drawCar = function (ctx, e, zz) {
  var c = e.kon, K = this.K.convoy;
  if (!c) return;
  var col = [K.cy, K.c, K.cs, K.cf][c.i];
  ctx.save();
  ctx.globalAlpha = zz ? 0.6 : 1;
  this.drawCarBox(ctx, c.x, c.y, c.a, c.r, e.flash > 0 ? '#ffffff' : '#5d6a77', col);
  if (!zz) {
    var w = c.r * 2;
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(c.x - w / 2, c.y - c.r - 16, w, 5);
    ctx.fillStyle = col; ctx.fillRect(c.x - w / 2, c.y - c.r - 16, w * c.f, 5);
  }
  ctx.restore();
};
Forest.drawCarBox = function (ctx, x, y, a, r, body, trim) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-r * 1.1 + 5, -r * 0.72 + 6, r * 2.2, r * 1.44);
  ctx.fillStyle = '#222528'; ctx.fillRect(-r * 1.05, -r * 0.74, r * 2.1, r * 1.48);
  ctx.fillStyle = body; ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2);
  ctx.fillStyle = trim; ctx.fillRect(r * 0.55, -r * 0.6, r * 0.45, r * 1.2);
  ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.strokeRect(-r, -r * 0.6, r * 2, r * 1.2);
  ctx.restore();
};

Forest.V = {
  BARK: ['#7a4630', '#8d5438', '#9c6242', '#b07350', '#6a3c2a'],
  MOSS: ['#5f9a3c', '#74b046', '#4f8a3a', '#8cc152'],

  tri: function () {
    var P = [], C = [], col = new THREE.Color();
    var T = {
      t: function (a, b, c, hex) {
        P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        col.set(hex);
        for (var i = 0; i < 3; i++) C.push(col.r, col.g, col.b);
      },
      q: function (a, b, c, d, hex) { T.t(a, b, c, hex); T.t(a, c, d, hex); },
      tc: function (a, b, c, ha, hb, hc) {
        P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        col.set(ha); C.push(col.r, col.g, col.b);
        col.set(hb); C.push(col.r, col.g, col.b);
        col.set(hc); C.push(col.r, col.g, col.b);
      },
      geo: function () {
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
        g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
        g.computeVertexNormals();
        return g;
      },
      n: function () { return P.length / 9; }
    };
    return T;
  },
  mix: function (h1, h2, k) { return '#' + new THREE.Color(h1).lerp(new THREE.Color(h2), Math.max(0, Math.min(1, k))).getHexString(); },

  trunk: function (form) {
    if (form > 11) return this.mesaTrunk(form);
    if (form > 8) return this.pineTrunk(form);
    if (form > 5) return this.jungleTrunk(form);
    if (form > 2) return this.mapleTrunk(form);
    var r = World.rng(form * 17 + 3, 91), T = this.tri(), self = this, B = this.BARK, M = this.MOSS, i, k;
    var n = 10, L = 4 + form, ph = r() * 6, mossA = r() * 6.28;
    var rad = Forest.trunkRad(form).rad;
    var face = function (a, h, kk) {
      var c = self.mix(B[1], kk % 3 ? B[3] : B[0], 0.3 + 0.4 * ((kk * 7) % 5) / 5);
      var gr = Math.sin(a * L + ph) * 0.5 + 0.5;
      c = self.mix(c, gr > 0.5 ? B[3] : B[4], Math.abs(gr - 0.5));
      var m = Math.cos(a - mossA) * 0.5 + 0.55 - h * 0.28 + r() * 0.15;
      if (m > 0.62) c = self.mix(c, self.mix(M[2], M[1], r()), Math.min(0.8, (m - 0.55) * 2.2));
      return c;
    };
    var hs = [-0.05, 0.22, 0.55, 1, 1.7, 3.2, 8, 30], ring = [];
    for (i = 0; i < hs.length; i++) {
      var rr = [];
      for (k = 0; k < n; k++) { var a = k / n * 6.2832 + hs[i] * 0.02, q = rad(a, hs[i]); rr.push([Math.cos(a) * q, hs[i], Math.sin(a) * q]); }
      ring.push(rr);
    }
    for (i = 0; i < hs.length - 1; i++) for (k = 0; k < n; k++) {
      var k2 = (k + 1) % n;
      T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], face((k + 0.5) / n * 6.2832, (hs[i] + hs[i + 1]) / 2, k));
    }
    var top = ring[hs.length - 1], cap = [0, hs[hs.length - 1], 0];
    for (k = 0; k < n; k++) T.t(top[(k + 1) % n], top[k], cap, B[4]);
    for (i = 0; i < L; i++) {
      var ra = (Math.PI / 2 - ph + i * 6.2832) / L, len = 0.9 + r() * 0.8, w = (r() - 0.5) * 0.7, pts = [], rs = [];
      for (var j = 0; j < 4; j++) {
        var t = j / 3, dd = 0.85 + len * t, aa = ra + w * t * t;
        pts.push([Math.cos(aa) * dd, 0.48 * Math.pow(1 - t, 2) + 0.02, Math.sin(aa) * dd]); rs.push(0.24 * (1 - t) + 0.07);
      }
      this.tube(T, pts, rs, 4, function (t, up) { var c = self.mix(B[up > 0 ? 2 : 4], B[1], 0.35 + 0.3 * t); return up > 0.5 && t < 0.34 ? self.mix(c, M[2], 0.35) : c; });
    }
    return T.geo();
  },
  tube: function (T, pts, rad, n, colf) {
    var rings = [], i, k;
    for (i = 0; i < pts.length; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      dx /= dl; dy /= dl; dz /= dl;
      var sx = dz, sy = 0, sz = -dx, sl = Math.sqrt(sx * sx + sz * sz) || 1; sx /= sl; sz /= sl;
      var ux = dy * sz - dz * sy, uy = dz * sx - dx * sz, uz = dx * sy - dy * sx, ring = [];
      for (k = 0; k < n; k++) {
        var an = k / n * 6.2832, c = Math.cos(an) * rad[i], q = Math.sin(an) * rad[i];
        ring.push([pts[i][0] + sx * c + ux * q, pts[i][1] + sy * c + uy * q, pts[i][2] + sz * c + uz * q]);
      }
      rings.push(ring);
    }
    for (i = 0; i < rings.length - 1; i++) for (k = 0; k < n; k++) {
      var k2 = (k + 1) % n;
      T.q(rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k], colf(i / (rings.length - 1), Math.sin((k + 0.5) / n * 6.2832)));
    }
  },
  stone: function () {
    var g = new THREE.IcosahedronGeometry(0.5, 0).toNonIndexed(), p = g.attributes.position, r = World.rng(5, 5), i;
    for (i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.85 + 0.3 * Math.abs(Math.sin(x * 9 + z * 7 + y * 3));
      p.setXYZ(i, x * k, Math.max(0, y * 0.75 * k + 0.2), z * k);
    }
    var C = [], col = new THREE.Color();
    for (i = 0; i < p.count; i += 3) {
      var up = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      col.set(up > 0.5 ? (r() < 0.6 ? '#6f9a44' : '#5c8a3a') : (r() < 0.5 ? '#8a8a80' : '#77756c'));
      for (var j = 0; j < 3; j++) C.push(col.r, col.g, col.b);
    }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
  },
  log: function () {
    var M = Models;
    return M.build(function (a) {
      a(M.C(0.5, 0.5, 1, 9), '#8d5438', 0, 0.42, 0, 0, 0, Math.PI / 2, 0.8, 1, 0.8);
      a(M.B(0.86, 0.1, 0.3), '#6fa646', 0, 0.8, 0.02);
      a(M.C(0.41, 0.41, 0.02, 9), '#d9b27a', 0.5, 0.42, 0, 0, 0, Math.PI / 2);
      a(M.C(0.41, 0.41, 0.02, 9), '#d9b27a', -0.5, 0.42, 0, 0, 0, Math.PI / 2);
      a(M.C(0.2, 0.2, 0.03, 9), '#b98a52', 0.505, 0.42, 0, 0, 0, Math.PI / 2);
    }).geo;
  },
  stump: function () {
    var M = Models;
    return M.build(function (a) {
      a(M.C(1, 1.15, 0.7, 12), '#8d5438', 0, 0.35, 0);
      a(M.C(0.92, 0.92, 0.04, 12), '#e0bc84', 0, 0.71, 0);
      a(M.C(0.62, 0.62, 0.05, 12), '#c99a5c', 0, 0.72, 0);
      a(M.C(0.3, 0.3, 0.06, 12), '#e0bc84', 0, 0.73, 0);
      for (var i = 0; i < 5; i++) { var an = i / 5 * 6.28 + 0.4; a(M.B(0.7, 0.3, 0.26), '#7a4630', Math.cos(an) * 1.15, 0.12, Math.sin(an) * 1.15, 0, -an, 0.3); }
    }).geo;
  },
  fir: function () {
    var M = Models;
    return M.build(function (a) {
      a(M.C(0.08, 0.1, 0.5, 5), '#6a4630', 0, 0.25, 0);
      a(M.K(0.62, 0.9, 7), '#3f7f3c', 0, 0.75, 0);
      a(M.K(0.48, 0.75, 7), '#4f9143', 0, 1.15, 0);
      a(M.K(0.32, 0.6, 7), '#5fa64a', 0, 1.5, 0);
    }).geo;
  },
  shroom: function () {
    var M = Models;
    return M.build(function (a) {
      a(M.C(0.16, 0.2, 0.6, 5), '#f1ead8', 0, 0.3, 0);
      a(M.K(0.55, 0.42, 7), '#ffffff', 0, 0.74, 0);
    }).geo;
  },
  shadow: function () {
    var g = new THREE.CylinderGeometry(1.05, 1.25, 30, 6, 1, true);
    g.translate(0, 15, 0);
    return g;
  },
  fern: function () {
    var T = this.tri(), r = World.rng(17, 3), n = 8, P = ['#6ec24c', '#82d055', '#5bb04a', '#93da60'], i;
    for (i = 0; i < n; i++) {
      var a = 0.3 + i / n * 6.2832 + (r() - 0.5) * 0.3, L = 0.8 + r() * 0.4, c = Math.cos(a), q = Math.sin(a), w = 0.17, cl = P[i % 4];
      var p = function (d, y, side) { return [c * d - q * side, y, q * d + c * side]; };
      var p0 = p(0, 0.02, 0), pl = p(L * 0.45, 0.5, -w), pr = p(L * 0.45, 0.5, w), pm = p(L * 0.45, 0.42, 0), pe = p(L, 0.16, 0);
      T.t(p0, pl, pm, cl); T.t(p0, pm, pr, this.mix(cl, '#2f7a3f', 0.25)); T.t(pl, pe, pm, this.mix(cl, '#d6f08a', 0.2)); T.t(pm, pe, pr, cl);
    }
    return T.geo();
  },
  grass: function () {
    var T = this.tri(), r = World.rng(31, 7), i, TIP = ['#b8e878', '#a4de68', '#c6ee86'];
    for (i = 0; i < 8; i++) {
      var a = i / 8 * 6.2832 + r() * 0.8, d = r() * 0.25, bx = Math.cos(a) * d, bz = Math.sin(a) * d, s = a + 1.57, w = 0.09 + r() * 0.05, h = 0.6 + r() * 0.5, ln = 0.2 + r() * 0.25;
      T.tc([bx - Math.cos(s) * w, 0, bz - Math.sin(s) * w], [bx + Math.cos(s) * w, 0, bz + Math.sin(s) * w], [bx + Math.cos(a) * ln, h, bz + Math.sin(a) * ln], '#3f7f38', '#4f9143', TIP[i % 3]);
    }
    return T.geo();
  },
  flower: function () {
    var T = this.tri(), r = World.rng(43, 9), i;
    for (i = 0; i < 5; i++) {
      var x = (r() - 0.5) * 1.6, z = (r() - 0.5) * 1.6, h = 0.35 + r() * 0.25, q = 0.2 + r() * 0.06, cl = i % 2 ? '#ffffff' : '#f4f0e8';
      T.q([x - q, h, z], [x, h + 0.06, z + q], [x + q, h, z], [x, h + 0.06, z - q], cl);
      T.t([x - 0.03, 0, z], [x + 0.03, 0, z], [x, h, z], '#7cc552');
    }
    return T.geo();
  },
  twig: function () {
    var T = this.tri(), B = this.BARK;
    this.tube(T, [[-0.5, 0.06, 0.05], [0, 0.07, -0.05], [0.5, 0.05, 0.07]], [0.07, 0.06, 0.035], 3, function (t, up) { return up > 0 ? '#8d6442' : B[4]; });
    this.tube(T, [[0.02, 0.065, -0.04], [0.32, 0.05, -0.32]], [0.045, 0.02], 3, function () { return '#7a5236'; });
    return T.geo();
  },
  reed: function () {
    var T = this.tri(), r = World.rng(53, 11), i;
    for (i = 0; i < 6; i++) {
      var x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.5, h = 0.8 + r() * 0.45, lx = (r() - 0.5) * 0.25, lz = (r() - 0.5) * 0.25, a = r() * 3.14, w = 0.04;
      T.t([x - Math.cos(a) * w, 0, z - Math.sin(a) * w], [x + Math.cos(a) * w, 0, z + Math.sin(a) * w], [x + lx, h, z + lz], i % 2 ? '#7cb84a' : '#5f9a3c');
      if (i % 2) this.tube(T, [[x + lx * 0.72, h * 0.72, z + lz * 0.72], [x + lx * 0.93, h * 0.93, z + lz * 0.93]], [0.06, 0.06], 3, function () { return '#8a5230'; });
    }
    return T.geo();
  },
  amanita: function () {
    var M = Models;
    return M.build(function (a) {
      a(new THREE.CylinderGeometry(0.11, 0.15, 0.62, 6, 1, true), '#f2e6cf', 0, 0.31, 0);
      a(new THREE.SphereGeometry(0.5, 8, 2, 0, 6.2832, 0, Math.PI / 2), '#e2503a', 0, 0.6, 0, 0, 0, 0, 1, 0.7, 1);
      a(new THREE.CircleGeometry(0.5, 8), '#e8cfae', 0, 0.6, 0, Math.PI / 2, 0, 0);
      for (var i = 0; i < 5; i++) {
        var b = i * 1.26 + 0.3, d = i ? 0.3 : 0;
        a(new THREE.ConeGeometry(0.08, 0.06, 4, 1, true), '#fff6e2', Math.cos(b) * d, i ? 0.89 : 0.96, Math.sin(b) * d);
      }
    }).geo;
  },
  bush: function () {
    var M = Models;
    return M.build(function (a) {
      a(new THREE.IcosahedronGeometry(0.7, 0), '#5f9e42', 0, 0.5, 0, 0, 0, 0, 1, 0.8, 1);
      a(new THREE.IcosahedronGeometry(0.5, 0), '#74b046', 0.5, 0.4, 0.28, 0, 0.5, 0, 1, 0.8, 1);
      a(new THREE.IcosahedronGeometry(0.45, 0), '#68b94e', -0.42, 0.36, 0.34, 0, 1, 0, 1, 0.8, 1);
    }).geo;
  },

  hollow: function () {
    var M = Models, B = M.B, C = M.C, K = M.K;
    var o = M.build(function (a) {
      var i, sp = [[0.2, 0.9, '#9a6a40'], [1.5, 0.55, '#8a5a36'], [2.7, 0.75, '#a87448'], [4.2, 0.45, '#9a6a40'], [5.3, 0.65, '#8a5a36']];
      a(C(0.92, 1.12, 1.9, 7), '#8a5a36', 0, 0.95, 0);
      a(C(0.74, 0.74, 0.06, 7), '#2e1c10', 0, 1.9, 0);
      for (i = 0; i < sp.length; i++) a(K(0.3, sp[i][1], 4), sp[i][2], Math.cos(sp[i][0]) * 0.8, 1.9 + sp[i][1] / 2, Math.sin(sp[i][0]) * 0.8, 0, sp[i][0], 0);
      a(new THREE.IcosahedronGeometry(0.45, 0), '#6fa646', -0.3, 1.85, -0.62, 0, 0, 0, 1.4, 0.5, 1);
      a(new THREE.IcosahedronGeometry(0.42, 0), '#5f9a3c', 0.85, 0.22, -0.5, 0, 0, 0, 1.2, 0.6, 1);
      a(C(0.42, 0.42, 0.14, 8), '#24160c', 0, 1.05, 1.0, Math.PI / 2, 0, 0, 1, 1, 1.35);
      a(C(0.3, 0.3, 0.06, 8), '#ffc861', 0, 1.05, 1.07, Math.PI / 2, 0, 0, 1, 1, 1.3, 'glow');
      a(C(0.32, 0.26, 0.09, 7), '#e8913a', 0.95, 1.45, 0.35);
      a(C(0.24, 0.2, 0.08, 7), '#f0b04a', 1.0, 1.2, 0.08);
      a(C(0.28, 0.22, 0.08, 7), '#e8913a', -0.98, 0.9, 0.3);
      for (i = 0; i < 4; i++) { var ra = i * 1.57 + 0.6; a(B(0.6, 0.3, 0.32), '#6e4429', Math.cos(ra) * 1.1, 0.12, Math.sin(ra) * 1.1, 0, -ra, 0.25); }
    });
    o.geo.scale(1.2, 1.3, 1.2); o.glow.scale(1.2, 1.3, 1.2);
    return o;
  },
  puff: function () {
    var M = Models, C = M.C, K = M.K;
    return M.build(function (a) {
      var i;
      a(C(0.42, 0.52, 0.3, 7), '#e8dcbc', 0, 0.15, 0);
      a(C(0.64, 0.5, 0.3, 8), '#b8602a', 0, 0.42, 0);
      a(new THREE.IcosahedronGeometry(0.72, 1), '#e8963a', 0, 0.78, 0, 0, 0, 0, 1, 0.85, 1);
      for (i = 0; i < 7; i++) {
        var b = i * 0.9, el = 0.5 + (i % 3) * 0.3, x = Math.cos(b) * Math.cos(el) * 0.71, z = Math.sin(b) * Math.cos(el) * 0.71, y = 0.78 + Math.sin(el) * 0.6;
        a(K(0.07, 0.12, 4), '#fff0c8', x, y, z, z * 1.2, 0, -x * 1.2);
      }
      a(C(0.13, 0.2, 0.1, 6), '#ffe27a', 0, 1.38, 0, 0, 0, 0, 1, 1, 1, 'glow');
      for (i = 0; i < 3; i++) { var g = i * 2.1 + 0.5; a(M.S(0.08, 5, 3), '#ffb347', Math.cos(g) * 0.64, 0.95, Math.sin(g) * 0.64, 0, 0, 0, 1, 1, 1, 'glow'); }
    });
  },

  roadTex: function () {
    var c = document.createElement('canvas'), g = c.getContext('2d'), r = World.rng(77, 5), W = 256, H = 128, y, i, k;
    c.width = W; c.height = H;
    var band = function (d0, d1, hex, al) {
      g.globalAlpha = al; g.fillStyle = hex;
      for (var s = -1; s <= 1; s += 2) { var a = H / 2 + s * d0 * H / 2, b = H / 2 + s * d1 * H / 2; g.fillRect(0, Math.min(a, b), W, Math.abs(b - a)); }
    };
    band(0.7, 0.9, '#8f9a45', 1);
    band(0, 0.76, '#cfa369', 1);
    band(0, 0.46, '#dcb57c', 0.8);
    band(0.17, 0.33, '#a8784a', 0.75);
    band(0.21, 0.29, '#8a603a', 0.7);
    band(0, 0.06, '#b9b064', 0.5);
    for (i = 0; i < 520; i++) {
      var side = r() < 0.5 ? -1 : 1, dd = 0.62 + r() * 0.3, x0 = r() * W, h = 5 + r() * 9;
      y = H / 2 + side * dd * H / 2;
      g.globalAlpha = 1; g.strokeStyle = r() < 0.5 ? '#5f9e42' : (r() < 0.5 ? '#8fcc58' : '#79b84a'); g.lineWidth = 2 + r() * 1.5;
      for (k = -W; k <= W; k += W) { g.beginPath(); g.moveTo(x0 + k, y); g.lineTo(x0 + k + (r() - 0.5) * 6, y + side * h); g.stroke(); }
    }
    for (i = 0; i < 260; i++) {
      var px = r() * W, py = H / 2 + (r() - 0.5) * H * 1.3;
      if (Math.abs(py - H / 2) > H * 0.36) continue;
      g.globalAlpha = 0.55 + r() * 0.3; g.fillStyle = r() < 0.5 ? '#8a603a' : '#f0d8a8';
      for (k = -W; k <= W; k += W) g.fillRect(px + k, py, 1.5 + r() * 2.5, 1.2 + r() * 1.5);
    }
    g.globalAlpha = 1;
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = Math.min(4, View3D.renderer.capabilities.getMaxAnisotropy());
    return t;
  },
  disc: function () {
    var g = new THREE.CircleGeometry(1, 28);
    g.rotateX(-Math.PI / 2);
    return Models.build(function (a) { a(g, '#ffffff'); }).geo;
  },

  trunkMat: function (maple) {
    var U = this.U && maple ? this.U : (this.U = { fC: { value: new THREE.Vector2() }, fP: { value: new THREE.Vector2() }, fOn: { value: 1 } });
    var m = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
    m.onBeforeCompile = function (s) {
      s.uniforms.fC = U.fC; s.uniforms.fP = U.fP; s.uniforms.fOn = U.fOn;
      s.vertexShader = 'uniform vec2 fC;\nuniform vec2 fP;\nvarying float vFH;\nvarying float vFS;\nvarying float vFB;\n' +
        s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' +
          '#ifdef USE_INSTANCING\n' +
          ' vec4 fW = modelMatrix * instanceMatrix * vec4(transformed, 1.0);\n' +
          ' vec2 fI = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);\n' +
          ' float fR = length(instanceMatrix[0].xyz);\n' +
          ' vFH = fW.y; vFS = fI.y - fC.y;\n' +
          ' float fdz = fI.y - fP.y;\n' +
          ' vFB = (abs(fP.x - fI.x) < fR * ' + (maple ? '2.3' : '1.6') + ' && fdz > 0.0 && fdz < 520.0) ? 1.0 : 0.0;\n' +
          '#else\n vFH = 0.0; vFS = 0.0; vFB = 0.0;\n#endif\n');
      s.fragmentShader = 'uniform float fOn;\nvarying float vFH;\nvarying float vFS;\nvarying float vFB;\n' +
        s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' +
          ' float fa = 1.0 - smoothstep(120.0, 250.0, vFH) * smoothstep(-60.0, 120.0, vFS);\n' +
          ' fa = min(fa, 1.0 - vFB * smoothstep(60.0, 130.0, vFH) * 0.85);\n' +
          ' vec2 fq = floor(gl_FragCoord.xy);\n' +
          ' float fb2 = fract(dot(floor(fq * 0.5), vec2(0.5, floor(fq.y * 0.5) * 0.75)));\n' +
          ' float fb = fb2 * 0.25 + fract(dot(fq, vec2(0.5, fq.y * 0.75)));\n' +
          ' if (fOn > 0.5 && fa < 0.999 && fa <= fb) discard;\n');
    };
    if (maple === 'jungle') m.side = THREE.DoubleSide;
    return this.bioMat(m, maple === 'jungle' ? maple : (maple ? 'maple' : 'trunk'));
  },

  probe: function (d) {
    var M = Models, B = M.B, T = M.T, D = M.DARK, MT = M.METAL, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, s, f;
      a.s(self.oct(1.0, 0.62, 0.18), self.oct(0.72, 0.4, 0.14), 0.3, b, -0.05, 0.05, 0);
      a.q(0.5, 0.3, '#fff1e0', -0.08, 0.21, 0); a.num('#fff1e0', 0.42, 0.13, 0, 1);
      for (s = -1; s <= 1; s += 2) {
        a(B(2.15, 0.08, 0.1), MT, 0, 0.12, 0, 0, s * 0.825, 0);
        for (f = -1; f <= 1; f += 2) {
          a(T(0.42, 0.065, 3, 8), b, f * 0.73, 0.2, s * 0.79, HALF);
          a.cy(5, 0.1, 0.08, 0.16, D, f * 0.73, 0.2, s * 0.79, 1);
          a.q(0.76, 0.11, '#3a3633', f * 0.73, 0.29, s * 0.79, f * 0.6 + s);
        }
      }
      a.seg(0.07, 0.02, 4, '#c9ccd0', 0.48, -0.08, 0, 1.25, -0.28, 0);
      a(B(0.22, 0.24, 0.26), D, 0.46, -0.1, 0);
      a.cx(6, 0.13, 0.13, 0.08, t, 0.6, -0.04, 0, 0, 'glow');
    });
  },
  g2Ms: {},
  g2m: function (id) { return this.g2Ms[id] || (this.g2Ms[id] = this.g2M(id)); },
  g2M: function (id) {
    var M = Models, B = M.B, C = M.C, S = M.S, HALF = Math.PI / 2, el = id === 'shrapnel' ? 0.75 : id === 'radar' || id === 'intercept' ? 0.3 : 0.45, c = Math.cos(el), s = Math.sin(el);
    return M.build(function (a) {
      var at = function (u, v) { return [c * u - s * v, 0.62 + s * u + c * v]; };
      var cyl = function (r0, r1, l, n, col, u, v, z, lit) { var p = at(u, v); a(C(r1, r0, l, n), col, p[0], p[1], z, 0, 0, el - HALF, 1, 1, 1, lit); };
      var box = function (w, h, d, col, u, v, z, lit) { var p = at(u, v); a(B(w, h, d), col, p[0], p[1], z, 0, 0, el, 1, 1, 1, lit); };
      var k, j, q;
      a(C(0.3, 0.36, 0.16, 8), M.METAL, 0, 0.08, 0); a(C(0.12, 0.14, 0.42, 7), M.STEEL, 0, 0.32, 0); a(B(0.2, 0.2, 0.5), M.DARK, 0, 0.55, 0);
      if (id === 'burst') {
        for (j = 0; j < 4; j++) { q = j * HALF + HALF / 2; cyl(0.04, 0.035, 1.0, 5, '#2f3338', 0.62, Math.cos(q) * 0.09, Math.sin(q) * 0.09); }
        cyl(0.15, 0.15, 0.07, 8, '#9aa6ad', 1.02, 0, 0); cyl(0.16, 0.16, 0.22, 8, '#3a4650', 0.2, 0, 0);
        box(0.4, 0.26, 0.42, '#c96a2a', -0.05, 0, 0); box(0.24, 0.3, 0.12, '#8a4a22', 0.05, -0.04, 0.27); box(0.05, 0.08, 0.3, '#ffb35c', 0.22, 0.15, 0, 'glow');
      } else if (id === 'shrapnel') {
        cyl(0.17, 0.15, 0.75, 9, '#5b6440', 0.45, 0, 0); cyl(0.21, 0.21, 0.1, 9, '#8b8f6a', 0.84, 0, 0); cyl(0.11, 0.11, 0.04, 8, '#1f1c1a', 0.9, 0, 0);
        box(0.46, 0.34, 0.46, '#6f7a4a', 0.0, 0, 0); box(0.14, 0.08, 0.08, '#ffd27d', 0.1, 0.0, 0.26, 'glow');
      } else if (id === 'radar') {
        box(0.72, 0.38, 0.52, '#e6eaec', 0.3, 0, 0);
        for (j = -1; j <= 1; j += 2) for (k = -1; k <= 1; k += 2) { cyl(0.075, 0.075, 0.05, 6, '#2a2826', 0.67, j * 0.09, k * 0.13); cyl(0.04, 0.04, 0.03, 5, '#ff5a4a', 0.69, j * 0.09, k * 0.13, 'glow'); }
        box(0.5, 0.05, 0.54, '#58f0e0', 0.3, 0.17, 0, 'glow');
        a(C(0.025, 0.025, 0.26, 5), M.STEEL, -0.12, 0.95, 0); a(C(0.24, 0.05, 0.08, 10), '#cfd8dc', -0.12, 1.1, 0, 0, 0, 0.5);
      } else if (id === 'emitter') {
        cyl(0.13, 0.16, 0.72, 10, '#e9edf0', 0.36, 0, 0);
        for (j = 0; j < 3; j++) cyl(0.19, 0.19, 0.05, 10, '#58f0e0', 0.16 + j * 0.2, 0, 0, 'glow');
        cyl(0.11, 0.07, 0.12, 10, '#8fe8ff', 0.78, 0, 0, 'glow'); q = at(0.86, 0); a(S(0.07, 7, 5), '#dffcff', q[0], q[1], 0, 0, 0, 0, 1, 1, 1, 'glow');
        box(0.36, 0.26, 0.4, '#dfe5e8', -0.06, 0, 0);
      } else if (id === 'intercept') {
        box(0.76, 0.2, 0.58, '#e0a92e', 0.34, 0, 0); box(0.1, 0.3, 0.72, '#3a3632', 0.74, 0, 0);
        q = at(0.1, 0.2); a(C(0.11, 0.11, 0.56, 8), '#9b8f6a', q[0], q[1], 0, HALF, 0, 0);
        for (k = -1; k <= 1; k += 2) { q = at(0.79, 0); a(S(0.05, 6, 4), '#ffe04a', q[0], q[1], k * 0.34, 0, 0, 0, 1, 1, 1, 'glow'); }
      } else {
        for (k = -1; k <= 1; k += 2) { cyl(0.08, 0.065, 1.1, 7, '#3a4650', 0.6, 0, k * 0.15); cyl(0.1, 0.1, 0.16, 7, '#9aa6ad', 1.12, 0, k * 0.15); }
        box(0.42, 0.28, 0.5, '#4f8fb8', 0.05, 0, 0); box(0.06, 0.1, 0.34, '#8fe8ff', 0.28, 0.18, 0, 'glow');
      }
    });
  },
  alt: function (e, t) {
    var f = e.fly, h;
    if (e.toss > 0) return e.lift;
    if (e.boss) return (e.m && e.m.z) || 0;
    if (e.def.fo) return f.z + Math.sin(t * 2.2 + e.phase) * 3 * Math.min(1, f.z / 40);
    h = Forest.K.probe.alt + Math.sin(t * 2.6 + e.phase) * 3;
    return f && f.s === 3 ? h - 16 : h;
  },
  tilt: function (e) {
    var f = e.fly, K = Forest.K.bayonet;
    if (!f) return 0;
    if (e.type === 'courier') return f.s === 1 ? -0.14 : 0;
    if (e.type !== 'bayonet') return 0;
    if (f.s === 1) return -0.5 * U.clamp(1 - f.t / K.tell, 0, 1);
    if (f.s === 2) return -Math.atan2(K.alt, f.L) - 0.12;
    if (f.s === 3) return -0.7;
    if (f.s === 4) return 0.4 * U.clamp(f.t / K.rise, 0, 1);
    return 0;
  },
  foe: function (V, e, b, k, r, t) {
    if (e.toss > 0) { if (this.wire && e.lift > r) this.wire.put(e.x, 0.5, e.y, 0, 1.6, e.lift - r * 0.45, 1.6); return; }
    if (e.net > 0) return;
    if (e.def.fo > 7) return this.air10(V, e, b, k, r, t);
    if (!e.air) return this.groundFx(V, e, b, k, r, t);
    var f = e.fly, h = this.alt(e, t);
    if (this.wire) this.wire.put(e.x, 0.5, e.y, 0, 1.6, Math.max(1, h - r * 0.45), 1.6);
    if (!f || f.s < 2) return;
    var q = f.s === 2 ? 1 - Math.max(0, f.t) / Forest.K.probe.tell : 1, Y = this.cYel || (this.cYel = Models.color('#ffe04a'));
    if (!(e.flash > 0)) b.tint(k, Y, 1 + 0.6 * q);
    V.halo(e.x + Math.cos(e.ang) * r * 1.26, h - r * 0.28, e.y + Math.sin(e.ang) * r * 1.26, r * (0.6 + 1.1 * q), Y, 0.55 + 0.45 * q);
  },
  DECK: { brute: 1.3, ranger: 1.0, rigger: 1.15, hound: 0.82, blade: 1.1, aegis: 1.0 },
  mount: function (V, v, p) {
    var on = V.theme === 'forest' && !!p.g2, id = on ? p.g2.g.id : null;
    if (on && v.g2 && v.g2id !== id) {
      v.chassis.remove(v.g2); v.g2.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); v.g2 = null;
    }
    if (!v.g2) {
      if (!on) return;
      var m = this.g2m(id), g = new THREE.Group(), body = new THREE.Mesh(m.geo.clone(), v.mat);
      body.castShadow = true; body.renderOrder = 2; g.add(body);
      if (m.glow) { var gl = new THREE.Mesh(m.glow.clone(), V.matGlow); gl.renderOrder = 2; g.add(gl); }
      g.position.set(-0.66, this.DECK[p.char.id] || 1.1, 0); g.scale.setScalar(0.84);
      v.chassis.add(g); v.g2 = g; v.g2id = id;
    }
    v.g2.visible = on;
    if (!on) return;
    v.g2.rotation.y = v.heading - p.g2.a;
    v.g2.position.x = -0.66 - p.g2.kick * 0.13;
  },
  airFx: function (V) {
    var S = Forest.shots, i, b, BL = this.cBlue || (this.cBlue = Models.color('#7fe6ff')), DP = this.cDeep || (this.cDeep = Models.color('#2fb4ff')), SB = this.cG2 || (this.cG2 = Models.color('#3d8dff')), WH = this.cG2w || (this.cG2w = Models.color('#e8f6ff'));
    for (i = 0; i < S.length; i++) {
      b = S[i];
      var a = Math.atan2(b.vy, b.vx), h = U.lerp(b.h0, b.h1, Math.min(1, b.tr / b.d0)), fe = b.fe, k;
      if (b.boom || b.home || b.net) { if (this.shot12(V, b, a, h)) continue; break; }
      k = V.shots.put(b.x, h, b.y, a, fe ? 15 : 12, fe ? 2 : 2.8, fe ? 5 : 2.8);
      if (k < 0) break;
      V.shots.tint(k, fe ? (this.cFe || (this.cFe = Models.color('#f4fbff'))) : SB, fe ? 2.2 : 3);
      var tl = Math.min(fe ? 60 : 72, b.tr), ln = V.lines.line(b.x, b.y, b.x - Math.cos(a) * tl, b.y - Math.sin(a) * tl, fe ? 5 : 7, h);
      V.lines.strip(ln, fe ? DP : SB, tl, -tl * 0.9, 1, fe ? 0.8 : 1);
      if (!fe) { tl *= 0.4; ln = V.lines.line(b.x, b.y, b.x - Math.cos(a) * tl, b.y - Math.sin(a) * tl, 2.6, h + 0.6); V.lines.strip(ln, WH, tl, -tl * 0.9, 1, 1); V.halo(b.x, h, b.y, 13, SB, 0.75); }
    }
    var p = Game.player, t = p && p.g2 && p.g2.tg;
    if (Forest.pops.length || Forest.nets.length) this.fx12(V);
    if (p && p.g2 && p.g2.kick > 0 && !p.g2.g.beam && p.alive) {
      var kk = p.g2.kick, gx = Math.cos(p.g2.a), gy = Math.sin(p.g2.a), mx = p.x - Math.cos(Forest.hd) * p.r * 0.66 + gx * 19, my = p.y - Math.sin(Forest.hd) * p.r * 0.66 + gy * 19, mh = p.r * 1.75;
      V.halo(mx, mh, my, 12 + 14 * kk, SB, kk); V.halo(mx, mh, my, 4 + 6 * kk, WH, kk);
      ln = V.lines.line(mx + gx * (12 + 26 * kk), my + gy * (12 + 26 * kk), mx, my, 8 * kk, mh); V.lines.strip(ln, SB, 30, 0, 1, kk);
    }
    if (!t || t.dead || !Game.running) return;
    if (p.g2.beam) this.beam(V, p, t);
    var y = t.air ? this.alt(t, Game.time) + 2 : 3, s = t.r * 1.45, q = s * 0.45, c;
    if (t.air) { c = V.rings.put(t.x, y, t.y, 0, s * 1.12, 1, s * 1.12); if (c >= 0) V.rings.disc(c, SB, 2 / s, 0, 0, 0.9); }
    for (c = 0; c < 4; c++) {
      var sx = c & 1 ? 1 : -1, sy = c & 2 ? 1 : -1, x0 = t.x + sx * s, y0 = t.y + sy * s;
      V.lines.strip(V.lines.line(x0, y0, x0 - sx * q, y0, 2.4, y), BL, q, 0, 0, 0.95);
      V.lines.strip(V.lines.line(x0, y0, x0, y0 - sy * q, 2.4, y), BL, q, 0, 0, 0.95);
    }
  },

  shot12: function (V, b, a, h) {
    var DP = this.cDeep, k, tl, ln;
    if (b.net) {
      var o = Math.min(1, b.tr / 120), R = 4 + 7 * o, W = this.cNet || (this.cNet = Models.color('#f4f1e6'));
      k = V.rings.put(b.x, h, b.y, 0, R, 1, R); if (k < 0) return false;
      V.rings.disc(k, W, Math.min(0.5, 2.2 / R), 0, 0.1, 0.9);
      ln = V.lines.line(b.x - R, b.y, b.x + R, b.y, 1.2, h); V.lines.strip(ln, W, R * 2, 0, 0, 0.7);
      ln = V.lines.line(b.x, b.y - R, b.x, b.y + R, 1.2, h); V.lines.strip(ln, W, R * 2, 0, 0, 0.7);
      return true;
    }
    var hm = !!b.home, C = hm ? (this.cRk || (this.cRk = Models.color('#f4f4f0'))) : (this.cSh || (this.cSh = Models.color('#ffb04a')));
    k = V.shots.put(b.x, h, b.y, a, hm ? 13 : 9, hm ? 3 : 5.4, hm ? 3 : 5.4); if (k < 0) return false;
    V.shots.tint(k, C, hm ? 1.4 : 1.7);
    tl = Math.min(hm ? 70 : 60, b.tr); ln = V.lines.line(b.x, b.y, b.x - Math.cos(a) * tl, b.y - Math.sin(a) * tl, hm ? 5 : 7, h);
    V.lines.strip(ln, hm ? (this.cSm || (this.cSm = Models.color('#b9b4ad'))) : this.cG2 || DP, tl, -tl * 0.9, 1, hm ? 0.6 : 1);
    if (!hm) V.halo(b.x, h, b.y, 12, C, 0.6);
    if (hm) V.halo(b.x + Math.cos(a) * 5, h, b.y + Math.sin(a) * 5, 6, this.cRd2 || (this.cRd2 = Models.color('#ff5a4a')), 0.8);
    return true;
  },
  fx12: function (V) {
    var P = Forest.pops, N = Forest.nets, i, q, k, OR = this.cSh || (this.cSh = Models.color('#ffb04a')), W = this.cNet || (this.cNet = Models.color('#f4f1e6'));
    for (i = 0; i < P.length; i++) {
      q = P[i]; var f = q.t / 0.3;
      V.halo(q.x, q.h, q.y, q.r * (1.1 - 0.4 * f), OR, 0.75 * f);
      k = V.rings.put(q.x, q.h, q.y, 0, q.r * (1.05 - 0.3 * f), 1, q.r * (1.05 - 0.3 * f)); if (k >= 0) V.rings.disc(k, OR, 0.08, 0, 0.1, 0.8 * f);
    }
    for (i = 0; i < N.length; i++) {
      q = N[i]; if (q.dead) continue;
      var R = q.r * 1.5, w = 0.6 + 0.3 * Math.sin(Game.time * 9);
      k = V.rings.put(q.x, 3, q.y, 0, R, 1, R); if (k >= 0) V.rings.disc(k, W, 0.12, 0, 0.12, w);
      for (var c = 0; c < 2; c++) { var dx = c ? R : R * 0.7, dy = c ? -R * 0.7 : R; V.lines.strip(V.lines.line(q.x - dx, q.y - dy, q.x + dx, q.y + dy, 1.6, q.r * 0.8), W, R * 2, 0, 0, 0.8); }
    }
  },
  beam: function (V, p, t) {
    var G = p.g2, hk = Math.abs(G.beam), g = (hk - 1) / ((G.g.heat || 1.8) - 1 || 1), ca = Math.cos(G.a), sa = Math.sin(G.a);
    var x0 = p.x + ca * 12, y0 = p.y + sa * 12, h0 = p.r * 1.3 + 4, h1 = t.air ? this.alt(t, Game.time) : 10, x1 = t.x, y1 = t.y;
    if (G.beam < 0) {
      var D = G.bd, r = Forest.K.barrier.r;
      if (D && D === Forest.hyW) { var u0 = Forest.hyCross(x0, y0, x1, y1); x1 = x0 + (x1 - x0) * u0; y1 = y0 + (y1 - y0) * u0; h1 = h0 + (h1 - h0) * u0; }
      else if (D && !D.dead && D.def) { var a0 = Math.atan2(y0 - D.y, x0 - D.x); x1 = D.x + Math.cos(a0) * r; y1 = D.y + Math.sin(a0) * r; }
    }
    var C0 = this.cBc || (this.cBc = Models.color('#7fe6ff')), C1 = this.cBh || (this.cBh = Models.color('#ff8a3a')), C = this.cBm || (this.cBm = new THREE.Color());
    C.copy(C0).lerp(C1, U.clamp(g, 0, 1));
    var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (h1 - h0) * (h1 - h0));
    var q = V.strips.putSeg(x0, h0, y0, x1, h1, y1, 2.5 + 3 * g); if (q >= 0) V.strips.strip(q, C, L, 0, 1, 0.75 + 0.25 * g);
    V.halo(x1, h1, y1, 9 + 8 * g, C, 0.8); V.halo(x0, h0, y0, 6, C, 0.7);
  },

  air10: function (V, e, b, k, r, t) {
    var f = e.fly, KK = Forest.K, h = e.air ? this.alt(e, t) : 0, q, g, W = this.cWh || (this.cWh = Models.color('#ffffff'));
    if (e.air && this.wire) this.wire.put(e.x, 0.5, e.y, 0, 1.6, Math.max(1, h - r * 0.45), 1.6);
    if (e.type === 'courier') {
      if (!f.has) return;
      var ph = h - KK.courier.hang;
      if (this.bpk) { q = this.bpk.putR(e.x, ph, e.y, 0, -e.ang, 0, 11); this.bpk.tint(q, W, 1); }
      if (this.wire) this.wire.put(e.x, ph + 13, e.y, 0, 1.2, Math.max(1, h - r * 0.3 - ph - 13), 1.2);
      if (f.s === 1) V.halo(e.x, h, e.y, r * 1.3, this.cYe || (this.cYe = Models.color(KK.courier.c)), 0.45 + 0.3 * Math.sin(t * 20));
      return;
    }
    if (e.type === 'spotter') {
      var RD = this.cRd || (this.cRd = Models.color(KK.spotter.c)), p = Forest.see(), ex = e.x + Math.cos(e.ang) * r * 0.62, ey = e.y + Math.sin(e.ang) * r * 0.62, hy = h + r * 0.1;
      if (f.lock > 0) {
        g = Math.min(1, f.lock / KK.spotter.lock);
        var L = Math.sqrt((p.x - ex) * (p.x - ex) + (p.y - ey) * (p.y - ey) + hy * hy), rr = p.r * (3.4 - 2.2 * g);
        q = V.strips.putSeg(ex, hy, ey, p.x, 8, p.y, 3 + 4 * g); V.strips.strip(q, RD, L, 0, 1, 0.5 + 0.45 * g);
        q = V.rings.put(p.x, 2, p.y, 0, rr, 1, rr); if (q >= 0) V.rings.disc(q, RD, Math.min(0.5, 5 / rr), 0, 0.1, 0.55 + 0.45 * g);
        V.halo(ex, hy, ey, r * (0.5 + 0.7 * g), RD, 0.6 + 0.4 * g);
      } else if (f.br > 0) {
        var bx = ex + (p.x - ex) * f.bk, by = ey + (p.y - ey) * f.bk, bh = hy + (8 - hy) * f.bk;
        q = V.strips.putSeg(ex, hy, ey, bx, bh, by, 2.5); V.strips.strip(q, RD, U.dist(ex, ey, bx, by), 14, 1, Math.min(1, f.br * 2.5));
        V.halo(bx, bh, by, 16, RD, Math.min(1, f.br * 2.5));
      }
      return;
    }
    if (e.type === 'bayonet') {
      var PK = this.cPk || (this.cPk = Models.color(KK.bayonet.c));
      if (f.s === 1) {
        g = U.clamp(1 - f.t / KK.bayonet.tell, 0, 1);
        if (!(e.flash > 0)) b.tint(k, PK, 1 + 0.6 * g);
        V.halo(e.x + Math.cos(f.a) * r * 1.6, h - r * 0.3, e.y + Math.sin(f.a) * r * 1.6, r * (0.4 + 0.6 * g), PK, 0.5 + 0.5 * g);
      } else if (f.s === 3) {
        var OP = this.cOp || (this.cOp = Models.color('#ffd27d')), w = 0.5 + 0.5 * Math.sin(t * 10);
        q = V.rings.put(e.x, 2, e.y, 0, r * 1.9, 1, r * 1.9); if (q >= 0) V.rings.disc(q, OP, 0.18, 0, 0.12, 0.55 + 0.35 * w);
      }
      return;
    }
    if (!f.cargo || f.s > 1) return;
    var set = V.foeSets[V.theme === 'forest' && V.foeSets.forest ? 'forest' : ''], cb = set && set[f.cargo], cr = Enemies.defs[f.cargo].r, cy = h - KK.airdrop.hang, top = cy + cr * 1.15;
    if (cb) { q = cb.putR(e.x, cy, e.y, 0, -e.ang, 0, cr); cb.tint(q, W, 0.95); }
    if (f.cargo === 'bunker' && this.tur) { q = this.tur.putR(e.x - Math.cos(e.ang) * 0.25 * cr, cy, e.y - Math.sin(e.ang) * 0.25 * cr, 0, -e.ang, 0, cr); this.tur.tint(q, W, 0.95); }
    if (this.wire) for (var c = 0; c < 4; c++) this.wire.put(e.x + (c & 1 ? 1 : -1) * cr * 0.45, top, e.y + (c & 2 ? 1 : -1) * cr * 0.45, 0, 1.1, Math.max(1, h - r * 0.35 - top), 1.1);
  },
  pkFx: function (V, P) {
    var W = this.cWh || (this.cWh = Models.color('#ffffff')), t = Game.time, q;
    for (var i = 0; i < P.length; i++) {
      var o = P[i], hot = o.t < 0.35 && Math.sin(t * 40) > 0;
      q = this.bpk.putR(o.x, o.h, o.y, 0, -o.a, 0, 11); this.bpk.tint(q, W, hot ? 3 : 1);
      q = V.shadows.put(o.x, 0.6, o.y, 0, 12, 1, 12); if (q >= 0) V.shadows.disc(q, null, 0, 1.1, 1, 0.3 + 0.3 * o.k);
    }
  },
  courierM: function (d) {
    var M = Models, B = M.B, T = M.T, D = M.DARK, MT = M.METAL, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, LG = '#c3cbd1', BG = '#566a7c', s, i;
      a.s(self.oct(2.1, 0.66, 0.2), self.oct(1.9, 0.5, 0.18), 0.4, W, 0, 0, 0);
      a.s(self.oct(0.62, 0.56, 0.1), self.oct(0.5, 0.4, 0.1), 0.1, LG, 0, 0.25, 0, 1);
      for (i = 0; i < 2; i++) a.q(0.1, 0.5, d.trim, -0.14 + i * 0.28, 0.31, 0);
      a.s(self.rect(0.3, 0.5), self.rect(0.1, 0.4, -0.08), 0.24, D, 1.02, 0.0, 0);
      a.g(B(0.08, 0.1, 0.4), d.trim, 1.12, 0.06, 0);
      for (s = -1; s <= 1; s += 2) {
        a.cy(6, 0.17, 0.12, 0.34, BG, s * 0.95, 0.34, 0, 1);
        a(T(0.74, 0.055, 3, 12), s > 0 ? W : BG, s * 0.95, 0.52, 0, HALF);
        for (i = 0; i < 2; i++) a.q(1.36, 0.12, '#23211f', s * 0.95, 0.55 - i * 0.01, 0, i * HALF + s * 0.4);
        a(B(1.1, 0.05, 0.06), MT, 0, -0.46, s * 0.4);
        for (i = -1; i <= 1; i += 2) a.seg(0.035, 0.03, 3, MT, i * 0.36, -0.14, s * 0.26, i * 0.4, -0.46, s * 0.4);
      }
      a.cy(6, 0.12, 0.16, 0.16, MT, 0, -0.27, 0, 2);
      for (s = -1; s <= 1; s += 2) a.g(B(0.08, 0.08, 0.08), '#6cc8ff', -1.04, 0.05, s * 0.2);
    });
  },
  parcelM: function () {
    var M = Models, B = M.B, T = M.T, s, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(B(1.5, 1.2, 1.5), '#dfe4e8', 0, 0.6, 0);
      a(B(1.54, 1.24, 0.3), '#e2403a', 0, 0.6, 0);
      a(B(0.3, 1.24, 1.54), '#e2403a', 0, 0.6, 0);
      a(T(0.24, 0.07, 3, 6), '#7b8995', 0, 1.36, 0);
      for (s = -1; s <= 1; s += 2) a.q(0.3, 0.12, '#353b42', 0.45, 1.215, s * 0.45);
    });
  },
  spotterM: function (d) {
    var M = Models, B = M.B, S = M.S, D = M.DARK, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, GR = '#353b42', LG = '#c3cbd1', t = d.trim, i, x = -0.32, n = 12;
      a.cy(n, 0.94, 0.98, 0.34, b, x, 0.02, 0, 3);
      a.cy(n, 0.74, 0.78, 0.34, GR, x, 0.02, 0, 3 | 16);
      a(new THREE.RingGeometry(0.77, 0.99, n, 1, Math.PI / n), LG, x, 0.19, 0, -HALF);
      for (i = 0; i < 2; i++) { a(B(1.56, 0.07, 0.09), GR, x, -0.04, 0, 0, i * HALF + 0.78, 0); a.q(1.44, 0.17, '#d9dfe3', x, 0.12 + i * 0.012, 0, i * HALF + 0.3); }
      a.cy(6, 0.2, 0.14, 0.3, D, x, 0.06, 0);
      a(S(0.36, 8, 6), GR, 0.74, 0, 0);
      a(B(0.3, 0.12, 0.6), b, 0.6, 0.3, 0);
      a.cx(8, 0.24, 0.2, 0.1, t, 1.06, 0.02, 0, 0, 'glow', -0.2);
      a.g(B(0.12, 0.06, 0.34), t, 0.68, 0.37, 0);
      a(B(0.36, 0.24, 0.46), b, x - 1.02, 0.04, 0); a.num('#e9edf0', x - 0.95, 0.17, 0, 2);
      for (i = -1; i <= 1; i += 2) { a.ant(x - 0.95, 0.12, i * 0.18, 0.95, 0.25); a.seg(0.04, 0.03, 3, GR, x, -0.12, i * 0.7, x, -0.52, i * 0.82); }
    });
  },
  bayonetM: function (d) {
    var M = Models, B = M.B, T = M.T, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, GR = '#353b42', LG = '#d9dfe3', s;
      a.cx(6, 0.17, 0.01, 0.7, '#b9c5cd', 1.46, 0, 0, 0);
      a.cx(6, 0.3, 0.17, 1.0, b, 0.62, 0, 0, 0);
      a.cx(6, 0.2, 0.3, 1.2, b, -0.48, 0, 0, 0);
      a.s(self.nose(1.3, 0.3, 0.3, 0.5), self.nose(1.0, 0.18, 0.2, 0.5), 0.12, GR, 0.05, 0.3, 0, 1);
      a.cx(6, 0.27, 0.27, 0.12, '#ff9a3a', 0.98, 0, 0, 0, 0);
      for (s = -1; s <= 1; s += 2) {
        a.s([[0.5, s * 0.2], [-0.62, s * 1.7], [-1.0, s * 1.7], [-0.72, s * 0.2]], 0, 0.08, LG, 0, 0.06, 0);
        a.s([[0.5, s * 0.2], [-0.62, s * 1.7], [-0.72, s * 1.7], [0.3, s * 0.2]], 0, 0, GR, 0, 0.108, 0, 5);
        a.g(B(0.42, 0.08, 0.1), d.trim, -0.82, 0.08, s * 1.72);
        a.s([[-0.42, s * 0.62], [-0.42, s * 0.8], [-0.66, s * 0.8], [-0.66, s * 0.62]], 0, 0, b, 0, 0.112, 0, 5);
        a(B(0.42, 0.05, 0.72), b, -1.02, 0.34, s * 0.34, -s * 0.75, s * 0.25, 0);
        a(B(0.03, 0.1, 0.84), '#23211f', -1.18, 0, 0, s * HALF / 2 + HALF / 2, 0, 0);
      }
      a.cx(6, 0.1, 0.16, 0.2, '#ff9a3a', -1.2, 0, 0, 0, 'glow');
      a(T(0.46, 0.045, 3, 8), GR, -1.18, 0, 0, 0, HALF, 0);
      a.g(B(0.3, 0.05, 0.1), d.trim, 0.72, 0.3, 0);
    });
  },
  airdropM: function (d) {
    var M = Models, B = M.B, T = M.T, MT = M.METAL, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, LG = '#c3cbd1', GR = '#2b2f36', t = d.trim, s, i;
      a.s(self.oct(2.5, 0.92, 0.26), self.oct(2.2, 0.6, 0.2), 0.62, W, 0.05, 0, 0);
      a.s(self.rect(0.52, 0.72), self.rect(0.26, 0.5, -0.1), 0.3, GR, 0.98, 0.26, 0);
      a.g(B(0.08, 0.1, 0.52), '#6cc8ff', 1.2, 0.2, 0);
      a.s(self.rect(1.0, 0.36), self.rect(0.7, 0.14), 0.4, W, -1.45, 0.14, 0);
      a(B(0.36, 0.07, 1.5), W, -1.85, 0.34, 0);
      a(B(0.64, 0.12, 3.0), W, 0.05, 0.42, 0);
      a.q(0.16, 2.9, GR, -0.18, 0.485, 0); a.q(0.6, 0.12, t, -0.75, 0.32, 0); a.num(GR, 0.55, 0.325, 0, 2);
      for (s = -1; s <= 1; s += 2) {
        a(B(0.46, 0.46, 0.07), t, -1.88, 0.42, s * 0.75);
        a.cy(6, 0.3, 0.2, 0.7, GR, 0.1, 0.52, s * 1.6, 0, 0, -0.12);
        a.q(0.2, 0.34, t, 0.12, 0.49, s * 1.18);
        a(T(0.76, 0.06, 3, 10), LG, 0.14, 0.9, s * 1.6, HALF);
        for (i = 0; i < 2; i++) a.q(1.42, 0.13, '#23211f', 0.14, 0.94 - i * 0.01, s * 1.6, i * HALF + s * 0.5);
        a.cy(5, 0.11, 0.07, 0.12, t, 0.14, 0.94, s * 1.6, 1);
      }
      a.cy(6, 0.24, 0.28, 0.2, MT, 0, -0.42, 0, 2);
      a.g(B(0.08, 0.06, 0.4), '#ffd23a', -1.0, 0.33, 0);
    });
  },

  model: function (type, d) {
    if (d.air) return d.fo ? this[type + 'M'](d) : this.probe(d);
    return this[{ patrol: 'dogM', bunker: 'tankM', recon: 'reconM', barrier: 'domeM', amphibian: 'toadM', pontoon: 'beaverM' }[type] || 'truckM'](d);
  },
  kit: function (a) {
    var up = this._up || (this._up = new THREE.Vector3(0, 1, 0)), C = Models.C, self = this, HALF = Math.PI / 2;
    a.g = function (geo, hex, x, y, z, rx, ry, rz, sx, sy, sz) { a(geo, hex, x, y, z, rx, ry, rz, sx || 1, sy || 1, sz || 1, 'glow'); };
    a.seg = function (rb, rt, n, hex, x0, y0, z0, x1, y1, z1, lit) {
      var v = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), L = v.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, v.normalize()));
      a(C(rt, rb, L, n), hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, e.x, e.y, e.z, 1, 1, 1, lit);
    };
    a.s = function (p0, p1, h, hex, x, y, z, cut, lit, rx, ry, rz) { a(self.slab(p0, p1 || p0, h, cut || 0), hex, x, y, z, rx, ry, rz, 1, 1, 1, lit); };
    a.cy = function (n, r0, r1, h, hex, x, y, z, cut, lit, rz) { a.s(self.ngon(n, r0), self.ngon(n, r1), h, hex, x, y, z, cut, lit, 0, 0, rz); };
    a.cx = function (n, r0, r1, h, hex, x, y, z, cut, lit, dz) { a.s(self.ngon(n, r0), self.ngon(n, r1), h, hex, x, y, z, cut, lit, 0, 0, (dz || 0) - HALF); };
    a.cz = function (n, r, h, hex, x, y, z, cut, lit) { a.s(self.ngon(n, r), 0, h, hex, x, y, z, cut, lit, HALF); };
    a.q = function (l, w, hex, x, y, z, ry, rz, lit) { a.s(self.rect(l, w), 0, 0, hex, x, y, z, 5, lit, 0, ry, rz); };
    a.num = function (hex, x, y, z, n) { for (var i = 0; i < n; i++) a.q(0.075, i % 2 ? 0.2 : 0.3, hex, x - i * 0.15, y, z); };
    a.ant = function (x, y, z, h, lean, hex) { var t = Math.atan2(lean || 0, h); a(new THREE.ConeGeometry(0.045, h, 3, 1, true), hex || '#d9dfe3', x - Math.sin(t) * h / 2, y + Math.cos(t) * h / 2, z, 0, 0, t); };
    a.trk = function (x, z, L, h, w, nt, nw) {
      var b = h * 0.6, l = L / 2, m = b * 0.6, i, k, s;
      var P = [[-l + b, 0], [l - b, 0], [l, -h * 0.5], [l - m, -h], [-l + m, -h], [-l, -h * 0.5]];
      a.s(P, 0, w, '#2b3036', x, 0, z, 8 | (z > 0 ? 1 : (z < 0 ? 2 : 0)), 0, HALF);
      var c = Math.sqrt(m * m + h * h / 4), len = 2 * c + 2 * (l - m), th = Math.atan2(h / 2, m), u, px, py, rz;
      for (i = 0; i < nt; i++) {
        u = (i + 0.5) / nt * len;
        if (u < c) { k = u / c; px = l - m * k; py = h * (0.5 + 0.5 * k); rz = -th; }
        else if (u > len - c) { k = (len - u) / c; px = -l + m * k; py = h * (0.5 + 0.5 * k); rz = th; }
        else { px = l - m - (u - c); py = h; rz = 0; }
        a.q(0.11, w * 0.9, '#98a4ad', x + px - Math.sin(rz) * 0.015, py + Math.cos(rz) * 0.015, z, 0, rz);
      }
      for (s = -1; s <= 1; s += 2) if (z * s >= 0) for (i = 0; i < nw; i++)
        a.s(self.ngon(6, h * 0.34), 0, 0, '#aeb8bf', x + (nw > 1 ? (i / (nw - 1) - 0.5) * (L - 2 * b) : 0), h * 0.42, z + s * (w / 2 + 0.012), 5, 0, s * HALF);
    };
    a.wh = function (x, y, z, r, w, n, hub) {
      var s = z < 0 ? -1 : 1;
      a.s(self.ngon(n, r), 0, w, '#262a2f', x, y, z, s > 0 ? 1 : 2, 0, HALF);
      a.s(self.ngon(6, r * 0.5), 0, 0, hub || '#aeb8bf', x, y, z + s * (w / 2 + 0.012), 5, 0, s * HALF);
    };
    return a;
  },
  slab: function (p0, p1, h, cut) {
    var P = [], n = p0.length, A = 0, mz = -1e9, i, j, H = h / 2, fl = !!(cut & 16);
    var tri = function (a, ya, b, yb, c, yc) { if (fl) { var t = b; b = c; c = t; t = yb; yb = yc; yc = t; } P.push(a[0], ya, a[1], b[0], yb, b[1], c[0], yc, c[1]); };
    for (i = 0; i < n; i++) { j = (i + 1) % n; A += p0[i][0] * p0[j][1] - p0[j][0] * p0[i][1]; mz = Math.max(mz, p0[i][1]); }
    if (A > 0) { p0 = p0.slice().reverse(); p1 = p1.slice().reverse(); }
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (!(cut & 4) && !((cut & 8) && p0[i][1] > mz - 1e-4 && p0[j][1] > mz - 1e-4)) { tri(p0[i], -H, p0[j], -H, p1[j], H); tri(p0[i], -H, p1[j], H, p1[i], H); }
      if (i > 1) { if (!(cut & 2)) tri(p1[0], H, p1[i - 1], H, p1[i], H); if (!(cut & 1)) tri(p0[0], -H, p0[i], -H, p0[i - 1], -H); }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    g.computeVertexNormals();
    return g;
  },
  rect: function (l, w, x) { x = x || 0; return [[x - l / 2, -w / 2], [x + l / 2, -w / 2], [x + l / 2, w / 2], [x - l / 2, w / 2]]; },
  nose: function (l, w, c, k, x) { x = x || 0; l /= 2; w /= 2; return [[x - l, -w], [x + l - c, -w], [x + l, -w * k], [x + l, w * k], [x + l - c, w], [x - l, w]]; },
  oct: function (l, w, c, x) { x = x || 0; l /= 2; w /= 2; return [[x - l, -w + c], [x - l + c, -w], [x + l - c, -w], [x + l, -w + c], [x + l, w - c], [x + l - c, w], [x - l + c, w], [x - l, w - c]]; },
  ngon: function (n, r, rot) { var P = [], i, a; for (i = 0; i < n; i++) { a = (i + (rot === undefined ? 0.5 : rot)) / n * Math.PI * 2; P.push([Math.cos(a) * r, Math.sin(a) * r]); } return P; },
  MACH: { grunt: 1, runner: 1.8, spitter: 1, brute: 0.7, charger: 1, shellback: 0.6, nest: 0, beetle: 1.4, link: 1, medic: 1, hooker: 1, muter: 1, bunker: 0.6, howitzer: 0.8, recon: 1.3, barrier: 0.7, pontoon: 0.7 },
  gait: function (e, t) {
    var b = this.MACH[e.boss ? 'brute' : e.type];
    if (b === undefined) return null;
    var g = this._gt || (this._gt = { y: 0, rx: 0, rz: 0 }), p = e.phase, m = e.vx || e.vy ? 1 : 0.25;
    g.y = b ? m * (0.014 + 0.014 * Math.sin(t * 37 + p * 5)) : 0;
    g.rx = b * m * (0.028 * Math.sin(t * 4.3 + p) + 0.008 * Math.sin(t * 33 + p * 3));
    g.rz = b * m * (0.02 * Math.sin(t * 5.9 + p * 1.7) + 0.006 * Math.sin(t * 41 + p * 2));
    return g;
  },
  dogM: function (d) {
    var M = Models, B = M.B, D = M.DARK, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, GR = M.shade(b, 0.8), s, l, x, k;
      a.s(self.oct(1.65, 0.96, 0.28), self.oct(1.35, 0.7, 0.22), 0.32, b, 0, 0.94, 0);
      a.s(self.oct(1.25, 0.62, 0.2), 0, 0, M.shade(b, 1.5), 0, 1.11, 0, 5);
      a.cy(6, 0.38, 0.3, 0.24, GR, -0.1, 1.22, 0, 1);
      a.s(self.nose(0.62, 0.52, 0.2, 0.6, -0.1), self.nose(0.5, 0.4, 0.16, 0.6, -0.12), 0.24, t, 0, 1.44, 0);
      a.cx(6, 0.09, 0.09, 0.8, '#8f9aa3', 0.42, 1.44, 0, 1);
      a.cx(6, 0.14, 0.14, 0.18, D, 0.78, 1.44, 0);
      a(B(0.3, 0.2, 0.18), GR, 0.02, 1.5, 0.36); a.g(B(0.06, 0.12, 0.12), '#ffd23a', 0.18, 1.5, 0.36);
      a.g(B(0.08, 0.07, 0.4), '#ffd23a', 0.77, 0.98, 0);
      for (s = -1; s <= 1; s += 2) for (l = 0; l < 2; l++) {
        x = l ? -0.52 : 0.42; k = l ? -0.22 : 0.22;
        a.seg(0.17, 0.15, 4, M.shade(b, 1.3), x, 0.9, s * 0.34, x + k, 0.8, s * 0.76);
        a.seg(0.15, 0.1, 4, GR, x + k, 0.86, s * 0.76, x + k * 0.6, 0.1, s * 0.84);
        a.cy(5, 0.2, 0.15, 0.1, '#8f9aa3', x + k * 0.6, 0.05, s * 0.86, 1);
      }
      a.ant(-0.2, 1.3, -0.36, 1.1, 0.1);
      a.num('#d9dfe3', 0.56, 1.12, 0, 2); a.num('#d9dfe3', -0.52, 1.12, 0, 1);
    });
  },
  tankM: function (d) {
    var M = Models, B = M.B, D = M.DARK, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, dk = '#6b6248', s, i;
      for (s = -1; s <= 1; s += 2) {
        a.trk(-0.08, s * 0.86, 2.4, 0.56, 0.46, 7, 4);
        a(B(1.5, 0.2, 0.06), dk, -0.1, 0.56, s * 1.12);
        for (i = 0; i < 2; i++) a.s([[-0.05, -0.1], [0.07, -0.1], [0.0, 0.1], [-0.12, 0.1]], 0, 0, '#ffcf3a', -0.6 + i * 0.7, 0.56, s * 1.155, 5, 0, s * HALF);
      }
      a.s(self.nose(2.25, 1.28, 0.55, 0.5), self.nose(2.0, 1.14, 0.45, 0.5), 0.44, b, -0.05, 0.74, 0);
      a.s([[0.42, -0.5], [0.42, 0.5], [0.9, 0.26], [0.9, -0.26]], 0, 0, '#e9e0c4', 0, 0.975, 0, 5);
      a.cy(6, 0.17, 0.17, 0.07, dk, 0.6, 0.99, 0.12, 1);
      a.q(0.42, 1.0, M.shade(b, 0.7), -0.8, 0.975, 0);
      a(B(0.14, 0.46, 1.0), D, -1.14, 0.78, 0);
      for (i = 0; i < 4; i++) a.g(B(0.06, 0.06, 0.86), i % 2 ? '#ffb84a' : '#ff6a2a', -1.22, 0.62 + i * 0.12, 0);
    });
  },
  turM: function () {
    var M = Models, B = M.B, self = this, b = '#b9a06a', dk = '#6b6248';
    return M.build(function (raw) {
      var a = self.kit(raw), s;
      a.s(self.oct(1.34, 1.18, 0.34), self.oct(1.2, 1.04, 0.3), 0.1, dk, 0, 1.0, 0, 1);
      a.s(self.oct(1.2, 1.06, 0.3), self.oct(0.9, 0.74, 0.22, -0.05), 0.34, M.shade(b, 1.12), 0, 1.22, 0, 1);
      a.s(self.oct(0.72, 0.56, 0.18, -0.05), 0, 0, M.shade(b, 1.3), 0, 1.4, 0, 5);
      a(B(0.34, 0.24, 0.72), dk, -0.7, 1.22, 0);
      a(B(0.3, 0.3, 0.44), dk, 0.6, 1.24, 0);
      a.cx(6, 0.15, 0.12, 1.2, '#4a4638', 1.28, 1.285, 0, 3, 0, 0.05);
      a.cx(6, 0.2, 0.2, 0.3, dk, 1.24, 1.283, 0, 0, 0, 0.05);
      a.cx(6, 0.21, 0.21, 0.28, dk, 1.94, 1.32, 0, 0, 0, 0.05);
      a.cy(6, 0.2, 0.17, 0.12, dk, -0.2, 1.46, 0.16, 1);
      a.g(B(0.08, 0.1, 0.3), '#ff9a2e', 0.4, 1.42, -0.1);
      for (s = -1; s <= 1; s += 2) a.q(0.24, 0.16, '#e9e0c4', 0.36, 1.35, s * 0.46);
      a.ant(-0.62, 1.32, -0.28, 1.2, 0.3); a.ant(-0.62, 1.32, 0.28, 0.9, 0.3);
    });
  },
  truckM: function (d) {
    var M = Models, B = M.B, D = M.DARK, MT = M.METAL, ST = M.STEEL, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, up = 0.45, cx = Math.cos(up), sy = Math.sin(up), s, i, j, q;
      var P = function (u, v) { return [-0.5 + cx * u - sy * v, 1.2 + sy * u + cx * v]; };
      for (s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) a.wh([0.98, -0.2, -0.92][i], 0.32, s * 0.68, 0.32, 0.28, 6);
      a.s(self.rect(2.5, 0.96), 0, 0.18, D, 0, 0.5, 0, 1);
      a.s(self.rect(0.82, 1.2), self.rect(0.52, 1.02, -0.1), 0.66, b, 0.92, 0.9, 0);
      a.q(0.34, 0.6, M.shade(b, 1.35), 0.8, 1.24, 0);
      a.g(B(0.1, 0.2, 0.86), '#8fe8ff', 1.14, 1.06, 0, 0, 0, 0.5);
      a(B(0.12, 0.24, 1.24), MT, 1.4, 0.56, 0);
      for (i = 0; i < 3; i++) a.q(0.2, 0.18, '#ffcf3a', 1.465, 0.56, (i - 1) * 0.4, 0, -HALF);
      for (s = -1; s <= 1; s += 2) a.g(B(0.06, 0.12, 0.18), '#fff0b0', 1.36, 0.82, s * 0.42);
      a.cy(6, 0.42, 0.36, 0.26, ST, -0.5, 0.72, 0, 1);
      for (j = 0; j < 2; j++) for (i = -1; i <= 1; i++) {
        q = P(0, j * 0.38); a.cx(6, 0.155, 0.155, 1.64, '#e9dfc6', q[0], q[1], i * 0.4, 3, 0, up);
        q = P(-0.8, j * 0.38); a.s(self.ngon(6, 0.155), 0, 0, '#ff9a3a', q[0], q[1], i * 0.4, 5, 0, 0, 0, up + HALF);
        q = P(0.94, j * 0.38); a(new THREE.ConeGeometry(0.15, 0.26, 4, 1, true), (i + j) % 2 ? t : '#ff5a3a', q[0], q[1], i * 0.4, 0, 0, up - HALF);
      }
      for (i = -1; i <= 1; i += 2) { q = P(i * 0.62, 0.19); a(B(0.2, 0.84, 1.3), '#4a5058', q[0], q[1], 0, 0, 0, up); }
      q = P(0, 0.19); a(B(1.2, 0.36, 1.0), '#23262b', q[0], q[1], 0, 0, 0, up);
      a.ant(0.62, 1.2, 0.42, 1.0, 0.3);
    });
  },
  reconM: function (d) {
    var M = Models, B = M.B, D = M.DARK, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, s, i, l = M.shade(b, 1.6);
      for (s = -1; s <= 1; s += 2) {
        for (i = -1; i <= 1; i += 2) { a.wh(i * 0.74, 0.37, s * 0.78, 0.37, 0.3, 7); a.s(self.rect(0.8, 0.34), self.rect(0.56, 0.3), 0.12, l, i * 0.74, 0.78, s * 0.78, 1); }
        a.seg(0.05, 0.04, 3, D, 0.25, 1.08, s * 0.09, 1.12, 1.12, s * 0.09);
        a.ant(-0.95, 0.85, s * 0.3, 1.15, 0.35);
      }
      a.s([[1.32, -0.2], [1.32, 0.2], [0.5, 0.6], [-0.9, 0.56], [-1.2, 0.3], [-1.2, -0.3], [-0.9, -0.56], [0.5, -0.6]], [[0.72, -0.14], [0.72, 0.14], [0.34, 0.38], [-0.72, 0.36], [-0.92, 0.2], [-0.92, -0.2], [-0.72, -0.36], [0.34, -0.38]], 0.46, b, 0, 0.68, 0);
      a.cy(6, 0.32, 0.24, 0.22, l, 0.08, 1.02, 0, 1);
      a(B(0.1, 0.95, 0.1), '#aeb8bf', -0.42, 1.35, 0);
      a(B(0.3, 0.24, 0.42), '#8d99a3', -0.4, 1.86, 0);
      a.g(B(0.08, 0.16, 0.32), t, -0.22, 1.87, 0);
      for (i = 0; i < 6; i++) a.s(self.ngon(6, 0.13), 0, 0, i % 3 ? '#2f8f96' : t, [0.46, -0.12, -0.66][i % 3], 0.8, i < 3 ? 0.46 : -0.46, 5, 'glow', i < 3 ? 1.1 : -1.1);
      a.g(B(0.07, 0.06, 0.44), t, 1.1, 0.74, 0);
      a.num('#d9dfe3', -0.62, 0.925, 0, 2);
    });
  },
  domeM: function (d) {
    var M = Models, S = M.S, O = M.O, T = M.T, TAU = Math.PI * 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, V1 = '#6a4a9a', V2 = '#8b5cc4', s, i, an;
      for (s = -1; s <= 1; s += 2) {
        a.trk(0, s * 0.84, 2.3, 0.52, 0.44, 6, 3);
        for (i = -1; i <= 1; i += 2) { a.cy(6, 0.19, 0.19, 0.34, V1, i * 0.68, 0.94, s * 0.4, 1); a.g(O(0.13), t, i * 0.68, 1.18, s * 0.4); }
      }
      a.s(self.oct(2.0, 1.24, 0.3), self.oct(1.8, 1.1, 0.26), 0.36, b, 0, 0.62, 0, 1);
      a.cy(6, 0.34, 0.12, 0.5, b, 0, 1.04, 0, 1);
      a.cy(5, 0.11, 0.1, 0.8, M.METAL, 0, 1.6, 0, 3);
      a.cy(10, 0.14, 0.92, 0.36, V1, 0, 2.05, 0, 3);
      a.cy(10, 0.12, 0.9, 0.34, V2, 0, 2.07, 0, 2 | 16);
      a(T(0.92, 0.055, 3, 10), b, 0, 2.23, 0, Math.PI / 2);
      for (i = 0; i < 3; i++) { an = i * TAU / 3 + 0.5; a.seg(0.04, 0.04, 3, b, Math.cos(an) * 0.88, 2.24, Math.sin(an) * 0.88, 0, 2.7, 0); }
      a.g(S(0.19, 6, 5), '#f0d8ff', 0, 2.72, 0);
      a.num(V1, 0.78, 0.805, 0, 1); a.num(V1, -0.72, 0.805, 0, 1);
    });
  },
  toadM: function (d) {
    var M = Models, B = M.B, C = M.C, S = M.S, T = M.T, D = M.DARK, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, s, i;
      a(S(0.95, 10, 7), b, 0, 0.72, 0, 0, 0, 0, 1.1, 0.62, 1.0);
      a(S(0.9, 10, 5), '#e6dcae', 0.08, 0.56, 0, 0, 0, 0, 1.1, 0.5, 0.98);
      a(B(0.1, 0.1, 1.2), D, 0.95, 0.72, 0); a(B(0.9, 0.1, 0.9), M.shade(b, 1.3), -0.25, 1.26, 0);
      for (s = -1; s <= 1; s += 2) {
        a(C(0.27, 0.3, 0.26, 8), M.shade(b, 0.8), 0.5, 1.2, s * 0.46); a.g(S(0.25, 8, 6), t, 0.54, 1.38, s * 0.46); a(B(0.08, 0.26, 0.1), D, 0.77, 1.4, s * 0.48);
        a.g(B(0.72, 0.06, 0.1), t, -0.3, 1.33, s * 0.3); a.g(B(0.3, 0.06, 0.12), t, -0.6, 0.99, s * 0.86, 0, s * 0.5);
        a(S(0.36, 7, 5), M.shade(b, 0.75), -0.55, 0.62, s * 0.85);
        a.seg(0.17, 0.13, 6, M.shade(b, 1.15), -0.55, 0.7, s * 0.95, 0.15, 0.75, s * 1.2);
        a.seg(0.1, 0.08, 5, M.STEEL, 0.15, 0.75, s * 1.2, -0.75, 0.12, s * 1.25);
        for (i = 0; i < 2; i++) a(T(0.15, 0.035, 4, 8), t, -0.05 - i * 0.4, 0.62 - i * 0.28, s * 1.22, 0, HALF, 0.5);
        a(B(0.6, 0.09, 0.42), M.shade(b, 0.7), -0.6, 0.06, s * 1.25);
        a.seg(0.1, 0.07, 5, M.shade(b, 0.8), 0.6, 0.45, s * 0.7, 0.95, 0.08, s * 0.85); a(B(0.34, 0.08, 0.34), M.shade(b, 0.7), 1.05, 0.05, s * 0.86);
      }
      a(C(0.08, 0.08, 0.4, 5), M.METAL, -0.8, 1.2, 0, 0, 0, 0.5);
    });
  },
  beaverM: function (d) {
    var M = Models, B = M.B, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), b = d.body, t = d.trim, F = '#3d6f7a', GR = '#353b42', s, i;
      for (s = -1; s <= 1; s += 2) {
        a.s(self.nose(2.5, 0.42, 0.45, 0.3), self.nose(2.7, 0.5, 0.45, 0.3), 0.44, F, 0, 0.42, s * 0.74);
        a.s(self.nose(2.3, 0.3, 0.4, 0.3), 0, 0, '#5f9aa6', -0.02, 0.65, s * 0.74, 5);
        for (i = -1; i <= 1; i += 2) a.wh(i * 0.72 - 0.1, 0.26, s * 1.08, 0.26, 0.18, 6);
        a(B(0.8, 0.1, 0.1), t, 1.05, 0.66, s * 0.2, 0, s * 0.2, -0.12);
      }
      for (i = 0; i < 2; i++) a.s(self.rect(0.2, 1.96), 0, 0.12, GR, -1.0 + i * 1.55, 0.7, 0, 1);
      a.s(self.rect(1.7, 0.98), 0, 0.12, b, -0.3, 0.72, 0, 1);
      a.s(self.rect(0.6, 0.74), self.rect(0.44, 0.62, -0.04), 0.5, M.shade(b, 1.3), 0.32, 1.02, 0, 1);
      a.q(0.3, 0.46, '#d9b48a', 0.28, 1.28, 0);
      a.g(B(0.08, 0.16, 0.54), t, 0.6, 1.08, 0);
      for (i = -1; i <= 1; i++) {
        a.s(self.ngon(6, 0.24, 0), 0, 1.5, i ? '#a8703f' : '#8a5630', -0.72, 1.0, i * 0.42, 3, 0, 0, 0, -HALF);
        for (s = -1; s <= 1; s += 2) a.s(self.ngon(6, 0.24, 0), 0, 0, '#efcf95', -0.72 + s * 0.75, 1.0, i * 0.42, 5, 0, 0, 0, -s * HALF);
      }
      for (s = -1; s <= 1; s += 2) a.s(self.rect(0.1, 1.3), 0, 0.05, t, -0.72 + s * 0.42, 1.25, 0, 1);
      a.cy(12, 0.5, 0.5, 0.07, '#d5dce1', 1.42, 0.56, 0);
      a.cy(6, 0.16, 0.12, 0.12, GR, 1.42, 0.64, 0, 1);
      a.ant(0.1, 1.24, -0.24, 1.0, 0.25);
    });
  },
  crowdM: function (type, d) {
    var M = Models, B = M.B, S = M.S, O = M.O, T = M.T, HALF = Math.PI / 2, TAU = Math.PI * 2, self = this;
    var W = '#e9edf0', LG = '#c3cbd1', MG = '#8d99a3', GR = '#353b42', ST = '#7b8995', BG = '#566a7c';
    var TQ = '#3ff2dc', BL = '#6cc8ff', OR = '#ff9a3a', YE = '#ffd23a', RD = '#d8402e';
    var rect = this.rect, nose = this.nose, oct = this.oct;
    return M.build(function (raw) {
      var a = self.kit(raw), s, i, an;
      if (type === 'grunt') {
        for (s = -1; s <= 1; s += 2) a.trk(0, s * 0.7, 2.1, 0.5, 0.38, 5, 3);
        a.s(nose(1.75, 1.0, 0.35, 0.55), nose(1.4, 0.76, 0.3, 0.55), 0.44, W, 0, 0.62, 0);
        a.num(GR, 0.12, 0.855, 0, 3);
        a(B(0.1, 0.5, 0.1), MG, 0.42, 1.05, 0);
        a(B(0.28, 0.26, 0.56), GR, 0.46, 1.38, 0);
        a.g(B(0.12, 0.28, 0.44), TQ, 0.58, 1.4, 0);
        a.cy(6, 0.34, 0.3, 0.14, MG, -0.48, 0.9, 0, 1);
        a.cy(6, 0.26, 0.26, 0.6, TQ, -0.48, 1.26, 0, 3, 'glow');
        a.cy(6, 0.29, 0.18, 0.12, GR, -0.48, 1.6, 0, 1);
        a.ant(-0.76, 0.8, -0.36, 1.15, 0.25);
      } else if (type === 'runner') {
        a.trk(-0.55, 0, 1.4, 0.66, 0.72, 6, 2);
        a.s(self.ngon(8, 0.37), 0, 0.2, '#262a2f', 0.92, 0.37, 0, 0, 0, HALF);
        for (s = -1; s <= 1; s += 2) {
          a.s(self.ngon(6, 0.2), 0, 0, '#aeb8bf', 0.92, 0.37, s * 0.115, 5, 0, s * HALF);
          a(B(0.7, 0.09, 0.07), ST, 0.62, 0.6, s * 0.17, 0, 0, -0.62);
        }
        a.s([[-0.62, -0.3], [0.2, -0.42], [1.0, 0], [0.2, 0.42], [-0.62, 0.3]], [[-0.6, -0.2], [0.05, -0.24], [0.42, 0], [0.05, 0.24], [-0.6, 0.2]], 0.42, RD, 0, 0.98, 0);
        a.s(rect(0.3, 0.42), rect(0.14, 0.26, -0.06), 0.2, GR, 0.12, 1.29, 0, 1);
        a.num(W, -0.12, 1.205, 0, 3);
        a.g(B(0.1, 0.1, 0.46), OR, 0.56, 1.0, 0);
        a.ant(-0.55, 1.1, 0.16, 1.2, 0.5);
      } else if (type === 'spitter') {
        for (s = -1; s <= 1; s += 2) { a.trk(-0.1, s * 0.68, 1.95, 0.44, 0.34, 5, 3); a.cx(6, 0.17, 0.17, 0.95, MG, -0.38, 0.86, s * 0.36, 0); }
        a.s(oct(1.55, 1.0, 0.25), oct(1.4, 0.84, 0.2), 0.32, W, -0.1, 0.52, 0);
        a(B(0.56, 0.44, 0.36), W, -0.45, 1.12, 0);
        an = Math.atan2(0.34, 1.7);
        a.cx(6, 0.17, 0.13, 1.7, '#5b6771', 0.6, 1.29, 0, 1, 0, an);
        for (i = 0; i < 3; i++) a.cx(8, 0.32 - i * 0.03, 0.32 - i * 0.03, 0.12, TQ, 0.2 + i * 0.38, 1.21 + i * 0.076, 0, 0, 'glow', an);
        a.cx(6, 0.18, 0.24, 0.18, BL, 1.5, 1.47, 0, 0, 'glow', an);
        a.num(GR, 0.42, 0.695, 0, 2);
        a.ant(-0.8, 0.68, -0.3, 1.0, 0.2);
      } else if (type === 'brute') {
        for (s = -1; s <= 1; s += 2) {
          a.trk(0, s * 0.86, 2.35, 0.54, 0.46, 6, 0);
          a(B(1.75, 0.34, 0.08), ST, -0.05, 0.42, s * 1.12);
          a(B(0.2, 0.2, 0.36), GR, 0.24, 1.3, s * 0.5, 0, 0, 0.5);
          a.q(0.12, 0.3, LG, 0.19, 1.41, s * 0.5, 0, 0.5);
        }
        a.s(nose(2.2, 1.26, 0.45, 0.6), nose(1.9, 1.2, 0.35, 0.6), 0.36, BG, 0, 0.6, 0);
        a.s(nose(1.6, 1.24, 0.35, 0.7, -0.18), nose(1.0, 0.8, 0.2, 0.7, -0.3), 0.5, '#6b8094', 0, 1.02, 0);
        a.s(nose(0.86, 0.68, 0.18, 0.7, -0.3), 0, 0, '#9aa9b5', 0, 1.285, 0, 5);
        a.cy(6, 0.2, 0.2, 0.08, GR, -0.46, 1.32, 0.14, 1);
        a(B(0.34, 0.36, 0.5), GR, 0.6, 1.0, 0);
        a.cx(6, 0.17, 0.17, 0.6, '#4a525b', 1.0, 1.03, 0, 3);
        a.cx(6, 0.25, 0.25, 0.28, GR, 1.4, 1.03, 0, 0);
        a.g(B(0.1, 0.1, 0.5), OR, 0.24, 1.26, 0);
        a.num(W, -0.72, 0.8, 0.42, 2);
        a.ant(-0.68, 1.25, -0.3, 1.1, 0.25);
      } else if (type === 'charger') {
        for (s = -1; s <= 1; s += 2) {
          a.trk(-0.36, s * 0.72, 1.9, 0.5, 0.42, 5, 3);
          a.s([[1.1, 0], [0.62, s * 1.15], [0.46, s * 1.15], [0.92, 0]], [[0.86, 0], [0.38, s * 1.15], [0.22, s * 1.15], [0.68, 0]], 0.8, '#c9d1d6', 0.08, 0.45, 0);
          a.s([[0.88, 0], [0.4, s * 1.17], [0.2, s * 1.17], [0.66, 0]], 0, 0.09, YE, 0.08, 0.89, 0, 1, 'glow');
          for (i = 0; i < 3; i++) a.s([[0, -0.08], [0, 0.08], [-0.23, 0.08], [-0.23, -0.08]], 0, 0, '#23262b', 0.88 - 0.48 * (i * 0.32 + 0.2), 0.945, s * 1.17 * (i * 0.32 + 0.2), 5);
          a(B(0.75, 0.1, 0.1), GR, 0.2, 0.84, s * 0.34, 0, 0, -0.12);
          a.cy(5, 0.08, 0.1, 0.62, GR, -1.02, 1.05, s * 0.34, 1);
        }
        a.s(nose(1.75, 1.02, 0.3, 0.6), nose(1.6, 0.94, 0.3, 0.6), 0.42, '#6e7f8f', -0.3, 0.62, 0);
        a.s(rect(0.72, 0.74), rect(0.5, 0.6, -0.05), 0.42, '#a9b4bd', -0.42, 1.04, 0, 1);
        a.g(B(0.06, 0.1, 0.5), OR, -0.12, 1.12, 0);
        a.num(GR, -0.32, 1.265, 0, 2);
        a.ant(-0.7, 1.2, 0, 0.9, 0.2);
      } else if (type === 'shellback') {
        for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i++) a.wh(i * 0.8, 0.34, s * 0.86, 0.34, 0.28, 6);
        a.s(oct(2.45, 1.36, 0.4), 0, 0.3, LG, 0, 0.52, 0);
        a.cy(8, 0.9, 0.9, 0.2, GR, -0.08, 0.76, 0, 3);
        a.s(self.ngon(8, 0.95), self.ngon(8, 0.76, 1), 0.34, W, -0.08, 1.0, 0, 3);
        a.s(self.ngon(8, 0.76, 1), self.ngon(8, 0.3, 1.5), 0.26, '#d5dce1', -0.08, 1.3, 0, 1);
        a.cy(6, 0.17, 0.17, 0.07, GR, -0.08, 1.46, 0, 1);
        a.g(T(0.93, 0.045, 3, 8), TQ, -0.08, 0.86, 0, HALF, 0, TAU / 16);
        a.g(B(0.1, 0.12, 0.6), TQ, 1.2, 0.62, 0);
        for (s = -1; s <= 1; s += 2) { a.q(0.24, 0.07, GR, 0.98, 0.685, s * 0.36, s * 0.5); a.ant(-1.05, 0.66, s * 0.36, 1.1, 0.25); }
      } else if (type === 'nest') {
        for (s = -1; s <= 1; s += 2) {
          for (i = 0; i < 2; i++) a.wh(-0.78 + i * 0.66, 0.3, s * 0.76, 0.3, 0.24, 6);
          a.cy(5, 0.18, 0.18, 0.6, MG, 0.98, 0.78, s * 0.3, 1);
          a.seg(0.04, 0.04, 3, TQ, 0.98, 1.13, s * 0.3, 0.62, 1.34, s * 0.12, 'glow');
        }
        a.s(rect(2.2, 1.12), 0, 0.16, MG, 0, 0.42, 0);
        a.s([[1.08, -0.4], [1.62, 0], [1.08, 0.4]], 0, 0.12, GR, 0, 0.42, 0, 1);
        a.cx(8, 0.5, 0.5, 1.2, '#5ff0c8', -0.12, 1.0, 0, 3, 'glow');
        a.cx(8, 0.58, 0.42, 0.26, W, 0.56, 1.0, 0); a.cx(8, 0.42, 0.58, 0.26, W, -0.8, 1.0, 0);
        a.cx(8, 0.54, 0.54, 0.1, W, -0.12, 1.0, 0, 3);
        for (i = 0; i < 2; i++) a.q(0.36, 0.1, '#e2fff8', -0.4 + i * 0.56, 1.475, 0.06, 0, 0, 'glow');
        a(B(0.14, 0.46, 0.5), GR, -1.08, 0.74, 0);
        a.g(B(0.06, 0.12, 0.34), TQ, -1.15, 0.86, 0);
      } else if (type === 'beetle') {
        for (s = -1; s <= 1; s += 2) a.trk(0, s * 0.66, 1.8, 0.36, 0.32, 5, 3);
        a.cy(8, 0.78, 0.64, 0.32, RD, 0, 0.5, 0);
        a.q(0.3, 1.18, '#e8b830', 0, 0.67, 0);
        for (i = 0; i < 4; i++) a.s([[-0.15, -0.02], [0.15, -0.14], [0.15, 0], [-0.15, 0.12]], 0, 0, '#23262b', 0, 0.68, -0.4 + i * 0.27, 5);
        a.cy(6, 0.24, 0.18, 0.12, GR, 0, 0.74, 0, 1);
        for (i = 0; i < 6; i++) { an = (i + 0.5) * TAU / 6; a(new THREE.ConeGeometry(0.08, 0.36, 4, 1, true), '#aeb8bf', Math.cos(an) * 0.6, 0.76, Math.sin(an) * 0.56, Math.sin(an) * 0.7, 0, -Math.cos(an) * 0.7); }
        a.g(S(0.17, 6, 4), '#ff4a2a', 0, 0.88, 0);
      } else if (type === 'link') {
        for (s = -1; s <= 1; s += 2) a.trk(0, s * 0.62, 1.85, 0.42, 0.34, 5, 3);
        a.s(oct(1.5, 0.94, 0.25), oct(1.3, 0.78, 0.2), 0.32, W, 0, 0.5, 0, 1);
        for (i = 0; i < 4; i++) { a.cy(6, 0.36, 0.17, 0.2, i % 2 ? W : MG, -0.05, 0.8 + i * 0.24, 0, 1); if (i) a.cy(6, 0.43, 0.43, 0.06, BL, -0.05, 0.69 + i * 0.24, 0, 0, 'glow'); }
        a(T(0.34, 0.1, 4, 8), LG, -0.05, 1.72, 0, HALF);
        a.g(S(0.25, 6, 4), BL, -0.05, 1.86, 0);
        a.g(B(0.06, 0.1, 0.4), BL, 0.72, 0.56, 0);
        for (s = -1; s <= 1; s += 2) a.q(0.3, 0.08, GR, 0.52, 0.675, s * 0.2);
      } else if (type === 'roller') {
        a.cz(10, 0.7, 1.44, BG, 0, 0, 0, 0);
        for (i = 0; i < 10; i++) { an = (i + 0.5) / 10 * TAU; a.s([[-0.06, -0.72], [0.06, -0.72], [0.06, 0.72], [-0.06, 0.72]], 0, 0.16, i % 2 ? '#e8b830' : GR, Math.cos(an) * 0.73, Math.sin(an) * 0.73, 0, 1, 0, 0, 0, an - HALF); }
        for (s = -1; s <= 1; s += 2) {
          a(T(0.84, 0.09, 3, 8), LG, 0, 0, s * 0.92, s * 0.18, 0, 0);
          a.g(T(0.5, 0.05, 3, 8), OR, 0, 0, s * 0.8, -s * 0.2, 0, 0);
          a.cz(6, 0.26, 0.3, OR, 0, 0, s * 0.84, 0, 'glow');
        }
      } else if (type === 'medic') {
        for (s = -1; s <= 1; s += 2) a.trk(0, s * 0.66, 1.95, 0.44, 0.34, 5, 3);
        a.s(rect(1.2, 1.02), rect(1.12, 0.94), 0.62, W, -0.3, 0.78, 0);
        a.s([[-0.32, -0.48], [0.32, -0.48], [0.32, 0.48], [-0.32, 0.48]], [[-0.32, -0.42], [0.06, -0.42], [0.06, 0.42], [-0.32, 0.42]], 0.46, LG, 0.62, 0.7, 0);
        a.g(B(0.8, 0.08, 0.24), '#6dffb0', -0.32, 1.12, 0); a.g(B(0.24, 0.08, 0.8), '#6dffb0', -0.32, 1.12, 0);
        a.q(0.3, 0.76, '#2b3a46', 0.86, 0.72, 0, 0, -1.05);
        a.g(B(0.12, 0.12, 0.44), BL, 0.44, 0.98, 0);
        a.seg(0.07, 0.06, 4, MG, -0.72, 1.05, 0.62, 0.0, 1.5, 0.72); a.seg(0.06, 0.05, 4, MG, 0.0, 1.5, 0.72, 0.72, 1.12, 0.66);
        a.cy(4, 0.14, 0.14, 0.1, GR, 0.0, 1.5, 0.72, 1);
        for (s = -1; s <= 1; s += 2) a(B(0.26, 0.06, 0.06), GR, 0.84, 1.04, 0.66 + s * 0.09, 0, 0, -0.4);
        a.ant(-0.82, 1.08, -0.36, 0.9, 0.2);
      } else if (type === 'hooker') {
        for (s = -1; s <= 1; s += 2) {
          a.trk(-0.1, s * 0.72, 2.1, 0.5, 0.4, 5, 3);
          a.cz(6, 0.42, 0.08, GR, -0.62, 1.16, s * 0.4, 0);
          a.seg(0.07, 0.05, 4, LG, -0.12, 0.9, s * 0.36, 1.2, 1.5, s * 0.05);
        }
        a.s(nose(1.85, 1.02, 0.35, 0.6), nose(1.7, 0.94, 0.3, 0.6), 0.42, BG, -0.1, 0.62, 0);
        a.cz(6, 0.32, 0.72, YE, -0.62, 1.16, 0, 3, 'glow');
        a.s(rect(0.5, 0.5), rect(0.34, 0.42, -0.04), 0.36, ST, 0.3, 1.0, 0, 1);
        a.g(B(0.06, 0.1, 0.36), OR, 0.54, 1.02, 0);
        a.seg(0.03, 0.03, 3, YE, -0.62, 1.48, 0, 1.2, 1.56, 0, 'glow');
        a.g(B(0.05, 0.3, 0.05), YE, 1.22, 1.32, 0);
        a.g(T(0.2, 0.065, 3, 6), YE, 1.22, 1.04, 0);
        a.num(W, 0.78, 0.835, 0, 2);
        a.ant(-0.9, 0.82, 0.3, 1.0, 0.25);
      } else if (type === 'muter') {
        for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i += 2) a.wh(i * 0.66, 0.36, s * 0.76, 0.36, 0.3, 7);
        a.s(nose(2.1, 1.1, 0.35, 0.6), nose(1.95, 0.98, 0.35, 0.6), 0.42, GR, 0, 0.64, 0);
        a.q(0.5, 0.7, ST, 0.55, 0.86, 0); a(B(0.42, 0.3, 0.8), ST, -0.72, 0.98, 0);
        a(B(0.14, 0.5, 0.14), ST, -0.05, 1.05, 0);
        a.cy(8, 0.14, 0.86, 0.32, MG, 0.06, 1.5, 0, 3, 0, -0.62);
        a.cy(8, 0.12, 0.84, 0.3, W, 0.07, 1.515, 0, 2 | 16, 0, -0.62);
        a.g(T(0.85, 0.04, 3, 10), '#c58bff', 0.155, 1.635, 0, -HALF, 0.62, 0);
        a.seg(0.05, 0.03, 3, GR, 0.0, 1.4, 0, 0.36, 1.88, 0);
        a.g(O(0.17), '#c58bff', 0.38, 1.92, 0);
        for (i = -1; i <= 1; i++) a.ant(-0.78, 1.12, i * 0.3, 1.25 - Math.abs(i) * 0.25, 0.3);
        for (s = -1; s <= 1; s += 2) a.g(B(0.1, 0.1, 0.18), OR, 1.0, 0.66, s * 0.22);
      }
    });
  },
  groundFx9: function (V, e, b, k, r, t) {
    var f = e.fly, KK = Forest.K, q;
    if (e.type === 'recon') {
      if (f.s !== 1) return;
      var g = 1 - Math.max(0, f.t) / KK.recon.tell, TQ = this.cTq || (this.cTq = Models.color(KK.recon.c));
      V.halo(e.x + Math.cos(f.a) * r * 1.15, r * 0.75, e.y + Math.sin(f.a) * r * 1.15, r * (0.4 + 0.9 * g), TQ, 0.5 + 0.5 * g);
      return;
    }
    if (e.type === 'barrier') {
      var R = KK.barrier.r, LI = this.cLi || (this.cLi = Models.color(KK.barrier.c)), hit = Game.time - (e.domeHit || -9), fl = hit >= 0 && hit < 0.18 ? 1 - hit / 0.18 : 0, w = 0.5 + 0.5 * Math.sin(t * 3 + e.phase);
      q = V.rings.put(e.x, 2, e.y, 0, R, 1, R);
      if (q >= 0) V.rings.disc(q, LI, Math.min(0.5, 8 / R), 0, 0.07 + 0.04 * w, 0.8 + 0.2 * fl);
      if (this.dome) { q = this.dome.put(e.x, 0, e.y, 0, R, R * 0.55, R); if (q >= 0) this.dome.tint(q, LI, 0.6 + 1.4 * fl + 0.2 * w); }
      V.halo(e.x, r * 2.75, e.y, r * (0.8 + 0.25 * w), LI, 0.55 + 0.2 * w);
      return;
    }
    if (e.type === 'amphibian') {
      if (f.s === 3 && !(e.flash > 0)) b.tint(k, this.cYel || (this.cYel = Models.color('#ffe04a')), 1.25 + 0.35 * Math.sin(t * 18));
      return;
    }
    if (f.s === 2) V.halo(e.x + Math.cos(e.ang) * r * 1.3, r * 0.5, e.y + Math.sin(e.ang) * r * 1.3, r * 0.7, this.cOr || (this.cOr = Models.color('#ff8a3a')), 0.4 + 0.3 * Math.sin(t * 20));
  },
  ghost: function (V, e, t) {
    var G = this.cGh || (this.cGh = Models.color('#c8fff6')), w = 0.5 + 0.5 * Math.sin(t * 7 + e.phase), R = e.r * (1.25 + 0.2 * w), q, au = Forest.bioAt(e.x, e.y, this._gw || (this._gw = {})).autumn;
    q = V.rings.put(e.x, 1.6, e.y, 0, R, 1, R);
    if (q >= 0) V.rings.disc(q, G, 0.2, 0, 0.05 + 0.35 * au, 0.4 + 0.2 * w);
    q = V.shadows.put(e.x + Math.sin(t * 9 + e.phase) * 2, 0.6, e.y, e.ang, e.r * 1.5, 1, e.r * 1.05);
    if (q >= 0) V.shadows.disc(q, null, 0, 1.1, 1, (0.3 + 0.1 * w) * (1 - 0.7 * au));
  },
  groundFx: function (V, e, b, k, r, t) {
    var f = e.fly, KK = Forest.K, c, q;
    if (!f) return;
    var OR = this.cOr || (this.cOr = Models.color('#ff8a3a'));
    if (e.type === 'patrol') {
      if (f.s !== 1) return;
      if (!(e.flash > 0)) b.tint(k, OR, 1.3 + 0.4 * Math.sin(t * 30));
      var L = KK.patrol.leap + e.r, ex = e.x + Math.cos(f.a) * L, ey = e.y + Math.sin(f.a) * L, ql = 24;
      for (c = -1; c <= 1; c += 2) {
        var aa = f.a + Math.PI + c * 0.6;
        V.lines.strip(V.lines.line(ex, ey, ex + Math.cos(aa) * ql, ey + Math.sin(aa) * ql, 7, 2.3), OR, ql, 0, 0, 0.95);
      }
      return;
    }
    if (e.type !== 'bunker') return this.groundFx9(V, e, b, k, r, t);
    var hop = this.gait(e, t).y * r, ox = -Math.cos(f.h) * 0.25 * r, oy = -Math.sin(f.h) * 0.25 * r;
    var HOT = this.cHot || (this.cHot = Models.color('#ff8a2a')), W = this.cW || (this.cW = Models.color('#ffffff'));
    if (this.tur) {
      q = this.tur.putR(e.x + ox, hop, e.y + oy, 0, -f.ta, 0, r);
      this.tur.tint(q, e.flash > 0 ? W : (e.elite ? (this.cEl || (this.cEl = Models.color('#c48cff'))) : W), e.flash > 0 ? 6 : 1);
    }
    V.halo(e.x - Math.cos(f.h) * r * 1.25, r * 0.8, e.y - Math.sin(f.h) * r * 1.25, r * 0.95, HOT, 0.5 + 0.2 * Math.sin(t * 5 + e.phase));
    if (f.s === 1) {
      var g = 1 - Math.max(0, f.t) / KK.bunker.tell, L2 = r * 2.05;
      V.halo(e.x + ox + Math.cos(f.ta) * L2, r * 1.32 + hop, e.y + oy + Math.sin(f.ta) * L2, r * (0.3 + 0.7 * g), HOT, 0.5 + 0.5 * g);
    }
  },
  foeFx: function (V) {
    var R = Forest.rk, S = Forest.sh, i, s, q;
    if (Forest.pk.length && this.bpk) this.pkFx(V, Forest.pk);
    if (!R.length && !S.length) return;
    var dark = this.cDark || (this.cDark = Models.color('#2a2522')), fr = V.markCol(Forest.K.howitzer.c), fb = V.markCol(Forest.K.bunker.c);
    for (i = 0; i < R.length; i++) {
      s = R[i];
      var a = Math.atan2(s.ty - s.y0, s.tx - s.x0), ca = Math.cos(a), sa = Math.sin(a);
      q = V.debris.put(s.x, s.h + 8, s.y, a, 15, 6, 6);
      if (q >= 0) V.debris.tint(q, dark, 1);
      q = V.glows.put(s.x - ca * 8, s.h + 8, s.y - sa * 8, 0, 13, 1, 13);
      if (q >= 0) V.glows.disc(q, fr, 0, 1.4, 1, 0.85);
      q = V.shadows.put(s.x, 0.6, s.y, 0, 7 + 7 * s.k, 1, 7 + 7 * s.k);
      if (q >= 0) V.shadows.disc(q, null, 0, 1.2, 1, 0.25 + 0.4 * s.k);
    }
    for (i = 0; i < S.length; i++) {
      s = S[i];
      var cb = Math.cos(s.a), sb = Math.sin(s.a);
      q = V.debris.put(s.x, s.h, s.y, s.a, 16, 9, 9);
      if (q >= 0) V.debris.tint(q, dark, 1);
      q = V.glows.put(s.x, s.h, s.y, 0, 18, 1, 18);
      if (q >= 0) V.glows.disc(q, fb, 0, 1.4, 1, 0.9);
      var ln = V.lines.line(s.x, s.y, s.x - cb * 60, s.y - sb * 60, 6, s.h);
      V.lines.strip(ln, fb, 60, -54, 1, 0.8);
    }
  },
  unwall: function (w, cx, cy) {
    var V = window.View3D;
    if (!V || !V.decoCache) return;
    var r = V.decoCache[cx + ':' + cy];
    if (r) r.props = r.props.filter(function (d) { return d.wl !== w; });
    if (r && r.near) r.near = r.near.filter(function (d) { return d.wl !== w; });
    V.decoKey = null;
  },

  fallen: function (C) {
    var M = Models, H = Math.PI / 2;
    return M.build(function (b) {
      var a = function (g, h) { arguments[1] = C[h] || h; b.apply(null, arguments); };
      a(M.C(0.5, 0.36, 1, 8), '#7a4a2c', 0, 0, 0, 0, 0, H);
      a(M.C(0.47, 0.47, 0.004, 8), '#e0bc84', -0.501, 0, 0, 0, 0, H);
      a(M.C(0.28, 0.28, 0.004, 8), '#c99a5c', -0.503, 0, 0, 0, 0, H);
      for (var i = 0; i < 4; i++) a(M.B(0.012, 1.1, 0.14), '#5e3a22', -0.1 + i * 0.13, 0.3, 0, (i % 2 ? 1 : -1) * 0.9, 0, 0);
      a(M.S(0.5, 7, 5), '#3f7a2e', 0.47, 0.2, 0, 0, 0, 0, 0.16, 2.2, 2.6);
      a(M.S(0.5, 7, 5), '#5a9a3a', 0.4, 0.7, 0.4, 0, 0, 0, 0.1, 1.5, 1.6);
      a(M.S(0.5, 7, 5), '#4f8f36', 0.38, 0.4, -0.8, 0, 0, 0, 0.1, 1.3, 1.4);
    }).geo;
  },
  rollG: function () {
    var M = Models, H = Math.PI / 2;
    return M.build(function (a) {
      a(M.C(0.5, 0.5, 1, 9), '#8d5438', 0, 0, 0, 0, 0, H);
      for (var s = -1; s <= 1; s += 2) {
        a(M.C(0.44, 0.44, 0.01, 9), '#d9b27a', s * 0.5, 0, 0, 0, 0, H);
        a(M.C(0.2, 0.2, 0.012, 9), '#b98a52', s * 0.502, 0, 0, 0, 0, H);
      }
      a(M.B(0.5, 0.12, 0.16), '#5e3a22', 0.1, 0.5, 0);
    }).geo;
  },
  bossM: function (bd) {
    if (bd.id === 'altitude') return this.hawkM(bd);
    if (bd.id === 'sluice') return this.slM(bd);
    var mm = Forest.moMain(this, bd); if (mm) return mm; if (bd.id === 'convoy') return { main: this.konM(0), fit: 2.7, thumb: null }; if (bd.id === 'teleport') return this.tpM(bd); if (bd.id === 'hybrid') return this.hyM(bd);
    var M = Models, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T, D = '#2b2d30', MT = M.METAL, ST = M.STEEL, HALF = Math.PI / 2, TAU = Math.PI * 2, self = this, b = bd.body;
    var main = M.build(function (raw) {
      var a = self.kit(raw), i, s;
      var track = function (x, z, l, h, w) {
        a(B(l - h, h, w), D, x, h / 2, z);
        for (var q = -1; q <= 1; q += 2) a(C(h / 2, h / 2, w, 8), D, x + q * (l - h) / 2, h / 2, z, HALF);
        a(B(l - h * 0.8, 0.06, w + 0.04), ST, x, h + 0.02, z);
        for (q = 0; q < 4; q++) a(C(h * 0.28, h * 0.28, w + 0.05, 7), MT, x - (l - h) / 2 + q * (l - h) / 3, h * 0.45, z, HALF);
      };
      track(-0.2, 0.78, 2.3, 0.55, 0.46); track(-0.2, -0.78, 2.3, 0.55, 0.46);
      a(B(1.8, 0.3, 1.2), D, -0.2, 0.62, 0);
      a(C(0.7, 0.74, 0.18, 12), ST, -0.25, 0.86, 0);
      a(B(1.5, 0.62, 1.1), b, -0.4, 1.24, 0);
      a(B(0.6, 0.5, 1.12), M.shade(b, 0.8), -1.1, 1.3, 0);
      a(B(1.2, 0.1, 1.0), '#ffd27a', -0.35, 1.6, 0);
      a(B(0.5, 0.62, 0.5), D, 0.42, 1.42, 0.3);
      a.g(B(0.05, 0.3, 0.36), '#ff5a3a', 0.69, 1.5, 0.3);
      for (i = 0; i < 5; i++) a(B(0.03, 0.14, 0.06), i % 2 ? D : '#ffcf3a', 0.37, 1.05, -0.5 + i * 0.11);
      for (i = 0; i < 2; i++) { a(C(0.09, 0.1, 0.55, 7), MT, -1.0, 1.85, -0.3 + i * 0.3); a(C(0.11, 0.11, 0.1, 7), D, -1.0, 2.1, -0.3 + i * 0.3); }
      a.seg(0.2, 0.17, 8, b, 0.1, 1.4, -0.25, 1.15, 2.05, -0.2);
      a(S(0.22, 8, 6), ST, 1.15, 2.05, -0.2);
      a.seg(0.17, 0.15, 8, b, 1.15, 2.05, -0.2, 2.05, 0.85, -0.1);
      a.seg(0.06, 0.06, 6, MT, 0.4, 1.2, -0.25, 1.35, 1.75, -0.2);
      a(C(0.3, 0.34, 0.3, 10), D, 2.1, 0.72, -0.1);
      for (s = -1; s <= 1; s += 2) a.seg(0.08, 0.06, 6, D, -1.3, 1.5, s * 0.25, -1.65, 1.15, s * 0.35);
      a(C(0.24, 0.24, 2.1, 9), '#9a6238', -1.72, 1.05, 0, HALF);
      for (s = -1; s <= 1; s += 2) a(C(0.25, 0.25, 0.04, 9), '#efcf95', -1.72, 1.05, s * 1.06, HALF);
    });
    var saw = M.build(function (raw) {
      var a = self.kit(raw);
      a(C(0.95, 0.95, 0.07, 28), '#c9d0d4', 0, 0, 0);
      a(C(0.55, 0.55, 0.1, 18), '#e2503a', 0, 0.01, 0);
      a(C(0.16, 0.16, 0.14, 10), D, 0, 0.02, 0);
      for (var i = 0; i < 22; i++) { var an = i / 22 * TAU; a(K(0.11, 0.28, 3), '#eef2f4', Math.cos(an) * 1.0, 0, Math.sin(an) * 1.0, 0, -an - 0.5, -HALF); }
      a.g(T(0.75, 0.025, 4, 26), '#ffb04a', 0, 0.06, 0, HALF);
    });
    return { main: main, spin: { geo: saw.geo, glow: saw.glow, at: [2.1, 0.52, -0.1], axis: 'y' }, fit: 3.1, thumb: null };
  },
  bossFx: function (V, e, c, g, ms, dt) {
    if (e.bd.id === 'altitude') return this.hawkFx(V, e, c, g, ms, dt);
    if (e.bd.id === 'sluice') return this.slFx(V, e, c, g, ms, dt);
    if (e.bd.mo) { var mo = Forest.more[e.bd.id]; if (mo.fx) mo.fx(V, e, c, g, ms, dt); return; } if (e.bd.id === 'teleport') return this.tpFx(V, e, c, g, ms, dt); if (e.bd.id === 'convoy' || e.bd.id === 'hybrid') { g.visible = false; return; }
    var m = e.m || {}, K = Forest.K.barricade, stuck = e.openT > 0 && e.openW === 'stuck';
    if (c.spin) c.spin.rotation.y += dt * (stuck ? -1.5 : (m.act === 2 || m.act === 3 ? 28 : 3));
    var sx = e.x + Math.cos(e.ang) * K.saw * e.r, sy = e.y + Math.sin(e.ang) * K.saw * e.r;
    if (stuck && (this.spk = (this.spk || 0) - dt) <= 0) {
      this.spk = 0.07;
      FX.spray(sx, sy, e.ang + Math.PI + U.rand(-0.6, 0.6), 2, Math.random() < 0.5 ? '#ffe0a0' : '#e8c98a', 220);
    }
    if (m.act === 3) {
      var k = 1 - Math.max(0, m.t) / K.sweep, a0 = m.a0 || e.ang, n = 14, col = V.markCol('#fff0c0'), R = K.sawR - 8;
      for (var i = 0; i < n; i++) {
        var q0 = a0 + (i / n) * k * Math.PI * 2, q1 = a0 + ((i + 1) / n) * k * Math.PI * 2;
        var ln = V.lines.line(m.sx + Math.cos(q0) * R, m.sy + Math.sin(q0) * R, m.sx + Math.cos(q1) * R, m.sy + Math.sin(q1) * R, 16, 6);
        V.lines.strip(ln, col, R * k * Math.PI * 2 / n, 0, 0, 0.25 + 0.6 * i / n);
      }
      var ta = a0 + k * Math.PI * 2, tq = V.glows.put(m.sx + Math.cos(ta) * R, 8, m.sy + Math.sin(ta) * R, 0, 34, 1, 34);
      if (tq >= 0) V.glows.disc(tq, col, 0, 1.4, 1, 0.9);
    }
  },
  hawkM: function (bd) {
    var M = Models, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T, D = '#2b2f36', MT = M.METAL, HALF = Math.PI / 2, self = this;
    var W = bd.body, LG = '#b9c3ca', GR = '#5d6a74', t = bd.trim, Y = '#ffd23a';
    var main = M.build(function (raw) {
      var a = self.kit(raw), i, s;
      a(S(0.55, 12, 8), W, 0, 0, 0, 0, 0, 0, 2.1, 0.75, 0.9);
      a(B(1.5, 0.1, 0.5), GR, -0.1, 0.4, 0);
      a.seg(0.4, 0.3, 8, W, 0.8, 0.05, 0, 1.4, 0.18, 0);
      a(S(0.36, 10, 7), LG, 1.5, 0.2, 0, 0, 0, 0, 1.15, 0.9, 0.95);
      a(K(0.2, 0.7, 5), Y, 2.1, 0.1, 0, 0, 0, -HALF - 0.35);
      for (s = -1; s <= 1; s += 2) {
        a.g(B(0.2, 0.09, 0.06), t, 1.72, 0.32, s * 0.27, 0, s * 0.35, -0.2);
        a(B(0.34, 0.06, 0.1), GR, 1.68, 0.41, s * 0.26, 0, s * 0.35, -0.25);
        a(B(1.15, 0.14, 1.1), LG, 0.1, 0.3, s * 0.85, s * -0.28, 0, 0);
        a(T(0.56, 0.12, 6, 18), W, 0.05, 0.5, s * 1.65, HALF);
        a(C(0.5, 0.5, 0.06, 16), D, 0.05, 0.46, s * 1.65);
        a.g(T(0.5, 0.03, 4, 18), t, 0.05, 0.6, s * 1.65, HALF);
        a(B(0.85, 0.1, 1.2), LG, -0.05, 0.42, s * 2.7, s * 0.14, s * 0.25, 0);
        for (i = 0; i < 5; i++) a(B(0.95 - i * 0.1, 0.06, 0.22), i % 2 ? W : GR, -0.55 - i * 0.02, 0.38 - i * 0.02, s * (2.1 + i * 0.3), 0, s * (0.25 + i * 0.08), 0);
        a.g(B(0.1, 0.07, 0.1), s > 0 ? '#5aff8a' : '#ff4a4a', 0.15, 0.4, s * 3.3);
        a.seg(0.09, 0.07, 6, MT, 0.2, -0.3, s * 0.28, 0.3, -0.78, s * 0.34);
        for (i = -1; i <= 1; i++) a(K(0.07, 0.34, 4), Y, 0.42 + (i ? -0.04 : 0.1), -0.9, s * 0.34 + i * 0.13, 0, 0, Math.PI + 0.6);
      }
      for (i = -2; i <= 2; i++) a(B(0.95, 0.06, 0.24), i % 2 ? W : GR, -1.5 - (2 - Math.abs(i)) * 0.08, 0.05, i * 0.2, 0, i * -0.16, 0.1);
      a.g(C(0.14, 0.2, 0.2, 8), '#ffb04a', -1.15, 0, 0, 0, 0, HALF);
    });
    var rotor = function (x, y, z) {
      return M.build(function (raw) {
        var a = self.kit(raw);
        a(C(0.08, 0.08, 0.1, 6), D, x, y, z);
        for (var i = 0; i < 4; i++) a(B(0.95, 0.04, 0.12), MT, x, y + 0.03, z, 0, i * HALF / 2, 0.12);
      });
    };
    var r1 = rotor(0, 0, 0);
    return { main: main, spin: { geo: r1.geo, glow: r1.glow, at: [0.05, 0.53, 1.65], axis: 'y' }, thumb: rotor(0.05, 0.53, -1.65), fit: 3.4 };
  },
  hawkFx: function (V, e, c, g, ms, dt) {
    var K = Forest.K.altitude, m = e.m || {}, t = Game.time, st = m.st, i, q;
    if (c.spin && !c.t2) { c.t2 = c.spin.clone(); c.t2.position.z = -c.spin.position.z; g.add(c.t2); }
    if (st === undefined) { if (c.t2) c.t2.rotation.y += dt * 1.5; return; }
    var z = m.z || 0, down = e.openT > 0 && e.openW === 'down', sd = m.sd ? 1 : -1, stall = st === 'fall' || down;
    var pa = c.pa === undefined ? e.ang : c.pa, da = Math.atan2(Math.sin(e.ang - pa), Math.cos(e.ang - pa)) / Math.max(dt, 0.001);
    c.pa = e.ang;
    c.bank = (c.bank || 0) + (U.clamp(da * 0.3, -0.45, 0.45) - (c.bank || 0)) * Math.min(1, dt * 5);
    var roll = z > 30 ? c.bank : 0, tilt = 0;
    if (m.act === 1) tilt = -0.2 * (1 - Math.max(0, m.t) / K.dive.tell);
    else if (m.act === 2) tilt = m.t > K.dive.T * 0.5 ? -0.5 : 0.35;
    else if (m.act === 4) tilt = -0.3;
    else if (m.act === 5) tilt = 0.15;
    if (st === 'fall') { var fk = 1 - Math.max(0, m.t) / K.fallT; roll = sd * 0.7 * fk; tilt = -0.35 * fk; }
    else if (down) { roll = sd * 0.32 + Math.sin(t * 30) * 0.02; tilt = -0.16; }
    else if (st === 'ground' && m.wa !== null) roll = Math.sin(t * 16) * 0.07;
    g.position.y = z + (z > 30 ? Math.sin(t * 2.1 + e.phase) * 4 : 0);
    g.rotation.set(roll, -e.ang, tilt, 'YXZ');
    var w = st === 'up' ? 40 : (st === 'air' ? 30 : 8);
    if (c.spin) c.spin.rotation.y += dt * (stall && sd > 0 ? 0 : (stall ? 10 : w));
    if (c.t2) c.t2.rotation.y += dt * (stall && sd < 0 ? 0 : (stall ? 10 : w));
    var ca = Math.cos(e.ang), sa = Math.sin(e.ang);
    for (var s = -1; s <= 1; s += 2) {
      var lx = 0.05 * ms, lz = s * 1.65 * ms, wx = e.x + lx * ca - lz * sa, wy = e.y + lx * sa + lz * ca, h = z + 0.55 * ms - s * roll * 1.65 * ms;
      var hb = m.hb ? m.hb[s > 0 ? 1 : 0] : 0, f = st === 'air' ? Math.min(1, hb / (m.cap || 1)) : 0;
      if (stall && s === sd) {
        if (Math.random() < dt * 14) FX.spray(wx, wy, -Math.PI / 2 + U.rand(-0.6, 0.6), 1, Math.random() < 0.5 ? '#5d636b' : '#3f444b', 60);
        continue;
      }
      var col = V.markCol(this.mix('#6cf0ff', '#ff3b2a', Math.round(f * 10) / 10));
      V.halo(wx, h, wy, ms * (0.55 + 0.4 * f), col, 0.45 + 0.45 * f);
      if (st !== 'air' || hb <= 0) continue;
      var y0 = h + ms * 0.9, bw = ms * 1.3;
      q = V.lines.line(wx - bw / 2, wy, wx + bw / 2, wy, 7, y0); V.lines.strip(q, this.cDk || (this.cDk = Models.color('#1a1f24')), bw, 0, 0, 0.7);
      q = V.lines.line(wx - bw / 2, wy, wx - bw / 2 + bw * f, wy, 5, y0 + 0.5); V.lines.strip(q, col, bw * f, 0, 0, 0.95);
    }
    if (this.wire && z > 12) this.wire.put(e.x, 0.5, e.y, 0, 2.4, Math.max(1, z - ms * 0.3), 2.4);
    var Fe = Forest.fea, FC = this.cFe || (this.cFe = Models.color('#f4fbff'));
    for (i = 0; i < Fe.length; i++) {
      var o = Fe[i], k = 1 - o.t / o.T, dx = o.x1 - o.x0, dy = o.y1 - o.y0, dh = 4 - o.h0, L = Math.sqrt(dx * dx + dy * dy + dh * dh) || 1;
      var px = o.x0 + dx * k, py = o.y0 + dy * k, ph = o.h0 + dh * k;
      q = V.strips.putSeg(px, ph, py, px - dx / L * 26, ph - dh / L * 26, py - dy / L * 26, 6); V.strips.strip(q, FC, 26, 0, 1, 0.95);
      V.halo(px, ph, py, 9, FC, 0.8);
    }
  },
  konM: function (i) {
    var M = Models, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T, D = M.DARK, MT = M.METAL, ST = M.STEEL, HALF = Math.PI / 2, self = this, Y = '#ffcf3a';
    var b = ['#5d6c7a', '#6b7886', '#66727f', '#5f6e6a'][i];
    return M.build(function (raw) {
      var a = self.kit(raw), s, j;
      var wag = function (l) {
        for (s = -1; s <= 1; s += 2) for (j = 0; j < 3; j++) { var wx = -l * 0.36 + j * l * 0.36; a(C(0.3, 0.3, 0.28, 10), D, wx, 0.3, s * 0.66, HALF); a(C(0.15, 0.15, 0.31, 8), MT, wx, 0.3, s * 0.66, HALF); }
        a(B(l, 0.26, 1.1), D, 0, 0.55, 0);
        a(B(l * 0.96, 0.42, 1.26), b, 0, 0.82, 0);
        for (j = 0; j < 8; j++) a(B(0.03, 0.14, 0.076), j % 2 ? D : Y, l * 0.49, 0.82, -0.55 + (j + 0.5) * 0.1375);
      };
      if (i === 0) {
        wag(2.2);
        a(B(1.2, 0.6, 1.16), M.shade(b, 1.15), -0.3, 1.3, 0);
        a(B(0.5, 0.5, 1.1), b, 0.45, 1.2, 0, 0, 0, -0.5);
        a.g(B(0.06, 0.12, 0.86), '#ff6a3a', 0.62, 1.42, 0, 0, 0, -0.5);
        for (s = -1; s <= 1; s += 2) {
          a(B(0.9, 0.75, 0.14), '#c9ccd0', 1.42, 0.6, s * 0.36, 0, s * 0.7, 0);
          a(B(0.92, 0.14, 0.16), Y, 1.44, 0.86, s * 0.36, 0, s * 0.7, 0);
          a.g(S(0.12, 7, 5), '#fff2b8', 1.05, 1.12, s * 0.46);
          a(C(0.08, 0.1, 0.7, 7), MT, -0.95, 1.75, s * 0.4);
          a.g(B(0.3, 0.1, 0.18), s > 0 ? '#ff4a3a' : '#4aa8ff', -0.2, 1.66, s * 0.3);
        }
        a(B(0.9, 0.08, 1.0), M.shade(b, 1.4), -0.35, 1.62, 0);
      } else if (i === 1) {
        wag(2.0);
        a(C(0.5, 0.56, 0.24, 10), ST, 0, 1.12, 0);
        a(B(1.5, 0.66, 1.1), '#8d979e', 0.05, 1.62, 0, 0, 0, 0.42);
        for (j = 0; j < 8; j++) {
          var v = j < 4 ? 0.16 : -0.16, z = (j % 4 - 1.5) * 0.25, e = 0.42;
          a(C(0.1, 0.1, 0.08, 8), D, 0.05 + Math.cos(e) * 0.78 - Math.sin(e) * v, 1.62 + Math.sin(e) * 0.78 + Math.cos(e) * v, z, 0, 0, e - HALF);
          a(K(0.08, 0.24, 7), '#ff4a3a', 0.05 + Math.cos(e) * 0.88 - Math.sin(e) * v, 1.62 + Math.sin(e) * 0.88 + Math.cos(e) * v, z, 0, 0, e - HALF);
        }
        a(B(1.54, 0.12, 1.14), M.shade(b, 0.75), 0.05, 1.62, 0, 0, 0, 0.42);
        a.g(B(0.04, 0.1, 0.5), '#ff8a3a', -0.72, 1.12, 0);
      } else if (i === 2) {
        wag(2.0);
        a(S(0.62, 12, 8), '#e6e0d0', 0, 1.1, 0, 0, 0, 0, 1, 0.8, 1);
        a.g(S(0.3, 10, 8), '#d9a0ff', 0, 1.62, 0);
        for (j = 0; j < 4; j++) { var an = j * HALF + 0.78; a.seg(0.07, 0.05, 5, ST, Math.cos(an) * 0.62, 1.1, Math.sin(an) * 0.5, Math.cos(an) * 0.4, 2.0, Math.sin(an) * 0.4); }
        a(T(0.5, 0.07, 6, 16), '#7a5aa8', 0, 2.02, 0, HALF);
        a.g(T(0.5, 0.03, 4, 16), '#f0d8ff', 0, 2.1, 0, HALF);
      } else {
        wag(2.0);
        a(B(0.9, 0.6, 1.0), '#e6e0d0', -0.45, 1.32, 0);
        a(B(0.92, 0.16, 0.3), '#3f8a5a', -0.45, 1.34, 0.4);
        a.seg(0.11, 0.09, 7, Y, 0.3, 1.0, 0, 0.55, 1.9, 0);
        a.seg(0.09, 0.07, 7, Y, 0.55, 1.9, 0, 1.35, 1.55, 0);
        a(S(0.13, 7, 5), ST, 0.55, 1.9, 0);
        for (s = -1; s <= 1; s += 2) a.seg(0.05, 0.03, 5, MT, 1.35, 1.55, 0, 1.5, 1.25, s * 0.14);
        a.g(S(0.09, 6, 4), '#8aff9a', 1.5, 1.2, 0);
        a(C(0.16, 0.16, 0.7, 8), '#4aa8ff', 0.15, 1.15, 0.36, 0, 0, HALF);
        a(C(0.16, 0.16, 0.7, 8), '#e2503a', 0.15, 1.15, -0.36, 0, 0, HALF);
      }
    });
  },
  wreckM: function () {
    var M = Models, B = M.B, C = M.C, D = M.DARK, HALF = Math.PI / 2, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), s;
      for (s = -1; s <= 1; s += 2) { a(C(0.3, 0.3, 0.28, 8), D, -0.75, 0.28, s * 0.66, HALF); a(C(0.3, 0.3, 0.28, 8), D, s > 0 ? 0.75 : 0, 0.26, s * 0.66, HALF); }
      a(B(2.1, 0.26, 1.1), '#1e2124', 0, 0.45, 0, 0, 0, 0.06);
      a(B(1.9, 0.5, 1.2), '#34383c', -0.05, 0.8, 0, 0.1, 0.05, 0.08);
      a(B(1.0, 0.45, 1.0), '#2a2d30', -0.35, 1.2, 0.05, 0.25, 0.2, -0.15);
      a(B(0.9, 0.08, 0.7), '#4a5056', 0.7, 1.05, -0.2, 0.6, 0.4, 0.5);
      a.g(B(0.18, 0.06, 0.18), '#ff7a2a', 0.2, 1.08, 0.3);
      a.g(B(0.14, 0.06, 0.14), '#ffb03a', -0.6, 1.45, -0.2);
    });
  },
  KROAD: { spring: ['#76736a', '#565452'], summer: ['#bf9670', '#977050'], autumn: ['#94683e', '#6e4c2e'], winter: ['#b9b6b8', '#8f847e'] },
  konSync: function (V) {
    var S = Forest.kon, K = Forest.K.convoy, R0 = Forest.konRoad, W = Forest.wrecks, t = Game.time, i, c, q;
    if (R0 && this.roadId !== R0.id) {
      if (this.road) { V.scene.remove(this.road); this.road.geometry.dispose(); }
      else this.roadMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, depthWrite: false, transparent: true });
      var g = new THREE.RingGeometry(R0.R - K.road, R0.R + K.road, 96, 12).rotateX(-Math.PI / 2), P = g.attributes.position, col = new Float32Array(P.count * 4), cw = {}, bk, kc;
      for (var j = 0; j < P.count; j++) {
        var rr = Math.sqrt(P.getX(j) * P.getX(j) + P.getZ(j) * P.getZ(j)) - R0.R, rut = Math.abs(Math.abs(rr) - 26) < 8 ? 1 : 0;
        Forest.bioAt(R0.x + P.getX(j), R0.y + P.getZ(j), cw);
        for (bk in cw) if (cw[bk] > 0) { kc = Models.color((this.KROAD[bk] || [K.cRoad, '#55462f'])[rut]); col[j * 4] += kc.r * cw[bk]; col[j * 4 + 1] += kc.g * cw[bk]; col[j * 4 + 2] += kc.b * cw[bk]; }
        col[j * 4 + 3] = U.clamp((K.road - Math.abs(rr)) / 18, 0, 1);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 4));
      this.road = new THREE.Mesh(g, this.roadMat);
      this.road.position.set(R0.x, 0.32, R0.y);
      this.road.receiveShadow = true; this.road.renderOrder = 0.5;
      V.scene.add(this.road);
      this.roadId = R0.id;
    }
    if (this.road) { this.road.visible = !!R0; this.roadMat.color.copy(V.ground.material.color); }
    if (!this.kb) return;
    var WH = this.cW || (this.cW = Models.color('#ffffff'));
    for (i = 0; i < W.length; i++) {
      var w = W[i], sink = w.life < 1 ? (1 - w.life) * w.r * 0.7 : 0;
      q = this.kw.putR(w.x, -sink, w.y, 0.06 * Math.sin(w.i * 2.1 + 1), -w.a, 0.08, w.r);
      this.kw.tint(q, WH, 1);
    }
    var G = Forest.wag;
    if (G && World.forest) {
      q = this.kb[1].putR(G.x, 0, G.y, 0, -G.a, 0, G.r); this.kb[1].tint(q, WH, 1);
      var p = Game.player, bx = G.x + Math.cos(G.a) * G.r * 1.1, by = G.y + Math.sin(G.a) * G.r * 1.1;
      q = V.lines.line(bx, by, p.x - Math.cos(G.a) * p.r * 0.8, p.y - Math.sin(G.a) * p.r * 0.8, 2.5, 9);
      V.lines.strip(q, this.cTow || (this.cTow = Models.color('#9aa3ab')), G.r, 0, 0, 0.55);
    }
    if (!S) return;
    var e = S.e, GD = this.cGd || (this.cGd = Models.color('#ffd27d')), VI = this.cVi || (this.cVi = Models.color(K.cs)), GR = this.cGr || (this.cGr = Models.color(K.cf)), RD = this.cRd || (this.cRd = Models.color(K.c));
    for (i = 0; i < 4; i++) {
      c = S.cars[i];
      if (c.dead) continue;
      var bat = this.kb[c.i], fl = c.e && c.e.flash > 0, bob = e.state === 'fight' ? Math.abs(Math.sin(t * 9 + i * 1.7)) * c.r * 0.03 : 0;
      q = bat.putR(c.x, bob, c.y, 0, -c.a, 0, c.r);
      bat.tint(q, WH, fl ? 6 : 1);
      if (c.sh && this.dome) { var R = c.r * 1.75; q = this.dome.put(c.x, 0, c.y, 0, R, R * 0.7, R); if (q >= 0) this.dome.tint(q, VI, 0.9 + 0.3 * Math.sin(t * 4 + i)); }
      if (S.open > 0) V.halo(c.x, c.r * 1.2, c.y, c.r * (1.15 + 0.2 * Math.sin(t * 12)), GD, 0.6);
    }
    if (S.fix) {
      var fc = S.cars[3], tg = S.fix, hx = fc.x + Math.cos(fc.a) * fc.r * 1.5, hy = fc.y + Math.sin(fc.a) * fc.r * 1.5;
      q = V.strips.putSeg(hx, fc.r * 1.2, hy, tg.x, tg.r * 1.1, tg.y, 5);
      V.strips.strip(q, GR, U.dist(hx, hy, tg.x, tg.y), 0, 1, 0.7 + 0.25 * Math.sin(t * 20));
      V.halo(tg.x, tg.r * 1.1, tg.y, tg.r * 0.8, GR, 0.45);
    }
    if (e.m && e.m.act === 1) V.halo(e.x + Math.cos(e.ang) * e.r * 1.4, e.r * 0.8, e.y + Math.sin(e.ang) * e.r * 1.4, e.r * 0.8, RD, 0.5 + 0.4 * Math.sin(t * 30));
  },
  konBar: function (ctx, e, s, V) {
    var c = e.kon, K = Forest.K.convoy;
    if (!c || c.dead || e.dead) return;
    V.toScreen(c.x, c.y, c.r * 2.4 + 6, s);
    var w = Math.max(26, c.r * 2 * V.ppu);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(s.x - w / 2, s.y - 4, w, 5);
    ctx.fillStyle = [K.cy, K.c, K.cs, K.cf][c.i]; ctx.fillRect(s.x - w / 2, s.y - 4, w * c.f, 5);
  },
  slM: function (bd) {
    var M = Models, B = M.B, C = M.C, S = M.S, T = M.T, D = '#2b2f36', MT = M.METAL, ST = M.STEEL, self = this;
    var b = bd.body, LG = '#c9d2d8', bl = '#2f8fd8', Y = '#ffd23a';
    var main = M.build(function (raw) {
      var a = self.kit(raw), i, s;
      for (s = -1; s <= 1; s += 2) {
        a(B(1.15, 0.34, 0.72), D, 0, 0.17, s * 1.25);
        a(B(0.8, 1.9, 0.56), b, 0, 1.2, s * 1.25);
        a(B(0.84, 0.5, 0.6), LG, 0, 1.55, s * 1.25);
        a(B(0.94, 0.16, 0.7), M.shade(b, 0.75), 0, 2.2, s * 1.25);
        a(B(0.84, 0.12, 0.6), bl, 0, 0.75, s * 1.25);
        a(B(0.5, 0.36, 0.5), M.shade(b, 1.15), 0, 2.44, s * 1.25);
        a.g(S(0.12, 7, 5), '#ff4a3a', 0, 2.7, s * 1.25);
        a.g(B(0.04, 0.16, 0.34), '#8fe8ff', 0.42, 1.95, s * 1.25);
        a(T(0.24, 0.05, 5, 14), Y, 0.46, 1.2, s * 1.25, 0, Math.PI / 2, 0);
        a.seg(0.22, 0.22, 10, bl, 0, 0.62, s * 1.5, 0.15, 0.7, s * 2.05);
        a.seg(0.2, 0.26, 10, bl, 0.15, 0.7, s * 2.05, 0.85, 0.62, s * 2.1);
        a(T(0.26, 0.05, 5, 12), Y, 0.85, 0.62, s * 2.1, 0, Math.PI / 2, 0);
        for (i = -1; i <= 1; i += 2) {
          a.seg(0.13, 0.1, 7, ST, i * 0.35, 0.4, s * 1.45, i * 0.95, 0.75, s * 1.8);
          a.seg(0.1, 0.08, 7, ST, i * 0.95, 0.75, s * 1.8, i * 1.15, 0.02, s * 1.95);
          a(C(0.2, 0.24, 0.1, 8), D, i * 1.15, 0.05, s * 1.95);
        }
      }
      a(B(0.5, 0.3, 2.3), M.shade(b, 0.8), 0, 2.36, 0);
      for (i = 0; i < 12; i++) a(B(0.03, 0.14, 0.17), i % 2 ? D : Y, 0.27, 2.36, -1.0 + i * 0.18);
      for (s = -1; s <= 1; s += 2) a.seg(0.035, 0.035, 5, D, 0.1, 2.3, s * 0.6, 0.1, 1.0, s * 0.6);
      a(C(0.34, 0.38, 0.9, 10), D, -0.15, 0.62, 0, Math.PI / 2);
      a.g(S(0.26, 10, 8), '#ff8a3a', -0.05, 0.62, 0);
      a(B(0.7, 0.12, 2.0), D, -0.1, 0.06, 0);
    });
    var sh = M.build(function (raw) {
      var a = self.kit(raw), i;
      a(B(0.2, 1.3, 1.9), bl, 0, 0.65, 0);
      for (i = -2; i <= 2; i++) a(B(0.26, 1.26, 0.08), M.shade(bl, 0.7), 0.02, 0.65, i * 0.42);
      a(B(0.27, 0.1, 1.9), Y, 0.02, 0.07, 0);
      a(B(0.27, 0.1, 1.9), M.shade(bl, 0.7), 0.02, 0.7, 0);
      a.g(B(0.04, 0.9, 0.06), '#8fe8ff', 0.13, 0.7, -0.62); a.g(B(0.04, 0.9, 0.06), '#8fe8ff', 0.13, 0.7, 0.62);
    });
    return { main: main, spin: { geo: sh.geo, glow: sh.glow, at: [0.1, 0.05, 0], axis: 'lift' }, fit: 3, thumb: null };
  },
  slFx: function (V, e, c, g, ms, dt) {
    var m = e.m || {}, open = e.openT > 0 && e.openW === 'shield', lift = open ? 1 : (m.lift || 0);
    c.sl = (c.sl || 0) + (lift - (c.sl || 0)) * Math.min(1, dt * (lift > (c.sl || 0) ? 6 : 14));
    if (c.spin) { c.spin.rotation.set(0, 0, 0); c.spin.position.y = 0.05 + 1.05 * c.sl; }
    if (c.sl > 0.2) {
      var ca = Math.cos(e.ang), sa = Math.sin(e.ang), col = V.markCol('#ff8a3a');
      V.halo(e.x - ca * ms * 0.05, ms * 0.62, e.y - sa * ms * 0.05, ms * (0.5 + 0.2 * Math.sin(Game.time * 12)), col, 0.5 * c.sl);
    }
  },
  surfG: function () {
    var N = 34, r = World.rng(15, 7), P = [], C = [], g = new THREE.BufferGeometry(), i, j, k;
    var Q = [[-1.5, 0], [-0.85, 0.2], [-0.35, 0.56], [0.02, 0.9], [0.38, 1], [0.66, 0.8], [0.44, 0.52], [0.38, 0.2], [0.86, 0]];
    var H = ['#4fb2de', '#3f9fd6', '#5fc0ea', '#f2fdff', '#ffffff', '#2b7db6', '#3691cc', '#dff7ff'].map(function (h) { return Models.color(h); }), V = [];
    for (i = 0; i <= N; i++) {
      var u = i / N * 2 - 1, t = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.8), hj = 0.88 + 0.24 * r(), row = [];
      for (j = 0; j < Q.length; j++) { k = j > 1 && j < 7 ? (r() - 0.5) * 0.14 : (r() - 0.5) * 0.2; row.push([u / 2 + (r() - 0.5) * 0.4 / N * t, Q[j][1] * t * hj, (Q[j][0] + k) * (0.25 + 0.75 * t) + 0.45 * (1 - u * u) - 0.2]); }
      V.push(row);
    }
    var tri = function (a, b, c, h, s) { [a, b, c].forEach(function (v) { P.push(v[0], v[1], v[2]); C.push(Math.min(1, h.r * s), Math.min(1, h.g * s), Math.min(1, h.b * s)); }); };
    for (i = 0; i < N; i++) for (j = 0; j < Q.length - 1; j++) {
      var a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1], h = H[j], s = 0.94 + 0.12 * r();
      if (j === 2 && r() < 0.34) h = H[3]; else if (j === 3 && r() < 0.2) h = H[2]; else if (j === 0 && r() < 0.3) h = H[7];
      tri(a, c, b, h, s); tri(a, d, c, h, s);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
    g.computeVertexNormals();
    return g;
  },
  raftG: function () {
    return Models.build(function (a) {
      for (var i = 0; i < 8; i++) a(new THREE.TorusGeometry(0.98, 0.27, 5, 3, Math.PI / 4), i % 2 ? '#f4efe4' : '#ff7a2e', 0, 0.1, 0, Math.PI / 2, 0, i * Math.PI / 4);
      for (i = -1; i < 2; i++) a(new THREE.BoxGeometry(1.75 - Math.abs(i) * 0.25, 0.12, 0.46), i ? '#8a5f34' : '#9d7040', 0, 0.2, i * 0.5);
    }).geo;
  },
  slSync: function (V) {
    var S = Forest.sl, K = Forest.K.sluice, i, q, k;
    if (S && this.flood) {
      var e = Forest.slK(S), C = S.C, FL = this.flood;
      var cs = this.cFl || (this.cFl = [Models.color('#b39a62'), Models.color('#3fb3ad'), Models.color('#c9b07e'), Models.color('#a89262'), Models.color('#7fe0ff')]);
      if (this.cFk !== S && C.length) { this.cFk = S; cs[0] = Models.color(Forest.tone(C[0].x, C[0].y, 'shore').h); cs[1] = Models.color(Forest.tone(C[0].x, C[0].y, 'water').h); cs[2] = cs[0].clone().multiplyScalar(1.15); cs[3] = cs[0].clone().multiplyScalar(1.03); }
      if (e.f > 0 || e.w > 0) for (i = 0; i < C.length; i++) {
        q = C[i]; var R = q.r * (q.own ? e.w : 1) + K.pad * e.f;
        if (R < 2) continue;
        k = FL.put(q.x, 0.3, q.y, 0, R + 16, 1, R + 16); FL.tint(k, cs[0], 1);
        k = FL.put(q.x, 0.6, q.y, 0, R, 1, R); FL.tint(k, S.ph === 'up' ? cs[4] : cs[1], S.ph === 'up' ? 0.75 : 1);
      }
      if (e.s > 0) for (i = 0; i < C.length; i++) {
        q = C[i];
        k = FL.put(q.x, 0.76, q.y, 0, (q.r + 7) * e.s, 1, (q.r + 7) * e.s); FL.tint(k, cs[2], 1);
        k = FL.put(q.x, 0.8, q.y, 0, q.r * e.s * 0.55, 1, q.r * e.s * 0.55); FL.tint(k, cs[3], 1);
      }
    }
    var W = Forest.waves, Jt = Forest.jets;
    if (W.length) {
      var sf = V.markCol('#e2f8ff'), sg = V.markCol('#bfeeff'), sw = this.cW || (this.cW = Models.color('#ffffff'));
      for (i = 0; i < W.length; i++) {
        var w = W[i];
        if (w.pre > 0) continue;
        var ca = Math.cos(w.a), sa = Math.sin(w.a), cx = w.x + ca * w.d, cy = w.y + sa * w.d, hx = -sa * w.half, hy = ca * w.half, fade = Math.min(1, (w.len - w.d) / 120, 0.25 + w.d / 90), tl = Math.min(w.band * 3, w.d + 10);
        k = V.shadows.put(cx, 0.9, cy, w.a + Math.PI / 2, w.half * 1.02, 1, w.band * 1.25); if (k >= 0) V.shadows.disc(k, null, 0, 1, 1, 0.34 * fade);
        k = V.lines.line(cx - ca * tl * 0.5 - hx, cy - sa * tl * 0.5 - hy, cx - ca * tl * 0.5 + hx, cy - sa * tl * 0.5 + hy, tl, 1.8); V.lines.strip(k, sg, w.half * 2, -w.half * 0.7, 2, 0.34 * fade);
        k = V.lines.line(cx + ca * w.band * 0.5 - hx, cy + sa * w.band * 0.5 - hy, cx + ca * w.band * 0.5 + hx, cy + sa * w.band * 0.5 + hy, w.band * 0.9, 1.9); V.lines.strip(k, sf, w.half * 2, -w.half * 0.7, 2, 0.5 * fade);
        k = this.surf.put(cx, 0.5, cy, w.a - Math.PI / 2, w.half * 2.04, (w.own ? 30 : 42) * fade * (1 + 0.07 * Math.sin(Game.time * 9 + i)), w.band * 0.62); if (k >= 0) this.surf.tint(k, sw, 1);
        if (fade > 0.6 && Math.random() < 0.7) { q = U.rand(-0.8, 0.8); FX.spray(cx + hx * q + ca * w.band * 0.5, cy + hy * q + sa * w.band * 0.5, w.a + U.rand(-0.7, 0.7), 1, '#e8fbff', 130); }
      }
    }
    if (Jt.length) {
      var jc = V.markCol('#9fe0ff'), jw = V.markCol('#ffffff'), Kj = K.jet;
      for (i = 0; i < Jt.length; i++) {
        var j = Jt[i], c = Math.cos(j.a), s = Math.sin(j.a), x1 = j.x + c * j.L, y1 = j.y + s * j.L;
        var jf = j.L < Kj.len - 4 ? -18 : -Math.min(j.L * 0.4, 170);
        k = V.lines.line(j.x, j.y, x1, y1, Kj.w * 1.5, 1.6); V.lines.strip(k, jc, j.L, jf, 2, 0.32);
        k = V.lines.line(j.x, j.y, x1, y1, Kj.w * 0.95, 1.7); V.lines.strip(k, jc, j.L, jf, 1, 0.5);
        k = V.strips.putSeg(j.x, 24, j.y, x1, 4, y1, Kj.w * 0.5); V.strips.strip(k, jw, j.L, jf, 1, 0.75);
        k = V.rings.put(x1, 1.9, y1, 0, Kj.w * 0.6, 1, Kj.w * 0.6); V.rings.disc(k, jw, 0, 1.2, 1, jf < -20 ? 0.12 : 0.4);
        if (Math.random() < 0.5) FX.spray(x1, y1, j.a + Math.PI + U.rand(-0.8, 0.8), 1, '#e8fbff', 160);
      }
    }
  },
  logFx: function (V) {
    var L = Forest.logs, R = Forest.rolls, K = Forest.K.barricade, W = this.cW || (this.cW = Models.color('#ffffff')), i, q;
    for (i = 0; i < L.length; i++) {
      var g = L[i], c = Math.cos(g.a), s = Math.sin(g.a);
      if (g.dam) {
        var dk = g.t > 0 ? 1 - g.t / g.T : 1, dy = g.d * 0.5 - (g.t > 0 ? (1 - dk) * g.d * 1.1 : Math.max(0, 1 - g.life / 0.6) * g.d);
        if (g.t > 0) { q = V.shadows.put(g.x0 + c * g.len / 2, 0.9, g.y0 + s * g.len / 2, g.a, g.len / 2, 1, g.d * 0.7); if (q >= 0) V.shadows.disc(q, null, 0, 1.3, 1, 0.2 + 0.3 * dk); }
        if (dy > -g.d * 0.45) { q = this.broll.putSeg(g.x0, dy, g.y0, g.x0 + c * g.len, dy, g.y0 + s * g.len, g.d, g.d); if (q >= 0) this.broll.tint(q, W, 1); }
        continue;
      }
      this.blog = this.blogs[Forest.bioPick(g.x0, g.y0)];
      if (g.t > 0) {
        var k = 1 - g.t / g.T, hl = g.len * (0.5 + 0.5 * k) / 2;
        q = V.shadows.put(g.x0 + c * hl, 0.9, g.y0 + s * hl, g.a, hl, 1, K.w * 0.55);
        if (q >= 0) V.shadows.disc(q, null, 0, 1.3, 1, 0.2 + 0.4 * k);
        if (g.tree) continue;
        var H = g.len * Math.min(1, k * 1.6), lean = 0.06 * k;
        q = this.blog.putSeg(g.x0, 0, g.y0, g.x0 + c * H * lean + 0.01, H, g.y0 + s * H * lean, g.d, g.d);
        if (q >= 0) this.blog.tint(q, W, 1);
        continue;
      }
      var an = (1 - g.f * g.f) * 1.5, hx = Math.cos(an) * g.len, hy = Math.sin(an) * g.len, sink = g.own && g.f >= 1 ? Math.max(0, 1 - g.life / 0.6) * g.d : 0;
      var y0 = g.d * 0.45 - sink;
      q = this.blog.putSeg(g.x0, y0, g.y0, g.x0 + c * hx, y0 + hy, g.y0 + s * hx, g.d, g.d);
      if (q >= 0) this.blog.tint(q, W, 1);
    }
    for (i = 0; i < R.length; i++) {
      var o = R[i], sp = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1, rl = o.L || K.rollL, px = -o.vy / sp * rl / 2, py = o.vx / sp * rl / 2;
      q = this.broll.putSeg(o.x + px, K.rollR, o.y + py, o.x - px, K.rollR, o.y - py, K.rollR * 2, K.rollR * 2);
      if (q >= 0) this.broll.tint(q, W, 1);
      q = V.shadows.put(o.x, 0.8, o.y, Math.atan2(o.vy, o.vx), K.rollR * 1.3, 1, rl * 0.55);
      if (q >= 0) V.shadows.disc(q, null, 0, 1.2, 1, 0.35);
    }
  },

  bagM: function () {
    var M = Models, C = M.C, HALF = Math.PI / 2, COL = ['#b9a06a', '#a89058', '#c4ad78', '#9e8752'];
    return M.build(function (a) {
      a(M.B(1.02, 0.06, 0.98), '#7a6a44', 0, 0.03, 0);
      for (var l = 0; l < 2; l++) for (var z = -1; z <= 1; z += 2) for (var i = 0; i < 3; i++) {
        var x = (i - 1) * 0.34 + (l ? 0.17 * z : 0);
        if (Math.abs(x) > 0.5) continue;
        a(C(0.5, 0.5, 1, 6), COL[(i + l * 2 + (z > 0 ? 1 : 0)) % 4], x, 0.22 + l * 0.38, z * 0.23, 0, 0, HALF, 0.42, 0.32, 0.48);
      }
    }).geo;
  },
  towerM: function () {
    var M = Models, B = M.B, K = M.K, ST = '#566a7c', DK = '#3b424a', self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), s, t;
      for (s = -1; s <= 1; s += 2) for (t = -1; t <= 1; t += 2) a.seg(0.05, 0.04, 4, DK, s * 0.42, 0, t * 0.42, s * 0.34, 1.6, t * 0.34);
      for (s = -1; s <= 1; s += 2) { a(B(0.04, 0.04, 0.9), ST, s * 0.38, 0.8, 0, 0.9, 0, 0); a(B(0.9, 0.04, 0.04), ST, 0, 0.8, s * 0.38, 0, 0, 0.9); }
      a(B(1.0, 0.08, 1.0), DK, 0, 1.62, 0);
      for (s = -1; s <= 1; s += 2) { a(B(1.0, 0.3, 0.04), ST, 0, 1.8, s * 0.48); a(B(0.04, 0.3, 1.0), ST, s * 0.48, 1.8, 0); }
      a(B(1.02, 0.06, 0.05), '#ff8a3a', 0, 1.92, 0.49); a(B(1.02, 0.06, 0.05), '#ff8a3a', 0, 1.92, -0.49);
      for (s = -1; s <= 1; s += 2) for (t = -1; t <= 1; t += 2) a(B(0.04, 0.45, 0.04), DK, s * 0.45, 2.12, t * 0.45);
      a(K(0.82, 0.3, 4), '#4b5563', 0, 2.48, 0, 0, Math.PI / 4, 0);
      a(B(0.18, 0.14, 0.2), DK, 0.42, 2.12, 0);
      a.g(B(0.04, 0.1, 0.14), '#ffe2a8', 0.52, 2.12, 0);
      a.g(B(0.12, 0.12, 0.12), '#ffb050', -0.3, 2.28, -0.3);
    });
  },
  ammoM: function () {
    var M = Models, B = M.B;
    return M.build(function (a) {
      a(B(0.48, 0.42, 0.95), '#5f6b4a', -0.25, 0.21, 0); a(B(0.48, 0.42, 0.95), '#6e7a55', 0.25, 0.21, 0);
      a(B(0.46, 0.36, 0.86), '#66724f', -0.2, 0.6, 0.02, 0, 0.12, 0);
      a(B(0.49, 0.05, 0.96), '#ff8a3a', -0.25, 0.3, 0); a(B(0.49, 0.05, 0.96), '#ff8a3a', 0.25, 0.3, 0);
      a(B(0.12, 0.02, 0.3), '#2e3326', 0.25, 0.43, 0); a(B(0.12, 0.02, 0.3), '#2e3326', -0.2, 0.79, 0.02);
    }).geo;
  },
  labM: function () {
    var M = Models, B = M.B, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(B(1.04, 0.06, 0.96), '#9aa4ab', 0, 0.03, 0);
      a(B(1, 0.46, 0.9), '#e9edf0', 0, 0.29, 0);
      a(B(0.96, 0.06, 0.84), '#f6f8f9', 0, 0.55, 0);
      a(B(0.78, 0.1, 0.92), '#2a3238', 0, 0.36, 0);
      a(B(0.02, 0.34, 0.26), '#c9d2d8', 0.505, 0.24, 0);
      a.g(B(1.01, 0.035, 0.91), '#3ff2dc', 0, 0.12, 0);
      a.g(B(0.03, 0.03, 0.2), '#3ff2dc', 0.51, 0.44, 0);
      a(C(0.07, 0.08, 0.08, 6), '#c9d2d8', -0.3, 0.62, 0.15); a(C(0.07, 0.08, 0.08, 6), '#c9d2d8', 0.25, 0.62, -0.18);
      a(B(0.2, 0.05, 0.16), '#b8c2c8', 0.05, 0.6, 0.18);
    });
  },
  podM: function () {
    var M = Models, B = M.B, C = M.C, S = M.S, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(C(0.5, 0.52, 0.1, 10), '#9aa4ab', 0, 0.05, 0);
      a(C(0.42, 0.42, 0.62, 10), '#e3e8eb', 0, 0.41, 0);
      a(S(0.42, 10, 4), '#f2f4f5', 0, 0.72, 0, 0, 0, 0, 1, 0.45, 1);
      a.g(C(0.435, 0.435, 0.05, 10), '#3ff2dc', 0, 0.52, 0);
      a(B(0.36, 0.1, 0.1), '#c9d2d8', 0.5, 0.2, 0);
    });
  },
  dishM: function () {
    var M = Models, B = M.B, C = M.C, K = M.K, S = M.S, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(B(0.72, 0.36, 0.72), '#e3e8eb', 0, 0.18, 0);
      a(B(0.5, 0.06, 0.5), '#9aa4ab', 0, 0.39, 0);
      a(C(0.06, 0.07, 0.5, 6), '#c9d2d8', 0, 0.64, 0);
      a(K(0.5, 0.2, 10), '#f2f4f5', 0.05, 0.92, 0, 0, 0, Math.PI + 0.45);
      a.seg(0.02, 0.02, 4, '#6e7f8f', 0.05, 0.92, 0, -0.18, 1.2, 0);
      a.g(S(0.06, 5, 4), '#3ff2dc', -0.18, 1.22, 0);
    });
  },
  lampOM: function () {
    var M = Models, B = M.B, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(B(6, 2, 6), '#3b424a', 0, 1, 0);
      a(C(1, 1.3, 34, 5), '#566a7c', 0, 18, 0);
      a(B(6, 4, 6), '#3b424a', 0, 37, 0);
      a.g(B(4.4, 2.6, 4.4), '#ffb050', 0, 35, 0);
    });
  },
  lampTM: function () {
    var M = Models, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(C(2.4, 3, 20, 8), '#e9edf0', 0, 10, 0);
      a.g(C(2.6, 2.6, 3, 8), '#3ff2dc', 0, 17, 0);
      a(C(2, 2.5, 2, 8), '#c9d2d8', 0, 21, 0);
    });
  },
  baseProp: function (w) {
    var cx = w.x + w.w / 2, cy = w.y + w.h / 2, L = Math.max(w.w, w.h), white = Models.color('#ffffff');
    if (w.kind === 'bag' || w.kind === 'lab' || w.kind === 'ammo') return { k: 'f_' + w.kind, x: cx, y: cy, a: w.a, s: L, sq: Math.min(w.w, w.h), c: white, wl: w };
    return { k: 'f_' + w.kind, x: cx, y: cy, a: w.a, s: w.w, c: white, wl: w };
  },
  baseFx: function (V, cx, cy, dark) {
    var K = Forest.K.base, t = Game.time || 0, L = World.camps, i, j;
    var co = this._bco || (this._bco = Models.color(K.co)), ct = this._bct || (this._bct = Models.color(K.ct));
    for (i = 0; i < L.length; i++) {
      var c = L[i], o = c.bs;
      if (!o || Math.abs(o.x - cx) > 950 || Math.abs(o.y - cy) > 850) continue;
      var lab = o.fb === 2, col = lab ? ct : co;
      for (j = 0; j < o.lights.length; j++) {
        var l = o.lights[j], fl = lab ? 0.75 + 0.25 * Math.sin(t * 2 + l.ph) : (c.st === 2 ? ((t * 2 + l.ph) % 1 < 0.5 ? 1 : 0.3) : 0.9 + 0.1 * Math.sin(t * 9 + l.ph * 3));
        V.halo(l.x, l.h, l.y, (l.post ? 15 : 24) + dark * 14, col, (0.22 + dark * 0.6) * fl);
        if (dark > 0.3) { var k = V.glows.put(l.x, 1.1, l.y, 0, l.post ? 38 : 56, 1, l.post ? 38 : 56); V.glows.disc(k, col, 0, 1.6, 1, (dark - 0.3) * 0.55 * fl); }
      }
    }
  },
  batches: function (V, add) {
    this.bioU();
    this.springU(); this.alU();
    var tm = this.trunkMat(), i, B = View3D.Batch, self = this;
    var mk = function (k, geo, mat, max, cast) { var b = add(new B(geo, mat, max, true)); b.mesh.castShadow = !!cast; b.mesh.receiveShadow = true; V.props[k] = b; return b; };
    this.bioBatches(V, add, mk);
    var mt = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), 'thing');
    var sh = mk('f_shade', this.shadow(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 600, true);
    mk('f_stone', this.stone(), mt, 260, true);
    mk('f_log', this.log(), mt, 200, true);
    mk('f_stump', this.stump(), mt, 60, true);
    var BM = { f_bag: [this.bagM(), 220, 1], f_tower: [this.towerM(), 16, 1], f_ammo: [this.ammoM(), 16, 1], f_lab: [this.labM(), 40, 1], f_pod: [this.podM(), 20, 1], f_dish: [this.dishM(), 20, 1], f_lampO: [this.lampOM(), 80, 0], f_lampT: [this.lampTM(), 160, 0] };
    for (var bk in BM) { var bm = BM[bk][0], geo = bm.geo || bm, bb = mk(bk, geo, mt, BM[bk][1], BM[bk][2]); if (bm.glow) add(new B(bm.glow, V.matGlow, BM[bk][1], false, bb)); }
    var road = mk('f_road', new THREE.PlaneGeometry(1, 1, 4, 1).rotateX(-Math.PI / 2), this.bioMat(new THREE.MeshLambertMaterial({ map: this.roadTex(), depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 'road'), 700, false);
    road.mesh.renderOrder = 0.5;
    var leaf = this.matLeaf = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 'thing');
    var NB = this.NB = {}, nk = function (k, geo, mat, max, cast) { var nb = add(new B(geo, mat, max, true)); nb.mesh.castShadow = !!cast; nb.mesh.receiveShadow = true; NB[k] = nb; };
    var low = this.matLow = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), 'thing');
    for (i = 0; i < 3; i++) nk('f_trunk' + i, this.trunk(i), tm, 120, false);
    nk('f_fir', this.fir(), low, 400, true);
    nk('f_bush', this.bush(), low, 600, false);
    nk('f_shroom', this.shroom(), V.matTint, 900, false);
    nk('f_amanita', this.amanita(), low, 300, false);
    nk('f_pebble', this.stone(), low, 500, false);
    nk('f_fern', this.fern(), leaf, 1400, false);
    nk('f_grass', this.grass(), leaf, 3000, false);
    nk('f_flower', this.flower(), leaf, 1200, false);
    nk('f_twig', this.twig(), low, 400, false);
    nk('f_reed', this.reed(), leaf, 500, false);
    this.bioLow(nk);
    var ho = this.hollow(), pu = this.puff();
    this.crate = add(new B(ho.geo, this.bioMat(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'thing'), 80, true)); this.crate.mesh.castShadow = true;
    add(new B(ho.glow, V.matGlow, 80, false, this.crate));
    this.barrel = add(new B(pu.geo, V.matLit, 120, true)); this.barrel.mesh.castShadow = true;
    add(new B(pu.glow, V.matGlow, 120, false, this.barrel));
    var wg = new THREE.BoxGeometry(1, 1, 1); wg.translate(0, 0.5, 0);
    this.wire = add(new B(wg, new THREE.MeshBasicMaterial({ color: 0x1c2a24, transparent: true, opacity: 0.5, depthWrite: false }), 48, false));
    this.wire.mesh.renderOrder = 2;
    var pm = this.parcelM();
    this.bpk = add(new B(pm.geo, V.matLit, 16, true)); this.bpk.mesh.castShadow = true; this.bpk.mesh.renderOrder = 2;
    var tm6 = this.turM();
    this.tur = add(new B(tm6.geo, V.matLit, 16, true)); this.tur.mesh.castShadow = true; this.tur.mesh.renderOrder = 2;
    if (tm6.glow) add(new B(tm6.glow, V.matGlow, 16, false, this.tur)).mesh.renderOrder = 2;
    this.blogs = {}; for (var bl in Forest.FELL) { this.blogs[bl] = add(new B(this.fallen(Forest.FELL[bl]), V.matTint, 24, true)); this.blogs[bl].mesh.castShadow = true; }
    this.broll = add(new B(this.rollG(), V.matTint, 24, true)); this.broll.mesh.castShadow = true;
    var dg = new THREE.SphereGeometry(1, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    this.dome = add(new B(dg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false }), 9, true));
    this.dome.mesh.renderOrder = 3;
    this.kb = []; this.road = null; this.roadId = 0; this.tpBatches(V, add); this.mnBatches(V, add); this.skBatches(V, add); this.hyBatches(V, add); this.alBatches(V);
    for (i = 0; i < 4; i++) { var km = this.konM(i), kb = add(new B(km.geo, V.matLit, 4, true)); kb.mesh.castShadow = true; kb.mesh.renderOrder = 2; if (km.glow) add(new B(km.glow, V.matGlow, 4, false, kb)).mesh.renderOrder = 2; this.kb.push(kb); }
    var wm = this.wreckM();
    this.kw = add(new B(wm.geo, V.matLit, 6, true)); this.kw.mesh.castShadow = true;
    if (wm.glow) add(new B(wm.glow, V.matGlow, 6, false, this.kw));
    this.surf = add(new B(this.surfG(), V.matLit, 8, true)); this.surf.mesh.renderOrder = 2;
    this.raft = add(new B(this.raftG(), V.matLit, 24, false)); this.raft.mesh.castShadow = true;
    this.flood = add(new B(this.disc(), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), 240, true));
    this.flood.mesh.receiveShadow = true; this.flood.mesh.renderOrder = -1;
    var water = this.alWater(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, depthFunc: THREE.AlwaysDepth }));
    mk('f_shore', this.disc(), water, 900, false);
    mk('f_water', this.disc(), water, 900, false);
    var deep = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    deep.onBeforeCompile = function (s) {
      s.vertexShader = 'varying vec2 vDeep;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDeep = position.xz;');
      s.fragmentShader = 'varying vec2 vDeep;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a = 0.9 * (1.0 - smoothstep(0.2, 1.0, length(vDeep)));');
    };
    mk('f_deep', this.disc(), this.alWater(deep), 900, false);
    V.props.f_shore.mesh.renderOrder = -1.6; V.props.f_water.mesh.renderOrder = -1.4; V.props.f_deep.mesh.renderOrder = -0.5;
    this.matDay = V.matTint;
    this.matNight = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
    var c = document.createElement('canvas'), g = c.getContext('2d'), x;
    c.width = 32; c.height = 128;
    for (x = 0; x < 32; x++) {
      var k = Math.pow(Math.sin((x + 0.5) / 32 * Math.PI), 1.4), q = g.createLinearGradient(0, 0, 0, 128);
      q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.3, 'rgba(255,255,255,' + 0.7 * k + ')');
      q.addColorStop(0.85, 'rgba(255,255,255,' + k + ')'); q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q; g.fillRect(x, 0, 1, 128);
    }
    var tex = new THREE.CanvasTexture(c), pg = new THREE.PlaneGeometry(1, 1);
    this.shafts = [];
    for (i = 0; i < 6; i++) {
      var m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex, color: 0xfff4c0, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.renderOrder = 6; m.visible = false; m.frustumCulled = false;
      V.scene.add(m); this.shafts.push(m);
    }
    self.ready = true;
  },

  deco: function (cx, cy, res, r) {
    var c = World.chunk(cx, cy), b = World.block, ox = cx * b, oy = cy * b, i, j, M = Models;
    var col = function (h) { return M.color(h); };
    var tst = function (x, y, a, rad, key, k) { var q = Forest.tone(x, y, key); res.stains.push({ x: x, y: y, a: a, r: rad, c: col(q.h), alpha: q.a * (k || 1) }); };
    var has = this.kitsAt(ox, oy, b), bw = {}, iw, tq, N = res.near = [];
    for (i = 0; i < c.pools.length; i++) {
      var q = c.pools[i];
      iw = has.winter ? this.iceW(Forest.bioAt(q.x, q.y, bw).winter, q) : 0;
      var ic = '#cfe3f1', rm = has.spring ? this.rimW(Forest.bioAt(q.x, q.y, bw).spring, q) : 0;
      if (rm > iw) { iw = rm; ic = this.RIM; }
      if (has.autumn && (rm = this.peatW(Forest.bioAt(q.x, q.y, bw).autumn, q)) > iw) { iw = rm; ic = '#4a4028'; }
      var kn = has.summer ? this.canK(Forest.bioAt(q.x, q.y, bw).summer) : 0;
      if (kn && (rm = this.clayW(kn, q)) > iw) { iw = rm; ic = this.CAN.wet; }
      tq = Forest.tone(q.x, q.y, 'shore'); var sq = tq.a, sc = col(tq.h);
      if (kn) this.canyon(c, q, sq, kn, N);
      res.props.push({ k: 'f_shore', x: q.x, y: q.y, a: 0, s: q.r + sq, dy: 0.25, c: sc });
      if (iw) res.props.push({ k: 'f_ice', x: q.x, y: q.y, a: 0, s: q.r, dy: 0.475, c: col(ic) });
      res.props.push({ k: 'f_water', x: q.x, y: q.y, a: 0, s: q.r - iw, dy: 0.525, c: col(Forest.tone(q.x, q.y, 'water').h) });
      for (j = 0; j < c.wet.length; j++) {
        var q3 = c.wet[j], qd = U.dist(q.x, q.y, q3.x, q3.y), qm = Math.min(q.r, q3.r);
        if (qd < qm * 0.4 || qd > qm * 1.4 || q3.x < q.x || (q3.x === q.x && q3.y <= q.y)) continue;
        var bk = [[qm + sq, 0.25, sc], [qm, 0.475, col(ic)], [qm - iw, 0.525, col(Forest.tone(q.x, q.y, 'water').h)]];
        for (var bi = 0; bi < 3; bi++) if (iw || bi !== 1) res.props.push({ k: 'f_bank' + bi, x: (q.x + q3.x) / 2, y: (q.y + q3.y) / 2, a: Math.atan2(q3.y - q.y, q3.x - q.x), s: qd, sq: bk[bi][0] * 2, dy: bk[bi][1], c: bk[bi][2] });
      }
      if (q.r > 70) {
        var dk = Math.min(1, (q.r - 70) / 50), d0 = col(Forest.tone(q.x, q.y, 'water').h), d1 = col(Forest.tone(q.x, q.y, 'deep').h);
        res.props.push({ k: 'f_deep', x: q.x, y: q.y, a: 0, s: Math.min(q.r * 0.95, q.r - iw - 4), dy: 0.7, c: { r: U.lerp(d0.r, d1.r, dk), g: U.lerp(d0.g, d1.g, dk), b: U.lerp(d0.b, d1.b, dk) } });
      }
    }
    var wet = c.wet || c.pools, RL = this.roadOf(cx, cy), bend = [];
    for (i = 0; i < RL.length; i++) {
      var P = RL[i];
      for (j = 0; j < P.length - 1; j++) {
        var p0 = P[j], p1 = P[j + 1], mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
        if ((p0.g || p1.g) && mx > ox - 130 && mx < ox + b + 130 && my > oy - 130 && my < oy + b + 130) bend.push(p0, p1);
        if (mx < ox || mx >= ox + b || my < oy || my >= oy + b) continue;
        var rc = this.roadC(P, j, wet);
        if (!rc) continue;
        res.props.push({ k: 'f_road', x: mx, y: my, a: Math.atan2(p1.y - p0.y, p1.x - p0.x), s: U.dist(p0.x, p0.y, p1.x, p1.y), sq: 150, dy: 0.3, c: rc });
      }
    }
    var nst = 5 + Math.floor(r() * 3);
    for (i = 0; i < nst; i++) {
      var sk = r();
      tst(ox + r() * b, oy + r() * b, r() * 6.28, 50 + r() * 110, sk < 0.45 ? 'moss' : (sk < 0.75 ? 'lawn' : 'litter'));
    }
    for (i = 0; i < c.glades.length; i++) {
      var gd = c.glades[i];
      if (gd.x >= ox && gd.x < ox + b && gd.y >= oy && gd.y < oy + b) tst(gd.x, gd.y, 0, gd.r * 1.1, 'glade');
    }
    var nsh = 3 + Math.floor(r() * 3);
    for (i = 0; i < nsh; i++) tst(ox + r() * b, oy + r() * b, r() * 6.28, 120 + r() * 150, 'crown', 0.2 + r() * 0.1);
    for (i = 0; i < 2; i++) tst(ox + r() * b, oy + r() * b, 0, 70 + r() * 60, 'sunny');
    for (i = 0; i < c.walls.length; i++) {
      var w = c.walls[i];
      if (w.kind === 'trunk') {
        N.push({ k: 'f_trunk' + w.form, x: w.tx, y: w.ty, a: w.a, s: w.R, c: col(w.R > 62 ? '#e8ddd0' : '#ffffff') });
        if (w.form > 5) this.trunkGl(N[N.length - 1], w);
        if (w.form < 12) res.props.push({ k: 'f_shade', x: w.tx, y: w.ty, a: 0, s: w.R, c: col('#ffffff') });
      }
      else if (w.kind === 'stone') res.props.push({ k: 'f_stone', x: w.x + w.w / 2, y: w.y + w.h / 2, a: w.a, s: Math.max(w.w, w.h) * 1.05, c: col('#ffffff'), wl: w });
      else if (w.kind === 'log') res.props.push({ k: 'f_log', x: w.x + w.w / 2, y: w.y + w.h / 2, a: w.a, s: Math.max(w.w, w.h), c: col('#ffffff'), sq: Math.min(w.w, w.h) * 1.15, wl: w });
      else if (w.kind === 'stump') res.props.push({ k: 'f_stump', x: w.x + w.w / 2, y: w.y + w.h / 2, a: w.a, s: w.w / 2, c: col('#ffffff'), wl: w });
      else if (w.bs) res.props.push(this.baseProp(w));
    }
    if (has.winter) this.drifts(c, N);
    var bo = c.camp && c.camp.bs;
    if (bo) {
      tst(bo.x, bo.y, 0, bo.R * 1.2, bo.fb === 2 ? 'lab' : 'yard');
      for (i = 0; i < bo.lights.length; i++) { var bl = bo.lights[i]; if (bl.post) res.props.push({ k: bo.fb === 2 ? 'f_lampT' : 'f_lampO', x: bl.x, y: bl.y, a: bl.ph, s: 1, c: col('#ffffff') }); }
    }
    var NC = this.NIGHT, walls = c.walls.slice(), q2;
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) {
      if (!i && !j) continue;
      var nw = World.chunk(cx + i, cy + j).walls;
      for (q2 = 0; q2 < nw.length; q2++) { var v = nw[q2]; if (v.x < ox + b + 140 && v.x + v.w > ox - 140 && v.y < oy + b + 140 && v.y + v.h > oy - 140) walls.push(v); }
    }
    var LOW = { f_grass: 1, f_flower: 1, f_fern: 1, f_pebble: 1, f_twig: 1, f_leaf: 1, f_hoar: 1, f_clod: 1, f_paw: 1, f_sprout: 1, f_dot: 1, f_gfern: 1, f_cup: 1, f_fan: 1, f_cone: 1, f_bilb: 1, f_slab: 1, f_sage: 1, f_agav: 1, f_tumb: 1 };
    var seg = [];
    for (i = 0; i < c.paths.length; i++) for (j = 0, P = c.paths[i]; j < P.length - 1; j++) {
      var s0 = P[j], s1 = P[j + 1];
      if (Math.max(s0.x, s1.x) > ox - 130 && Math.min(s0.x, s1.x) < ox + b + 130 && Math.max(s0.y, s1.y) > oy - 130 && Math.min(s0.y, s1.y) < oy + b + 130) seg.push(s0, s1);
    }
    var free = function (x, y, pad, road) {
      if (x < ox || x >= ox + b || y < oy || y >= oy + b) return false;
      if (World.inWalls(walls, x, y, pad) || Forest.wetIn(wet, x, y, pad)) return false;
      for (var k = 0; k < seg.length; k += 2) {
        var e0 = seg[k], ex = seg[k + 1].x - e0.x, ey = seg[k + 1].y - e0.y, l2 = ex * ex + ey * ey || 1;
        var u = Math.max(0, Math.min(1, ((x - e0.x) * ex + (y - e0.y) * ey) / l2)), qx = e0.x + ex * u - x, qy = e0.y + ey * u - y;
        if (qx * qx + qy * qy < road * road) return false;
      }
      for (k = 0; k < c.crates.length; k++) if (U.dist2(x, y, c.crates[k].x, c.crates[k].y) < 32 * 32) return false;
      return x * x + y * y > 110 * 110;
    };
    var BZ = c.bases || [], BY = { f_grass: 1, f_flower: 1, f_pebble: 1, f_leaf: 1, f_hoar: 1, f_clod: 1, f_paw: 1, f_sprout: 1, f_dot: 1, f_cone: 1, f_slab: 1 };
    var only = 'mix', many = 0, kq; for (kq in has) many++;
    var add = function (k, x, y, s, hex, cn, pad, road, h, a) {
      if (many > 1 && Forest.V.kitOf(Forest.bioPick(x, y, 46)) !== only) return;
      if (BZ.length && !BY[k] && Forest.inBase(BZ, x, y, LOW[k] ? -BZ[0].R * 0.3 : 0)) return;
      if (!free(x, y, pad === undefined ? 6 : pad, road === undefined ? 60 : road)) return;
      if (bend.length && Forest.V.onBend(bend, x, y, road === undefined ? 60 : road)) { if (a === undefined) r(); return; }
      N.push({ k: k, x: x, y: y, a: a === undefined ? r() * 6.28 : a, s: s, c: col(hex), cn: cn || null, lo: LOW[k] ? N.length & 1 : 0, h: h || 0 });
    };
    for (kq in has) if (kq !== 'mix') {
      only = kq;
      this.KIT[kq]({ c: c, res: res, r: World.rng(cx * 31 + 11 + kq.length, cy * 17 - 5), ox: ox, oy: oy, b: b, add: add, col: col, free: free, wet: wet, seg: seg });
    }
    if (!has.mix) { for (i = 0; i < c.walls.length; i++) { t = c.walls[i]; if (t.kind === 'trunk') tst(t.tx, t.ty, t.a, t.R * 2.6, 'foot'); } return res; }
    only = 'mix';
    var pick = function (L) { return L[Math.floor(r() * L.length)]; };
    var GR = ['#ffffff', '#f0f8e0', '#e0f0c8', '#fff8d8'], FE = ['#ffffff', '#e8f8d0', '#d8f0b8', '#f4ffe0'], BU = ['#ffffff', '#e0f0c8', '#d0e8b0'];
    var FL = ['#ffffff', '#ffffff', '#ffe14a', '#ff9ac4', '#b99cff', '#ffd0e0'], SH = ['#ff4a2e', '#ff4a2e', '#ffb02e', '#e8c8a0'];
    var PB = ['#ffffff', '#e4e4dc', '#d4dcc8'], FI = ['#ffffff', '#e4f0d8', '#d8ecc8'];
    var around = function (x, y, rad) { var a = r() * 6.28, d = rad * Math.sqrt(r()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
    var grass = function (x, y, s, pad, road) { add('f_grass', x, y, s || 14 + r() * 11, pick(GR), null, pad === undefined ? 3 : pad, road); };
    var fern = function (x, y, pad, road) { add('f_fern', x, y, 24 + r() * 17, pick(FE), null, pad === undefined ? 3 : pad, road); };
    var bush = function (x, y) { add('f_bush', x, y, 19 + r() * 15, pick(BU), null, 8); };
    var shrooms = function (x, y, n, s) {
      var cn = col(NC[Math.floor(r() * NC.length)]), hc = pick(SH);
      for (var q = 0; q < n; q++) add('f_shroom', x + (q ? (r() - 0.5) * 26 : 0), y + (q ? (r() - 0.5) * 26 : 0), s * (q ? 0.5 + r() * 0.45 : 1), hc, cn, 3, 58);
    };
    var P2, t, fa, fd, kx, ky, m, pt2, H = { res: res, free: free, add: add, col: col, grass: grass, fern: fern, leaf: function (x, y, hex, r) { add('f_leaf', x, y, 10 + r() * 5, hex, null, 1, 40, 0, r() * 6.28); } };
    for (i = 0; i < c.walls.length; i++) {
      t = c.walls[i];
      if (t.kind !== 'trunk') continue;
      fa = r() * 6.28;
      if (t.form < 3 || !this.guestFoot(t, H)) tst(t.tx, t.ty, fa, t.R * 2.6, 'foot');
      m = 3 + Math.floor(r() * 4);
      for (j = 0; j < m; j++) { fa = r() * 6.28; fd = t.R * (1.25 + r() * 0.9); fern(t.tx + Math.cos(fa) * fd, t.ty + Math.sin(fa) * fd, 2); }
      for (j = 0; j < 8; j++) { fa = r() * 6.28; fd = t.R * (1.3 + r() * 1.3); grass(t.tx + Math.cos(fa) * fd, t.ty + Math.sin(fa) * fd, 0, 2); }
      if (r() < 0.6) { fa = r() * 6.28; fd = t.R * 1.35; shrooms(t.tx + Math.cos(fa) * fd, t.ty + Math.sin(fa) * fd, 1 + Math.floor(r() * 3), 9 + r() * 5); }
      for (j = r() < 0.5 ? 1 : 2; j > 0; j--) if (r() < 0.6) { fa = r() * 6.28; fd = t.R * (1.7 + r() * 0.7); bush(t.tx + Math.cos(fa) * fd, t.ty + Math.sin(fa) * fd); }
      if (r() < 0.3) { fa = r() * 6.28; fd = t.R * (1.5 + r() * 0.8); add('f_amanita', t.tx + Math.cos(fa) * fd, t.ty + Math.sin(fa) * fd, 17 + r() * 11, '#ffffff', null, 4); }
    }
    for (i = 0; i < c.walls.length; i++) {
      t = c.walls[i];
      if (!t.low || t.bs) continue;
      var lx = t.x + t.w / 2, ly = t.y + t.h / 2, lr = Math.max(t.w, t.h) / 2 + 14;
      for (j = 0; j < 6; j++) { fa = r() * 6.28; grass(lx + Math.cos(fa) * lr, ly + Math.sin(fa) * lr * (t.w > t.h ? 0.5 : 1)); }
      if (r() < 0.8) { fa = r() * 6.28; fern(lx + Math.cos(fa) * (lr + 8), ly + Math.sin(fa) * (lr + 8)); }
    }
    for (i = 0; i < c.paths.length; i++) {
      P2 = c.paths[i];
      for (j = 0; j < P2.length - 1; j++) {
        var a0 = P2[j], a1 = P2[j + 1];
        if (a0.x < ox - 40 || a0.x >= ox + b + 40 || a0.y < oy - 40 || a0.y >= oy + b + 40) continue;
        var dx = a1.x - a0.x, dy = a1.y - a0.y, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
        for (var sd = -1; sd <= 1; sd += 2) for (var rep = 0; rep < 2; rep++) {
          var tt = r(), px = a0.x + dx * tt, py = a0.y + dy * tt, dd = (66 + r() * 34) * sd, roll = r();
          if (roll < 0.42) grass(px + nx * dd, py + ny * dd, 0, 3, 60);
          else if (roll < 0.62) add('f_flower', px + nx * dd, py + ny * dd, 9 + r() * 4, pick(FL), null, 3, 60);
          else if (roll < 0.8) fern(px + nx * (dd + sd * 10), py + ny * (dd + sd * 10), 3, 64);
          else if (roll < 0.86) add('f_pebble', px + nx * dd, py + ny * dd, 7 + r() * 8, pick(PB), null, 3, 60);
          else if (roll < 0.93) bush(px + nx * (dd + sd * 16), py + ny * (dd + sd * 16));
          tt = r();
          if (r() < 0.6) grass(a0.x + dx * tt + nx * (60 + r() * 10) * sd, a0.y + dy * tt + ny * (60 + r() * 10) * sd, 9 + r() * 5, 2, 57);
        }
      }
    }
    var GS = this.guests(H, ox, oy, b);
    m = 15 + Math.floor(r() * 5);
    for (i = 0; i < m; i++) {
      kx = ox + r() * b; ky = oy + r() * b;
      var kind = r(), n2;
      for (j = 0; j < GS.length; j += 2) if (U.dist2(kx, ky, GS[j], GS[j + 1]) < 8100) break;
      if (j < GS.length) continue;
      if (kind < 0.24) {
        n2 = 10 + Math.floor(r() * 8);
        for (j = 0; j < n2; j++) { pt2 = around(kx, ky, 75); if (r() < 0.68) grass(pt2[0], pt2[1]); else add('f_flower', pt2[0], pt2[1], 9 + r() * 4, pick(FL), null, 3); }
      } else if (kind < 0.44) {
        n2 = 4 + Math.floor(r() * 5);
        for (j = 0; j < n2; j++) { pt2 = around(kx, ky, 70); fern(pt2[0], pt2[1]); }
        for (j = 0; j < 5; j++) { pt2 = around(kx, ky, 80); grass(pt2[0], pt2[1]); }
      } else if (kind < 0.68) {
        n2 = 2 + Math.floor(r() * 3);
        for (j = 0; j < n2; j++) { pt2 = around(kx, ky, 50); bush(pt2[0], pt2[1]); }
        for (j = 0; j < 2; j++) { pt2 = around(kx, ky, 65); fern(pt2[0], pt2[1]); }
        pt2 = around(kx, ky, 50);
        if (r() < 0.4) add('f_amanita', pt2[0], pt2[1], 17 + r() * 11, '#ffffff', null, 4); else shrooms(pt2[0], pt2[1], 2 + Math.floor(r() * 2), 9 + r() * 4);
        for (j = 0; j < 5; j++) { pt2 = around(kx, ky, 75); grass(pt2[0], pt2[1]); }
      } else if (kind < 0.86) {
        n2 = 1 + Math.floor(r() * 3);
        for (j = 0; j < n2; j++) { pt2 = around(kx, ky, 70); add('f_fir', pt2[0], pt2[1], 26 + r() * 18, pick(FI), null, 22, 70); }
        for (j = 0; j < 3; j++) { pt2 = around(kx, ky, 80); fern(pt2[0], pt2[1]); }
        for (j = 0; j < 3; j++) { pt2 = around(kx, ky, 80); grass(pt2[0], pt2[1]); }
      } else {
        n2 = 2 + Math.floor(r() * 3);
        for (j = 0; j < n2; j++) { pt2 = around(kx, ky, 35); add('f_pebble', pt2[0], pt2[1], 9 + r() * 13, pick(PB), null, 4); }
        for (j = 0; j < 3; j++) { pt2 = around(kx, ky, 50); grass(pt2[0], pt2[1]); }
        if (r() < 0.5) { pt2 = around(kx, ky, 50); fern(pt2[0], pt2[1]); }
      }
    }
    for (i = 0; i < 110; i++) grass(ox + r() * b, oy + r() * b);
    for (i = 0; i < 18; i++) add('f_flower', ox + r() * b, oy + r() * b, 9 + r() * 4, pick(FL), null, 3);
    for (i = 0; i < 5; i++) add('f_pebble', ox + r() * b, oy + r() * b, 8 + r() * 10, pick(PB), null, 4);
    for (i = 0; i < 7; i++) bush(ox + r() * b, oy + r() * b);
    for (i = 0; i < 10; i++) fern(ox + r() * b, oy + r() * b);
    m = 3 + Math.floor(r() * 3);
    for (i = 0; i < m; i++) add('f_twig', ox + r() * b, oy + r() * b, 22 + r() * 16, r() < 0.5 ? '#ffffff' : '#e0d8c8', null, 6);
    for (i = 0; i < c.pools.length; i++) {
      var pq = c.pools[i];
      if (pq.r < 40 || r() < 0.45) continue;
      fa = r() * 6.28;
      add('f_reed', pq.x + Math.cos(fa) * (pq.r + 4), pq.y + Math.sin(fa) * (pq.r + 4), 20 + r() * 10, r() < 0.5 ? '#ffffff' : '#e8f0d0', null, -14, 50);
    }
    return res;
  },

  NIGHT: ['#5fe8ff', '#c78bff', '#7dffc4'],
  FLY: ['#e6ff7a', '#8affd8'],

  sync: function (V, cx, cy) {
    if (!this.U) return;
    var p = Game.player, dark = V.dark || 0, i, j;
    var sh = V.props.f_shade, sun = V.sunDir;
    if (sh) {
      var tn = sun.y / Math.max(0.05, Math.sqrt(sun.x * sun.x + sun.z * sun.z));
      sh.mesh.scale.y = Math.min(1, U.lerp(3.2, 14, U.clamp((1.45 - tn) / 0.85, 0, 1)) * tn / 30);
    }
    this.U.fC.value.set(cx, cy);
    if (p) this.U.fP.value.set(p.x, p.y);
    var night = dark > 0.55;
    var gc = V.ground.material.color;
    this.matLeaf.color.copy(gc); this.matLow.color.copy(gc);
    if (V.props.f_road) V.props.f_road.mesh.material.color.copy(gc);
    if (night !== !!this.night) {
      this.night = night;
      this.NB.f_shroom.mesh.material = night ? this.matNight : this.matDay;
    }
    this.near(V, cx, cy);
    var on = Quality.level() > 0 && !Save.data.set.low && dark < 0.6 && this.wC.summer < 0.9, used = 0, S = 520, sd = V.sunDir;
    if (on) {
      var gx = Math.floor(cx / S), gy = Math.floor(cy / S), op = 0.17 * (1 - dark / 0.6) * (1 - 0.45 * this.wC.winter), SA = this.SHAFT, aw = this.wC.autumn; op *= (1 + SA.op * aw) * (1 - this.wC.summer);
      var Y = this._y || (this._y = new THREE.Vector3()), X = this._x || (this._x = new THREE.Vector3()), Z = this._z || (this._z = new THREE.Vector3());
      var VW = this._vw || (this._vw = new THREE.Vector3(0, 0.83, 0.56)), MB = this._mb || (this._mb = new THREE.Matrix4());
      Y.copy(sd).normalize(); X.crossVectors(Y, VW).normalize(); Z.crossVectors(X, Y);
      for (i = -2; i <= 2 && used < 6; i++) for (j = -2; j <= 1 && used < 6; j++) {
        var r = World.rng((gx + i) * 5 + 77, (gy + j) * 3 - 41);
        if (r() > 0.45 + SA.n * aw) continue;
        var sx = (gx + i + r()) * S, sy = (gy + j + r()) * S, len = (560 + r() * 200) * (1 + SA.len * aw), w = (40 + r() * 50) * (1 + SA.w * aw);
        if (World.wet(sx, sy, 0) || !this.shaftIn(sx - cx, sy - cy, Y, len, w)) continue;
        var m = this.shafts[used++];
        m.visible = true;
        MB.makeBasis(X, Y, Z); m.quaternion.setFromRotationMatrix(MB);
        m.scale.set(w, len, 1);
        m.position.set(sx + Y.x * (len / 2 - 20), Y.y * (len / 2 - 20), sy + Y.z * (len / 2 - 20));
        m.material.opacity = op * (0.7 + 0.3 * Math.sin(Game.time * 0.7 + i * 2 + j));
      }
    }
    for (i = used; i < 6; i++) this.shafts[i].visible = false;
    this.airFx(V);
    this.foeFx(V);
    this.skSync(V);
    if (Game.gems.length) this.gemUnder(V);
    if (World.camps.length) this.baseFx(V, cx, cy, dark);
    if (Forest.logs.length || Forest.rolls.length) this.logFx(V);
    if (Forest.sl || Forest.waves.length || Forest.jets.length) this.slSync(V);
    if (Forest.kon || Forest.konRoad || Forest.wrecks.length || Forest.wag || (this.road && this.road.visible)) this.konSync(V); if (Forest.tp || Forest.px || Forest.tpB || Forest.tpF.length) this.tpSync(V); if (Forest.hy || Forest.dc) this.hySync(V); Forest.moSync(V); if (Forest.eg || Forest.ar || Forest.arF || Forest.egH || Forest.traps.length || Forest.mnF.length) this.mnSync(V);
    this.alSync(V, cx, cy); if ((dark > 0.25 || Forest.al > 0.02) && this.nGl && this.nGl.length) this.glowSync(V, cx, cy, Math.max(dark, 0.25 + 0.75 * Forest.al));
    if (dark > 0.3 && this.nCn) {
      var a = (dark - 0.3) / 0.7 * (1 - 0.8 * Forest.al), n = 0, t = Game.time || performance.now() / 1000, L = this.nCn;
      for (j = 0; j < L.length && n < 70; j++) {
        var d = L[j];
        if (Math.abs(d.x - cx) > 760 || Math.abs(d.y - cy) > 620) continue;
        V.halo(d.x, 8, d.y, d.s * 2.6, d.cn, 0.42 * a * (0.8 + 0.2 * Math.sin(t * 2 + d.x)));
        n++;
      }
      var C = this._fc || (this._fc = [Models.color(this.FLY[0]), Models.color(this.FLY[1])]);
      for (i = 0; i < 26; i++) {
        var fr = World.rng(i * 13 + 1, 7), fx = fr() * 1400 - 700, fy = fr() * 1100 - 600, sp = 0.3 + fr() * 0.4, ph = fr() * 6;
        var wx = cx + ((fx - cx) % 1400 + 2100) % 1400 - 700 + Math.sin(t * sp + ph) * 40, wy = cy + ((fy - cy) % 1100 + 1650) % 1100 - 550 + Math.cos(t * sp * 1.3 + ph) * 30;
        var bl = 0.5 + 0.5 * Math.sin(t * 3 + ph * 3);
        if (this.wC.winter < 0.98) V.halo(wx, 30 + 20 * Math.sin(t + ph), wy, 9, C[i & 1], 0.7 * a * bl * (1 - this.wC.winter) * (1 - 0.6 * this.wC.autumn) * (1 - 0.8 * this.wC.summer));
      }
    }
  },

  near: function (V, cx, cy) {
    if (!this.NB || !V.decoList) return;
    this.bioMap(V, cx, cy);
    var low = Quality.level() === 0 || !!Save.data.set.low, key = (low ? 1 : 0) + (this.night ? 2 : 0) + '/' + V.renderer.domElement.width + 'x' + V.renderer.domElement.height;
    if (this.nSrc === V.decoList && this.nKey === key && Math.abs(cx - this.nX) < 160 && Math.abs(cy - this.nY) < 160) return;
    if (this.nKey !== key || !this.fp) this.fp = this.foot(V);
    this.nSrc = V.decoList; this.nKey = key; this.nX = cx; this.nY = cy;
    var F = this.fp, x0 = cx + F[0] - 320, x1 = cx + F[1] + 320, y0 = cy + F[2] - 320, y1 = cy + F[3] + 320, NB = this.NB, k, i, j, night = this.night;
    for (k in NB) NB[k].base = NB[k].n = 0;
    var cn = this.nCn = [], gl = this.nGl = [], bl = World.block;
    for (i = 0; i < V.decoList.length; i++) {
      var c = V.decoList[i], L = c.near;
      if (!L || !L.length || L[0].x > x1 + bl || L[0].x < x0 - bl || L[0].y > y1 + bl || L[0].y < y0 - bl) continue;
      for (j = 0; j < L.length; j++) {
        var d = L[j];
        if (d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1 || (low && d.lo)) continue;
        var nb = NB[d.k], q = nb.put(d.x, d.h || 0, d.y, d.a, d.s, d.sq || d.s, d.sq || d.s);
        if (q < 0) continue;
        nb.tint(q, night && d.cn ? d.cn : d.c, 1);
        if (d.cn) cn.push(d);
        if (d.gl) gl.push(d);
      }
    }
    for (k in NB) { NB[k].base = NB[k].n; NB[k].fresh = true; }
    this.LM.old = true; if (V.dark > 0.02 || Forest.al > 0) this.lightDraw(V);
  },
  foot: function (V) {
    var cam = V.camera, v = new THREE.Vector3(), o = [1e9, -1e9, 1e9, -1e9], P = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    cam.updateMatrixWorld();
    var gx = cam.position.x - V.off.x, gz = cam.position.z - V.off.z;
    for (var i = 0; i < 4; i++) {
      v.set(P[i][0], P[i][1], 0.5).unproject(cam).sub(cam.position).normalize();
      var t = v.y < -0.05 ? -cam.position.y / v.y : 2500, x = cam.position.x + v.x * t - gx, z = cam.position.z + v.z * t - gz;
      o[0] = Math.min(o[0], x); o[1] = Math.max(o[1], x); o[2] = Math.min(o[2], z); o[3] = Math.max(o[3], z);
    }
    return o;
  },
  clear: function () {
    if (!this.NB) return;
    for (var k in this.NB) { this.NB[k].base = this.NB[k].n = 0; this.NB[k].fresh = true; }
    this.nSrc = null; this.nCn = null; this.nGl = null; if (this.snowP) this.snowP.visible = this.pollP.visible = false; this.alHide();
  },

  paint: function (g, r, wrap) {
    var blobs = [['#93cc58', 0.5], ['#5f9e42', 0.45], ['#a5d664', 0.35], ['#4f9143', 0.4]], i;
    g.fillStyle = '#79b84a';
    g.fillRect(0, 0, 512, 512);
    for (i = 0; i < 60; i++) {
      var bl = blobs[i % blobs.length], x = r() * 512, y = r() * 512, rad = 24 + r() * 80;
      wrap(function (ox, oy) {
        var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, bl[0]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = bl[1]; g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      });
    }
    g.lineWidth = 1.4;
    for (i = 0; i < 2600; i++) {
      var tx = r() * 512, ty = r() * 512, dx = (r() - 0.5) * 4, h = 4 + r() * 6;
      g.globalAlpha = 0.3 + r() * 0.3;
      g.strokeStyle = r() < 0.5 ? '#c4ec80' : '#3f7f38';
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + dx, ty - h); g.stroke();
    }
    var lf = ['#e7a63e', '#d98436', '#f0c95a', '#b5713a'];
    for (i = 0; i < 260; i++) {
      var lx = r() * 512, ly = r() * 512, la = r() * 6;
      g.globalAlpha = 0.8; g.fillStyle = lf[Math.floor(r() * lf.length)];
      g.save(); g.translate(lx, ly); g.rotate(la); g.fillRect(-2.4, -1.3, 4.8, 2.6); g.restore();
    }
    for (i = 0; i < 90; i++) {
      g.globalAlpha = 0.9; g.fillStyle = r() < 0.6 ? '#fff8e8' : '#ffd84a';
      g.beginPath(); g.arc(r() * 512, r() * 512, 1.6 + r() * 1.2, 0, 6.28); g.fill();
    }
    g.globalAlpha = 1;
  }
};

Forest.V.wC = { mix: 1, spring: 0, summer: 0, autumn: 0, winter: 0 };
Forest.V.BMAP = { n: 32, st: 128 };
Forest.V.LAYER = {};
Forest.V.KIT = { mix: 1 };
Forest.V.ATM = {};

Forest.V.kitOf = function (b) { return this.KIT[b] ? b : 'mix'; };
Forest.V.kitsAt = function (ox, oy, b) {
  var o = {}, w = {}, i, k;
  for (i = 0; i < 9; i++) { Forest.bioAt(ox + (i % 3) * b / 2, oy + Math.floor(i / 3) * b / 2, w); for (k in w) if (w[k] > 0.004) o[this.kitOf(k)] = 1; }
  return o;
};

Forest.V.bioU = function () {
  var K = this.BMAP, n = K.n, d = new Uint8Array(n * n * 4), N = 256, nd = new Uint8Array(N * N * 4), i, j, c;
  var m = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  m.magFilter = m.minFilter = THREE.LinearFilter;
  K.d = d; K.o = new Uint8Array(d.length); K.ix = null; K.any = {};
  var lat = [8, 32, 64], H = function (a, b, s) { var q = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 974711) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
    for (c = 0; c < 3; c++) {
      var L = lat[c], x = i / N * L, y = j / N * L, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b;
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      var p = H(a, b, c + 5), q = H(a, (b + 1) % L, c + 5);
      p += (H((a + 1) % L, b, c + 5) - p) * u; q += (H((a + 1) % L, (b + 1) % L, c + 5) - q) * u;
      nd[(j * N + i) * 4 + c] = Math.round((p + (q - p) * v) * 255);
    }
    nd[(j * N + i) * 4 + 3] = 255;
  }
  var t = new THREE.DataTexture(nd, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  var S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  var pt = new THREE.CanvasTexture(cv); pt.generateMipmaps = false; pt.minFilter = THREE.LinearFilter; pt.flipY = false;
  this.PX = { S: S, W: 4096, g: cv.getContext('2d'), t: pt, src: null };
  var U = this.BU = { uBioM: { value: m }, uBioC: { value: new THREE.Vector3(0, 0, 1 / (n * K.st)) }, uBioN: { value: t }, uBioP: { value: pt }, uBioQ: { value: new THREE.Vector3(0, 0, 1 / 4096) },
    uBioG: { value: new THREE.Color(1, 1, 1) }, uBioT: { value: 0 }, uBioS: { value: 1 } };
  for (var k in this.LAYER) if (this.LAYER[k].tile) {
    var c2 = document.createElement('canvas'); c2.width = c2.height = 512;
    this.LAYER[k].tile(c2.getContext('2d'), World.rng(k.length * 7 + 5, 91), function (fn) { for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) fn(ox, oy); });
    var tx = new THREE.CanvasTexture(c2); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.premultiplyAlpha = false;
    tx.anisotropy = Math.min(4, View3D.renderer.capabilities.getMaxAnisotropy());
    U['uBioL_' + k] = { value: tx };
  }
  return U;
};

Forest.V.bioMat = function (m, kind) {
  var U = this.BU, L = this.LAYER, prev = m.onBeforeCompile, ground = kind === 'ground', maple = kind === 'maple', self = this;
  var part = kind === 'maple' ? 'trunk' : kind;
  var glow = kind === 'jungle' || kind === 'bloom', flat = ground || kind === 'road';
  if (kind === 'jungle') part = 'trunk';
  m.onBeforeCompile = function (s, rd) {
    var k, b, code = '', head = 'uniform sampler2D uBioM;\nuniform sampler2D uBioN;\nuniform sampler2D uBioP;\nuniform vec3 uBioC;\nuniform vec3 uBioQ;\nuniform vec3 uBioG;\nuniform float uBioT;\nuniform float uBioS;\nvarying vec3 vBioW;\nvarying vec4 vBioK;\nvarying vec4 vBioP;\n';
    if (prev) prev.call(m, s, rd);
    for (k in U) s.uniforms[k] = U[k];
    s.vertexShader = (kind === 'trunk' ? 'attribute float aRock;\n' : '') + 'uniform sampler2D uBioM;\nuniform vec3 uBioC;\nvarying vec3 vBioW;\nvarying vec4 vBioK;\nvarying vec4 vBioP;\n' + s.vertexShader;
    if (kind === 'drift') s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float bDr = smoothstep(0.5, 0.95, texture2D(uBioM, (instanceMatrix[3].xz - uBioC.xy) * uBioC.z + 0.5).a);\n transformed.y = transformed.y * bDr - 0.012 * (1.0 - bDr);');
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' +
      ' vec4 bWp = vec4(transformed, 1.0);\n vec2 bIp;\n float bR = 1.0;\n' +
      '#ifdef USE_INSTANCING\n bWp = instanceMatrix * bWp; bIp = instanceMatrix[3].xz; bR = length(instanceMatrix[0].xyz);\n#endif\n' +
      ' bWp = modelMatrix * bWp;\n#ifndef USE_INSTANCING\n bIp = bWp.xz;\n#endif\n' +
      ' vBioW = bWp.xyz; vBioP = vec4(position, ' + (kind === 'trunk' ? 'aRock > 0.5 ? -bR : bR' : 'bR') + ');\n vBioK = texture2D(uBioM, (bIp - uBioC.xy) * uBioC.z + 0.5);\n');
    for (b in L) { if (L[b].head) head += L[b].head; if (ground && L[b].tile) head += 'uniform sampler2D uBioL_' + b + ';\n'; }
    for (var i = 0; i < 4; i++) { b = L[Forest.BIO[i]]; if (b && b[part]) code += b[part] + '\n'; }
    head += self.springVert(s, kind, flat, glow) + self.alHead(s, kind, flat);
    if (glow) code += self.GLOW; code += self.alCode(kind);
    if (kind === 'road') { head += 'varying vec3 vRd;\n'; code = self.ROADF[0] + code + self.ROADF[1]; self.roadVert(s); }
    code = '{\n vec4 bK = ' + (ground || kind === 'road' ? 'texture2D(uBioM, (vBioW.xz - uBioC.xy) * uBioC.z + 0.5)' : 'vBioK') + ';\n vec2 bQ = vBioW.xz;\n vec2 bR = mat2(0.8, -0.6, 0.6, 0.8) * bQ;\n' +
      (ground || kind === 'road' ? '' : ' vec3 bN = inverseTransformDirection(normal, viewMatrix);\n') + (maple ? self.CRACK : '') + code + '}\n';
    var at = ground || kind === 'road' ? '#include <map_fragment>' : '#include <normal_fragment_maps>';
    s.fragmentShader = head + s.fragmentShader.replace(at, at + '\n' + code);
  };
  m.customProgramCacheKey = function () { return 'bio-' + kind; };
  return m;
};
Forest.V.CRACK = [
  ' if (vBioP.y < 3.4 && vColor.r - vColor.g < 0.2) {',
  '  float cU = (atan(vBioP.z, vBioP.x) / 6.28318 + 0.5) * 27.0, cH = vBioP.y * vBioP.w;',
  '  cU += 0.32 * sin(cH * 0.06) + 0.16 * sin(cH * 0.17 + 1.0);',
  '  float cI = mod(floor(cU), 27.0), cA = fract(sin(cI * 12.9898) * 43758.5453);',
  '  float cV = cH / (34.0 + cA * 30.0) + cA * 7.0, cB = fract(sin(cI * 7.13 + floor(cV) * 3.71) * 24634.6345);',
  '  float cF = fract(cV) - 0.5, cW = (0.1 + 0.13 * cB) * (1.0 - 4.0 * cF * cF) * step(0.22, cB);',
  '  float cD = abs(fract(cU) - 0.5), cS = fwidth(cU) + 0.02;',
  '  diffuseColor.rgb *= 1.0 - 0.5 * (1.0 - smoothstep(cW - cS, cW + cS, cD)) * step(0.01, cW) * (1.0 - smoothstep(2.6, 3.4, vBioP.y));',
  ' }\n'
].join('\n');

Forest.V.bioBatches = function (V, add, mk) {
  this.gmat = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff }), 'ground');
  var rim = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, depthFunc: THREE.AlwaysDepth }), 'rim'), i;
  mk('f_ice', this.disc(), rim, 900, false).mesh.renderOrder = -1.5;
  for (i = 0; i < 3; i++) mk('f_bank' + i, Models.build(function (a) { a(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), '#ffffff'); }).geo, rim, 900, false).mesh.renderOrder = -1.55 + i * 0.1;
  mk('f_floe', this.floeG(), V.matTint, 300, false);
  mk('f_bridge', this.bridgeM(), this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), 'thing'), 60, false);
  this.flakes(V);
  this.pollen(V);
};
Forest.V.bioLow = function (nk) {
  var i, tm;
  tm = this.trunkMat(true);
  for (i = 3; i < 6; i++) nk('f_trunk' + i, this.trunk(i), tm, 120, false);
  nk('f_drift', this.driftG(), this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 'drift'), 300, false);
  this.NB.f_drift.mesh.renderOrder = 0.6;
  var pl = this.matPlain = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  nk('f_leaf', this.leafG(), pl, 1400, false);
  nk('f_paw', this.pawG(), pl, 400, false);
  nk('f_clod', this.clodG(), pl, 700, false);
  nk('f_hoar', this.hoarG(), this.matLeaf, 1600, false);
  nk('f_berry', this.berryG(), this.matLow, 300, false);
  nk('f_maple', this.mapleG(), this.matLow, 260, true);
  this.springLow(nk);
  this.autumnLow(nk);
  this.summerLow(nk);
};

Forest.V.bioMap = function (V, cx, cy) {
  var K = this.BMAP, U = this.BU, n = K.n, st = K.st, ix = Math.round(cx / st) - n / 2, iy = Math.round(cy / st) - n / 2, rot = Forest.bioRot + ':' + Forest.bioFix, i, j, o, q;
  var gc = V.ground.material.color, t = performance.now() / 1000 % 3600;
  U.uBioG.value.copy(gc); U.uBioT.value = t; U.uBioS.value = Quality.level() > 0 && !Save.data.set.low ? 1 : 0;
  this.matPlain.color.copy(gc);
  this.alNear(V); this.springSync(V, gc);
  if (K.ix !== ix || K.iy !== iy || K.rot !== rot) {
    var same = K.ix !== null && K.rot === rot, D = K.d, O = K.o, w = this._bw || (this._bw = {}), dx = ix - K.ix, dy = iy - K.iy, A = { r: 0, g: 0, b: 0, a: 0 };
    O.set(D);
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      o = (j * n + i) * 4;
      if (same && i + dx >= 0 && i + dx < n && j + dy >= 0 && j + dy < n) { q = ((j + dy) * n + i + dx) * 4; D[o] = O[q]; D[o + 1] = O[q + 1]; D[o + 2] = O[q + 2]; D[o + 3] = O[q + 3]; }
      else { Forest.bioAt((ix + i + 0.5) * st, (iy + j + 0.5) * st, w); D[o] = Math.round(w.spring * 255); D[o + 1] = Math.round(w.summer * 255); D[o + 2] = Math.round(w.autumn * 255); D[o + 3] = Math.round(w.winter * 255); }
      A.a = Math.max(A.a, D[o + 3]);
    }
    K.ix = ix; K.iy = iy; K.rot = rot; K.win = A.a > 0;
    U.uBioM.value.needsUpdate = true;
    U.uBioC.value.set((ix + n / 2) * st, (iy + n / 2) * st, 1 / (n * st));
  }
  if (K.win && this.PX.src !== V.decoList) this.proxDraw(V);
  this.snowSync(V, t);
};
Forest.V.proxDraw = function (V) {
  var X = this.PX, g = X.g, S = X.S, sc = S / X.W, L = V.decoList, i, j, b = World.block, mx = 0, my = 0;
  X.src = L;
  if (!this.spot) {
    var c = this.spot = document.createElement('canvas'); c.width = c.height = 64;
    var h = c.getContext('2d'), gr = h.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.74, 'rgba(255,255,255,.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    h.fillStyle = gr; h.fillRect(0, 0, 64, 64);
  }
  var cx = V.camera.position.x - V.off.x, cy = V.camera.position.z - V.off.z;
  mx = Math.round(cx / 256) * 256; my = Math.round(cy / 256) * 256;
  g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighten';
  var x0 = Math.floor((mx - X.W / 2) / b), x1 = Math.floor((mx + X.W / 2) / b), y0 = Math.floor((my - X.W / 2) / b), y1 = Math.floor((my + X.W / 2) / b), rects = [];
  for (i = Math.max(x0, Math.floor((cx - 1500) / b)); i <= Math.min(x1, Math.floor((cx + 1500) / b)); i++) for (j = Math.max(y0, Math.floor((cy - 1300) / b)); j <= Math.min(y1, Math.floor((cy + 1700) / b)); j++) {
    var W = World.chunk(i, j).walls;
    for (var k = 0; k < W.length; k++) {
      var w = W[k], px = (w.x + w.w / 2 - mx) * sc + S / 2, py = (w.y + w.h / 2 - my) * sc + S / 2, r;
      if (w.rw) { r = (w.rw.m * 2.1 + 44) * sc; g.drawImage(this.spot, px - r, py - r, r * 2, r * 2); }
      else if (w.kind === 'stone') { r = (Math.max(w.w, w.h) * 1.15 + 26) * sc; g.drawImage(this.spot, px - r, py - r, r * 2, r * 2); }
      else rects.push(px - w.w * sc / 2, py - w.h * sc / 2, w.w * sc, w.h * sc);
    }
  }
  g.fillStyle = g.shadowColor = '#fff'; g.shadowBlur = 8; g.shadowOffsetX = S * 2;
  for (i = 0; i < rects.length; i += 4) g.fillRect(rects[i] - 4 - S * 2, rects[i + 1] - 4, rects[i + 2] + 8, rects[i + 3] + 8);
  X.t.needsUpdate = true;
  this.BU.uBioQ.value.set(mx, my, 1 / X.W);
};

Forest.V.air = function (V, t) {
  var w = Forest.bioAt(V.camera.position.x - V.off.x, V.camera.position.z - V.off.z, this.wC), cum = 1, b, i, g = V.ground.material.color;
  for (b in this.ATM) cum -= w[b];
  for (b in this.ATM) {
    if (!(w[b] > 0)) continue;
    var K = this.ATM[b], A = K[0], B = K[1];
    if (!A.on) for (i = 0; i < K.length; i++) { K[i].on = 1; ['sky', 'bounce', 'sun', 'fog', 'ground'].forEach(function (k) { K[i][k] = new THREE.Color(K[i][k]); }); }
    for (i = 0; i < K.length - 1; i++) if (t >= K[i].t && t <= K[i + 1].t) { A = K[i]; B = K[i + 1]; break; }
    var k = B.t > A.t ? (t - A.t) / (B.t - A.t) : 0, C = this._ac || (this._ac = new THREE.Color());
    k = k * k * (3 - 2 * k); cum += w[b];
    var q = w[b] / cum;
    V.hemi.color.lerp(C.copy(A.sky).lerp(B.sky, k), q); V.hemi.groundColor.lerp(C.copy(A.bounce).lerp(B.bounce, k), q);
    V.sun.color.lerp(C.copy(A.sun).lerp(B.sun, k), q); V._fog.lerp(C.copy(A.fog).lerp(B.fog, k), q); g.lerp(C.copy(A.ground).lerp(B.ground, k), q);
    V.hemi.intensity = U.lerp(V.hemi.intensity, U.lerp(A.hemi, B.hemi, k), q); V.sun.intensity = U.lerp(V.sun.intensity, U.lerp(A.sunI, B.sunI, k), q);
    if (A.dir) { var sD = this._ad || (this._ad = [new THREE.Vector3(), new THREE.Vector3()]); V.sunDir.lerp(sD[0].fromArray(A.dir).lerp(sD[1].fromArray(B.dir), k).normalize(), q).normalize(); }
  }
  V.scene.fog.color.copy(V._fog); V.renderer.setClearColor(V._fog, 1);
};
Forest.V.vigRgb = function () { var w = this.wC.winter, s = this.wC.spring; return Math.round(70 - 34 * w - 60 * s) + ',' + Math.round(40 + 14 * w + 12 * s) + ',' + Math.round(18 + 72 * w + 38 * s); };

Forest.V.LAYER.winter = {
  head: 'vec3 bSnow(vec3 c) { return vec3(0.89, 0.92, 0.965) * mix(c, vec3(dot(c, vec3(0.333))), 0.55); }\n',
  ground: [
    ' if (bK.a > 0.004) {',
    '  float nA = texture2D(uBioN, bQ * 0.00026 + 0.13).r, nB = texture2D(uBioN, bR * 0.00071 + 0.41).r, nC = texture2D(uBioN, bR * 0.0014).g, nD = texture2D(uBioN, bQ * 0.0025).b;',
    '  float nE = texture2D(uBioN, bR * 0.000525 + 0.77).r, nF = texture2D(uBioN, bQ * 0.00053 + 0.3).g;',
    '  float w = clamp(bK.a + ((nB - 0.5) * 1.3 + (nC - 0.5) * 0.4) * bK.a * (1.0 - bK.a), 0.0, 1.0);',
    '  vec3 sn = bSnow(diffuse);',
    '  float lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.62, 1.2, 0.58), smoothstep(0.0, 0.45, w) * 0.85);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn, smoothstep(0.03, 0.4, w) * (0.1 + 0.34 * smoothstep(0.3, 0.8, nD * 0.4 + nC * 0.35 + nB * 0.25)));',
    '  float k = mix(0.8, 0.97, smoothstep(0.25, 0.75, nA * 0.62 + nB * 0.38)) + (nC - 0.5) * 0.16 + (nD - 0.5) * 0.08;',
    '  k *= 1.0 - 0.72 * smoothstep(0.62, 0.76, nE * 0.7 + nF * 0.3);',
    '  k *= smoothstep(0.22, 0.85, w);',
    '  vec2 pT = (bQ - uBioQ.xy) * uBioQ.z + 0.5;',
    '  float pA = texture2D(uBioP, pT).r * smoothstep(0.5, 0.44, max(abs(pT.x - 0.5), abs(pT.y - 0.5)));',
    '  k = clamp(max(k, smoothstep(0.05, 0.75, pA + (nC - 0.5) * 0.2) * 0.99 * smoothstep(0.35, 0.85, w)), 0.0, 1.0);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn, k);',
    '  vec4 lf = texture2D(uBioL_winter, bR / 330.0);',
    '  float lw = smoothstep(0.06, 0.4, w) * (0.02 + 0.3 * smoothstep(0.55, 0.82, nB)) * (1.0 - 0.7 * smoothstep(0.4, 0.9, pA));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lf.rgb * diffuse, smoothstep(1.0 - lw, 1.06 - lw, lf.a) * 0.92);',
    '  if (uBioS > 0.5) {',
    '   vec2 sC = floor(bQ / 12.0); float sH = fract(sin(dot(sC, vec2(127.1, 311.7))) * 43758.5453);',
    '   vec2 sF = bQ - (sC + 0.5) * 12.0 - (vec2(fract(sH * 71.0), fract(sH * 137.0)) - 0.5) * 7.0;',
    '   float sT = pow(max(0.0, sin(uBioT * (0.9 + fract(sH * 17.0)) + sH * 91.0)), 12.0) * step(0.86, sH);',
    '   totalEmissiveRadiance += vec3(0.95, 1.05, 1.25) * sT * k * smoothstep(3.0, 0.3, abs(sF.x) + abs(sF.y)) * bK.a;',
    '  }',
    ' }'
  ].join('\n'),
  thing: [
    ' if (bK.a > 0.02) {',
    '  float nC = texture2D(uBioN, bR * 0.0022 + vBioW.y * 0.0011).g, nD = texture2D(uBioN, bQ * 0.0035 + vBioW.y * 0.003).b;',
    '  float gw = smoothstep(0.02, 0.12, diffuseColor.g - diffuseColor.r) * smoothstep(0.04, 0.5, bK.a);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(1.5, 1.08, 0.5), gw * 0.88);',
    '  vec3 sn = bSnow(uBioG);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn * 0.9, smoothstep(0.05, 0.6, bK.a) * (0.06 + 0.24 * nD) * (0.4 + 0.6 * clamp(bN.y, 0.0, 1.0)));',
    '  float st = max(vColor.r, max(vColor.g, vColor.b)); st = (st - min(vColor.r, min(vColor.g, vColor.b))) / max(st, 0.001);',
    '  float cp = smoothstep(0.74, 0.88, bN.y + 0.15 * smoothstep(0.3, 0.55, vBioP.y) + (nC - 0.5) * 0.4 - 0.21 * smoothstep(0.6, 0.85, st)) * smoothstep(0.3, 0.9, bK.a + (nD - 0.5) * 0.4);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn, cp * 0.94);',
    ' }'
  ].join('\n'),
  trunk: [
    ' if (bK.a > 0.02) {',
    '  float tA = vBioW.y + 7.0 * sin(bQ.x * 0.11) + 5.0 * sin(bQ.y * 0.13);',
    '  float nC = texture2D(uBioN, vec2(dot(bQ, vec2(0.7, 0.7)) * 0.0022, vBioW.y * 0.0007)).g, nD = texture2D(uBioN, vec2(dot(bQ, vec2(0.7, 0.7)) * 0.0028, vBioW.y * 0.0016) + 0.4).b;',
    '  float gw = smoothstep(0.02, 0.12, diffuseColor.g - diffuseColor.r) * smoothstep(0.04, 0.5, bK.a);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(1.5, 1.08, 0.5), gw * 0.88);',
    '  vec3 sn = bSnow(uBioG);',
    '  float sd = dot(bN, normalize(vec3(-0.78, 0.12, 0.6)));',
    '  float pw = smoothstep(0.86, 1.12, sd + (nC - 0.5) * 0.8 + (nD - 0.5) * 0.4) * smoothstep(0.35, 0.95, bK.a);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn * 0.94, smoothstep(0.05, 0.6, bK.a) * (0.02 + 0.1 * nD));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn, pw * 0.86);',
    '  float cp = smoothstep(0.62, 0.82, bN.y - 0.3 * step(0.15, vColor.r - vColor.g) + (nC - 0.5) * 0.4 + 0.42 * (1.0 - smoothstep(2.0, 16.0, tA))) * smoothstep(0.4, 0.95, bK.a);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn, cp * 0.95);',
    ' }'
  ].join('\n'),
  road: [
    ' if (bK.a > 0.02) {',
    '  float nC = texture2D(uBioN, bR * 0.0014).g, nD = texture2D(uBioN, bQ * 0.0025).b, nB = texture2D(uBioN, bR * 0.00071 + 0.41).r;',
    '  float d = abs(vMapUv.y - 0.5) * 2.0 + (nD - 0.5) * 0.05, w = clamp(bK.a + (nB - 0.5) * 1.3 * bK.a * (1.0 - bK.a), 0.0, 1.0);',
    '  vec3 sn = bSnow(diffuse);',
    '  float lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, mix(lu * vec3(1.3, 1.0, 0.62), diffuseColor.rgb, 1.0 - smoothstep(0.55, 0.7, d)), smoothstep(0.0, 0.45, w) * 0.8);',
    '  float rt = smoothstep(0.13, 0.19, d) * (1.0 - smoothstep(0.31, 0.38, d));',
    '  float k = (0.9 + (nC - 0.5) * 0.35) * (1.0 - rt * (0.62 + 0.3 * (nD - 0.5))) * smoothstep(0.22, 0.85, w);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, sn * (1.0 - 0.1 * (1.0 - smoothstep(0.5, 0.72, d))), clamp(k, 0.0, 1.0));',
    ' }'
  ].join('\n'),
  drift: ' diffuseColor.rgb = bSnow(uBioG) * (1.0 + 0.05 * (texture2D(uBioN, bR * 0.0014).g - 0.5)); diffuseColor.a = smoothstep(0.004, 0.06, vBioP.y);',
  tile: function (g, r, wrap) {
    var C = ['#a8261f', '#c23a22', '#d9662a', '#e8a53a', '#8a1f2a', '#c8502a'], i, V = Forest.V;
    g.clearRect(0, 0, 512, 512);
    for (i = 0; i < 190; i++) {
      var x = r() * 512, y = r() * 512, a = r() * 6.28, s = 7 + r() * 5, cl = C[Math.floor(r() * C.length)], al = 0.35 + 0.65 * r();
      wrap(function (ox, oy) {
        if (x + ox < -20 || x + ox > 532 || y + oy < -20 || y + oy > 532) return;
        g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.globalAlpha = al; g.fillStyle = cl;
        g.beginPath(); V.LEAF.forEach(function (p, k) { g[k ? 'lineTo' : 'moveTo'](p[0] * s, -p[1] * s); }); g.closePath(); g.fill();
        g.restore();
      });
    }
  }
};
Forest.V.ATM.winter = [
  { t: 0.00, sky: '#cfe2ff', bounce: '#b4caee', hemi: 1.55, sun: '#fff1da', sunI: 2.25, fog: '#dbe7f4', ground: '#ffffff' },
  { t: 0.32, sky: '#cfe2ff', bounce: '#b4caee', hemi: 1.55, sun: '#fff1da', sunI: 2.25, fog: '#dbe7f4', ground: '#ffffff' },
  { t: 0.46, sky: '#a8c4f4', bounce: '#8ea4d6', hemi: 1.6, sun: '#ffd6a0', sunI: 2.55, fog: '#ecd6cc', ground: '#ffffff' },
  { t: 0.60, sky: '#6b92dc', bounce: '#344f84', hemi: 1.15, sun: '#b0c9ff', sunI: 1.15, fog: '#1a2d4c', ground: '#a6bde0' },
  { t: 0.80, sky: '#6b92dc', bounce: '#344f84', hemi: 1.15, sun: '#b0c9ff', sunI: 1.15, fog: '#1a2d4c', ground: '#a6bde0' },
  { t: 0.91, sky: '#ccccf0', bounce: '#9c9cc6', hemi: 1.4, sun: '#ffd0b0', sunI: 2.0, fog: '#decdd6', ground: '#f6eff2' },
  { t: 1.00, sky: '#cfe2ff', bounce: '#b4caee', hemi: 1.55, sun: '#fff1da', sunI: 2.25, fog: '#dbe7f4', ground: '#ffffff' }
];

Forest.V.LEAF = [[0, 1], [0.13, 0.7], [0.25, 0.72], [0.2, 0.38], [0.44, 0.56], [0.86, 0.6], [0.74, 0.42], [0.84, 0.28], [0.46, 0.1], [0.66, -0.14], [0.6, -0.3], [0.1, -0.24], [0.05, -0.8], [-0.05, -0.8],
  [-0.1, -0.24], [-0.6, -0.3], [-0.66, -0.14], [-0.46, 0.1], [-0.84, 0.28], [-0.74, 0.42], [-0.86, 0.6], [-0.44, 0.56], [-0.2, 0.38], [-0.25, 0.72], [-0.13, 0.7]];
Forest.V.leafG = function () {
  var T = this.tri(), P = [[0, -0.2], [0.62, -0.34], [0.44, 0.1], [0.88, 0.6], [0.2, 0.42], [0, 1], [-0.2, 0.42], [-0.88, 0.6], [-0.44, 0.1], [-0.62, -0.34]];
  var D = [[-0.45, -0.3, 0.4, 0.56, '#ffffff'], [0.5, -0.1, 2.3, 0.48, '#f0d8c0'], [0.02, 0.56, 4.4, 0.42, '#ffe8c8']];
  for (var i = 0; i < 3; i++) {
    var d = D[i], c = Math.cos(d[2]) * d[3], s = Math.sin(d[2]) * d[3], tl = 0.16 * (i % 2 ? 1 : -1);
    var at = function (p) { return [d[0] + p[0] * c - p[1] * s, 0.12 + 0.05 * i + Math.abs(p[0]) * 0.1 + p[1] * tl * 0.4, d[1] + p[0] * s + p[1] * c]; };
    for (var k = 1; k < P.length - 1; k++) T.t(at(P[0]), at(P[k + 1]), at(P[k]), k % 2 ? d[4] : this.mix(d[4], '#8a5a50', 0.22));
    T.t(at([-0.07, -0.2]), at([0.07, -0.2]), at([0, -0.85]), this.mix(d[4], '#6a4038', 0.5));
  }
  return T.geo();
};
Forest.V.pawG = function () {
  var T = this.tri(), el = function (x, z, a, b, n) { for (var k = 1; k < n - 1; k++) { var q = function (i) { var t = i / n * 6.2832; return [x + Math.cos(t) * a, 0.18, z + Math.sin(t) * b]; }; T.t(q(0), q(k + 1), q(k), '#ffffff'); } };
  el(-0.3, 0, 0.42, 0.5, 6);
  el(0.3, -0.52, 0.22, 0.15, 4); el(0.52, -0.18, 0.24, 0.15, 4); el(0.52, 0.18, 0.24, 0.15, 4); el(0.3, 0.52, 0.22, 0.15, 4);
  return T.geo();
};
Forest.V.clodG = function () {
  return Models.build(function (a) {
    a(new THREE.IcosahedronGeometry(0.62, 0), '#eef3fa', 0, 0.16, 0, 0.3, 0.4, 0, 1, 0.62, 0.86);
    a(new THREE.TetrahedronGeometry(0.42, 0), '#e2eaf5', 0.66, 0.1, 0.3, 0.6, 0.2, 0.4);
  }).geo;
};
Forest.V.hoarG = function () {
  var T = this.tri(), r = World.rng(37, 5), i, TIP = ['#f2efdc', '#dcebf8', '#efe0b4'];
  for (i = 0; i < 8; i++) {
    var a = i / 8 * 6.2832 + r() * 0.8, d = r() * 0.25, bx = Math.cos(a) * d, bz = Math.sin(a) * d, s = a + 1.57, w = 0.075 + r() * 0.05, h = 0.55 + r() * 0.5, ln = 0.28 + r() * 0.35;
    T.tc([bx - Math.cos(s) * w, 0, bz - Math.sin(s) * w], [bx + Math.cos(s) * w, 0, bz + Math.sin(s) * w], [bx + Math.cos(a) * ln, h, bz + Math.sin(a) * ln], '#b39c62', '#c9b478', TIP[i % 3]);
  }
  return T.geo();
};
Forest.V.berryG = function () {
  return Models.build(function (a) {
    var i, B = [[0, 0.5, 0, 0.66], [0.52, 0.4, 0.3, 0.46], [-0.46, 0.36, 0.32, 0.42]];
    for (i = 0; i < 3; i++) a(new THREE.IcosahedronGeometry(B[i][3], 0), ['#56583e', '#646447', '#4c4f3a'][i], B[i][0], B[i][1], B[i][2], 0, i, 0, 1, 0.8, 1);
    var P = [[0.1, 0.72, 0.56], [-0.28, 0.6, 0.62], [0.42, 0.62, 0.66], [0.76, 0.5, 0.52], [0.6, 0.3, 0.72], [-0.55, 0.45, 0.66], [-0.76, 0.4, 0.36], [-0.5, 0.78, 0.16]];
    for (i = 0; i < P.length; i++) a(new THREE.OctahedronGeometry(0.17, 0), i % 3 ? '#e02a24' : '#ff4a34', P[i][0], P[i][1], P[i][2]);
  }).geo;
};
Forest.V.mapleG = function () {
  return Models.build(function (a) {
    a(new THREE.CylinderGeometry(0.05, 0.09, 0.95, 5, 1, true), '#8a7a72', 0, 0.47, 0);
    var C = [[0, 1.25, 0, 0.56, '#ffffff'], [0.42, 0.98, 0.16, 0.38, '#f4e2d6'], [-0.38, 1.0, 0.24, 0.36, '#fff0e0'], [-0.06, 1.0, -0.4, 0.36, '#e8d4cc'], [0.08, 1.72, 0.02, 0.32, '#fff4ea']];
    for (var i = 0; i < C.length; i++) a(new THREE.IcosahedronGeometry(C[i][3], 0), C[i][4], C[i][0], C[i][1], C[i][2], i * 0.7, i * 1.3, 0, 1, 0.86, 1);
  }).geo;
};
Forest.V.driftG = function () {
  var n = 11, Q = [0, 0.42, 0.62, 0.81, 1], P = [0, 0.19, 0], I = [], i, k;
  for (i = 1; i < Q.length; i++) for (k = 0; k < n; k++) {
    var a = k / n * 6.2832, q = Q[i] * (1 + 0.1 * Math.sin(a * 2 + 0.7) + 0.07 * Math.sin(a * 3 + 2)), h = 0.095 * (1 + Math.cos(Math.PI * Q[i])) * (1 + 0.28 * Math.sin(a + 2.2) + 0.14 * Math.sin(a * 3));
    P.push(Math.cos(a) * q, i === Q.length - 1 ? -0.002 : h, Math.sin(a) * q);
  }
  for (k = 0; k < n; k++) { var k2 = (k + 1) % n; I.push(0, 1 + k2, 1 + k); for (i = 0; i < Q.length - 2; i++) { var o = 1 + i * n; I.push(o + k, o + k2, o + n + k2, o + k, o + n + k2, o + n + k); } }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
  var N = g.attributes.normal;
  for (k = 0; k < n; k++) N.setXYZ(1 + (Q.length - 2) * n + k, 0, 1, 0);
  return g;
};
Forest.V.hillAt = function (L, x, y) {
  var h = 0;
  for (var i = 0; i < L.length; i++) {
    var d = L[i], dx = x - d.x, dy = y - d.y, c = Math.cos(d.a), s = Math.sin(d.a), u = (dx * c + dy * s) / d.s, v = (dy * c - dx * s) / d.sq, q = Math.sqrt(u * u + v * v);
    if (q < 1) h = Math.max(h, 0.095 * (1 + Math.cos(Math.PI * q)) * d.sq * d.hk);
  }
  return h;
};
Forest.V.floeG = function () {
  var T = this.tri(), n = 7, r = World.rng(61, 13), A = [], B = [], k;
  for (k = 0; k < n; k++) { var a = k / n * 6.2832, q = 0.72 + r() * 0.36; A.push([Math.cos(a) * q, 0.13, Math.sin(a) * q]); B.push([Math.cos(a) * q * 1.07, -0.04, Math.sin(a) * q * 1.07]); }
  for (k = 0; k < n; k++) { var k2 = (k + 1) % n; T.t([0, 0.13, 0], A[k2], A[k], k % 3 ? '#eef5fb' : '#e2edf7'); T.q(B[k], A[k], A[k2], B[k2], '#9fc6de'); }
  return T.geo();
};
Forest.V.iceW = function (w, q) { var k = U.clamp((w - 0.3) / 0.6, 0, 1); return k <= 0 ? 0 : Math.min(q.r * 0.3, (8 + 7 * Math.abs(Math.sin(q.x * 0.013 + q.y * 0.009))) * k); };

Forest.V.mapleTrunk = function (form) {
  var r = World.rng(form * 23 + 5, 47), T = this.tri(), self = this, B = ['#6f5e55', '#806d62', '#948176', '#5e4e47', '#4a3d38'], i, k, j;
  var g = Forest.trunkRad(form), n = g.n, L = g.L, ph = g.ph, hs = g.hs, ring = [];
  var face = function (a, h, kk) { var gr = Math.sin(a * L + ph) * 0.5 + 0.5; return self.mix(self.mix(B[1], kk % 3 ? B[2] : B[0], 0.25 + 0.4 * ((kk * 7) % 5) / 5), gr > 0.5 ? B[2] : B[4], Math.abs(gr - 0.5) * (h < 0.8 ? 1 : 0.6)); };
  for (i = 0; i < hs.length; i++) {
    var rr = [];
    for (k = 0; k < n; k++) { var a = k / n * 6.2832 + hs[i] * 0.02, q = g.rad(a, hs[i]); rr.push([Math.cos(a) * q, hs[i], Math.sin(a) * q]); }
    ring.push(rr);
  }
  for (i = 0; i < hs.length - 1; i++) for (k = 0; k < n; k++) { var k2 = (k + 1) % n; T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], face((k + 0.5) / n * 6.2832, (hs[i] + hs[i + 1]) / 2, k)); }
  var hT = hs[hs.length - 1];
  for (i = 0; i < L; i++) {
    var ra = (Math.PI / 2 - ph + i * 6.2832) / L, len = 0.7 + r() * 0.6, w = (r() - 0.5) * 0.7, pts = [], rs = [];
    for (j = 0; j < 3; j++) { var t = j / 2, dd = 0.9 + len * t, aa = ra + w * t * t; pts.push([Math.cos(aa) * dd, 0.34 * Math.pow(1 - t, 2) - 0.03, Math.sin(aa) * dd]); rs.push(0.2 * (1 - t) + 0.03); }
    this.tube(T, pts, rs, 4, function (t, up) { return self.mix(B[up > 0 ? 2 : 4], B[1], 0.35 + 0.3 * t); });
  }
  var m = form === 5 ? 3 : 2, a0 = r() * 6.28;
  for (i = 0; i < m; i++) {
    var la = a0 + i / m * 6.2832 + (r() - 0.5) * 0.5, ls = 0.5 + r() * 0.25, R0 = m === 3 ? 0.5 : 0.6, C = Math.cos(la), S = Math.sin(la);
    this.tube(T, [[C * 0.22, hT - 0.7, S * 0.22], [C * (0.3 + ls), hT + 1.1, S * (0.3 + ls)], [C * (0.5 + ls * 2.2), hT + 4.5, S * (0.5 + ls * 2.2)], [C * (0.6 + ls * 5), 26, S * (0.6 + ls * 5)]],
      [R0 * 1.12, R0, R0 * 0.8, R0 * 0.5], 6, function (t, up) { return self.mix(B[1], up > 0 ? B[2] : B[3], 0.6); });
  }
  var F = ['#a3282a', '#c2402a', '#8c2230', '#d8702e'];
  for (i = 0; i < 3; i++) {
    var ba = a0 + 1.2 + i * 2.1 + (r() - 0.5) * 0.6, bh = 1.75 + i * 0.5 + r() * 0.3, bl = 1.0 + r() * 0.45, bc = Math.cos(ba), bs = Math.sin(ba);
    var e = [bc * (0.8 + bl), bh + 0.75, bs * (0.8 + bl)];
    this.tube(T, [[bc * 0.7, bh, bs * 0.7], [bc * (0.8 + bl * 0.55), bh + 0.3, bs * (0.8 + bl * 0.55)], e], [0.24, 0.16, 0.07], 4, function (t, up) { return self.mix(B[up > 0 ? 2 : 3], B[1], 0.4); });
    for (j = 0; j < 2; j++) { var sd = j ? (i % 2 ? 0.42 : -0.42) : 0; this.blob(T, [e[0] - bc * j * 0.3 - bs * sd, e[1] + 0.06 - j * 0.14, e[2] - bs * j * 0.3 + bc * sd], 0.5 - j * 0.12 + r() * 0.08, F[(i + j + form) % 4], r); }
  }
  return T.geo();
};
Forest.V.blob = function (T, c, s, hex, r) {
  var g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), p = g.attributes.position, i, j;
  for (i = 0; i < p.count; i += 3) {
    var v = [];
    for (j = 0; j < 3; j++) { var x = p.getX(i + j), y = p.getY(i + j), z = p.getZ(i + j), k = s * (0.66 + 0.62 * Math.abs(Math.sin(x * 7.3 + z * 5.1 + y * 3.7 + c[0] * 9 + c[2] * 5))); v.push([c[0] + x * k, c[1] + y * k * 0.6, c[2] + z * k]); }
    T.t(v[0], v[1], v[2], this.mix(hex, r() < 0.5 ? '#f0a050' : '#5a1420', 0.06 + r() * 0.14));
  }
};

Forest.V.drifts = function (c, N) {
  var i, L = c.hills = [], w = {}, white = Models.color('#ffffff');
  for (i = 0; i < c.walls.length; i++) {
    var v = c.walls[i], x = v.x + v.w / 2, y = v.y + v.h / 2, k = U.clamp((Forest.bioAt(x, y, w).winter - 0.5) / 0.45, 0, 1), big = Math.max(v.w, v.h), sm = Math.min(v.w, v.h), s, q, a = 0;
    if (k <= 0) continue;
    if (v.rw) s = q = v.rw.m * (v.kind === 'stump' ? 1.9 : 1.62) + 14;
    else if (v.kind === 'stone') s = q = big * 0.86 + 6;
    else if (big > sm * 1.6) { s = big * 0.58 + 12; q = sm * 0.9 + 14; a = v.w > v.h ? 0 : Math.PI / 2; }
    else s = q = big * 0.85 + 10;
    L.push({ x: x, y: y, a: a, s: s, sq: q, hk: k * k * (3 - 2 * k) });
    N.push({ k: 'f_drift', x: x, y: y, a: a, s: s, sq: q, h: 0.45, c: white, wl: v });
  }
};

Forest.V.KIT.winter = function (H) {
  var r = H.r, c = H.c, ox = H.ox, oy = H.oy, b = H.b, self = Forest.V, hl = c.hills || [], i, j, m, t, a, d, x, y, p;
  var LC = ['#b02a24', '#c8402a', '#de7428', '#f0b040', '#8e2030', '#d05a2a'], MC = ['#b8302a', '#d8622a', '#eaa83a', '#a02434', '#cf4a28'], WH = ['#ffffff', '#f2f6fc'];
  var pick = function (L) { return L[Math.floor(r() * L.length)]; };
  var round = function (x, y, R) { var a = r() * 6.28, d = R * Math.sqrt(r()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  var leaf = function (x, y, cl, pad) { H.add('f_leaf', x, y, 10 + r() * 5, cl || pick(LC), null, pad === undefined ? 2 : pad, 40, self.hillAt(hl, x, y)); };
  var hoar = function (x, y, pad, road) { H.add('f_hoar', x, y, 13 + r() * 11, pick(['#ffffff', '#f4f0e0', '#e4eef8']), null, pad === undefined ? 3 : pad, road, self.hillAt(hl, x, y) * 0.7); };
  var clod = function (x, y, s) { H.add('f_clod', x, y, s || 5 + r() * 6, pick(WH), null, 2, 58, self.hillAt(hl, x, y) * 0.8); };
  var berry = function (x, y) { H.add('f_berry', x, y, 17 + r() * 9, '#ffffff', null, 10); };
  for (i = 0; i < c.walls.length; i++) {
    t = c.walls[i];
    if (t.kind === 'trunk') {
      p = pick(LC);
      m = 13 + Math.floor(r() * 7);
      for (j = 0; j < m; j++) { a = r() * 6.28; d = t.R * (1.4 + r() * r() * 1.9); leaf(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, r() < 0.55 ? p : null, 0); }
      for (j = 0; j < 4; j++) { a = r() * 6.28; d = t.R * (1.6 + r() * 1.1); hoar(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, 2); }
      for (j = 0; j < 2; j++) { a = r() * 6.28; d = t.R * (1.7 + r() * 0.8); clod(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d); }
      if (r() < 0.55) { a = r() * 6.28; d = t.R * (1.8 + r() * 0.7); berry(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d); }
    } else if (t.low && !t.bs) {
      x = t.x + t.w / 2; y = t.y + t.h / 2; d = Math.max(t.w, t.h) / 2 + 16;
      for (j = 0; j < 4; j++) { a = r() * 6.28; hoar(x + Math.cos(a) * d, y + Math.sin(a) * d * (t.w > t.h ? 0.6 : 1)); }
      for (j = 0; j < 2; j++) { a = r() * 6.28; clod(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      a = r() * 6.28; leaf(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
  }
  for (i = 0; i < c.paths.length; i++) for (j = 0, p = c.paths[i]; j < p.length - 1; j++) {
    var A = p[j], B = p[j + 1], dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    if (A.x < ox - 40 || A.x >= ox + b + 40 || A.y < oy - 40 || A.y >= oy + b + 40) continue;
    for (var sd = -1; sd <= 1; sd += 2) {
      t = r(); d = (62 + r() * 34) * sd; x = A.x + dx * t - dy / L * d; y = A.y + dy * t + dx / L * d;
      var ro = r();
      if (ro < 0.5) hoar(x, y, 3, 57); else if (ro < 0.68) clod(x, y); else if (ro < 0.9) leaf(x, y); else berry(x - dy / L * 14 * sd, y + dx / L * 14 * sd);
    }
  }
  m = 13 + Math.floor(r() * 4);
  for (i = 0; i < m; i++) {
    x = ox + r() * b; y = oy + r() * b;
    var kind = r(), n, q;
    if (kind < 0.18) { p = pick(LC); n = 6 + Math.floor(r() * 5); for (j = 0; j < n; j++) { q = round(x, y, 62); leaf(q[0], q[1], r() < 0.6 ? p : null); } }
    else if (kind < 0.54) {
      n = 1 + Math.floor(r() * 2.6);
      for (j = 0; j < n; j++) {
        q = round(x, y, 74); p = pick(MC);
        H.add('f_maple', q[0], q[1], 27 + r() * 17, p, null, 24, 72);
        for (var z = 0; z < 4; z++) { var q1 = round(q[0], q[1], 42); leaf(q1[0], q1[1], p); }
      }
      for (j = 0; j < 2; j++) { q = round(x, y, 80); hoar(q[0], q[1]); }
    }
    else if (kind < 0.72) { n = 1 + Math.floor(r() * 2.5); for (j = 0; j < n; j++) { q = round(x, y, 52); berry(q[0], q[1]); } for (j = 0; j < 3; j++) { q = round(x, y, 60); hoar(q[0], q[1]); } }
    else if (kind < 0.88) { n = 7 + Math.floor(r() * 6); for (j = 0; j < n; j++) { q = round(x, y, 66); hoar(q[0], q[1]); } }
    else { n = 2 + Math.floor(r() * 3); for (j = 0; j < n; j++) { q = round(x, y, 36); H.add('f_pebble', q[0], q[1], 9 + r() * 13, '#ffffff', null, 4); } for (j = 0; j < 3; j++) { q = round(x, y, 46); clod(q[0], q[1]); } }
  }
  for (i = 0; i < 4; i++) leaf(ox + r() * b, oy + r() * b);
  for (i = 0; i < 34; i++) hoar(ox + r() * b, oy + r() * b);
  for (i = 0; i < 8; i++) clod(ox + r() * b, oy + r() * b);
  for (i = 0; i < 4; i++) H.add('f_twig', ox + r() * b, oy + r() * b, 22 + r() * 16, '#cfc4be', null, 6);
  if (r() < 0.75) {
    x = ox + b * (0.15 + r() * 0.7); y = oy + b * (0.15 + r() * 0.7); a = r() * 6.28; m = 14 + Math.floor(r() * 12); d = (r() - 0.5) * 0.16;
    for (i = 0; i < m; i++) {
      a += d + (r() - 0.5) * 0.12; x += Math.cos(a) * 15; y += Math.sin(a) * 15;
      var of = i & 1 ? 4.2 : -4.2;
      H.add('f_paw', x - Math.sin(a) * of, y + Math.cos(a) * of, 4.6, '#93abcd', null, 10, 60, 0.5, a + (r() - 0.5) * 0.2);
    }
  }
  var w = {};
  for (i = 0; i < c.pools.length; i++) {
    var P = c.pools[i], k = Forest.bioAt(P.x, P.y, w).winter;
    if (k > 0.55 && r() < 0.4 && P.r > 40) { a = r() * 6.28; d = Math.max(0, P.r - 20) * (0.4 + 0.5 * r()); H.res.props.push({ k: 'f_floe', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, a: r() * 6.28, s: 7 + r() * 9, dy: 0.9, c: H.col('#ffffff') }); }
    if (P.r > 40 && r() < 0.5) for (j = 0; j < 3; j++) { a = r() * 6.28; H.add('f_hoar', P.x + Math.cos(a) * (P.r + 9), P.y + Math.sin(a) * (P.r + 9), 16 + r() * 9, '#f4f0e0', null, 1, 50); }
  }
  if (window.NewYear && NewYear.on && View3D.props.nyFir && r() < 0.07) {
    x = ox + b * (0.2 + r() * 0.6); y = oy + b * (0.2 + r() * 0.6); d = 27 + r() * 7;
    if (H.free(x, y, 60, 100) && Forest.bioAt(x, y, w).winter > 0.6) {
      H.res.props.push({ k: 'nyFir', x: x, y: y, a: r() * 6.28, s: d, c: H.col('#ffffff') });
      if (View3D.props.nyBulb) H.res.props.push({ k: 'nyBulb', x: x, y: y, dy: d * 3.32, a: 0.6, s: 4.2, c: H.col('#ffe27a') });
    }
  }
};

Forest.V.markUnder = function (V) {
  var M = Bosses.marks, w = Math.max(this.wC.winter, 0.6 * this.wC.spring * (1 - (V.dark || 0)), 0.85 * this.wC.summer * (1 - 0.6 * (V.dark || 0)), 1.5 * Forest.al), c = this._mu || (this._mu = Models.color('#1f3352')), i, k, dk = 0.42 * w * (1 - 0.45 * (V.dark || 0) * (1 - Forest.al)); if (Forest.al > 0.3) c = this._mu2 || (this._mu2 = Models.color('#1c0610'));
  if (w < 0.05) return;
  for (i = 0; i < M.length; i++) {
    var m = M[i];
    if (m.wind || m.keg || m.bolt || m.kw) continue;
    if (m.k === 'line') V.lines.strip(V.lines.line(m.x - Math.cos(m.a) * 4, m.y - Math.sin(m.a) * 4, m.x + Math.cos(m.a) * (m.len + 4), m.y + Math.sin(m.a) * (m.len + 4), m.w + 9, 1.5), c, m.len + 8, -Math.min(m.len * 0.18, 70), -1, dk);
    else if (m.k === 'disc' && m.r > 0) { k = V.rings.put(m.x, 1.5, m.y, 0, m.r + 5, 1, m.r + 5); V.rings.disc(k, c, 0, 0, 1, dk); }
    else if (m.k === 'ring' && !m.da) { var R = m.r + m.w / 2 + 4; k = V.rings.put(m.x, 1.5, m.y, 0, R, 1, R); V.rings.disc(k, c, Math.min(0.95, (m.w + 8) / R), 0, 0, dk); }
    else if (m.k === 'ring') {
      var n = Math.max(3, Math.min(16, Math.ceil(Math.abs(m.da) * m.r / 55))), st = m.da / n, j;
      for (j = 0; j < n; j++) { var a0 = m.a0 + j * st, a1 = a0 + st; V.lines.strip(V.lines.line(m.x + Math.cos(a0) * m.r, m.y + Math.sin(a0) * m.r, m.x + Math.cos(a1) * m.r, m.y + Math.sin(a1) * m.r, m.w + 9, 1.5), c, Math.abs(st) * m.r, 0, 0, dk); }
    }
  }
};

Forest.V.raftOn = function (V, t, g, i) {
  if (!this.raft || !World.wet(t.x, t.y, 0)) return;
  var T = Game.time, b = Math.sin(T * 2.3 + i * 1.7), z = 0.055 * Math.sin(T * 1.6 + i * 2.1), y = 1.2 + b * 0.7, q = (T * 0.45 + i * 0.37) % 1, R = 15 + 15 * q, k;
  g.position.y = y + 1.6; g.rotation.z = z;
  this.raft.putR(t.x, y, t.y, 0, (t.x * 0.7) % 3, z, 12);
  k = V.rings.put(t.x, 1.1, t.y, 0, R, 1, R); V.rings.disc(k, V.markCol('#dff6ff'), 1.6 / R, 0, 0, 0.42 * (1 - q));
};
Forest.raft2 = function (ctx, t) {
  if (!World.wet(t.x, t.y, 0)) return;
  var i, q = (Game.time * 0.45 + t.x * 0.013 + 9) % 1;
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#dff6ff'; ctx.globalAlpha = 0.45 * (1 - q); ctx.beginPath(); ctx.arc(0, 0, 17 + 14 * q, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#8a5f34'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6;
  for (i = 0; i < 8; i++) { ctx.strokeStyle = i % 2 ? '#f4efe4' : '#ff7a2e'; ctx.beginPath(); ctx.arc(0, 0, 13, i * Math.PI / 4, (i + 1) * Math.PI / 4 + 0.03); ctx.stroke(); }
};

Forest.V.gemUnder = function (V) {
  var L = Game.gems, dk = V.dark || 0, w = Math.max(this.wC.winter, 0.5 * this.wC.summer * (1 - 0.6 * dk), 0.9 * Forest.al) * (1 - 0.35 * dk), c = this._mu || (this._mu = Models.color('#1f3352')), i, k, g;
  if (w < 0.05) return;
  for (i = 0; i < L.length; i++) { g = L[i]; k = V.shadows.put(g.x, 0.7, g.y - 4, 0, g.r * 2, 1, g.r * 2); if (k < 0) break; V.shadows.disc(k, c, 0, 0.6, 1, w); }
};

Forest.V.flakes = function (V) {
  var N = 1700, r = World.rng(5, 12), P = new Float32Array(N * 3), R = new Float32Array(N), i;
  for (i = 0; i < N * 3; i++) P[i] = r();
  for (i = 0; i < N; i++) R[i] = r();
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 1));
  var m = new THREE.ShaderMaterial({
    uniforms: { uTime: this.BU.uBioT, uC: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color(1, 1, 1) }, uPx: { value: 1 }, uOn: { value: 0 } },
    vertexShader: [
      'uniform float uTime; uniform vec3 uC; uniform float uPx; attribute float aR; varying float vA;',
      'void main() {',
      '  vec3 box = vec3(2000.0, 520.0, 1700.0);',
      '  vec3 o = uC - box * 0.5; o.y = 0.0;',
      '  vec3 d = vec3(sin(uTime * 0.6 + aR * 6.283) * 20.0 + uTime * 9.0, -uTime * (22.0 + 22.0 * aR), cos(uTime * 0.45 + aR * 9.0) * 14.0);',
      '  vec3 w = mod(position * box + d - o, box) + o;',
      '  vec4 mv = modelViewMatrix * vec4(w, 1.0);',
      '  gl_PointSize = uPx * (2.6 + 3.2 * aR * aR) * (1100.0 / max(1.0, -mv.z));',
      '  vA = smoothstep(0.0, 60.0, w.y) * smoothstep(520.0, 400.0, w.y);',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n'),
    fragmentShader: [
      'uniform vec3 uCol; uniform float uOn; varying float vA;',
      'void main() {',
      '  float d = length(gl_PointCoord - 0.5);',
      '  if (d > 0.5) discard;',
      '  gl_FragColor = vec4(uCol, smoothstep(0.5, 0.2, d) * 0.92 * vA * uOn);',
      '}'].join('\n'),
    transparent: true, depthWrite: false
  });
  var p = this.snowP = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = 8; p.visible = false;
  V.scene.add(p);
};
Forest.V.snowSync = function (V) {
  var p = this.snowP, w = this.wC.winter, u = p.material.uniforms, lv = Quality.level(), k = U.clamp((w - 0.2) / 0.7, 0, 1);
  p.visible = k > 0;
  if (!p.visible) return;
  p.geometry.setDrawRange(0, Math.round((lv >= 2 ? 1700 : (lv >= 1 ? 1000 : 420)) * k));
  u.uC.value.set(V.camera.position.x - V.off.x, 0, V.camera.position.z - V.off.z);
  u.uPx.value = V.renderer.getPixelRatio() * Math.min(1.4, Math.max(0.6, V.h / 900 || 1));
  u.uOn.value = Math.min(1, k * 2);
  u.uCol.value.setRGB(1, 1, 1).lerp(this._sn || (this._sn = new THREE.Color('#a8bcdc')), V.lit || 0);
};

Forest.V.HUE = ['#28e0b8', '#8a5cff', '#e05ad8', '#3f9cff', '#7dffb0'];
Forest.V.HUK = [1, 0.74, 0.95, 0.82, 0.9];
Forest.V.RIM = '#00e0c4';
Forest.V.GLK = { plant: 0.9, pool: 1, vein: 0.42, rim: 0.55, halo: 0.3, halos: 26 };
Forest.V.LM = { S: 512, W: 2560, old: true };

Forest.BFOE = {
  spring: { amphibian: 3, runner: 1.5, grunt: 1.4, beetle: 1.4, nest: 1.3, patrol: 1.3, recon: 1.2, bunker: 0.5, howitzer: 0.5, airdrop: 0.5, spotter: 0.5 },
  summer: { bunker: 1.6, howitzer: 1.6, roller: 1.5, charger: 1.4, patrol: 1.2, bayonet: 1.2, amphibian: 0.3, pontoon: 0.3 },
  autumn: { patrol: 1.5, recon: 1.5, spotter: 1.4, hooker: 1.3, bayonet: 1.2 },
  winter: { barrier: 1.5, airdrop: 1.5, medic: 1.4, link: 1.4, courier: 1.3, muter: 1.3, amphibian: 0.5 }
};
Forest.BCROWD = { spring: 1.35 };
Forest.BMAX = { spring: { amphibian: 2 } };
Forest.bioFoe = function (k) {
  var w = this.biomeW(), m = 0, b, T;
  if (!w) return 1;
  for (b in w) { T = this.BFOE[b]; m += w[b] * ((T && T[k]) || 1); }
  return m;
};
Forest.bioCrowd = function () {
  var w = this.biomeW(), m = 1, b;
  if (w) for (b in this.BCROWD) m += w[b] * (this.BCROWD[b] - 1);
  return m;
};
Forest.bioMax = function (k) {
  var w = this.biomeW(), m = 0, b;
  if (w) for (b in this.BMAX) m += w[b] * (this.BMAX[b][k] || 0);
  return Math.round(m);
};

Forest.V.springU = function () {
  var L = this.LM, c = document.createElement('canvas'), i, j;
  c.width = c.height = L.S;
  L.g = c.getContext('2d');
  L.t = new THREE.CanvasTexture(c); L.t.generateMipmaps = false; L.t.minFilter = THREE.LinearFilter; L.t.flipY = false;
  L.sp = [];
  for (i = 0; i < this.HUE.length; i++) {
    var s = document.createElement('canvas'), q = Models.color(this.HUE[i]); s.width = s.height = 64;
    var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32), rgb = [q.r, q.g, q.b].map(function (v) { return Math.round(Math.sqrt(v) * 255); }).join(',');
    for (j = 0; j <= 6; j++) gr.addColorStop(j / 6, 'rgba(' + rgb + ',' + (0.5 + 0.5 * Math.cos(Math.PI * j / 6)) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    L.sp.push(s);
  }
  var U = this.BU;
  U.uBioD = { value: 0 }; U.uBioE = { value: L.t }; U.uBioF = { value: new THREE.Vector3(0, 0, 1 / L.W) };
};
Forest.V.lightDraw = function (V) {
  var L = this.LM, g = L.g, S = L.S, N = this.nGl || [], sc = S / L.W, i, cx = this.nX, cy = this.nY, k = this.GLK.pool;
  L.old = false;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter';
  for (i = 0; i < N.length; i++) {
    var d = N[i], r = d.gl[0] * sc;
    g.globalAlpha = Math.min(1, d.gl[1] * k * this.HUK[d.gl[2]]);
    g.drawImage(L.sp[d.gl[2]], (d.x - cx) * sc + S / 2 - r, (d.y - cy) * sc + S / 2 - r, r * 2, r * 2);
  }
  L.t.needsUpdate = true;
  this.BU.uBioF.value.set(cx, cy, 1 / L.W);
};
Forest.V.springSync = function (V, gc) {
  this.matBloom.color.copy(gc);
  this.BU.uBioD.value = V.dark || 0;
  this.pollSync(V);
  if (this.LM.old && (V.dark > 0.02 || Forest.al > 0)) this.lightDraw(V);
};
Forest.V.LITE = 'uniform vec2 uAlR;\nuniform sampler2D uBioE;\nuniform vec3 uBioF;\nvec3 bLite(vec2 q) { vec2 p = (q - uBioF.xy) * uBioF.z + 0.5; vec3 c = texture2D(uBioE, p).rgb; c *= c * (1.0 - smoothstep(0.45, 0.5, max(abs(p.x - 0.5), abs(p.y - 0.5)))); return mix(c, vec3(1.2, 0.05, 0.03) * max(c.r, max(c.g, c.b)) * uAlR.y, uAlR.x); }\n';
Forest.V.springVert = function (s, kind, flat, glow) {
  if (kind === 'drift') return '';
  if (flat) return 'uniform float uBioD;\nuniform float uBioH;\n' + this.LITE;
  s.vertexShader = 'uniform float uBioH;\nvarying vec3 vBioE;\n' + this.LITE + (glow ? 'attribute vec2 aGl;\nvarying float vGl;\n' : '') +
    s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vBioE = uBioH > 0.02 && vBioK.r > 0.01 ? bLite(bWp.xz) * uBioH * exp(-max(0.0, bWp.y) / 75.0) : vec3(0.0);\n');
  if (glow) s.fragmentShader = 'const bool bBk = ' + (kind === 'jungle') + ';\n' + s.fragmentShader;
  if (glow) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vGl = aGl.x;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb = color * mix(vec3(1.0), instanceColor.rgb, aGl.y);\n#endif');
  return 'uniform float uBioD;\nuniform float uBioH;\nuniform vec2 uAlR;\nvarying vec3 vBioE;\n' + (glow ? 'varying float vGl;\n' : '');
};
Forest.V.GLOW = [
  '#ifdef DOUBLE_SIDED\n if (bBk && !gl_FrontFacing && vGl < 0.001) discard;\n#endif',
  ' if (vGl > 0.001) {',
  '  float gP = uBioS > 0.5 ? 0.9 + 0.1 * sin(uBioT * 1.25 + bQ.x * 0.011 + bQ.y * 0.007) : 0.9;',
  '  totalEmissiveRadiance += vColor.rgb * vGl * (0.08 + uBioD * ' + Forest.V.GLK.plant.toFixed(2) + ') * gP * (1.0 - 0.96 * uAlR.x);',
  ' }\n'
].join('\n');

Forest.V.LAYER.spring = {
  ground: [
    ' if (bK.r > 0.01) {',
    '  vec3 nA = texture2D(uBioN, bQ * 0.00052 + 0.21).rgb, vt = texture2D(uBioL_spring, bR / 430.0).rgb;',
    '  float nL = texture2D(uBioN, bR * 0.00034 + 0.57).r, dn = 1.0 - uBioD;',
    '  float w = smoothstep(0.06, 0.85, bK.r + (nA.r - 0.5) * 1.3 * bK.r * (1.0 - bK.r));',
    '  float lu = min(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 0.5);',
    '  vec3 g = mix(vec3(0.2, 1.42, 0.62), vec3(0.05, 1.04, 0.84), smoothstep(0.38, 0.68, nA.r));',
    '  g = mix(g, vec3(0.5, 0.44, 1.3), mix(smoothstep(0.64, 0.84, nA.g * 0.6 + nA.r * 0.4) * 0.45, smoothstep(0.45, 1.0, nL) * 0.22, dn));',
    '  g *= lu * (0.76 + 0.55 * vt.b + (0.34 - 0.22 * dn) * (nA.b - 0.5));',
    '  g *= 1.0 + vec3(1.7, 0.54, 0.17) * smoothstep(0.2, 0.85, (1.0 - nL) * 0.7 + nA.r * 0.3) * dn;',
    '  g = mix(g, vec3(0.1, 0.62, 0.5) * diffuse, vt.r * 0.3);',
    '  g = mix(g, mix(vec3(0.62, 0.3, 0.95), vec3(0.3, 0.95, 0.85), step(0.5, nA.g)) * diffuse, vt.g * 0.75);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, g, w);',
    '  if (uBioH > 0.02) {',
    '   vec3 lt = bLite(bQ), ab = diffuseColor.rgb / max(diffuse, vec3(0.05));',
    '   float pu = uBioS > 0.5 ? 0.8 + 0.2 * sin(uBioT * 1.25 + bQ.x * 0.009 + bQ.y * 0.012 + nA.r * 6.0) : 0.8;',
    '   float near = max(lt.r, max(lt.g, lt.b));',
    '   totalEmissiveRadiance += mix(ab, vec3(dot(ab, vec3(0.333)) * 1.5), 0.55) * lt * uBioH * 3.7;',
    '   totalEmissiveRadiance += (mix(vec3(0.05, 0.75, 0.6), vec3(0.32, 0.2, 0.95), smoothstep(0.4, 0.6, nA.g)) * (vt.r + vt.g) * (smoothstep(0.02, 0.4, near) + 0.35 * smoothstep(0.56, 0.72, nA.r))) * pu * uBioD * (1.0 - uAlR.x) * w * ' + Forest.V.GLK.vein.toFixed(2) + ';',
    '  }',
    ' }'
  ].join('\n'),
  thing: [
    ' if (bK.r > 0.01) {',
    '  float w = smoothstep(0.04, 0.7, bK.r), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  float gw = smoothstep(0.01, 0.1, diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * w;',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(0.28, 1.14, 0.88), gw * 0.9);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * vec3(0.03, 0.27, 0.2), smoothstep(0.75, 0.95, bN.y) * w * 0.35);',
    '  totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(0.2), 0.4) * vBioE * 1.5;',
    ' }'
  ].join('\n'),
  bloom: [
    ' totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(0.16), 0.35) * vBioE * 1.6;',
    ' if (bK.a > 0.02) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 0.97) * uBioG, smoothstep(0.02, 0.6, bK.a) * (0.25 + 0.5 * clamp(bN.y, 0.0, 1.0)));'
  ].join('\n'),
  trunk: [
    ' if (bK.r > 0.01) {',
    '  float w = smoothstep(0.04, 0.7, bK.r), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  float gw = smoothstep(0.01, 0.1, diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * w;',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(0.26, 1.14, 0.9), gw * 0.9);',
    '  float ms = smoothstep(0.35, 0.8, dot(bN, normalize(vec3(-0.6, 0.5, -0.5))) + 0.5 * exp(-vBioW.y / 26.0) + 0.24 * sin(vBioW.y * 0.09 + bQ.x * 0.07) * sin(bQ.y * 0.08 + 1.0));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.27, 0.2) * (0.9 + 0.5 * lu), ms * w * 0.8);',
    '  totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(0.2), 0.3) * vBioE * 1.7;',
    ' }'
  ].join('\n'),
  road: [
    ' if (bK.r > 0.01) {',
    '  float d = abs(vMapUv.y - 0.5) * 2.0, w = smoothstep(0.06, 0.8, bK.r), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  d += 0.05 * sin(bQ.x * 0.13) * sin(bQ.y * 0.11);',
    '  vec3 e = mix(lu * vec3(0.78, 0.66, 0.7) * 0.82, lu * vec3(0.16, 0.95, 0.68), smoothstep(0.5, 0.82, d));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, e, w);',
    '  if (uBioH > 0.02) totalEmissiveRadiance += mix(diffuseColor.rgb / max(diffuse, vec3(0.05)), vec3(0.22), 0.4) * bLite(bQ) * uBioH * 2.0;',
    ' }'
  ].join('\n'),
  rim: ' if (vColor.r < 0.003 && bK.r > 0.01) totalEmissiveRadiance += vColor.rgb * uBioD * (1.0 - 0.9 * uAlR.x) * ' + Forest.V.GLK.rim.toFixed(2) + ' * (uBioS > 0.5 ? 0.88 + 0.12 * sin(uBioT * 1.25 + bQ.x * 0.01 + bQ.y * 0.013) : 0.88);',
  tile: function (g, r, wrap) {
    var i, j, k;
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 240; i++) {
      var x = r() * 512, y = r() * 512, q = 12 + r() * 26, al = 0.3 + r() * 0.45;
      wrap(function (ox, oy) {
        if (x + ox < -40 || x + ox > 552 || y + oy < -40 || y + oy > 552) return;
        var gr = g.createRadialGradient(x + ox - q * 0.25, y + oy - q * 0.3, 0, x + ox, y + oy, q);
        gr.addColorStop(0, 'rgba(0,0,255,' + al + ')'); gr.addColorStop(0.8, 'rgba(0,0,255,' + al * 0.5 + ')'); gr.addColorStop(0.92, 'rgba(0,0,255,' + al * 0.3 + ')'); gr.addColorStop(0.97, 'rgba(0,0,255,0)'); gr.addColorStop(1, 'rgba(0,0,255,0)');
        g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2);
      });
    }
    for (i = 0; i < 130; i++) {
      var lx = r() * 512, ly = r() * 512, la = r() * 6.28, ls = 9 + r() * 10, lb = 0.22 + r() * 0.3;
      wrap(function (ox, oy) {
        if (lx + ox < -24 || lx + ox > 536 || ly + oy < -24 || ly + oy > 536) return;
        g.save(); g.translate(lx + ox, ly + oy); g.rotate(la);
        for (var u = -1; u <= 1; u += 2) { g.fillStyle = 'rgba(0,0,255,' + (u > 0 ? lb : lb * 0.45) + ')'; g.beginPath(); g.moveTo(-ls, 0); g.quadraticCurveTo(-ls * 0.1, u * ls * 0.85, ls, 0); g.closePath(); g.fill(); }
        g.restore();
      });
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    var line = function (x, y, a, n, w, dep) {
      var P = [[x, y]];
      for (j = 0; j < n; j++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 11; y += Math.sin(a) * 11; P.push([x, y]); }
      wrap(function (ox, oy) { g.strokeStyle = 'rgba(255,0,0,.85)'; g.lineWidth = w; g.beginPath(); P.forEach(function (p, z) { g[z ? 'lineTo' : 'moveTo'](p[0] + ox, p[1] + oy); }); g.stroke(); });
      if (dep < 2) for (k = 0; k < 2; k++) { var q = P[2 + Math.floor(r() * (P.length - 3))]; line(q[0], q[1], a + (r() < 0.5 ? 0.9 : -0.9), Math.round(n * 0.6), w * 0.62, dep + 1); }
    };
    for (i = 0; i < 9; i++) line(r() * 512, r() * 512, r() * 6.28, 13, 2.3, 0);
    for (i = 0; i < 90; i++) {
      var dx = r() * 512, dy = r() * 512, s = 1.2 + r() * 1.6;
      wrap(function (ox, oy) { g.fillStyle = 'rgba(0,255,0,.9)'; g.beginPath(); g.arc(dx + ox, dy + oy, s, 0, 6.3); g.fill(); });
    }
    g.globalCompositeOperation = 'source-over';
  }
};
Forest.V.ATM.spring = [
  { t: 0.00, sky: '#dcf6f6', bounce: '#2f9a84', hemi: 1.3, sun: '#fff0c8', sunI: 2.95, fog: '#9fded2', ground: '#ffffff' },
  { t: 0.32, sky: '#dcf6f6', bounce: '#2f9a84', hemi: 1.3, sun: '#fff0c8', sunI: 2.95, fog: '#9fded2', ground: '#ffffff' },
  { t: 0.46, sky: '#d2b6ee', bounce: '#3f7a88', hemi: 1.4, sun: '#ffb68c', sunI: 3.4, fog: '#c496b0', ground: '#ffeaf4' },
  { t: 0.60, sky: '#3a78a8', bounce: '#0f3c44', hemi: 0.95, sun: '#86c0ee', sunI: 0.8, fog: '#082836', ground: '#74aabc' },
  { t: 0.80, sky: '#3a78a8', bounce: '#0f3c44', hemi: 0.95, sun: '#86c0ee', sunI: 0.8, fog: '#082836', ground: '#74aabc' },
  { t: 0.91, sky: '#d8c4e8', bounce: '#3f8080', hemi: 1.15, sun: '#ffcfb0', sunI: 2.2, fog: '#b6b4cc', ground: '#ece6f2' },
  { t: 1.00, sky: '#dcf6f6', bounce: '#2f9a84', hemi: 1.3, sun: '#fff0c8', sunI: 2.95, fog: '#9fded2', ground: '#ffffff' }
];
Forest.V.rimW = function (w, q) { var k = U.clamp((w - 0.3) / 0.6, 0, 1); return k <= 0 ? 0 : Math.min(q.r * 0.14, (4 + 2.5 * Math.abs(Math.sin(q.x * 0.011 + q.y * 0.008))) * k); };

Forest.jungleRad = function (form) {
  var P = Math.PI / 2;
  if (form === 6) return { n: 15, L: 5, ph: P, hs: [-0.05, 0.2, 0.5, 0.95, 1.6, 2.6, 4.5, 12, 30], rad: function (a, h) { var f = Math.exp(-h / 0.75), c = 0.5 + 0.5 * Math.cos(a * 5); return (0.93 + f * (0.22 + 0.66 * c * c * c)) * (1 - h * 0.006); } };
  if (form === 7) {
    var rot = function (h) { return 2.3 * (1 - Math.exp(-Math.max(0, h) / 3)); };
    return { n: 12, L: 3, ph: P, rot: rot, hs: [-0.05, 0.22, 0.55, 1, 1.6, 2.3, 3.2, 4.4, 6, 9, 16, 30], rad: function (a, h) { var f = Math.exp(-h / 0.5); return (0.98 + 0.42 * f + Math.cos((a - rot(h)) * 3) * (0.17 + 0.05 * f)) * (1 - h * 0.006); } };
  }
  return { n: 11, L: 4, ph: 1, hs: [-0.05, 0.22, 0.55, 1.1, 2.2, 4, 9, 30], rad: function (a, h) { var f = Math.exp(-h / 0.5); return (0.96 + 0.46 * f + Math.sin(a * 4 + 1) * (0.03 + 0.12 * f)) * (1 - h * 0.006); } };
};
Forest.V.glowTri = function () {
  var T = this.tri(), t = T.t, tc = T.tc, geo = T.geo, G = [];
  T.g = 0; T.k = 0.25;
  T.t = function (a, b, c, h) { t(a, b, c, h); G.push(T.g, T.k, T.g, T.k, T.g, T.k); };
  T.tc = function (a, b, c, ha, hb, hc) { tc(a, b, c, ha, hb, hc); G.push(T.g, T.k, T.g, T.k, T.g, T.k); };
  T.tg = function (a, b, c, ha, hb, hc, ga, gb, gc) { tc(a, b, c, ha, hb, hc); G.push(ga, T.k, gb, T.k, gc, T.k); };
  T.geo = function () { var g = geo(); g.setAttribute('aGl', new THREE.BufferAttribute(new Float32Array(G), 2)); return g; };
  T.bead = function (p, s, hex, g) {
    var o = T.g, i, V = [[s, 0], [-s * 0.5, s * 0.87], [-s * 0.5, -s * 0.87]]; T.g = g;
    for (i = 0; i < 3; i++) { var a = V[i], b = V[(i + 1) % 3], A = [p[0] + a[0], p[1], p[2] + a[1]], B = [p[0] + b[0], p[1], p[2] + b[1]]; T.t([p[0], p[1] + s * 1.2, p[2]], B, A, hex); T.t([p[0], p[1] - s * 1.2, p[2]], A, B, hex); }
    T.g = o;
  };
  return T;
};
Forest.V.SH = {};
Forest.V.jungleTrunk = function (form) {
  var r = World.rng(form * 29 + 7, 53), T = this.glowTri(), self = this, g = Forest.trunkRad(form), n = g.n, hs = g.hs, ring = [], i, j, k;
  var rot = g.rot || function (h) { return h * 0.02; };
  var B = [['#6b5a78', '#83708f', '#4a3d5c', '#392f4a'], ['#7a5f62', '#967a78', '#54414c', '#41323e'], ['#4f6470', '#688088', '#37495a', '#2b394a']][form - 6];
  var HU = [[0, 2], [1, 3], [2, 0]][form - 6], mA = r() * 6.28, M = ['#177a66', '#23a084', '#0f5f58'];
  T.k = 1;
  for (i = 0; i < hs.length; i++) {
    var rr = [];
    for (k = 0; k < n; k++) { var a = k / n * 6.2832 + rot(hs[i]), q = g.rad(a, hs[i]); rr.push([Math.cos(a) * q, hs[i], Math.sin(a) * q, q]); }
    ring.push(rr);
  }
  for (i = 0; i < hs.length - 1; i++) for (k = 0; k < n; k++) {
    var k2 = (k + 1) % n, h = (hs[i] + hs[i + 1]) / 2, a1 = (k + 0.5) / n * 6.2832 + rot(h), av = (ring[i][k][3] + ring[i][k2][3]) / 2, mx = 0, z;
    for (z = 0; z < n; z++) mx = Math.max(mx, ring[i][z][3]);
    var c = this.mix(B[2], B[1], Math.pow(av / mx, 3) * 0.9 + 0.1 * ((k * 7) % 3));
    c = this.mix(c, B[0], 0.35);
    var m = Math.cos(a1 - mA) * 0.45 + 0.5 - h * 0.2 + r() * 0.25;
    if (m > 0.6) c = this.mix(c, this.mix(M[2], M[1], r()), Math.min(0.8, (m - 0.5) * 1.9));
    T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], c);
  }
  var top = ring[hs.length - 1];
  for (k = 0; k < n; k++) T.t(top[(k + 1) % n], top[k], [0, 30, 0], B[3]);
  var m2 = [5, 4, 4][form - 6], pt = function (a, h, q) { return [Math.cos(a) * q, h, Math.sin(a) * q]; };
  for (i = 0; i < m2; i++) {
    var ra = form === 6 ? i / 5 * 6.2832 : i / m2 * 6.2832 + r() * 0.8, len = 0.75 + r() * 0.7, wv = (r() - 0.5) * 0.9, P = [], R = [];
    for (j = 0; j < 4; j++) { var t = j / 3, aa = ra + wv * t * t; P.push(pt(aa, 0.36 * Math.pow(1 - t, 2) - 0.02, (form === 6 ? 1.25 : 0.95) + len * t)); R.push(0.2 * (1 - t) + 0.05); }
    this.tube(T, P, R, 4, function (t, up) { return self.mix(B[up > 0 ? 1 : 3], up > 0 ? M[1] : B[0], up > 0 ? 0.45 : 0.3); });
  }
  var S = this.SH[form] = [], sa = r() * 6.28;
  for (i = 0; i < 5; i++) {
    var ga = sa + i * 1.2566 + (r() - 0.5) * 0.5, gh = 0.75 + r() * 0.8, hu = this.HUE[HU[i % 2]], ns = 2 + (i & 1);
    S.push([ga, gh, HU[i % 2]]);
    for (j = 0; j < ns; j++) {
      var a2 = ga + (j % 2 ? 0.26 : -0.16) * (j ? 1 : 0.5), h2 = gh + j * 0.34, s2 = (0.44 - j * 0.08) * (0.85 + r() * 0.3), q2 = g.rad(a2, h2) * 0.95, C = Math.cos(a2), Q = Math.sin(a2), A = [], D = [], u;
      for (u = 0; u <= 4; u++) { var th = (u / 4 - 0.5) * 2.7, ox = Math.cos(th) * s2, oz = Math.sin(th) * s2; A.push([C * (q2 + ox) - Q * oz, h2, Q * (q2 + ox) + C * oz]); D.push([C * (q2 + ox * 0.86) - Q * oz * 0.88, h2 - 0.1, Q * (q2 + ox * 0.86) + C * oz * 0.88]); }
      var ce = pt(a2, h2 + 0.09, q2), dk = this.mix(hu, '#2a2344', 0.62);
      for (u = 0; u < 4; u++) { T.tg(ce, A[u], A[u + 1], dk, hu, hu, 0.05, 0.6, 0.6); T.g = 1; T.q(A[u], A[u + 1], D[u + 1], D[u], this.mix(hu, '#ffffff', 0.25)); T.g = 0; }
      var h3 = Math.max(0.1, h2 - 0.62), da = s2 * 0.75;
      var e0 = pt(a2 - da, h2 - 0.08, g.rad(a2 - da, h2) * 1.03), e1 = pt(a2 + da, h2 - 0.08, g.rad(a2 + da, h2) * 1.03), e2 = pt(a2, h3, g.rad(a2, h3) * 1.04), em = pt(a2, h2 - 0.08, g.rad(a2, h2) * 1.05);
      T.tg(e0, em, e2, dk, hu, dk, 0, 0.4, 0); T.tg(em, e1, e2, hu, dk, dk, 0.4, 0, 0);
    }
  }
  T.g = 0.002;
  var LV = '#1c6a58';
  if (form === 8) {
    var LP = [], LR = [];
    for (i = 0; i <= 22; i++) { var la = 0.6 + i * 0.62, lh = -0.02 + i * 0.27; LP.push(pt(la, lh, g.rad(la, lh) + 0.05)); LR.push(0.12 - i * 0.002); }
    this.tube(T, LP, LR, 3, function (t, up) { return self.mix(LV, up > 0 ? '#3fc09a' : '#123f48', 0.35); });
    for (i = 1; i < 22; i += 2) {
      var lp = LP[i], ln = Math.sqrt(lp[0] * lp[0] + lp[2] * lp[2]), lx = lp[0] / ln, lz = lp[2] / ln;
      T.bead([lp[0] + lx * 0.14, lp[1], lp[2] + lz * 0.14], 0.085, this.HUE[i % 4 === 1 ? 0 : 2], 1);
      if (i % 4 === 3) { var tp = [lp[0] + lx * 0.6, lp[1] - 0.1, lp[2] + lz * 0.6]; T.tc(lp, [lp[0] + lx * 0.34 - lz * 0.2, lp[1] + 0.16, lp[2] + lz * 0.34 + lx * 0.2], tp, LV, '#2aa583', '#4fd0a4'); T.tc(lp, [lp[0] + lx * 0.34 + lz * 0.2, lp[1] + 0.16, lp[2] + lz * 0.34 - lx * 0.2], tp, LV, '#23a084', '#4fd0a4'); }
    }
  }
  for (i = 0; i < 4; i++) {
    var va = sa + 0.6 + i * 1.57 + (r() - 0.5) * 0.5, vh = 2.2 + r() * 0.7, vq = g.rad(va, vh), vl = 0.9 + r() * 0.6, W = 0.035, tx = -Math.sin(va) * W, tz = Math.cos(va) * W, F = [];
    for (j = 0; j < 4; j++) { var vt = j / 3; F.push(pt(va, vh + 0.12 * Math.sin(vt * 3) - vl * vt * vt, vq + 0.42 * Math.sqrt(vt))); }
    for (j = 0; j < 3; j++) T.q([F[j][0] - tx, F[j][1], F[j][2] - tz], [F[j][0] + tx, F[j][1], F[j][2] + tz], [F[j + 1][0] + tx, F[j + 1][1], F[j + 1][2] + tz], [F[j + 1][0] - tx, F[j + 1][1], F[j + 1][2] - tz], LV);
    T.bead(F[2], 0.075, this.HUE[HU[1]], 1); T.bead(F[3], 0.11, this.HUE[HU[0]], 1);
  }
  return T.geo();
};
Forest.V.trunkGl = function (d, w) {
  var S = this.SH[w.form], i;
  if (!S) return;
  d.gl = [w.R * 3.1, 0.8, S[0][2]]; d.hl = [];
  for (i = 0; i < S.length; i++) {
    var a = S[i][0] + w.a, q = w.R * 1.35;
    if (Math.sin(a) > 0.1) d.hl.push([Math.cos(a) * q, Math.sin(a) * q, w.R * (S[i][1] + 0.2), w.R * 0.75, 0.8, S[i][2]]);
  }
};

Forest.V.leafT = function (T, a, L, H, W, c0, c1, side) {
  var c = Math.cos(a), s = Math.sin(a), ts = [0.05, 0.34, 0.68, 1], wd = [0.14, 1, 0.8, 0], i, u;
  var at = function (t, u, up) { var w = W * (t < 0.34 ? 0.14 + 0.86 * (t - 0.05) / 0.29 : (t < 0.68 ? 1 - 0.2 * (t - 0.34) / 0.34 : 0.8 * (1 - (t - 0.68) / 0.32))), d = L * t; return [c * d - s * u * w, 0.03 + H * Math.sin(t * 2.6) + Math.abs(u) * w * 0.38 + (up || 0), s * d + c * u * w]; };
  T.k = 0.15;
  for (u = -1; u <= 1; u += 2) {
    var cc = u > 0 ? c0 : this.mix(c0, '#0b4a4c', 0.28);
    for (i = 0; i < 3; i++) {
      T.tg(at(ts[i], 0), at(ts[i], u), at(ts[i + 1], 0), cc, cc, i === 2 ? c1 : cc, 0.22, 0, i === 2 ? 0.4 : 0.22);
      if (i < 2) T.tg(at(ts[i], u), at(ts[i + 1], u), at(ts[i + 1], 0), cc, i ? c1 : cc, cc, 0, 0, 0.22);
    }
  }
  T.k = 1;
  var hw = 0.022 * (W / 0.27);
  for (i = 0; i < 2; i++) { var p = at(ts[i], 0, 0.012), q = at(ts[i + 1], 0, 0.012), g0 = 1 - i * 0.2; T.g = g0; T.q([p[0] + s * hw, p[1], p[2] - c * hw], [p[0] - s * hw, p[1], p[2] + c * hw], [q[0] - s * hw * 0.8, q[1], q[2] + c * hw * 0.8], [q[0] + s * hw * 0.8, q[1], q[2] - c * hw * 0.8], '#ffffff'); }
  for (i = 0; i < side; i++) for (u = -1; u <= 1; u += 2) {
    var t0 = 0.2 + i * 0.2, b0 = at(t0, 0, 0.012), b1 = at(t0 + 0.07, 0, 0.012), e = at(t0 + 0.2, u * 0.86, 0.012);
    T.tg(b0, b1, e, '#ffffff', '#ffffff', '#ffffff', 0.7, 0.7, 0.25);
  }
  T.g = 0;
};
Forest.V.fanG = function () {
  var T = this.glowTri(), r = World.rng(71, 3), C = ['#1a9a80', '#25b48c', '#178078', '#20a69a', '#2abf8e'], i;
  for (i = 0; i < 5; i++) this.leafT(T, i / 5 * 6.2832 + (r() - 0.5) * 0.5, 0.86 + r() * 0.3, 0.34 + r() * 0.2, 0.26 + r() * 0.06, C[i], '#62e6b4', 3);
  return T.geo();
};
Forest.V.gfernG = function () {
  var T = this.glowTri(), r = World.rng(73, 5), n = 8, i, j, u;
  for (i = 0; i < n; i++) {
    var a = i / n * 6.2832 + (r() - 0.5) * 0.4, L = 0.82 + r() * 0.3, H = 0.4 + r() * 0.16, c = Math.cos(a), s = Math.sin(a), C0 = i % 2 ? '#147a6c' : '#188a6c', C1 = i % 3 ? '#52e0b0' : '#5ab4e8';
    var at = function (t, v, dy) { var d = L * t; return [c * d - s * v, 0.02 + H * Math.sin(t * 2.75) + dy, s * d + c * v]; };
    T.k = 0.3;
    for (j = 0; j < 5; j++) for (u = -1; u <= 1; u += 2) {
      var t0 = 0.1 + j * 0.17, w = 0.27 * Math.sin(0.5 + t0 * 2.5);
      T.tg(at(t0, 0, 0), at(t0 + 0.15, 0, 0), at(t0 + 0.2, u * w, -0.05), C0, C0, C1, 0, 0, 0.45);
    }
  }
  return T.geo();
};
Forest.V.BUD = [[0.4, 1, 0.42, 0.15], [2.6, 0.78, 0.38, 0.125], [4.5, 0.6, 0.32, 0.105]];
Forest.V.budG = function () {
  var T = this.glowTri(), self = this, i, k;
  for (i = 0; i < 3; i++) {
    var b = this.BUD[i], c = Math.cos(b[0]), s = Math.sin(b[0]), h = b[1], q = b[2], R = b[3];
    var P = [[0, 0, 0], [c * q * 0.1, h * 0.55, s * q * 0.1], [c * q * 0.55, h, s * q * 0.55], [c * q, h * 0.9, s * q]];
    T.k = 0.1;
    this.tube(T, P, [0.036, 0.028, 0.02, 0.016], 3, function (t, up) { return self.mix('#1f7a66', '#4a3a78', 0.25 + 0.5 * t); });
    var x = c * q, y = h * 0.9, z = s * q, up = [x, y + R * 0.25, z], dn = [x, y - R * 2.3, z], A = [];
    for (k = 0; k < 5; k++) { var a = k / 5 * 6.2832 + b[0]; A.push([x + Math.cos(a) * R, y - R * 0.95, z + Math.sin(a) * R]); }
    for (k = 0; k < 5; k++) {
      var k2 = (k + 1) % 5;
      T.k = 0.9; T.tg(up, A[k2], A[k], '#b8a8e0', '#ffffff', '#ffffff', 0.35, 1, 1); T.k = 0.72; T.tg(A[k], A[k2], dn, '#ffffff', '#ffffff', '#ffffff', 1, 1, 1.5);
    }
  }
  for (i = 0; i < 3; i++) this.leafT(T, 1.2 + i * 2.1, 0.42, 0.1, 0.1, '#17806e', '#35c09a', 0);
  return T.geo();
};
Forest.V.cupG = function () {
  var T = this.glowTri(), i, n = 6;
  for (i = 0; i < n; i++) {
    var a = i / n * 6.2832, p = function (da, q, h) { return [Math.cos(a + da) * q, h, Math.sin(a + da) * q]; };
    T.k = 1;
    T.tg(p(-0.5, 0.16, 0.2), p(0.5, 0.16, 0.2), p(-0.42, 0.56, 0.5), '#ffffff', '#ffffff', '#c8b8e8', 0.95, 0.95, 0.3);
    T.tg(p(0.5, 0.16, 0.2), p(0.42, 0.56, 0.5), p(-0.42, 0.56, 0.5), '#ffffff', '#c8b8e8', '#c8b8e8', 0.95, 0.3, 0.3);
    T.tg(p(-0.42, 0.56, 0.5), p(0.42, 0.56, 0.5), p(0, 0.95, 0.56), '#c8b8e8', '#c8b8e8', '#a08fd0', 0.3, 0.3, 0.12);
  }
  T.k = 0.4; T.bead([0, 0.3, 0], 0.13, '#eafff6', 1);
  T.k = 0.2; T.g = 0;
  for (i = 0; i < 4; i++) { var la = 0.5 + i * 1.57, lp = function (da, q, h) { return [Math.cos(la + da) * q, h, Math.sin(la + da) * q]; }; T.t([0, 0.04, 0], lp(-0.4, 0.55, 0.16), lp(0, 1.05, 0.06), '#1a9a80'); T.t([0, 0.04, 0], lp(0, 1.05, 0.06), lp(0.4, 0.55, 0.16), '#148070'); }
  return T.geo();
};
Forest.V.bellG = function () {
  var T = this.glowTri(), D = [[0, 0, 1, 0.4], [0.52, 0.2, 0.68, 0.29], [-0.4, 0.38, 0.56, 0.26], [0.1, -0.5, 0.46, 0.22]], i, k, n = 7;
  for (i = 0; i < D.length; i++) {
    var d = D[i], x = d[0], z = d[1], h = d[2], q = d[3], A = [], B = [];
    T.k = 0.5; T.g = 0.25;
    for (k = 0; k < 3; k++) { var a0 = k * 2.094, a1 = a0 + 2.094; T.t([x + Math.cos(a0) * 0.07, 0, z + Math.sin(a0) * 0.07], [x + Math.cos(a1) * 0.07, 0, z + Math.sin(a1) * 0.07], [x, h, z], '#d8f0e8'); }
    T.g = 0; T.k = 1;
    for (k = 0; k < n; k++) { var a = k / n * 6.2832; A.push([x + Math.cos(a) * q * 0.62, h - q * 0.2, z + Math.sin(a) * q * 0.62]); B.push([x + Math.cos(a) * q, h - q * 0.75, z + Math.sin(a) * q]); }
    for (k = 0; k < n; k++) {
      var k2 = (k + 1) % n;
      T.k = 0.8;
      T.tg([x, h + q * 0.12, z], A[k2], A[k], '#d8ccf4', '#c8bcec', '#c8bcec', 0.55, 0.4, 0.4);
      T.tg(A[k], A[k2], B[k2], '#c8bcec', '#c8bcec', '#ffffff', 0.4, 0.4, 1.35); T.tg(A[k], B[k2], B[k], '#c8bcec', '#ffffff', '#ffffff', 0.4, 1.35, 1.35);
    }
  }
  return T.geo();
};
Forest.V.sproutG = function () {
  var T = this.glowTri(), r = World.rng(79, 9), i, TP = ['#3fc79c', '#2aa58c', '#5fd8b0'];
  T.k = 0.7;
  for (i = 0; i < 5; i++) {
    var a = i / 5 * 6.2832 + r() * 0.8, c = Math.cos(a), s = Math.sin(a), L = 0.7 + r() * 0.4, h = 0.45 + r() * 0.4, w = 0.15 + r() * 0.06;
    var m0 = [c * L * 0.5 - s * w, h, s * L * 0.5 + c * w], m1 = [c * L * 0.5 + s * w, h, s * L * 0.5 - c * w], e = [c * L, h * 0.72, s * L];
    T.tc([0, 0, 0], m0, m1, '#0f5f58', '#1c9a80', '#22aa8a'); T.tg(m0, e, m1, '#1c9a80', TP[i % 3], '#22aa8a', 0, 0.12, 0);
  }
  return T.geo();
};
Forest.V.dotG = function () {
  var T = this.glowTri(), D = [[0, 0.3, 0.2, 0.26], [0.7, 0.22, -0.3, 0.2], [-0.55, 0.26, -0.45, 0.18]], i, k;
  T.k = 1;
  for (i = 0; i < 3; i++) for (k = 0; k < 4; k++) { var d = D[i], a = k * 1.5708 + i, p = function (da, q, h) { return [d[0] + Math.cos(a + da) * q, d[1] + h, d[2] + Math.sin(a + da) * q]; }; T.tg(p(-0.5, d[3] * 0.4, 0), p(0.5, d[3] * 0.4, 0), p(0, d[3], 0.05), '#ffffff', '#ffffff', '#e0d8ff', 0.9, 0.9, 0.35); }
  return T.geo();
};
Forest.V.padG = function () {
  var T = this.glowTri(), n = 10, k;
  for (k = 0; k < n; k++) {
    var a0 = 0.25 + k / n * 5.8, a1 = 0.25 + (k + 1) / n * 5.8, p = function (a, q, h) { return [Math.cos(a) * q, h, Math.sin(a) * q]; }, c = k % 2 ? '#1a8a74' : '#1f9a7c';
    T.k = 0.2; T.t([0, 0.02, 0], p(a1, 0.9, 0.03), p(a0, 0.9, 0.03), c);
    T.k = 1; T.tg(p(a0, 0.9, 0.03), p(a1, 0.9, 0.03), p(a1, 1, 0.09), '#8fd8c8', '#8fd8c8', '#ffffff', 0.15, 0.15, 0.7); T.tg(p(a0, 0.9, 0.03), p(a1, 1, 0.09), p(a0, 1, 0.09), '#8fd8c8', '#ffffff', '#ffffff', 0.15, 0.7, 0.7);
  }
  return T.geo();
};
Forest.V.springLow = function (nk) {
  var i, tm = this.trunkMat('jungle');
  for (i = 6; i < 9; i++) nk('f_trunk' + i, this.trunk(i), tm, 120, false);
  var m = this.matBloom = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 'bloom');
  nk('f_fan', this.fanG(), m, 300, true);
  nk('f_gfern', this.gfernG(), m, 400, false);
  nk('f_bud', this.budG(), m, 160, false);
  nk('f_cup', this.cupG(), m, 300, false);
  nk('f_bell', this.bellG(), m, 260, false);
  nk('f_sprout', this.sproutG(), m, 2200, false);
  nk('f_dot', this.dotG(), m, 700, false);
  nk('f_pad', this.padG(), m, 200, false);
};

Forest.V.KIT.spring = function (H) {
  var r = H.r, c = H.c, ox = H.ox, oy = H.oy, b = H.b, N = H.res.near, HU = this.HUE || Forest.V.HUE, BUD = Forest.V.BUD, i, j, t, a, d, x, y, q, m;
  var pick = function (L) { return L[Math.floor(r() * L.length)]; };
  var round = function (x, y, R) { var a = r() * 6.28, d = R * Math.sqrt(r()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  var mid = function (x, y, k) { for (var z = 0; z < c.glades.length; z++) { var g = c.glades[z], R = g.r * k; if (U.dist2(x, y, g.x, g.y) < R * R) return true; } return false; };
  var put = function (k, x, y, s, hu, pad, road, gl, hl) {
    if (mid(x, y, 0.74)) return null;
    var n = N.length; H.add(k, x, y, s, HU[hu], null, pad, road);
    if (N.length === n) return null;
    var o = N[n]; if (gl) o.gl = [gl[0], gl[1], hu]; if (hl) o.hl = hl;
    return o;
  };
  var SP = ['#ffffff', '#c8f0ff', '#e0d0ff', '#d0ffe8'];
  var sprout = function (x, y, s, pad, road) { if (!mid(x, y, 0.62) || r() < 0.25) H.add('f_sprout', x, y, s || 11 + r() * 10, pick(SP), null, pad === undefined ? 3 : pad, road); };
  var dots = function (x, y, hu) { if (!mid(x, y, 0.6)) H.add('f_dot', x, y, 9 + r() * 5, HU[hu], null, 3); };
  var fern = function (x, y, s, pad, road) { put('f_gfern', x, y, s || 27 + r() * 13, pick([0, 0, 3, 4]), pad === undefined ? 5 : pad, road || 74); };
  var fan = function (x, y, s, hu, pad, road) { put('f_fan', x, y, s, hu, pad === undefined ? 8 : pad, road || 84, [s * 1.7, 0.3]); };
  var cup = function (x, y, hu, road) { var s = 15 + r() * 7; put('f_cup', x, y, s, hu, 8, road || 74, [s * 3.4, 0.5], [[0, 0, s * 0.4, s * 1.35, 0.7]]); };
  var bell = function (x, y, hu, s) { s = s || 17 + r() * 8; put('f_bell', x, y, s, hu, 6, 72, [s * 4.2, 0.72], [[0, 0, s * 0.7, s * 1.5, 0.9]]); };
  var bud = function (x, y, hu, s) {
    s = s || 62 + r() * 24;
    var o = put('f_bud', x, y, s, hu, 14, 88, [s * 1.65, 0.85]);
    if (o) { o.hl = []; for (var z = 0; z < 2; z++) { var B = BUD[z], an = B[0] + o.a; o.hl.push([Math.cos(an) * B[2] * s, Math.sin(an) * B[2] * s, (B[1] * 0.9 - B[3]) * s, s * 0.32, 1]); } }
  };
  var ring = function (t, k0, k1) { var a = r() * 6.28, d = t.R * (k0 + r() * (k1 - k0)); return [t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d]; };
  for (i = 0; i < c.walls.length; i++) {
    t = c.walls[i];
    if (t.kind === 'trunk') {
      var h0 = Math.floor(r() * 4);
      for (j = 0; j < 4; j++) { q = ring(t, 1.5, 2.1); fan(q[0], q[1], 38 + r() * 20, (h0 + (j >> 1)) % 4, 2); }
      for (j = 0; j < 5; j++) { q = ring(t, 1.5, 2.4); fern(q[0], q[1], 32 + r() * 15, 2); }
      for (j = 0; j < 9; j++) { q = ring(t, 1.4, 2.7); sprout(q[0], q[1], 13 + r() * 10, 2); }
      for (j = 0; j < 3; j++) { q = ring(t, 1.5, 2.5); dots(q[0], q[1], (h0 + 1) % 4); }
      if (r() < 0.75) { q = ring(t, 1.5, 1.9); bell(q[0], q[1], (h0 + 2) % 4, 19 + r() * 9); }
      if (r() < 0.4) { q = ring(t, 1.9, 2.4); bud(q[0], q[1], (h0 + 1) % 4); }
      if (r() < 0.5) { q = ring(t, 1.8, 2.5); cup(q[0], q[1], (h0 + 3) % 4); }
    } else if (t.low && !t.bs) {
      x = t.x + t.w / 2; y = t.y + t.h / 2; d = Math.max(t.w, t.h) / 2 + 14;
      for (j = 0; j < 6; j++) { a = r() * 6.28; sprout(x + Math.cos(a) * d, y + Math.sin(a) * d * (t.w > t.h ? 0.6 : 1)); }
      a = r() * 6.28; fern(x + Math.cos(a) * (d + 10), y + Math.sin(a) * (d + 10), 26 + r() * 8);
      if (r() < 0.4) { a = r() * 6.28; bell(x + Math.cos(a) * (d + 4), y + Math.sin(a) * (d + 4), Math.floor(r() * 4), 14 + r() * 6); }
    }
  }
  for (i = 0; i < c.paths.length; i++) for (j = 0, q = c.paths[i]; j < q.length - 1; j++) {
    var A = q[j], B = q[j + 1], dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    if (A.x < ox - 40 || A.x >= ox + b + 40 || A.y < oy - 40 || A.y >= oy + b + 40) continue;
    for (var sd = -1; sd <= 1; sd += 2) {
      for (var rp = 0; rp < 2; rp++) { t = r(); d = (62 + r() * 26) * sd; sprout(A.x + dx * t - dy / L * d, A.y + dy * t + dx / L * d, 0, 3, 58); }
      t = r(); d = (78 + r() * 34) * sd; x = A.x + dx * t - dy / L * d; y = A.y + dy * t + dx / L * d; var ro = r();
      if (ro < 0.26) fern(x, y); else if (ro < 0.42) cup(x, y, Math.floor(r() * 4)); else if (ro < 0.6) dots(x, y, Math.floor(r() * 4)); else if (ro < 0.7) bell(x, y, Math.floor(r() * 4)); else if (ro < 0.77) bud(x - dy / L * 16 * sd, y + dx / L * 16 * sd, Math.floor(r() * 4)); else if (ro < 0.86) fan(x - dy / L * 18 * sd, y + dx / L * 18 * sd, 30 + r() * 10, Math.floor(r() * 4));
    }
  }
  for (i = 0; i < c.glades.length; i++) {
    var gd = c.glades[i], gr = World.rng(Math.round(gd.x), Math.round(gd.y));
    for (j = 0; j < 18; j++) {
      a = (j + gr() * 0.8) / 18 * 6.2832; d = gd.r * (0.84 + gr() * 0.3); x = gd.x + Math.cos(a) * d; y = gd.y + Math.sin(a) * d; var g1 = gr(), hh = Math.floor(gr() * 4);
      if (x < ox || x >= ox + b || y < oy || y >= oy + b) continue;
      if (g1 < 0.34) fan(x, y, 34 + r() * 14, hh); else if (g1 < 0.62) fern(x, y, 32 + r() * 12); else if (g1 < 0.78) bud(x, y, hh); else if (g1 < 0.9) cup(x, y, hh); else bell(x, y, hh);
      for (m = 0; m < 2; m++) { q = round(x, y, 46); sprout(q[0], q[1]); }
    }
  }
  m = 8 + Math.floor(r() * 3);
  for (i = 0; i < m; i++) {
    x = ox + r() * b; y = oy + r() * b;
    var kd = r(), hu = Math.floor(r() * 4), n;
    if (kd < 0.28) { n = 3 + Math.floor(r() * 3); for (j = 0; j < n; j++) { q = round(x, y, 66); fern(q[0], q[1]); } }
    else if (kd < 0.48) { for (j = 0; j < 2; j++) { q = round(x, y, 56); fan(q[0], q[1], 30 + r() * 12, hu); } }
    else if (kd < 0.64) { n = 2 + Math.floor(r() * 3); for (j = 0; j < n; j++) { q = round(x, y, 58); cup(q[0], q[1], hu); } for (j = 0; j < 4; j++) { q = round(x, y, 74); dots(q[0], q[1], hu); } }
    else if (kd < 0.8) { for (j = 0; j < 2; j++) { q = round(x, y, 44); bell(q[0], q[1], hu); } }
    else { bud(x, y, hu); q = round(x, y, 60); fern(q[0], q[1]); }
    for (j = 0; j < 6; j++) { q = round(x, y, 84); sprout(q[0], q[1]); }
  }
  for (i = 0; i < 46; i++) sprout(ox + r() * b, oy + r() * b);
  for (i = 0; i < 9; i++) dots(ox + r() * b, oy + r() * b, Math.floor(r() * 4));
  for (i = 0; i < 3; i++) cup(ox + r() * b, oy + r() * b, Math.floor(r() * 4));
  for (i = 0; i < 4; i++) H.add('f_pebble', ox + r() * b, oy + r() * b, 8 + r() * 11, '#c4d4dc', null, 4);
  for (i = 0; i < 2; i++) H.add('f_twig', ox + r() * b, oy + r() * b, 22 + r() * 16, '#b8a8c0', null, 6);
  var w = {};
  for (i = 0; i < c.pools.length; i++) {
    var P = c.pools[i];
    if (Forest.bioAt(P.x, P.y, w).spring < 0.55 || P.r < 36) continue;
    n = r() < 0.4 ? 1 + Math.floor(r() * 2) : 0; a = r() * 6.28; hu = pick([0, 4, 1]);
    for (j = 0; j < n; j++) {
      var s = 11 + r() * 9, a3 = a + j * 2.2; d = Math.max(0, P.r - s - 9); x = P.x + Math.cos(a3) * d; y = P.y + Math.sin(a3) * d;
      N.push({ k: 'f_pad', x: x, y: y, a: r() * 6.28, s: s, h: 0.8, c: H.col(HU[hu]), cn: null, lo: 0, gl: [s * 2.4, 0.28, hu] });
    }
    if (r() < 0.5) { a = r() * 6.28; fern(P.x + Math.cos(a) * (P.r + 20), P.y + Math.sin(a) * (P.r + 20), 30 + r() * 12, 2); }
    if (r() < 0.35) { a = r() * 6.28; bell(P.x + Math.cos(a) * (P.r + 16), P.y + Math.sin(a) * (P.r + 16), hu); }
  }
};

Forest.V.glowSync = function (V, cx, cy, dark) {
  var L = this.nGl, K = this.GLK, a = (dark - 0.25) / 0.75 * K.halo, t = Game.time || 0, left = K.halos, i, j, C = this.alLamp(this._hc || (this._hc = this.HUE.map(function (h) { return Models.color(h); }))), pu = this.BU.uBioS.value > 0.5;
  if (!pu) return;
  for (i = 0; i < L.length && left > 0; i++) {
    var d = L[i];
    if (!d.hl || Math.abs(d.x - cx) > 700 || Math.abs(d.y - cy) > 480) continue;
    for (j = 0; j < d.hl.length && left > 0; j++, left--) { var h = d.hl[j]; V.halo(d.x + h[0], h[2], d.y + h[1], Math.min(46, h[3]), C[h[5] === undefined ? d.gl[2] : h[5]], a * h[4] * (0.9 + 0.1 * Math.sin(t * 1.25 + d.x * 0.02))); }
  }
};

Forest.V.pollen = function (V) {
  var N = 360, r = World.rng(8, 21), P = new Float32Array(N * 3), R = new Float32Array(N), i;
  for (i = 0; i < N * 3; i++) P[i] = r();
  for (i = 0; i < N; i++) R[i] = r();
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 1));
  var m = new THREE.ShaderMaterial({
    uniforms: { uTime: this.BU.uBioT, uD: this.BU.uBioD, uC: { value: new THREE.Vector3() }, uPx: { value: 1 }, uOn: { value: 0 } },
    vertexShader: [
      'uniform float uTime; uniform float uD; uniform vec3 uC; uniform float uPx; uniform float uOn; attribute float aR; varying float vA; varying vec3 vC;',
      'void main() {',
      '  vec3 box = vec3(2000.0, 190.0, 1700.0), o = uC - box * 0.5; o.y = 6.0;',
      '  vec3 d = vec3(sin(uTime * 0.31 + aR * 6.283) * 34.0 + uTime * 5.0, sin(uTime * 0.4 + aR * 17.0) * 16.0, cos(uTime * 0.27 + aR * 9.0) * 30.0);',
      '  vec3 w = mod(position * box + d - o, box) + o;',
      '  vec4 mv = modelViewMatrix * vec4(w, 1.0);',
      '  float k = fract(aR * 7.31);',
      '  vC = mix(vec3(1.0, 0.98, 0.86), k < 0.34 ? vec3(0.35, 1.0, 0.85) : (k < 0.6 ? vec3(0.72, 0.6, 1.0) : (k < 0.8 ? vec3(1.0, 0.62, 0.95) : vec3(0.75, 1.0, 0.7))), uD);',
      '  gl_PointSize = uPx * mix(2.2 + 1.6 * aR, 4.0 + 5.0 * aR * aR, uD) * (1100.0 / max(1.0, -mv.z));',
      '  vA = uOn * mix(0.55, 0.45 + 0.45 * sin(uTime * (0.9 + 0.5 * aR) + aR * 40.0), uD) * step(aR, mix(0.6, 1.0, uD));',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n'),
    fragmentShader: [
      'varying float vA; varying vec3 vC;',
      'void main() {',
      '  float d = 1.0 - 2.0 * length(gl_PointCoord - 0.5);',
      '  if (d <= 0.0 || vA <= 0.01) discard;',
      '  gl_FragColor = vec4(vC, min(1.0, d * d * 1.7) * vA);',
      '}'].join('\n'),
    transparent: true, depthWrite: false
  });
  var p = this.pollP = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = 7; p.visible = false;
  V.scene.add(p);
};
Forest.V.pollSync = function (V) {
  var p = this.pollP, u = p.material.uniforms, k = U.clamp((this.wC.spring - 0.2) / 0.6, 0, 1);
  p.visible = k > 0 && this.BU.uBioS.value > 0.5;
  if (!p.visible) return;
  p.geometry.setDrawRange(0, Quality.level() >= 2 ? 360 : 200);
  u.uC.value.set(V.camera.position.x - V.off.x, 0, V.camera.position.z - V.off.z);
  u.uPx.value = V.renderer.getPixelRatio() * Math.min(1.4, Math.max(0.6, V.h / 900 || 1));
  u.uOn.value = k * (1 - Forest.al);
};

Forest.V.ROADW = 50;
Forest.V.ROADU = 120;
Forest.V.roadV = function (P, i, wet) {
  var p = P[i], w0 = Forest.wetRoad(wet, p.x, p.y), best = 1.5, s, k;
  for (s = -1; s <= 1; s += 2) {
    var q = P[i + s];
    if (!q || Forest.wetRoad(wet, q.x, q.y) === w0) continue;
    var a = 0, b = 1;
    for (k = 0; k < 5; k++) { var m = (a + b) / 2; if (Forest.wetRoad(wet, p.x + (q.x - p.x) * m, p.y + (q.y - p.y) * m) === w0) a = m; else b = m; }
    best = Math.min(best, (a + b) / 2 * U.dist(p.x, p.y, q.x, q.y) / this.ROADW);
  }
  if (!w0) return best;
  var K = this.canK(Forest.bioAt(p.x, p.y).summer), dp = 0;
  if (K) { for (k = 0; k < wet.length; k++) dp = Math.max(dp, wet[k].r - U.dist(p.x, p.y, wet[k].x, wet[k].y)); best = U.lerp(best, Math.min(best, dp / this.ROADW), K); }
  return -best;
};
Forest.V.roadT = function (T, i) {
  var a = T[i - 1], b = T[i], c = T[i + 1], u = U.dist(a.x, a.y, b.x, b.y) || 1, v = U.dist(b.x, b.y, c.x, c.y) || 1;
  var x = (b.x - a.x) / u + (c.x - b.x) / v, y = (b.y - a.y) / u + (c.y - b.y) / v, l = Math.sqrt(x * x + y * y) || 1;
  return [x / l, y / l];
};
Forest.V.roadJ = function (P, e, Q, f) {
  var np = P.length - 1, nq = Q.length - 1, E = P[e ? np : 0], p1 = P[e ? np - 1 : 1], q1 = Q[f ? nq - 1 : 1];
  var pl = U.dist(E.x, E.y, p1.x, p1.y) || 1, ql = U.dist(E.x, E.y, q1.x, q1.y) || 1;
  var ux = (p1.x - E.x) / pl, uy = (p1.y - E.y) / pl, vx = (q1.x - E.x) / ql, vy = (q1.y - E.y) / ql;
  var th = Math.PI - Math.acos(U.clamp(ux * vx + uy * vy, -1, 1)), o = [], i;
  if (th < 0.35) return { k: 1, L: [{ x: E.x, y: E.y, t: Math.atan2(uy - vy, ux - vx) }] };
  var k = th < 1.92 ? 1 : (th < 2.5 ? 2 : 3), kp = Math.min(k, np >> 1), kq = Math.min(k, nq >> 1);
  var ip = e ? np - kp : kp, iq = f ? nq - kq : kq, a = P[ip], b = Q[iq], A = this.roadT(P, ip), B = this.roadT(Q, iq), sa = e ? 1 : -1, sb = f ? 1 : -1;
  var ax = A[0] * sa, ay = A[1] * sa, bx = B[0] * sb, by = B[1] * sb, t2 = Math.PI - Math.acos(U.clamp(ax * bx + ay * by, -1, 1)), cs = Math.cos(t2 / 4), h = U.dist(a.x, a.y, b.x, b.y) / (3 * cs * cs);
  var cx = a.x + ax * h, cy = a.y + ay * h, dx = b.x + bx * h, dy = b.y + by * h, n = Math.max(1, Math.ceil(t2 / 1.4));
  for (i = 0; i < n; i++) {
    var s = 0.5 * (1 - i / n), r = 1 - s, w0 = r * r * r, w1 = 3 * s * r * r, w2 = 3 * s * s * r, w3 = s * s * s;
    var gx = r * r * (cx - a.x) + 2 * s * r * (dx - cx) + s * s * (b.x - dx), gy = r * r * (cy - a.y) + 2 * s * r * (dy - cy) + s * s * (b.y - dy);
    o.push({ x: w0 * a.x + w1 * cx + w2 * dx + w3 * b.x, y: w0 * a.y + w1 * cy + w2 * dy + w3 * b.y, t: Math.atan2(-gy, -gx), g: 1 });
  }
  return { k: kp, L: o };
};
Forest.V.roadHub = function (d) {
  var L = d.paths, m = L.length, o = [-1, -1, -1, -1], an = [], i, best = null, bs = 9;
  if (m < 2) return o;
  for (i = 0; i < m; i++) { var P = L[i], n = P.length - 1; an.push(Math.atan2(P[n - 1].y - P[n].y, P[n - 1].x - P[n].x)); }
  var T = function (a, b) { return Math.PI - Math.abs(Math.atan2(Math.sin(an[a] - an[b]), Math.cos(an[a] - an[b]))); };
  var W = m === 2 ? [[0, 1]] : (m === 3 ? [[0, 1], [0, 2], [1, 2]] : [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]]);
  for (i = 0; i < W.length; i++) { var q = W[i], s = Math.max(T(q[0], q[1]), q.length > 2 ? T(q[2], q[3]) : 0); if (s < bs) { bs = s; best = q; } }
  for (i = 0; i < best.length; i += 2) { o[best[i]] = best[i + 1]; o[best[i + 1]] = best[i]; }
  return o;
};
Forest.V.roadL = function (d, P, i) {
  var S = Forest.K.cell * World.block, n = P.length - 1, E = P[0], L = [], J0 = null, J1 = null, j, t;
  var at = function (v, g) { return Math.abs(v - g * S) < 0.01 ? -1 : (Math.abs(v - (g + 1) * S) < 0.01 ? 1 : 0); };
  var D = Forest.cellDef(d.gx + at(E.x, d.gx), d.gy + at(E.y, d.gy)).paths;
  for (j = 0; j < D.length; j++) if (D[j] !== P && Math.abs(D[j][0].x - E.x) + Math.abs(D[j][0].y - E.y) < 0.1) { J0 = this.roadJ(P, 0, D[j], 0); break; }
  var h = this.roadHub(d)[i];
  if (h >= 0) J1 = this.roadJ(P, 1, d.paths[h], 1);
  if (J0) L = J0.L;
  for (j = J0 ? J0.k : 0; j <= n - (J1 ? J1.k : 0); j++) {
    t = j > 0 && j < n ? this.roadT(P, j) : (j ? [P[n].x - P[n - 1].x, P[n].y - P[n - 1].y] : [P[1].x - P[0].x, P[1].y - P[0].y]);
    L.push({ x: P[j].x, y: P[j].y, t: Math.atan2(t[1], t[0]) });
  }
  if (J1) for (j = J1.L.length - 1; j >= 0; j--) L.push({ x: J1.L[j].x, y: J1.L[j].y, t: J1.L[j].t + Math.PI, g: J1.L[j].g });
  for (j = 0; j < L.length; j++) L[j].u = j ? L[j - 1].u + U.dist(L[j - 1].x, L[j - 1].y, L[j].x, L[j].y) : 0;
  L.f0 = !J0; L.f1 = !J1;
  return L;
};
Forest.V.roadOf = function (cx, cy) {
  var b = World.block, x = (cx + 0.5) * b, y = (cy + 0.5) * b, r = b / 2 + 120, A = Forest.around(cx, cy), o = [], i, j, k;
  for (i = 0; i < A.length; i++) for (j = 0; j < A[i].paths.length; j++) {
    var P = A[i].paths[j];
    for (k = 0; k < P.length; k++) if (Math.abs(P[k].x - x) < r && Math.abs(P[k].y - y) < r) break;
    if (k === P.length) continue;
    var L = P.rl || (P.rl = this.roadL(A[i], P, j));
    if (L.f1) o.unshift(L); else o.push(L);
  }
  return o;
};
Forest.V.onBend = function (B, x, y, rad) {
  for (var k = 0; k < B.length; k += 2) {
    var e = B[k], ex = B[k + 1].x - e.x, ey = B[k + 1].y - e.y, u = U.clamp(((x - e.x) * ex + (y - e.y) * ey) / (ex * ex + ey * ey || 1), 0, 1);
    if (U.dist2(x, y, e.x + ex * u, e.y + ey * u) < rad * rad) return true;
  }
  return false;
};
Forest.V.roadC = function (L, j, wet) {
  var v0 = this.roadV(L, j, wet), v1 = this.roadV(L, j + 1, wet), p = L[j], z = L[j + 1];
  if (v0 <= 0 && v1 <= 0 && Math.max(v0, v1) <= -this.canK(Forest.bioAt((p.x + z.x) / 2, (p.y + z.y) / 2).summer)) return null;
  var a = Math.atan2(z.y - p.y, z.x - p.x), u = p.u / this.ROADU;
  var tn = function (t) { return U.clamp(Math.tan(t - a), -2.5, 2.5); };
  var q = function (v) { return Math.round((v + 1.5) / 3 * 200); };
  return { r: tn(p.t) + (j === 0 && L.f0 ? 10 : 0), g: tn(z.t) + (j === L.length - 2 && L.f1 ? 10 : 0), b: Math.floor((u - Math.floor(u)) * 256) * 65536 + q(v0) * 256 + q(v1) };
};
Forest.V.roadVert = function (s) {
  var E = this.ROADW.toFixed(1);
  s.vertexShader = 'varying vec3 vRd;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb = vec3(1.0);\n#endif')
    .replace('#include <begin_vertex>', ['#include <begin_vertex>', ' vRd = vec3(2.0);', '#if defined(USE_INSTANCING) && defined(USE_INSTANCING_COLOR)',
      ' float rL = length(instanceMatrix[0].xyz), rW = length(instanceMatrix[2].xyz), rU = position.x + 0.5;',
      ' vec2 rE = step(5.0, instanceColor.rg), rS = instanceColor.rg - 10.0 * rE;',
      ' float rK = step(0.999, rU) - step(rU, 0.001), rO = rK * mix(0.6, ' + E + ', mix(rE.x, rE.y, step(0.5, rU)));',
      ' vec2 rD = normalize(vec2(1.0, (3.0 * rU * rU - 4.0 * rU + 1.0) * rS.x + (3.0 * rU * rU - 2.0 * rU) * rS.y));',
      ' vec2 rP = vec2(position.x * rL, rL * rU * (rU - 1.0) * ((rU - 1.0) * rS.x + rU * rS.y)) + rD * rO + vec2(-rD.y, rD.x) * position.z * rW;',
      ' transformed.x = rP.x / rL; transformed.z = rP.y / rW;',
      ' float rA = floor(instanceColor.b / 65536.0), rB = instanceColor.b - rA * 65536.0, rV = floor(rB / 256.0);',
      ' rV = mix(rV, rB - rV * 256.0, rU) * 0.015 - 1.5;',
      ' vRd = vec3(rE.x > 0.5 ? 1.0 + (rU * rL + rO) / ' + E + ' : 2.0, rE.y > 0.5 ? 1.0 + ((1.0 - rU) * rL - rO) / ' + E + ' : 2.0, rV);',
      ' vMapUv.x = rA / 256.0 + (rU * rL + rO) / ' + this.ROADU.toFixed(1) + ';', '#endif'].join('\n'));
};
Forest.V.ROADF = [
  ' diffuseColor.rgb /= max(diffuseColor.a, 0.3);\n',
  [' float rD = abs(vMapUv.y - 0.5) * 2.0, rG = clamp((bK.g - 0.25) / 0.5, 0.0, 1.0), rF = min(vRd.z + rG, min(vRd.x, vRd.y));',
   ' rF = smoothstep(0.0, 1.0, rF * 1.7 - 0.7 * rD + 0.14 * sin(bQ.x * 0.19 + 1.6 * sin(bQ.y * 0.11)) * sin(bQ.y * 0.17));',
   ' diffuseColor.a = smoothstep(0.3, 0.7, diffuseColor.a) * rF;',
   ' if (diffuseColor.a < 0.01) discard;\n'].join('\n')
];

Forest.V.MIST = [0.045, 0.18];
Forest.V.SHAFT = { op: 0.9, n: 0.4, len: 0.3, w: 0.25 };
Forest.V.shaftIn = function (x, y, Y, len, w) {
  var F = this.fp, x1 = x + Y.x * len, y1 = y + (Y.z - 0.67 * Y.y) * len;
  return !F || (Math.max(x, x1) > F[0] - w && Math.min(x, x1) < F[1] + w && Math.max(y, y1) > F[2] && Math.min(y, y1) < F[3]);
};
Forest.V.mistF = function (w) {
  return ['#ifdef USE_FOG',
    ' { float mi = aMist(bQ) * ' + w + ' * mix(' + this.MIST[0].toFixed(3) + ', ' + this.MIST[1].toFixed(3) + ', uBioD) * exp(-max(0.0, vBioW.y) / 42.0); diffuseColor.rgb *= 1.0 - mi; totalEmissiveRadiance += fogColor * mi; }',
    '#endif'].join('\n');
};
Forest.V.LAYER.autumn = {
  head: 'float aMist(vec2 q) { q += vec2(uBioT * 7.0, uBioT * 2.5); return smoothstep(-0.5, 1.5, sin(q.x * 0.0061 + 1.7 * sin(q.y * 0.0043)) + sin(q.y * 0.0083 + 1.3 * sin(q.x * 0.0037 + 1.0))); }\n',
  ground: [
    ' if (bK.b > 0.01) {',
    '  vec3 nA = texture2D(uBioN, bQ * 0.00048 + 0.37).rgb, vt = texture2D(uBioL_autumn, bR / 310.0).rgb;',
    '  float w = smoothstep(0.04, 0.8, bK.b + (nA.r - 0.5) * 1.3 * bK.b * (1.0 - bK.b));',
    '  vec3 g = mix(vec3(0.15, 0.057, 0.022), vec3(0.285, 0.12, 0.036), nA.g);',
    '  g = mix(g, vec3(0.55, 0.245, 0.062), vt.r * 0.6);',
    '  g *= 0.82 + 0.4 * nA.b;',
    '  float ms = smoothstep(0.42, 0.7, nA.r * 0.55 + nA.g * 0.45 + (vt.b - 0.4) * 0.22);',
    '  vec3 mc = mix(vec3(0.028, 0.075, 0.016), vec3(0.125, 0.225, 0.04), vt.b) * (1.0 - 0.2 * vt.r);',
    '  g = mix(g, mc, ms);',
    '  g = mix(g, mix(vec3(0.16, 0.05, 0.03), vec3(0.32, 0.05, 0.03), step(0.5, nA.b)), vt.g * (0.35 + 0.4 * ms));',
    '  g *= 1.0 + vec3(0.42, 0.34, 0.14) * smoothstep(0.3, 0.85, nA.r * 0.65 + nA.g * 0.35) * (1.0 - uBioD);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, g * diffuse, w);',
    Forest.V.mistF('w'),
    ' }'
  ].join('\n'),
  thing: [
    ' if (bK.b > 0.01) {',
    '  float w = smoothstep(0.03, 0.7, bK.b), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  float gw = smoothstep(0.02, 0.1, vColor.g - vColor.r) * smoothstep(0.2, 0.36, vColor.g);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * mix(vec3(1.3, 0.4, 0.08), vec3(1.24, 0.62, 0.15), 0.5 + 0.5 * sin(bQ.x * 0.013 + 2.0 * sin(bQ.y * 0.011))), gw * w * 0.92);',
    '  float st = max(vColor.r, max(vColor.g, vColor.b)); st = (st - min(vColor.r, min(vColor.g, vColor.b))) / max(st, 0.001);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * vec3(0.36, 0.165, 0.055), smoothstep(0.7, 0.95, bN.y + 0.2 * sin(bQ.x * 0.21) * sin(bQ.y * 0.17)) * (1.0 - smoothstep(0.35, 0.6, st)) * w * 0.4);',
    Forest.V.mistF('w'),
    ' }'
  ].join('\n'),
  trunk: [
    ' if (bK.b > 0.01) {',
    '  float w = smoothstep(0.03, 0.7, bK.b);',
    '  if (vBioP.y < 7.0 && vBioP.w > 0.0) {',
    '   float cH = vBioP.y * vBioP.w, cU = (atan(vBioP.z, vBioP.x) / 6.28318 + 0.5) * 17.0 + 0.3 * sin(cH * 0.05) + 0.14 * sin(cH * 0.13 + 2.0);',
    '   float cI = mod(floor(cU), 17.0), cA = fract(sin(cI * 12.9898) * 43758.5453), cV = cH / (30.0 + 22.0 * cA) + cA * 5.0;',
    '   vec2 cF = abs(vec2(fract(cU), fract(cV)) - 0.5), cS = fwidth(vec2(cU, cV)) + 0.01;',
    '   float up = smoothstep(0.8, 2.4, vBioP.y), sm = max(smoothstep(0.41 - cS.x, 0.41 + cS.x, cF.x), smoothstep(0.45 - cS.y, 0.45 + cS.y, cF.y));',
    '   float sh = fract(sin(cI * 7.13 + floor(cV) * 3.71) * 24634.6345);',
    '   diffuseColor.rgb *= 1.0 + w * (0.3 * (sh - 0.5) - sm * mix(0.48, 0.26, up)) * (1.0 - smoothstep(5.0, 7.0, vBioP.y));',
    '  }',
    '  float ms = smoothstep(0.5, 0.95, dot(bN, normalize(vec3(-0.5, 0.35, -0.7))) * 0.6 + 0.9 * exp(-vBioW.y / 24.0) + 0.2 * sin(vBioW.y * 0.1 + bQ.x * 0.07) * sin(bQ.y * 0.08));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * vec3(0.1, 0.16, 0.03), ms * w * (vBioP.w > 0.0 ? 0.7 : 0.35));',
    Forest.V.mistF('w'),
    ' }'
  ].join('\n'),
  road: [
    ' if (bK.b > 0.01) {',
    '  float d = abs(vMapUv.y - 0.5) * 2.0 + 0.06 * sin(bQ.x * 0.11) * sin(bQ.y * 0.13), w = smoothstep(0.04, 0.8, bK.b), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  vec3 e = mix(lu * vec3(0.94, 0.7, 0.49) * 0.72, lu * vec3(1.32, 0.7, 0.3) * 0.72, max(1.0 - smoothstep(0.05, 0.15, d), smoothstep(0.42, 0.66, d)));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, e, w);',
    Forest.V.mistF('w'),
    ' }'
  ].join('\n'),
  tile: function (g, r, wrap) {
    var i, u;
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    g.globalCompositeOperation = 'lighter';
    var in1 = function (x, y, m) { return x > -m && x < 512 + m && y > -m && y < 512 + m; };
    for (i = 0; i < 620; i++) {
      var x = r() * 512, y = r() * 512, q = 5 + r() * r() * 17, al = 0.3 + r() * 0.45;
      wrap(function (ox, oy) {
        if (!in1(x + ox, y + oy, 34)) return;
        var gr = g.createRadialGradient(x + ox - q * 0.25, y + oy - q * 0.3, 0, x + ox, y + oy, q);
        gr.addColorStop(0, 'rgba(0,0,255,' + al + ')'); gr.addColorStop(0.8, 'rgba(0,0,255,' + al * 0.55 + ')'); gr.addColorStop(0.95, 'rgba(0,0,255,0)'); gr.addColorStop(1, 'rgba(0,0,255,0)');
        g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2);
      });
    }
    g.lineCap = 'round';
    for (i = 0; i < 1700; i++) {
      var hx = r() * 512, hy = r() * 512, ha = r() * 6.28, hl = 12 + r() * 12, sp = 0.12 + r() * 0.3, ho = 0.3 + r() * 0.7;
      wrap(function (ox, oy) {
        if (!in1(hx + ox, hy + oy, 26)) return;
        g.strokeStyle = 'rgba(255,0,0,' + ho + ')'; g.lineWidth = 1.7; g.beginPath();
        for (u = -1; u <= 1; u += 2) { g.moveTo(hx + ox, hy + oy); g.lineTo(hx + ox + Math.cos(ha + u * sp / 2) * hl, hy + oy + Math.sin(ha + u * sp / 2) * hl); }
        g.stroke();
      });
    }
    for (i = 0; i < 46; i++) {
      var kx = r() * 512, ky = r() * 512, kn = 4 + Math.floor(r() * 6), K = [];
      for (u = 0; u < kn; u++) K.push([kx + (r() - 0.5) * 38, ky + (r() - 0.5) * 38, r() * 6.28, 2 + r() * 1.6]);
      wrap(function (ox, oy) { if (!in1(kx + ox, ky + oy, 30)) return; K.forEach(function (p) { g.fillStyle = 'rgba(0,255,0,.8)'; g.beginPath(); g.ellipse(p[0] + ox, p[1] + oy, p[3] * 1.7, p[3], p[2], 0, 6.3); g.fill(); }); });
    }
    g.globalCompositeOperation = 'source-over';
  }
};
Forest.V.ATM.autumn = [
  { t: 0.00, sky: '#f4efdc', bounce: '#a0854e', hemi: 1.5, sun: '#ffe6b0', sunI: 3.6, fog: '#ecdcac', ground: '#ffffff', dir: [-0.84, 1.08, 0.52] },
  { t: 0.32, sky: '#f4efdc', bounce: '#a0854e', hemi: 1.5, sun: '#ffe6b0', sunI: 3.6, fog: '#ecdcac', ground: '#ffffff', dir: [-0.84, 1.08, 0.52] },
  { t: 0.46, sky: '#ecccca', bounce: '#a47a5c', hemi: 1.8, sun: '#ffb06a', sunI: 3.4, fog: '#eaae7c', ground: '#ffeedd', dir: [-1, 0.56, 0.3] },
  { t: 0.60, sky: '#5f80b8', bounce: '#2a3448', hemi: 1.08, sun: '#a4c0f0', sunI: 1.05, fog: '#2a3d5c', ground: '#92a6c6', dir: [0.5, 1.15, 0.5] },
  { t: 0.80, sky: '#5f80b8', bounce: '#2a3448', hemi: 1.08, sun: '#a4c0f0', sunI: 1.05, fog: '#2a3d5c', ground: '#92a6c6', dir: [0.5, 1.15, 0.5] },
  { t: 0.91, sky: '#ecd0c0', bounce: '#8a684c', hemi: 1.2, sun: '#ffc490', sunI: 2.4, fog: '#dcbc9c', ground: '#f8e8d8', dir: [0.9, 0.62, 0.35] },
  { t: 1.00, sky: '#f4efdc', bounce: '#a0854e', hemi: 1.5, sun: '#ffe6b0', sunI: 3.6, fog: '#ecdcac', ground: '#ffffff', dir: [-0.84, 1.08, 0.52] }
];
Forest.V.peatW = function (w, q) { var k = U.clamp((w - 0.2) / 0.6, 0, 1); return k <= 0 ? 0 : Math.min(q.r * 0.16, (5 + 3 * Math.abs(Math.sin(q.x * 0.012 + q.y * 0.01))) * k); };

Forest.pineRad = function (form) {
  var L = [5, 4, 6][form - 9], ph = form * 1.3;
  return { n: 12, L: L, ph: ph, hs: [-0.05, 0.2, 0.5, 0.95, 1.5, 2.1, 2.8, 3.7, 4.9, 7, 30], rad: function (a, h) { var f = Math.exp(-Math.max(0, h) / 0.38); return (0.97 + 0.3 * f + Math.sin(a * L + ph) * (0.02 + 0.1 * f)) * (1 - h * 0.007); } };
};
Forest.V.needles = function (T, c, s, n, c0, c1, ph, low) {
  var i, P = [], up = [c[0], c[1] + s * 0.42, c[2]], dn = [c[0], c[1] - s * 0.12, c[2]];
  for (i = 0; i < n * 2; i++) { var a = ph + i / n * Math.PI, q = i & 1 ? 0.5 : 0.9 + 0.2 * Math.sin(i * 2.7 + ph); P.push([c[0] + Math.cos(a) * s * q, c[1] + (i & 1 ? s * 0.12 : -s * 0.1), c[2] + Math.sin(a) * s * q]); }
  for (i = 0; i < n * 2; i++) { var e = P[(i + 1) % (n * 2)]; T.tc(up, e, P[i], c0, i & 1 ? c1 : c0, i & 1 ? c0 : c1); if (low) T.t(dn, P[i], e, this.mix(c0, '#12261c', 0.4)); }
};
Forest.V.pineTrunk = function (form) {
  var r = World.rng(form * 31 + 11, 67), T = this.tri(), self = this, g = Forest.trunkRad(form), n = g.n, hs = g.hs, ring = [], i, k, j;
  var LO = ['#6e594b', '#806a58', '#594840', '#8f7763'], MD = ['#9c5a34', '#b36a3a', '#84492c', '#a8623a'], HI = ['#d8883c', '#e8a04a', '#c87432', '#f0b25c'];
  for (i = 0; i < hs.length; i++) {
    var rr = [];
    for (k = 0; k < n; k++) { var a = k / n * 6.2832 + hs[i] * 0.02, q = g.rad(a, hs[i]); rr.push([Math.cos(a) * q, hs[i], Math.sin(a) * q]); }
    ring.push(rr);
  }
  for (i = 0; i < hs.length - 1; i++) for (k = 0; k < n; k++) {
    var k2 = (k + 1) % n, h = (hs[i] + hs[i + 1]) / 2 + (r() - 0.5) * 0.7, z = Math.floor(r() * 4);
    var c = this.mix(this.mix(LO[z], MD[z], (h - 0.55) / 0.8), HI[z], (h - 1.35) / 1.1);
    T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], c);
  }
  for (i = 0; i < g.L; i++) {
    var ra = (Math.PI / 2 - g.ph + i * 6.2832) / g.L, len = 0.35 + r() * 0.5, w = (r() - 0.5) * 0.6, pts = [], rs = [];
    for (j = 0; j < 3; j++) { var t = j / 2, dd = 0.95 + len * t, aa = ra + w * t * t; pts.push([Math.cos(aa) * dd, 0.18 * Math.pow(1 - t, 2) - 0.04, Math.sin(aa) * dd]); rs.push(0.14 * (1 - t) + 0.03); }
    this.tube(T, pts, rs, 4, function (t, up) { return self.mix(LO[up > 0 ? 1 : 2], LO[0], 0.4); });
  }
  var a0 = r() * 6.28;
  for (i = 0; i < 4; i++) {
    var ba = a0 + i * 1.9 + r() * 0.5, bh = 1.3 + i * 0.5 + r() * 0.3, bl = 0.35 + r() * 0.5, bc = Math.cos(ba), bs = Math.sin(ba);
    this.tube(T, [[bc * 0.85, bh, bs * 0.85], [bc * (0.95 + bl), bh + (0.12 - r() * 0.3), bs * (0.95 + bl)]], [0.09, 0.03], 3, function (t, up) { return up > 0 ? '#a08c7c' : '#6a584c'; });
  }
  for (i = 0; i < 3; i++) {
    var va = a0 + 0.9 + i * 2.1 + (r() - 0.5) * 0.5, vh = 3.0 + i * 0.55, vl = 0.75 + r() * 0.4, vc = Math.cos(va), vs = Math.sin(va), e = [vc * (0.9 + vl), vh + 0.4, vs * (0.9 + vl)];
    this.tube(T, [[vc * 0.8, vh, vs * 0.8], e], [0.14, 0.05], 4, function (t, up) { return up > 0 ? HI[0] : MD[2]; });
    for (j = 0; j < 2; j++) { var sd = j ? (i & 1 ? 0.5 : -0.5) : 0; this.needles(T, [e[0] - vc * j * 0.35 - vs * sd, e[1] + 0.02 + j * 0.12, e[2] - vs * j * 0.35 + vc * sd], 0.62 - j * 0.14, 7, '#2f5a40', '#4f8056', i + j * 2, true); }
  }
  return T.geo();
};

Forest.V.pineG = function () {
  var T = this.tri(), i, L = [[0.5, 0.78, 7], [1.02, 0.6, 6], [1.5, 0.4, 5]];
  this.tube(T, [[0, 0, 0], [0.02, 1.0, 0.02], [0, 1.9, 0]], [0.085, 0.06, 0.03], 4, function (t, up) { return up > 0 ? '#c07a3e' : '#8a5030'; });
  for (i = 0; i < 3; i++) this.needles(T, [0, L[i][0], 0], L[i][1], L[i][2], ['#2c5238', '#33603e', '#3c6c44'][i], ['#4a7850', '#528256', '#5c8a58'][i], i * 0.9, false);
  this.needles(T, [0, 1.86, 0], 0.2, 4, '#5c8a58', '#7c9a5c', 0.4, false);
  return T.geo();
};
Forest.V.bilbG = function () {
  var T = this.tri(), r = World.rng(83, 7), i, C = ['#3a6634', '#4a7a3e', '#8a3a30', '#3f6c3a', '#55803f', '#44703a'];
  for (i = 0; i < 11; i++) {
    var a = i * 2.4, d = 0.16 + 0.56 * Math.sqrt(i / 11), h = 0.5 - 0.38 * d + r() * 0.14, x = Math.cos(a) * d, z = Math.sin(a) * d, b = a + (r() - 0.5) * 1.4, L = 0.52 + r() * 0.14, w = 0.23, c = Math.cos(b), s = Math.sin(b), cl = C[i % 6];
    T.t([x, h - 0.06, z], [x + c * L * 0.5 - s * w, h + 0.1, z + s * L * 0.5 + c * w], [x + c * L, h - 0.02, z + s * L], cl);
    T.t([x, h - 0.06, z], [x + c * L, h - 0.02, z + s * L], [x + c * L * 0.5 + s * w, h + 0.1, z + s * L * 0.5 - c * w], this.mix(cl, '#1c2a18', 0.25));
  }
  for (i = 0; i < 4; i++) {
    var p = [Math.cos(i * 1.7) * (0.25 + 0.13 * i), 0.56 - 0.04 * i, Math.sin(i * 1.7) * (0.25 + 0.13 * i)], q = 0.12, bc = i % 3 ? '#4a5690' : '#d23c2e';
    T.t([p[0], p[1] + q, p[2]], [p[0] - q, p[1] - q * 0.5, p[2] + q], [p[0] + q, p[1] - q * 0.5, p[2] + q], bc); T.t([p[0], p[1] + q, p[2]], [p[0] + q, p[1] - q * 0.5, p[2] + q], [p[0], p[1] - q * 0.5, p[2] - q * 1.2], bc); T.t([p[0], p[1] + q, p[2]], [p[0], p[1] - q * 0.5, p[2] - q * 1.2], [p[0] - q, p[1] - q * 0.5, p[2] + q], bc);
  }
  return T.geo();
};
Forest.V.boletG = function () {
  return Models.build(function (a) {
    var D = [[0, 0, 1, '#8a4a26'], [0.62, 0.26, 0.62, '#a05c30'], [-0.36, 0.5, 0.46, '#7a3f22']], i;
    for (i = 0; i < 3; i++) {
      var d = D[i], k = d[2];
      a(new THREE.CylinderGeometry(0.17 * k, 0.25 * k, 0.6 * k, 5, 1, true), '#efe0c2', d[0], 0.3 * k, d[1]);
      a(new THREE.SphereGeometry(0.48 * k, 7, 2, 0, 6.2832, 0, Math.PI / 2), d[3], d[0], 0.54 * k, d[1], 0, i, 0, 1, 0.8, 1);
    }
  }).geo;
};
Forest.V.coneG = function () {
  var T = this.tri(), D = [[-0.4, 0.32, 0.5, 0.44], [0.4, -0.42, 2.2, 0.38]], i, k;
  for (i = 0; i < 2; i++) {
    var d = D[i], c = Math.cos(d[2]), s = Math.sin(d[2]), q = d[3], A = [];
    for (k = 0; k < 4; k++) { var a = k / 4 * 6.2832 + 0.4, u = Math.cos(a) * q * 0.5, v = Math.sin(a) * q * 0.5; A.push([d[0] - s * u - c * q * 0.2, 0.17 + v, d[1] + c * u - s * q * 0.2]); }
    for (k = 0; k < 4; k++) { T.t([d[0] + c * q, 0.14, d[1] + s * q], A[(k + 1) % 4], A[k], k & 1 ? '#9a6238' : '#754526'); T.t([d[0] - c * q * 0.6, 0.15, d[1] - s * q * 0.6], A[k], A[(k + 1) % 4], k & 1 ? '#7e4c2a' : '#5e3822'); }
  }
  this.tube(T, [[-0.9, 0.05, -0.35], [-0.1, 0.08, -0.05], [0.8, 0.05, 0.5]], [0.05, 0.045, 0.02], 3, function (t, up) { return up > 0 ? '#8d6442' : '#5e4030'; });
  for (i = 0; i < 6; i++) { var x = -0.7 + i * 0.27, z = -0.27 + i * 0.13, m = i & 1 ? 1 : -1; T.t([x, 0.09, z], [x + 0.09, 0.09, z + 0.02], [x + 0.2, 0.05, z + m * 0.42], '#c9803c'); }
  return T.geo();
};
Forest.V.autumnLow = function (nk) {
  var i, tm = this.NB.f_trunk0.mesh.material;
  for (i = 9; i < 12; i++) nk('f_trunk' + i, this.trunk(i), tm, 120, false);
  nk('f_pine', this.pineG(), this.matLow, 400, true);
  nk('f_bolet', this.boletG(), this.matLow, 200, false);
  nk('f_cone', this.coneG(), this.matLeaf, 700, false);
  nk('f_bilb', this.bilbG(), this.matLeaf, 1400, false);
};

Forest.V.KIT.autumn = function (H) {
  var r = H.r, c = H.c, ox = H.ox, oy = H.oy, b = H.b, N = H.res.near, i, j, t, a, d, x, y, q, m, n;
  var pick = function (L) { return L[Math.floor(r() * L.length)]; };
  var round = function (x, y, R) { var a = r() * 6.28, d = R * Math.sqrt(r()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  var mid = function (x, y, k) { for (var z = 0; z < c.glades.length; z++) { var g = c.glades[z], R = g.r * k; if (U.dist2(x, y, g.x, g.y) < R * R) return true; } return false; };
  var GR = ['#ffffff', '#f4e4c8', '#e8d4b0'], FE = ['#ffffff', '#f0dcc0', '#ffe8c8', '#e4c8a8'], BI = ['#ffffff', '#ecf4e4', '#f8e8e0'];
  var grass = function (x, y, s, pad, road) { H.add('f_grass', x, y, s || 11 + r() * 10, pick(GR), null, pad === undefined ? 3 : pad, road); };
  var fern = function (x, y, s, pad, road) { if (!mid(x, y, 0.62)) H.add('f_fern', x, y, s || 22 + r() * 15, pick(FE), null, pad === undefined ? 4 : pad, road || 70); };
  var bilb = function (x, y, s, pad) { if (!mid(x, y, 0.55)) H.add('f_bilb', x, y, s || 15 + r() * 10, pick(BI), null, pad === undefined ? 4 : pad, 62); };
  var cone = function (x, y, road) { H.add('f_cone', x, y, 9 + r() * 5, pick(['#ffffff', '#f0e0d0']), null, 3, road); };
  var bolet = function (x, y) { H.add('f_bolet', x, y, 13 + r() * 9, '#ffffff', null, 4, 64); };
  var young = function (x, y, s, road) { if (mid(x, y, 0.84)) return; if (r() < 0.62) H.add('f_pine', x, y, s || 27 + r() * 19, pick(['#ffffff', '#eef6e8', '#dceadc']), null, 22, road || 78); else H.add('f_fir', x, y, s || 25 + r() * 18, pick(['#a8c4b4', '#b4c8a8', '#98b8a8']), null, 22, road || 78); };
  var ring = function (t, k0, k1) { var a = r() * 6.28, d = t.R * (k0 + r() * (k1 - k0)); return [t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d]; };
  for (i = 0; i < c.walls.length; i++) {
    t = c.walls[i];
    if (t.kind === 'trunk') {
      for (j = 0; j < 5; j++) { q = ring(t, 1.3, 2.3); bilb(q[0], q[1], 0, 1); }
      for (j = 0; j < 3; j++) { q = ring(t, 1.4, 2.4); fern(q[0], q[1], 0, 2); }
      for (j = 0; j < 3; j++) { q = ring(t, 1.3, 2.6); cone(q[0], q[1]); }
      for (j = 0; j < 4; j++) { q = ring(t, 1.3, 2.4); grass(q[0], q[1], 0, 2); }
      if (r() < 0.45) { q = ring(t, 1.35, 1.8); bolet(q[0], q[1]); }
      if (r() < 0.25) { q = ring(t, 1.5, 2.2); H.add('f_amanita', q[0], q[1], 16 + r() * 10, '#ffffff', null, 4); }
      if (r() < 0.45) { q = ring(t, 1.9, 2.7); young(q[0], q[1]); }
    } else if (t.low && !t.bs) {
      x = t.x + t.w / 2; y = t.y + t.h / 2; d = Math.max(t.w, t.h) / 2 + 14; m = t.w > t.h ? 0.6 : 1;
      for (j = 0; j < 4; j++) { a = r() * 6.28; bilb(x + Math.cos(a) * d, y + Math.sin(a) * d * m, 12 + r() * 7); }
      for (j = 0; j < 3; j++) { a = r() * 6.28; grass(x + Math.cos(a) * d, y + Math.sin(a) * d * m); }
      if (r() < 0.5) { a = r() * 6.28; bolet(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    }
  }
  for (i = 0; i < c.paths.length; i++) for (j = 0, q = c.paths[i]; j < q.length - 1; j++) {
    var A = q[j], B = q[j + 1], dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    if (A.x < ox - 40 || A.x >= ox + b + 40 || A.y < oy - 40 || A.y >= oy + b + 40) continue;
    for (var sd = -1; sd <= 1; sd += 2) for (n = 0; n < 2; n++) {
      t = r(); d = (62 + r() * 32) * sd; x = A.x + dx * t - dy / L * d; y = A.y + dy * t + dx / L * d;
      var ro = r();
      if (ro < 0.42) grass(x, y, 0, 3, 57); else if (ro < 0.58) cone(x, y, 56); else if (ro < 0.72) bilb(x, y); else if (ro < 0.8) fern(x - dy / L * 12 * sd, y + dx / L * 12 * sd); else if (ro < 0.86) H.add('f_pebble', x, y, 7 + r() * 8, '#e8dccc', null, 3, 60); else if (ro < 0.9) bolet(x, y);
    }
  }
  m = 13 + Math.floor(r() * 4);
  for (i = 0; i < m; i++) {
    x = ox + r() * b; y = oy + r() * b;
    var kd = r();
    if (kd < 0.36) { n = 1 + Math.floor(r() * 3); for (j = 0; j < n; j++) { q = round(x, y, 72); young(q[0], q[1], j ? 20 + r() * 14 : 0); } for (j = 0; j < 2; j++) { q = round(x, y, 70); cone(q[0], q[1]); } }
    else if (kd < 0.62) { n = 6 + Math.floor(r() * 5); for (j = 0; j < n; j++) { q = round(x, y, 62); bilb(q[0], q[1]); } }
    else if (kd < 0.8) { n = 3 + Math.floor(r() * 4); for (j = 0; j < n; j++) { q = round(x, y, 64); fern(q[0], q[1]); } for (j = 0; j < 3; j++) { q = round(x, y, 74); grass(q[0], q[1]); } }
    else if (kd < 0.9) { for (j = 0; j < 2; j++) { q = round(x, y, 34); bolet(q[0], q[1]); } if (r() < 0.5) H.add('f_amanita', x, y, 16 + r() * 10, '#ffffff', null, 4); for (j = 0; j < 3; j++) { q = round(x, y, 50); bilb(q[0], q[1]); } }
    else { n = 2 + Math.floor(r() * 3); for (j = 0; j < n; j++) { q = round(x, y, 36); H.add('f_pebble', q[0], q[1], 9 + r() * 13, '#ece4d8', null, 4); } }
  }
  for (i = 0; i < 34; i++) grass(ox + r() * b, oy + r() * b);
  for (i = 0; i < 9; i++) cone(ox + r() * b, oy + r() * b);
  for (i = 0; i < 6; i++) bilb(ox + r() * b, oy + r() * b);
  var w = {}, LV = ['#e8b43a', '#f0c850', '#d89a34', '#c87a30'];
  for (i = 0; i < c.pools.length; i++) {
    var P = c.pools[i], k = Forest.bioAt(P.x, P.y, w).autumn;
    if (k < 0.35 || P.r < 36) continue;
    if (r() < 0.6 * k) {
      a = r() * 6.28; n = 2 + Math.floor(r() * 3);
      for (j = 0; j < n; j++) { t = a + (r() - 0.5) * 0.9; d = Math.max(0, P.r - 16 - r() * r() * P.r * 0.6); N.push({ k: 'f_leaf', x: P.x + Math.cos(t) * d, y: P.y + Math.sin(t) * d, a: r() * 6.28, s: 6 + r() * 4, h: 0.7, c: H.col(pick(LV)), cn: null, lo: j & 1 }); }
    }
    for (j = 0; j < 2; j++) { a = r() * 6.28; grass(P.x + Math.cos(a) * (P.r + 10), P.y + Math.sin(a) * (P.r + 10), 18 + r() * 9, 1); }
    for (j = 0; j < 2; j++) { a = r() * 6.28; bilb(P.x + Math.cos(a) * (P.r + 22), P.y + Math.sin(a) * (P.r + 22), 0, 2); }
  }
};

Forest.MESA = {
  12: { a0: 2.2, c: [1.1, 1.06, 0.88, 0.96, 1.12, 1.08, 0.9, 0.86, 1.05, 1.13, 0.94, 0.9],
    L: [[-0.05, 1.36, 0, 'S'], [0.22, 1.21, 0, 'T'], [0.74, 1.12, 0, 'l'], [0.76, 1, 0.04, 'P'], [1.38, 0.94, 0.04, 'u'], [1.4, 1.02, 0.05, 'C'], [1.6, 1, 0.05, 'b'], [1.65, 0.93, 0.05, 'l']] },
  13: { a0: 0.7, c: [1.12, 0.92, 0.88, 1.08, 1.1, 0.9, 1.04, 1.12, 0.86, 0.95],
    L: [[-0.05, 1.34, 0, 'S'], [0.24, 1.14, 0, 'T'], [0.92, 0.98, 0, 'l'], [0.94, 0.86, 0.03, 'O'], [1.62, 0.74, 0.05, 'u'], [1.66, 0.94, 0.07, 'P'], [2.06, 0.98, 0.08, 'C'], [2.22, 0.95, 0.08, 'b'], [2.28, 0.86, 0.08, 'l']] },
  14: { a0: 4.1, c: [1.08, 0.9, 0.94, 1.12, 1.04, 0.88, 0.96, 1.1, 1.06, 0.88, 1, 1.09],
    L: [[-0.05, 1.4, 0, 'S'], [0.2, 1.27, 0, 'T'], [0.5, 1.22, 0, 'l'], [0.52, 1, 0.13, 'O'], [0.96, 0.95, 0.14, 'l'], [0.98, 0.7, 0.28, 'P'], [1.3, 0.66, 0.28, 'u'], [1.32, 0.73, 0.28, 'C'], [1.46, 0.7, 0.28, 'b'], [1.5, 0.63, 0.28, 'l']] }
};
Forest.mesaRad = function (form) {
  var M = this.MESA[form], ze = function () { return 0; };
  if (!M) {
    var N = form === 15 ? 5 : 4, ph = form * 1.7;
    return { n: 9, L: N, ph: ph, rot: ze, hs: [-0.05, 0.2, 0.5, 1, 1.6, 2.2], rad: function (a, h) { var f = Math.exp(-Math.max(0, h) / 0.28); return (0.45 + 0.66 * f + Math.sin(a * N + ph) * (0.03 + 0.14 * f)) * (1 - h * 0.09); } };
  }
  var hs = M.L.map(function (q) { return q[0]; }), n = M.c.length;
  return { n: n, hs: hs, rot: ze, rad: function (a, h) {
    var i = 0, L = M.L; while (i < L.length - 2 && h > hs[i + 1]) i++;
    var A = L[i], B = L[i + 1], t = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0])));
    return (A[1] + (B[1] - A[1]) * t) * (M.c[Math.round(a / 6.2832 * n + n) % n] + 0.05 * Math.sin(a * 2 + h * 2.6 + form)) + (A[2] + (B[2] - A[2]) * t) * Math.cos(a - M.a0);
  } };
};
Forest.mesaForm = function (x, y, f) {
  var q = Math.imul(Math.round(x), 83492791) ^ Math.imul(Math.round(y), 39916801); q = Math.imul(q ^ (q >>> 13), 1274126177);
  var u = ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  return u < 0.15 ? 15 : (u < 0.26 ? 16 : 12 + f % 3);
};

Forest.V.mesaTrunk = function (form) {
  if (form > 14) return this.dryTrunk(form);
  var r = World.rng(form * 37 + 5, 71), T = this.tri(), M = Forest.MESA[form], g = Forest.trunkRad(form), n = g.n, hs = g.hs, H = hs[hs.length - 1], ring = [], i, k;
  var C = { S: ['#c99468', '#bd8558', '#d4a272'], T: ['#bb5f42', '#ad5439', '#c66d4c'], C: ['#ecd2a0', '#e2c48e', '#f0dab0'], O: ['#d29a52', '#c68c46', '#dca860'], P: ['#cf8160', '#c27354', '#d98f6c'],
    l: ['#e6c288', '#e0ba7e', '#ebca94'], u: ['#8a4c36', '#7e4432', '#965640'], b: ['#e8cb94', '#dfbf86', '#efd6a4'] };
  var y = function (i, k, x, z) { var h = hs[i]; return h < 0.3 ? h : (h > H - 0.12 ? h + 0.05 * (x * Math.cos(form) + z * Math.sin(form)) : h + 0.055 * Math.sin(k * 2.3 + Math.floor((h + 0.1) * 2) * 1.7)); };
  for (i = 0; i < hs.length; i++) {
    var rr = [];
    for (k = 0; k < n; k++) { var a = k / n * 6.2832, q = g.rad(a, hs[i]), x = Math.cos(a) * q, z = Math.sin(a) * q; rr.push([x, y(i, k, x, z), z]); }
    ring.push(rr);
  }
  for (k = 0; k < n; k++) {
    var dk = r() * 0.3;
    for (i = 0; i < hs.length - 1; i++) { var k2 = (k + 1) % n, P = C[M.L[i][3]]; T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], this.mix(P[Math.floor(r() * 3)], '#8a4a34', /[lb]/.test(M.L[i][3]) ? 0 : dk)); }
  }
  var top = ring[hs.length - 1], of = M.L[M.L.length - 1][2], tx = Math.cos(M.a0) * of, tz = Math.sin(M.a0) * of, cap = [tx, H + 0.05 * (tx * Math.cos(form) + tz * Math.sin(form)), tz];
  for (k = 0; k < n; k++) T.t(top[(k + 1) % n], top[k], cap, C.l[0]);
  var B = { 12: [[-0.34, 0.3, 1.6, 0.26, 0.42], [0.88, 0.28, 0.66, 0.34, 0.3]], 13: [[0.72, 0.62, 0.7, 0.42, 0.3], [-0.88, 0.2, 0.84, 0.3, 0.24]], 14: [[0.6, 0.6, 0.44, 0.4, 0.34], [0.8, 0.02, 0.44, 0.28, 0.26], [0.42, 0.46, 0.86, 0.3, 0.26]] }[form];
  for (i = 0; i < B.length; i++) this.rockLump(T, B[i][0], B[i][1], B[i][2], B[i][3], B[i][4], i + form, i & 1 ? C.P : C.O, C.l[1]);
  return T.geo();
};
Forest.V.rockLump = function (T, x, z, y, h, R, ph, cs, ct) {
  var n = 6, A = [], B = [], k;
  for (k = 0; k < n; k++) { var a = k / n * 6.2832 + ph, q = R * (0.88 + 0.22 * Math.sin(k * 2.6 + ph)); A.push([x + Math.cos(a) * q * 1.12, y, z + Math.sin(a) * q * 1.12]); B.push([x + Math.cos(a) * q * 0.84, y + h * (0.9 + 0.16 * Math.sin(k * 1.7 + ph)), z + Math.sin(a) * q * 0.84]); }
  for (k = 0; k < n; k++) { var e = (k + 1) % n; T.q(A[k], B[k], B[e], A[e], cs[k % 3]); T.t(B[e], B[k], [x, y + h, z], ct); }
};
Forest.V.dryTrunk = function (form) {
  var r = World.rng(form * 41 + 3, 59), T = this.tri(), self = this, g = Forest.trunkRad(form), n = g.n, hs = g.hs, ring = [], live = form === 15, i, k, j;
  var B = live ? ['#8a6a48', '#9c7c56', '#745638', '#b0906a'] : ['#b8a58c', '#cbbba2', '#9c8870', '#ddd0b8'], ld = live ? 0.5 : 2.6, ln = function (h) { var q = Math.max(0, h - 0.5); return (live ? 0.17 : 0.12) * q * q; };
  for (i = 0; i < hs.length; i++) {
    var rr = [];
    for (k = 0; k < n; k++) { var a = k / n * 6.2832, q = g.rad(a, hs[i]); rr.push([Math.cos(a) * q + Math.cos(ld) * ln(hs[i]), hs[i], Math.sin(a) * q + Math.sin(ld) * ln(hs[i])]); }
    ring.push(rr);
  }
  for (i = 0; i < hs.length - 1; i++) for (k = 0; k < n; k++) { var k2 = (k + 1) % n; T.q(ring[i][k], ring[i + 1][k], ring[i + 1][k2], ring[i][k2], B[(k * 3 + i + Math.floor(r() * 2)) % 4]); }
  var tx = Math.cos(ld) * ln(2.2), tz = Math.sin(ld) * ln(2.2);
  for (k = 0; k < n; k++) T.t(ring[5][(k + 1) % n], ring[5][k], [tx, 2.3, tz], B[1]);
  for (i = 0; i < g.L; i++) {
    var ra = (Math.PI / 2 - g.ph + i * 6.2832) / g.L, len = 0.45 + r() * 0.5, w = (r() - 0.5) * 0.7, pts = [], rs = [];
    for (j = 0; j < 3; j++) { var t = j / 2, dd = 0.68 + len * t, aa = ra + w * t * t; pts.push([Math.cos(aa) * dd, 0.09 * Math.pow(1 - t, 2) - 0.03, Math.sin(aa) * dd]); rs.push(0.085 * (1 - t) + 0.025); }
    this.tube(T, pts, rs, 4, function (t, up) { return B[up > 0 ? 1 : 2]; });
  }
  var bark = function (t, up) { return self.mix(B[up > 0 ? 3 : 2], B[0], 0.3); };
  var nb = live ? 4 : 5;
  for (i = 0; i < nb; i++) {
    var ba = 0.4 + i / nb * 6.2832 + (r() - 0.5) * 0.5, bh = live ? 1.8 + 0.1 * i : 1.1 + 0.27 * i, bl = live ? 0.95 + 0.25 * r() : 0.8 + 0.5 * r(), c = Math.cos(ba), s = Math.sin(ba), y1 = live ? 2.95 + 0.16 * (i & 1) : bh + 0.55 + r() * 0.4;
    var e = [tx + c * bl, y1, tz + s * bl], m = [tx * 0.7 + c * bl * 0.55, bh + (y1 - bh) * (live ? 0.45 : 0.32), tz * 0.7 + s * bl * 0.55];
    this.tube(T, [[c * 0.3 + tx * 0.6, bh, s * 0.3 + tz * 0.6], m, e], [0.2, 0.13, 0.045], 4, bark);
    if (live) { this.flatCrown(T, [e[0], e[1] + 0.03, e[2]], 0.6 + 0.12 * r(), i); if (i & 1) this.flatCrown(T, [tx + c * 0.42 - s * 0.4, 3.22, tz + s * 0.42 + c * 0.4], 0.44, i + 5); }
    else { var u = i & 1 ? 1 : -1; this.tube(T, [m, [m[0] + c * 0.25 - s * 0.38 * u, m[1] + 0.5, m[2] + s * 0.25 + c * 0.38 * u]], [0.09, 0.025], 3, bark); }
  }
  return T.geo();
};
Forest.V.flatCrown = function (T, c, s, ph) {
  var n = 8, P = [], k, up = [c[0], c[1] + s * 0.11, c[2]], dn = [c[0], c[1] - s * 0.16, c[2]], G = ['#a9a660', '#b4ac68', '#9f9e5a', '#bcb270'];
  for (k = 0; k < n; k++) { var a = k / n * 6.2832 + ph, q = s * (0.82 + 0.28 * Math.sin(k * 2.7 + ph * 1.9)); P.push([c[0] + Math.cos(a) * q, c[1] + 0.03 * Math.sin(k * 1.9 + ph), c[2] + Math.sin(a) * q]); }
  for (k = 0; k < n; k++) { var e = P[(k + 1) % n]; T.t(up, e, P[k], G[(k + Math.floor(ph)) % 4]); T.t(dn, P[k], e, '#5c6640'); }
};
Forest.V.sageG = function () {
  var T = this.tri(), r = World.rng(97, 13), i, C = ['#bcbc90', '#adae80', '#c9c9a2', '#a3a47a'];
  for (i = 0; i < 22; i++) {
    var a = i * 2.4, d = 0.1 + 0.5 * Math.sqrt(i / 22), h = 0.8 - 0.62 * d + r() * 0.14, ln = 0.28 + r() * 0.14, w = 0.13, c = Math.cos(a), s = Math.sin(a), b = [c * d * 0.55, 0, s * d * 0.55], e = [c * (d + ln), h, s * (d + ln)], m = [c * (d + ln * 0.3), h * 0.66, s * (d + ln * 0.3)], cl = C[i % 4];
    T.tc(b, [m[0] - s * w, m[1], m[2] + c * w], [m[0] + s * w, m[1], m[2] - c * w], '#77805f', cl, cl);
    T.tc(e, [m[0] + s * w, m[1], m[2] - c * w], [m[0] - s * w, m[1], m[2] + c * w], '#c8ccb0', cl, cl);
  }
  for (i = 0; i < 4; i++) { var q = i * 1.7 + 0.4, x = Math.cos(q) * 0.3, z = Math.sin(q) * 0.3, y = 0.86 + 0.1 * (i & 1); T.t([x - 0.05, 0.4, z], [x + 0.05, 0.4, z], [x * 1.3, y + 0.16, z * 1.3], '#9a90b4'); T.t([x, 0.4, z - 0.05], [x, 0.4, z + 0.05], [x * 1.3, y + 0.16, z * 1.3], '#8a80a8'); }
  return T.geo();
};
Forest.V.cactG = function () {
  var T = this.tri(), self = this, G = ['#86b08e', '#6c9a7a'], col = function (x, z, R, H, n, fl) {
    var P = [[0, 0.82], [H * 0.3, 1], [H * 0.8, 0.94], [H * 0.95, 0.6]], i, k, rg = [];
    for (i = 0; i < 4; i++) { var rr = []; for (k = 0; k < n; k++) { var a = k / n * 6.2832, q = R * P[i][1] * (k & 1 ? 0.76 : 1.08); rr.push([x + Math.cos(a) * q, P[i][0], z + Math.sin(a) * q]); } rg.push(rr); }
    for (i = 0; i < 3; i++) for (k = 0; k < n; k++) { var k2 = (k + 1) % n; T.q(rg[i][k], rg[i + 1][k], rg[i + 1][k2], rg[i][k2], self.mix(G[k & 1], '#a8c49a', i * 0.18)); }
    for (k = 0; k < n; k++) T.t(rg[3][(k + 1) % n], rg[3][k], [x, H, z], '#a4c098');
    if (fl) for (k = 0; k < 3; k++) { var b = k * 2.1; T.t([x, H - 0.02, z], [x + Math.cos(b + 0.6) * R * 0.5, H + 0.13, z + Math.sin(b + 0.6) * R * 0.5], [x + Math.cos(b - 0.6) * R * 0.5, H + 0.13, z + Math.sin(b - 0.6) * R * 0.5], '#f0c6a8'); }
  };
  col(0, 0, 0.3, 1.9, 8, true); col(0.5, 0.18, 0.23, 1.2, 6, false); col(-0.42, 0.26, 0.2, 0.86, 6, false); col(0.08, 0.62, 0.32, 0.5, 8, true);
  return T.geo();
};
Forest.V.agavG = function () {
  var T = this.tri(), i, n = 13;
  for (i = 0; i < n; i++) {
    var a = i * 2.39996, t = i / n, L = 1.02 - 0.42 * t, H = 0.16 + 0.72 * t, w = 0.15 - 0.03 * t, c = Math.cos(a), s = Math.sin(a), cl = ['#7ea08e', '#8dac98', '#729484'][i % 3];
    var b = [c * 0.06, 0.02, s * 0.06], m = [c * L * 0.5, H * 0.62 - 0.03, s * L * 0.5], e = [c * L, H, s * L], l = [m[0] - s * w, m[1] + 0.09, m[2] + c * w], q = [m[0] + s * w, m[1] + 0.09, m[2] - c * w];
    T.t(b, l, m, cl); T.t(b, m, q, this.mix(cl, '#4c6e62', 0.3)); T.tc(m, l, e, cl, '#a8c0a8', '#7a5a4a'); T.tc(m, e, q, cl, '#7a5a4a', '#96b29c');
  }
  return T.geo();
};
Forest.V.tumbG = function () {
  var T = this.tri(), r = World.rng(61, 29), i, j, C = ['#b48c54', '#c8a468', '#96703e', '#d8b87c'];
  for (i = 0; i < 13; i++) {
    var u = r() * 6.28, v = (r() - 0.5) * 2.2, ax = [Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v)], px = [-Math.sin(u), 0, Math.cos(u)], q = [ax[1] * px[2], ax[2] * px[0] - ax[0] * px[2], -ax[1] * px[0]], P = [], R = 0.78 + r() * 0.24, s0 = r() * 6.28;
    for (j = 0; j < 5; j++) { var b = s0 + j * 0.95; P.push([(px[0] * Math.cos(b) + q[0] * Math.sin(b)) * R, 0.86 + (px[1] * Math.cos(b) + q[1] * Math.sin(b)) * R * 0.92, (px[2] * Math.cos(b) + q[2] * Math.sin(b)) * R]); }
    for (j = 0; j < 4; j++) { var A = P[j], B = P[j + 1], w = 0.075; T.t([A[0] - ax[0] * w, A[1] - ax[1] * w, A[2] - ax[2] * w], [A[0] + ax[0] * w, A[1] + ax[1] * w, A[2] + ax[2] * w], B, C[(i + j) % 4]); }
  }
  return T.geo();
};
Forest.V.slabG = function () {
  var T = this.tri(), lay = function (x, z, y0, y1, R, n, ph, cs, ct) {
    var A = [], B = [], k;
    for (k = 0; k < n; k++) { var a = k / n * 6.2832 + ph, q = R * (0.86 + 0.2 * Math.sin(k * 2.3 + ph)); A.push([x + Math.cos(a) * q * 1.06, y0, z + Math.sin(a) * q * 0.86]); B.push([x + Math.cos(a) * q, y1, z + Math.sin(a) * q * 0.8]); }
    for (k = 0; k < n; k++) { var k2 = (k + 1) % n; T.q(A[k], B[k], B[k2], A[k2], k & 1 ? cs : '#a8623f'); T.t(B[k2], B[k], [x, y1 + 0.02, z], ct); }
  };
  lay(0, 0, -0.05, 0.22, 1, 7, 0.3, '#bc7450', '#e4c08a'); lay(0.14, -0.1, 0.22, 0.42, 0.66, 6, 1.1, '#cc8c58', '#f0dcae');
  return T.geo();
};

Forest.V.CAN = { s: 13, m: 11, face: ['#8a432c', '#b56a44'], tread: ['#d9a670', '#eccb90'], wet: '#94603f' };
Forest.V.canK = function (w) { return U.clamp((w - 0.25) / 0.5, 0, 1); };
Forest.V.clayW = function (k, q) { return k * Math.min(q.r * 0.12, 5); };
Forest.V.canyon = function (c, q, sq, k, N) {
  var K = this.CAN, i, j, l, wv = (0.95 + 0.35 * Math.sin(q.x * 0.0047 + 1.3 * Math.sin(q.y * 0.0039))) * k, s = K.s * wv, m = K.m * wv, B = [], M = Models;
  for (l = 0; l < 2; l++) { var g = sq + (s + m) * l + s; B.push([g, s * (l + 1), 0.16 - 0.08 * l, M.color(K.face[l])], [g + m, s * (l + 1), 0.12 - 0.08 * l, M.color(K.tread[l])]); }
  var put = function (kk, x, y, a, S, Q, h, cl) { N.push({ k: kk, x: x, y: y, a: a, s: S, sq: Q, c: cl, cn: null, lo: 0, h: h }); };
  for (i = 0; i < 4; i++) put('f_rim', q.x, q.y - B[i][1], 0, q.r + B[i][0], 0, B[i][2], B[i][3]);
  for (j = 0; j < c.wet.length; j++) {
    var o = c.wet[j], d = U.dist(q.x, q.y, o.x, o.y), r = Math.min(q.r, o.r);
    if (d < r * 0.4 || d > r * 1.4 || o.x < q.x || (o.x === q.x && o.y <= q.y)) continue;
    for (i = 0; i < 4; i++) put('f_rimb', (q.x + o.x) / 2, (q.y + o.y) / 2 - B[i][1], Math.atan2(o.y - q.y, o.x - q.x), d, (r + B[i][0]) * 2, B[i][2], B[i][3]);
  }
};

Forest.V.LAYER.summer = {
  ground: [
    ' if (bK.g > 0.01) {',
    '  vec3 nA = texture2D(uBioN, bQ * 0.00044 + 0.62).rgb, vt = texture2D(uBioL_summer, bR / 330.0).rgb;',
    '  float w = smoothstep(0.04, 0.8, bK.g + (nA.r - 0.5) * 1.3 * bK.g * (1.0 - bK.g));',
    '  vec3 g = mix(vec3(0.6, 0.42, 0.185), vec3(0.72, 0.555, 0.27), nA.g);',
    '  float cl = smoothstep(0.42, 0.8, nA.r * 0.75 + nA.g * 0.25);',
    '  g = mix(g, vec3(0.64, 0.375, 0.25), cl * 0.62);',
    '  g *= 0.93 + 0.14 * nA.b;',
    '  g = mix(g, vec3(0.83, 0.68, 0.34), vt.r * (0.55 - 0.35 * cl));',
    '  g *= 1.0 - vt.g * 0.46 * smoothstep(0.35, 0.85, cl);',
    '  g *= 1.0 + 0.3 * (vt.b - 0.12);',
    '  float n = texture2D(uBioN, bR * 0.00036 + 0.17).r + 0.14 * (nA.g - 0.5) + 0.05 * (nA.b - 0.5), e = n - 0.5, lw = 0.004 + 0.034 * nA.g * nA.g;',
    '  vec2 gd = vec2(dFdx(n), dFdy(n));',
    '  float gm = smoothstep(0.4, 0.62, nA.r) * (1.0 - smoothstep(lw * 0.45, lw, abs(e)));',
    '  g *= 1.0 + gm * (vec3(0.2) * sign(e) * dot(gd, vec2(0.75, 0.66)) / max(length(gd), 0.00001) - vec3(0.14, 0.23, 0.3));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, g * diffuse, w);',
    ' }'
  ].join('\n'),
  thing: [
    ' if (bK.g > 0.01) {',
    '  float w = smoothstep(0.03, 0.7, bK.g), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  float gw = smoothstep(0.03, 0.12, vColor.g - max(vColor.r, vColor.b * 1.6));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, (uBioG * 0.11 + lu * 0.9) * mix(vec3(1.72, 1.16, 0.44), vec3(1.42, 1.16, 0.6), 0.5 + 0.5 * sin(bQ.x * 0.013 + 2.0 * sin(bQ.y * 0.011))), gw * w * 0.94);',
    '  float mx = max(vColor.r, max(vColor.g, vColor.b)), st = (mx - min(vColor.r, min(vColor.g, vColor.b))) / max(mx, 0.001);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.95, 1.12, 0.56), (1.0 - smoothstep(0.2, 0.34, st)) * smoothstep(0.1, 0.2, mx) * (1.0 - smoothstep(0.4, 0.6, mx)) * w * 0.85);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * vec3(0.68, 0.5, 0.25), smoothstep(0.75, 0.98, bN.y) * w * 0.22);',
    ' }'
  ].join('\n'),
  trunk: [
    ' if (vBioP.w < 0.0) {',
    '  float sH = vBioW.y + 3.0 * sin(bQ.x * 0.043) + 2.5 * sin(bQ.y * 0.051 + 1.0), up = smoothstep(0.6, 0.85, bN.y);',
    '  vec3 nS = texture2D(uBioN, vec2(dot(bQ, vec2(0.7, 0.7)) * 0.0009, sH * 0.0062)).rgb, nT = texture2D(uBioN, bQ * 0.0021).rgb;',
    '  float sm = abs(fract(sH / 13.0 + 0.6 * nS.r) - 0.5), fw = fwidth(sH) / 13.0 + 0.02;',
    '  float sd = 1.0 + 0.5 * (nS.g - 0.5) + 0.26 * (nS.b - 0.5) - 0.2 * (1.0 - smoothstep(0.04, 0.04 + fw, sm));',
    '  float tv = dot(bQ, normalize(vec2(-bN.z, bN.x) + 0.0001)), nV = texture2D(uBioN, vec2(tv * 0.0034, vBioW.y * 0.0009 + 0.3)).g;',
    '  sd *= 1.0 + 0.3 * (nV - 0.5) - 0.34 * (1.0 - smoothstep(0.17, 0.26, nV));',
    '  float tp = 1.0 + 0.16 * (nT.g - 0.5) + 0.14 * (nT.b - 0.5) - 0.2 * (1.0 - smoothstep(0.01, 0.03, abs(nT.r + 0.12 * (nT.g - 0.5) - 0.5)));',
    '  diffuseColor.rgb *= mix(sd, tp, up) * mix(0.8, 1.0, smoothstep(0.0, 34.0, vBioW.y));',
    '  float mx = 1.0 - dot(bK, vec4(1.0));',
    '  if (mx > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * mix(vec3(0.08, 0.17, 0.03), vec3(0.18, 0.34, 0.06), nT.b * 0.6 + nT.g * 0.4), mx * max(0.92 * (1.0 - smoothstep(4.0, 17.0, vBioW.y + 14.0 * (nV - 0.5))), up * 0.8 * smoothstep(-0.6, 0.6, vBioP.x * 0.8 - vBioP.z * 0.5 + 1.1 * (nT.r - 0.5) + 0.7 * (nT.g - 0.5))));',
    ' } else if (bK.g > 0.01) {',
    '  float w = smoothstep(0.03, 0.7, bK.g), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  float gw = smoothstep(0.07, 0.17, vColor.g - vColor.r);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.45, 1.1, 0.5), gw * w * 0.8);',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, uBioG * vec3(0.62, 0.44, 0.22), w * 0.5 * exp(-vBioW.y / 16.0));',
    ' }'
  ].join('\n'),
  road: [
    ' if (bK.g > 0.01) {',
    '  float d = abs(vMapUv.y - 0.5) * 2.0 + 0.06 * sin(bQ.x * 0.11) * sin(bQ.y * 0.13), w = smoothstep(0.04, 0.8, bK.g), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
    '  vec3 e = mix(lu * vec3(1.3, 0.86, 0.56), lu * vec3(1.62, 1.18, 0.56), smoothstep(0.42, 0.72, d));',
    '  diffuseColor.rgb = mix(diffuseColor.rgb, e, w);',
    ' }'
  ].join('\n'),
  rim: ' if (bK.g > 0.01 && vColor.r > vColor.b * 1.2) diffuseColor.rgb *= 1.0 + 0.5 * (texture2D(uBioN, vec2(bQ.x * 0.0052, bQ.y * 0.0011)).b - 0.5) + 0.3 * (texture2D(uBioN, bR * 0.0016).g - 0.5);',
  tile: function (g, r, wrap) {
    var i, j, u, CN = 18, RN = 16, V = [], cw = 512 / CN, rh = 512 / RN;
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    var in1 = function (x, y, m) { return x > -m && x < 512 + m && y > -m && y < 512 + m; };
    for (j = 0; j < RN; j++) for (i = 0; i < CN; i++) V.push([(i + (r() - 0.5) * 0.75) * cw, (j + ((i + j) & 1 ? 0.2 : -0.2) + (r() - 0.5) * 0.5) * rh]);
    var line = function (i0, j0, i1, j1) {
      var A = V[j0 * CN + i0], B = V[(j1 % RN) * CN + i1 % CN], x0 = A[0], y0 = A[1], x1 = B[0] + (i1 >= CN ? 512 : 0), y1 = B[1] + (j1 >= RN ? 512 : 0), mx = (x0 + x1) / 2 + (r() - 0.5) * 7, my = (y0 + y1) / 2 + (r() - 0.5) * 7, w = 1.2 + r() * 1.7, al = 0.55 + r() * 0.45;
      if (r() < 0.14) return;
      wrap(function (ox, oy) { if (!in1(mx + ox, my + oy, 40)) return; g.strokeStyle = 'rgba(0,255,0,' + al + ')'; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + ox, y0 + oy); g.lineTo(mx + ox, my + oy); g.lineTo(x1 + ox, y1 + oy); g.stroke(); });
    };
    for (j = 0; j < RN; j++) for (i = 0; i < CN; i++) { line(i, j, i + 1, j); if ((i + j) & 1) line(i, j, i, j + 1); }
    for (i = 0; i < 150; i++) {
      var kx = r() * 512, ky = r() * 512, K = [], n = 5 + Math.floor(r() * 7);
      for (u = 0; u < n; u++) { var a = -1.57 + (r() - 0.5) * 2.4, l = 6 + r() * 9; K.push([kx + (r() - 0.5) * 30, ky + (r() - 0.5) * 24, Math.cos(a) * l, Math.sin(a) * l, 0.35 + r() * 0.65]); }
      wrap(function (ox, oy) { if (!in1(kx + ox, ky + oy, 34)) return; K.forEach(function (p) { g.strokeStyle = 'rgba(255,0,0,' + p[4] + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0] + ox, p[1] + oy); g.lineTo(p[0] + ox + p[2], p[1] + oy + p[3]); g.stroke(); }); });
    }
    for (i = 0; i < 420; i++) {
      var px = r() * 512, py = r() * 512, q = 0.8 + r() * r() * 2.6, pa = 0.4 + r() * 0.6;
      wrap(function (ox, oy) { if (!in1(px + ox, py + oy, 6)) return; g.fillStyle = 'rgba(0,0,255,' + pa + ')'; g.beginPath(); g.ellipse(px + ox, py + oy, q * 1.3, q, 0, 0, 6.3); g.fill(); });
    }
    g.globalCompositeOperation = 'source-over';
  }
};
Forest.V.ATM.summer = [
  { t: 0.00, sky: '#aecaff', bounce: '#d8ae78', hemi: 1.55, sun: '#ffeec8', sunI: 3.7, fog: '#f2e8d2', ground: '#ffffff', dir: [-0.46, 1.5, 0.36] },
  { t: 0.32, sky: '#aecaff', bounce: '#d8ae78', hemi: 1.55, sun: '#ffeec8', sunI: 3.7, fog: '#f2e8d2', ground: '#ffffff', dir: [-0.46, 1.5, 0.36] },
  { t: 0.46, sky: '#dcc8e4', bounce: '#b48a6c', hemi: 1.65, sun: '#ffbc86', sunI: 2.8, fog: '#f0c4a0', ground: '#fff2e6', dir: [-1, 0.6, 0.3] },
  { t: 0.60, sky: '#6c8aca', bounce: '#3c4460', hemi: 1.12, sun: '#b0c8f4', sunI: 1.15, fog: '#2c3c5c', ground: '#9aaed0', dir: [0.5, 1.15, 0.5] },
  { t: 0.80, sky: '#6c8aca', bounce: '#3c4460', hemi: 1.12, sun: '#b0c8f4', sunI: 1.15, fog: '#2c3c5c', ground: '#9aaed0', dir: [0.5, 1.15, 0.5] },
  { t: 0.91, sky: '#e4cede', bounce: '#a87e60', hemi: 1.25, sun: '#ffc492', sunI: 2.4, fog: '#e8c8aa', ground: '#f8eadc', dir: [0.9, 0.62, 0.35] },
  { t: 1.00, sky: '#aecaff', bounce: '#d8ae78', hemi: 1.55, sun: '#ffeec8', sunI: 3.7, fog: '#f2e8d2', ground: '#ffffff', dir: [-0.46, 1.5, 0.36] }
];

Forest.V.summerLow = function (nk) {
  var i, tm = this.NB.f_trunk0.mesh.material, rim = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), 'rim');
  for (i = 12; i < 17; i++) nk('f_trunk' + i, this.trunk(i), tm, 120, true);
  for (i = 0; i < 17; i++) if (i < 3 || i > 8) {
    var g = this.NB['f_trunk' + i].mesh.geometry, a = new Uint8Array(g.attributes.position.count);
    if (i > 11 && i < 15) for (var j = 0; j < a.length; j++) a[j] = 1;
    g.setAttribute('aRock', new THREE.BufferAttribute(a, 1));
  }
  nk('f_rim', this.disc(), rim, 700, false); this.NB.f_rim.mesh.renderOrder = -1;
  nk('f_rimb', Models.build(function (a) { a(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), '#ffffff'); }).geo, rim, 900, false); this.NB.f_rimb.mesh.renderOrder = -1;
  nk('f_cact', this.cactG(), this.matLow, 200, true);
  nk('f_slab', this.slabG(), this.matLow, 900, false);
  nk('f_sage', this.sageG(), this.matLeaf, 900, false);
  nk('f_agav', this.agavG(), this.matLeaf, 300, false);
  nk('f_tumb', this.tumbG(), this.matLeaf, 120, false);
};

Forest.V.KIT.summer = function (H) {
  var r = H.r, c = H.c, ox = H.ox, oy = H.oy, b = H.b, i, j, t, a, d, x, y, q, m, n;
  var pick = function (L) { return L[Math.floor(r() * L.length)]; };
  var round = function (x, y, R) { var a = r() * 6.28, d = R * Math.sqrt(r()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  var mid = function (x, y, k) { for (var z = 0; z < c.glades.length; z++) { var g = c.glades[z], R = g.r * k; if (U.dist2(x, y, g.x, g.y) < R * R) return true; } return false; };
  var rim = function (x, y) { return Forest.wetIn(H.wet, x, y + 24, 46); };
  var put = function (k, x, y, s, hex, pad, road, h) { if (!rim(x, y)) H.add(k, x, y, s, hex, null, pad, road, h); };
  var GR = ['#ffffff', '#fff4dc', '#f4e4c4'], SG = ['#ffffff', '#f0f4e4', '#e4e8dc', '#fff8ec'], SL = ['#ffffff', '#f4e4d8', '#ffe8d4', '#ecdccc'];
  var grass = function (x, y, s, pad, road) { put('f_grass', x, y, s || 12 + r() * 12, pick(GR), pad === undefined ? 3 : pad, road); };
  var sage = function (x, y, s, pad) { if (!mid(x, y, 0.6)) put('f_sage', x, y, s || 15 + r() * 11, pick(SG), pad === undefined ? 4 : pad, 66); };
  var slab = function (x, y, s, pad, road) { put('f_slab', x, y, s || 8 + r() * 9, pick(SL), pad === undefined ? 3 : pad, road || 62); };
  var cact = function (x, y, s) { if (!mid(x, y, 0.84)) put('f_cact', x, y, s || 19 + r() * 11, pick(['#ffffff', '#f0f8ec', '#e4f0e8']), 14, 78); };
  var agav = function (x, y, s) { if (!mid(x, y, 0.7)) put('f_agav', x, y, s || 17 + r() * 10, pick(['#ffffff', '#eef8f0', '#f8f4e4']), 6, 70); };
  var tumb = function (x, y) { if (!mid(x, y, 0.5)) put('f_tumb', x, y, 10 + r() * 6, '#ffffff', 8, 64); };
  for (i = 0; i < c.walls.length; i++) {
    t = c.walls[i];
    if (t.kind === 'trunk' && t.form > 11 && t.form < 15) {
      a = r() * 6.28; m = t.rw.m;
      if (t.R > 56) for (j = 0; j < 3; j++) { d = m * 0.97 + 9 + j * 15; x = t.tx + Math.cos(a + (j - 1) * 0.2) * d; y = t.ty + Math.sin(a + (j - 1) * 0.2) * d; if (!rim(x, y)) H.add('f_slab', x, y, 27 - j * 6 + r() * 4, pick(SL), null, -20, 70, 0, a + 1.57 + (r() - 0.5) * 0.4); }
      n = t.R > 56 ? 9 : 5;
      for (j = 0; j < n; j++) { q = a + (r() - 0.5) * 2; d = m * 0.94 + 8 + r() * r() * t.R * 0.9; slab(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d, 6 + r() * 8, -20); }
      for (j = 0; j < 4; j++) { q = r() * 6.28; d = m + 6 + r() * 22; grass(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d, 0, -20); }
      for (j = 0; j < 2; j++) if (r() < 0.7) { q = r() * 6.28; d = m + 14 + r() * 16; sage(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d, 0, -20); }
      if (r() < 0.3) { q = r() * 6.28; d = m + 26; agav(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d); }
    } else if (t.kind === 'trunk') {
      for (j = 0; j < 8; j++) { q = r() * 6.28; d = t.R * (1.15 + r() * 1.1); grass(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d, 0, 2); }
      for (j = 0; j < 3; j++) { q = r() * 6.28; d = t.R * (1.3 + r() * 1.1); sage(t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d); }
      if (r() < 0.6) { q = r() * 6.28; d = t.R * 1.7; H.add('f_twig', t.tx + Math.cos(q) * d, t.ty + Math.sin(q) * d, 24 + r() * 16, '#f4e4cc', null, 6); }
    } else if (t.low && !t.bs) {
      x = t.x + t.w / 2; y = t.y + t.h / 2; d = Math.max(t.w, t.h) / 2 + 14; m = t.w > t.h ? 0.6 : 1;
      for (j = 0; j < 4; j++) { a = r() * 6.28; grass(x + Math.cos(a) * d, y + Math.sin(a) * d * m); }
      for (j = 0; j < 2; j++) { a = r() * 6.28; slab(x + Math.cos(a) * d, y + Math.sin(a) * d * m); }
      if (r() < 0.6) { a = r() * 6.28; sage(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    }
  }
  for (i = 0; i < c.paths.length; i++) for (j = 0, q = c.paths[i]; j < q.length - 1; j++) {
    var A = q[j], B = q[j + 1], dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    if (A.x < ox - 40 || A.x >= ox + b + 40 || A.y < oy - 40 || A.y >= oy + b + 40) continue;
    for (var sd = -1; sd <= 1; sd += 2) {
      t = r(); d = (62 + r() * 32) * sd; x = A.x + dx * t - dy / L * d; y = A.y + dy * t + dx / L * d;
      var ro = r();
      if (ro < 0.5) grass(x, y, 0, 3, 57); else if (ro < 0.72) slab(x, y, 0, 3, 58); else if (ro < 0.9) sage(x - dy / L * 10 * sd, y + dx / L * 10 * sd);
    }
  }
  m = 11 + Math.floor(r() * 4);
  for (i = 0; i < m; i++) {
    x = ox + r() * b; y = oy + r() * b;
    var kd = r();
    if (kd < 0.32) { n = 3 + Math.floor(r() * 4); for (j = 0; j < n; j++) { q = round(x, y, 60); sage(q[0], q[1]); } for (j = 0; j < 3; j++) { q = round(x, y, 74); grass(q[0], q[1]); } }
    else if (kd < 0.6) { n = 9 + Math.floor(r() * 7); for (j = 0; j < n; j++) { q = round(x, y, 66); grass(q[0], q[1], 14 + r() * 13); } }
    else if (kd < 0.74) { cact(x, y); if (r() < 0.5) { q = round(x, y, 62); cact(q[0], q[1], 14 + r() * 7); } for (j = 0; j < 3; j++) { q = round(x, y, 56); slab(q[0], q[1]); } }
    else if (kd < 0.87) { agav(x, y); if (r() < 0.6) { q = round(x, y, 52); agav(q[0], q[1], 12 + r() * 6); } for (j = 0; j < 3; j++) { q = round(x, y, 58); grass(q[0], q[1]); } }
    else { n = 3 + Math.floor(r() * 4); for (j = 0; j < n; j++) { q = round(x, y, 44); slab(q[0], q[1], j ? 0 : 20 + r() * 10); } }
  }
  for (i = 0; i < 38; i++) grass(ox + r() * b, oy + r() * b);
  for (i = 0; i < 9; i++) slab(ox + r() * b, oy + r() * b, 5 + r() * 7);
  for (i = 0; i < 4; i++) sage(ox + r() * b, oy + r() * b);
  if (r() < 0.75) tumb(ox + r() * b, oy + r() * b);
  var w = {};
  for (i = 0; i < c.pools.length; i++) {
    var P = c.pools[i], k = Forest.bioAt(P.x, P.y, w).summer;
    if (k < 0.35 || P.r < 36) continue;
    if (r() < 0.3) { a = 0.5 + r() * 2.1; H.add('f_reed', P.x + Math.cos(a) * (P.r + 1), P.y + Math.sin(a) * (P.r + 1), 17 + r() * 8, '#f4f4dc', null, -14, 50); }
    if (r() < 0.5) { a = r() * 6.28; sage(P.x + Math.cos(a) * (P.r + 76), P.y - 14 + Math.sin(a) * (P.r + 76)); }
    if (r() < 0.25) { a = r() * 6.28; agav(P.x + Math.cos(a) * (P.r + 84), P.y - 14 + Math.sin(a) * (P.r + 84)); }
  }
};

Forest.V.guestFoot = function (t, H) {
  if (Forest.bioPick(t.tx, t.ty) !== 'mix') return false;
  var r = World.rng(Math.round(t.tx), Math.round(t.ty)), R = t.R, i, a, d, st = function (hex, k, al) { H.res.stains.push({ x: t.tx, y: t.ty, a: r() * 6.28, r: R * k, c: H.col(hex), alpha: al }); };
  if (t.form > 11) {
    var m = t.rw.m, a0 = r() * 6.28;
    st('#35692a', 2.5, 0.42);
    for (i = 0; i < 8; i++) { a = a0 + (r() - 0.5) * 1.9; d = m * 0.95 + 5 + r() * r() * R * 0.95; H.add('f_pebble', t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, 13 + r() * 17, i & 1 ? '#ffb488' : '#f8d0a0', null, -24, 60, 0, r() * 6.28); }
    for (i = 0; i < 16; i++) { a = r() * 6.28; d = m * (0.97 + r() * 0.3) + 3; H.grass(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, 0, -24); }
    for (i = 0; i < 5; i++) { a = a0 + 1.4 + r() * 3.5; d = m + 5 + r() * 12; H.fern(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, -24); }
    return true;
  }
  if (t.form > 8) st('#a4602c', 2.4, 0.62);
  else {
    st('#8e4a2c', 2.4, 0.34);
    for (i = 0; i < 11; i++) { a = r() * 6.28; d = R * (1.4 + r() * r() * 1.8); H.leaf(t.tx + Math.cos(a) * d, t.ty + Math.sin(a) * d, i % 3 ? '#b02a24' : '#d0502a', r); }
  }
  return true;
};
Forest.V.guests = function (H, ox, oy, b) {
  var G = Forest.GUEST, L = G.heaps, S = G.cell, o = [], i, j, k, x, y, u, of = function (i) { return L[i]; };
  for (i = Math.floor((ox - S) / S); i * S < ox + b + S; i++) for (j = Math.floor((oy - S) / S); j * S < oy + b + S; j++) {
    if (Forest.guestH(i, j, G.saltH) >= G.heap) continue;
    u = World.rng(i * 7 + 3, j * 11 - 5);
    for (k = 0; k < 3; k++) { x = (i + 0.2 + 0.6 * u()) * S; y = (j + 0.2 + 0.6 * u()) * S; if (H.free(x, y, 30, 88)) break; }
    if (k > 2) continue;
    k = Forest.guestAt(x, y, 1, L.length, G.saltH, of);
    if (k < 0) continue;
    this.guestHeap(L[k], x, y, H); o.push(x, y);
  }
  return o;
};
Forest.V.guestHeap = function (kind, x, y, H) {
  var r = World.rng(Math.round(x), Math.round(y)), N = H.res.near, a = r() * 6.28, j, q, n, hex, o;
  var at = function (d, b) { return [x + Math.cos(b) * d, y + Math.sin(b) * d]; };
  var st = function (p, hex, R, al) { H.res.stains.push({ x: p[0], y: p[1], a: r() * 6.28, r: R, c: H.col(hex), alpha: al }); };
  var put = function (k, p, s, hex, pad, road) { n = N.length; H.add(k, p[0], p[1], s, hex, null, pad, road, 0, r() * 6.28); return N.length > n ? N[n] : null; };
  if (kind === 'spring') {
    var hu = [1, 2, 0, 3][Math.floor(r() * 4)];
    hex = this.mix(this.HUE[hu], '#40505c', 0.12);
    for (j = 0; j < 2; j++) {
      q = at(j ? 30 + r() * 14 : 0, a);
      var s = j ? 46 + r() * 10 : 66 + r() * 14;
      o = put('f_bud', q, s, hex, 14, 84);
      if (!o) continue;
      o.gl = [s * 1.65, 0.5, hu]; o.hl = [[0, 0, 14, s * 0.75, 1.6]];
      for (var z = 0; z < 2; z++) { var B = this.BUD[z], an = B[0] + o.a; o.hl.push([Math.cos(an) * B[2] * s, Math.sin(an) * B[2] * s, (B[1] * 0.9 - B[3]) * s, s * 0.32, 1.4]); }
      st(q, '#2f6636', s * 0.6, 0.4);
    }
  } else if (kind === 'winter') {
    hex = ['#b8302a', '#a02434', '#c43c2a'][Math.floor(r() * 3)];
    q = at(0, 0);
    if (put('f_maple', q, 40 + r() * 8, hex, 24, 74)) { st(q, '#8e4a2c', 46, 0.24); for (j = 0; j < 8; j++) { var p = at(12 + 42 * Math.sqrt(r()), r() * 6.28); H.leaf(p[0], p[1], hex, r); } }
    if (r() < 0.45) { q = at(52 + r() * 16, a); put('f_maple', q, 25 + r() * 6, hex, 20, 72); }
  } else {
    var RU = this.RUST || (this.RUST = [[2.2, 0.3, 0.38], [2, 0.42, 0.34], [1.6, 0.24, 0.32]].map(function (c) { return new THREE.Color().setRGB(c[0], c[1], c[2]); }));
    st([x, y], '#a4602c', 84, 0.6);
    for (j = 0; j < 6; j++) { q = at(j ? 26 + r() * 30 : 0, a + j * 1.3); if (o = put('f_fern', q, 33 + r() * 11, '#ffffff', 4, 66)) { o.lo = 0; o.c = RU[j % 3]; } }
    put('f_amanita', at(44, a + 0.7), 24 + r() * 6, '#ffffff', 4, 66);
  }
  for (j = 0; j < 6; j++) { q = at(66 * Math.sqrt(r()), r() * 6.28); H.grass(q[0], q[1]); }
  for (j = 0; j < 2; j++) { q = at(34 + r() * 40, r() * 6.28); H.fern(q[0], q[1]); }
};
