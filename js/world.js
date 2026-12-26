var World = {
  block: 720,
  chunks: {},
  near: [],
  crates: [],
  tmp: [],
  sea: false,
  isles: [],
  isleSets: [],
  camps: [],
  lights: [],
  isleDefs: {},
  nDefs: 0,
  postDefs: {},
  nPosts: 0,
  arenas: [],
  shut: null,
  falling: [], sunk: [], rising: [], tide: null,
  seen: {},
  K: {
    post: { fish: 0.25, town1: 0.5, town: 0.3, base: 0.6, hulk: 0.2, yard: 138, yardT: 16 },
    out: { cell: 3, chance: 0.4, min: 1700 },
    isle: { chance: 0.2, camp: 0.6, depth: 2400, tiers: 4, grow: 0.22 },
    camp: { spawn: 1100, wake: 240, drop: 2000, guards: 3, guardEvery: 3, guardsMax: 4, bossHp: 1.5,
            chest: 6, chestPerMin: 0.5, chestMax: 14,
            tierHp: 0.3, tierGuard: 1, tierGuardHp: 0.2, tierChest: 0.5, tierMax: 3, buff: 1, card: 3, cardSea: 0.5,
            chestOff: 90, chestSafe: 1.5 },
    mine: { touch: 2 },
    arena: { R: 640, ring: 470, step: 96, blk: [124, 168], gate: 3, dMin: 1700, dMax: 2400,
             pass: 6, passW: 3, fall: 1.4, rise: 0.7, far: 5200, box: 120, boxW: 52, boxes: 5 },
    grid: { T: 110, g: 16, rodR: 470, rod: 36 }
  },

  reset: function (theme) {
    this.chunks = {};
    this.nChunks = 0;
    this.near.length = 0;
    this.crates.length = 0;
    this.isles.length = 0;
    this.isleSets.length = 0;
    this.camps.length = 0;
    this.lights.length = 0;
    this.isleDefs = {}; this.gone.length = 0;
    this.nDefs = 0;
    this.postDefs = {};
    this.nPosts = 0;
    this.arenas.length = 0;
    this.shut = null;
    this.falling.length = 0; this.sunk.length = 0; this.rising.length = 0; this.tide = null;
    this.seen = {};
    this.sea = (theme || (window.Maps ? Maps.theme() : 'scrap')) === 'sea'; this.forest = (theme || (window.Maps ? Maps.theme() : 'scrap')) === 'forest'; this.pools.length = 0; if (window.Forest) { this.bridges.length = 0; Forest.reset(); }
  },

  rng: function (cx, cy) {
    var s = (cx * 374761393 + cy * 668265263) >>> 0;
    s = (s ^ (s >>> 13)) * 1274126177 >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  inWalls: function (walls, x, y, pad) {
    for (var i = 0; i < walls.length; i++) {
      var w = walls[i];
      if (x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + pad) return true;
    }
    return false;
  },

  chunk: function (cx, cy) {
    var key = cx + ':' + cy;
    var c = this.chunks[key];
    if (c) return c;

    c = { walls: [], crates: [], isles: [], camp: null, post: null };
    if (this.sea || this.forest) this[this.sea ? 'fillSea' : 'fillForest'](c, cx, cy);
    else if (!(cx === 0 && cy === 0)) {
      var r = this.rng(cx, cy);
      if (r() < 0.55) {
        var ox = cx * this.block, oy = cy * this.block;
        var count = 1 + Math.floor(r() * 3);
        for (var i = 0; i < count; i++) {
          var horiz = r() < 0.5;
          var w = horiz ? 90 + r() * 200 : 40 + r() * 60;
          var h = horiz ? 40 + r() * 60 : 90 + r() * 200;
          var x = ox + 60 + r() * (this.block - w - 120);
          var y = oy + 60 + r() * (this.block - h - 120);
          c.walls.push({ x: x, y: y, w: w, h: h });
        }
        if (r() < 0.75 && c.walls.length) {
          var base = c.walls[Math.floor(r() * c.walls.length)];
          var side = r() < 0.5 ? -1 : 1;
          var kx = base.x + base.w / 2 + side * (base.w / 2 + 26), ky = base.y + base.h / 2 + (r() - 0.5) * base.h;
          if (this.inWalls(c.walls, kx, ky, 14)) kx = base.x + base.w / 2 - side * (base.w / 2 + 26);
          if (!this.inWalls(c.walls, kx, ky, 14)) c.crates.push({ x: kx, y: ky, r: 15, hp: 40, dead: false, hit: 0 });
        }
      }
      var nb = r() < 0.55 ? 1 + Math.floor(r() * 3) : 0;
      var bx0 = cx * this.block, by0 = cy * this.block;
      for (var bi = 0; bi < nb; bi++) {
        var bx = bx0 + 60 + r() * (this.block - 120), by = by0 + 60 + r() * (this.block - 120);
        var clear = true;
        for (var wi = 0; wi < c.walls.length; wi++) {
          var ww = c.walls[wi];
          if (bx > ww.x - 24 && bx < ww.x + ww.w + 24 && by > ww.y - 24 && by < ww.y + ww.h + 24) clear = false;
        }
        if (!clear) continue;
        c.crates.push({ x: bx, y: by, r: 11, hp: 12, dead: false, hit: 0, ex: true });
        if (r() < 0.4 && !this.inWalls(c.walls, bx + 22, by + 8, 10)) c.crates.push({ x: bx + 22, y: by + 8, r: 11, hp: 12, dead: false, hit: 0, ex: true });
      }
      for (var ci = 0; ci < c.crates.length; ci++) {
        if (c.crates[ci].ex) continue;
        var roll = r() * 12;
        c.crates[ci].loot = roll < 4 ? 'scrap' : (roll < 7 ? 'heal' : (roll < 9 ? 'rage' : (roll < 11 ? 'haste' : 'shield')));
      }
      this.postApply(c, cx, cy);
      var od = c.post && this.outDef(cx, cy);
      if (od) c.camp = { x: od.x, y: od.y, st: 0, list: [], crates: c.crates, tier: od.tier, seed: od.seed, out: true, ring: c.post.ring };
    }
    if (this.gone.length) this.goneStrip(c, cx, cy);
    if (this.arenas.length) this.arenaStrip(c, cx, cy);
    this.chunks[key] = c;
    this.nChunks = (this.nChunks || 0) + 1;
    return c;
  },

  fillSea: function (c, cx, cy) {
    if (cx === 0 && cy === 0) return;
    var b = this.block, ox = cx * b, oy = cy * b, i, j, K = this.K;
    var r = this.rng(cx + 131, cy - 977);
    var def = this.isleDef(cx, cy);
    var over = [];
    for (i = -1; i <= 1; i++) {
      for (j = -1; j <= 1; j++) {
        var nd = (i || j) ? this.isleDef(cx + i, cy + j) : null;
        if (!nd) continue;
        for (var oq = 0; oq < nd.set.length; oq++) {
          var os = nd.set[oq];
          if (os.x + os.r > ox && os.x - os.r < ox + b && os.y + os.r > oy && os.y - os.r < oy + b) over.push(os);
        }
      }
    }
    var roll = r();
    if (def) {
      var ix = def.x, iy = def.y, R0 = def.r, tier = def.tier;
      c.isles = def.set;
      var nr = 1 + Math.floor(r() * 2) + (tier >> 1);
      for (i = 0; i < nr; i++) {
        var ra = r() * 6.28, rd = R0 * (0.55 + r() * 0.2);
        var rh = r() < 0.5, rw = rh ? 60 + r() * 40 : 24 + r() * 8, rhh = rh ? 24 + r() * 8 : 60 + r() * 40;
        c.walls.push({ x: ix + Math.cos(ra) * rd - rw / 2, y: iy + Math.sin(ra) * rd - rhh / 2, w: rw, h: rhh, kind: 'ruin' });
      }
      var camp = r() < K.isle.camp;
      if (def.first || camp) c.camp = { x: ix, y: iy, st: 0, list: [], crates: c.crates, tier: tier, seed: def.seed };
      else if (r() < 0.6) {
        var ca = r() * 6.28, kx0 = ix + Math.cos(ca) * R0 * 0.3, ky0 = iy + Math.sin(ca) * R0 * 0.3;
        if (!this.inWalls(c.walls, kx0, ky0, 16)) c.crates.push({ x: kx0, y: ky0, r: 15, hp: 40, dead: false, hit: 0 });
      }
      if (tier >= 2 && def.set.length > 2) {
        var far = def.set[def.set.length - 1];
        if (!this.inWalls(c.walls, far.x, far.y, 16)) c.crates.push({ x: far.x, y: far.y, r: 15, hp: 40, dead: false, hit: 0 });
      }
    } else if (roll < 0.775) {
      var count = 1 + Math.floor(r() * 3), wreck = false;
      for (i = 0; i < count; i++) {
        var kr = r(), kind = kr < 0.34 ? 'box' : (kr < 0.64 ? 'heap' : (kr < 0.92 ? 'rock' : 'wreck'));
        if (kind === 'wreck' && wreck) kind = 'rock';
        var hz = r() < 0.5, lw, sh;
        if (kind === 'box') { lw = 90 + r() * 200; sh = 40 + r() * 60; }
        else if (kind === 'heap') { lw = 90 + r() * 70; sh = 70 + r() * 50; }
        else if (kind === 'rock') { lw = 70 + r() * 120; sh = 50 + r() * 60; }
        else { lw = 150 + r() * 60; sh = 56 + r() * 16; wreck = true; }
        var w2 = hz ? lw : sh, h2 = hz ? sh : lw;
        var wx = ox + 60 + r() * (b - w2 - 120), wy = oy + 60 + r() * (b - h2 - 120);
        if (kind !== 'rock' && this.inIsles(over, wx + w2 / 2, wy + h2 / 2, 30)) { if (kind === 'wreck') wreck = false; kind = 'rock'; }
        c.walls.push({ x: wx, y: wy, w: w2, h: h2, kind: kind });
      }
      if (r() < 0.75) {
        var base = c.walls[Math.floor(r() * c.walls.length)];
        var side = r() < 0.5 ? -1 : 1;
        var kx = base.x + base.w / 2 + side * (base.w / 2 + 28), ky = base.y + base.h / 2 + (r() - 0.5) * base.h;
        if (this.inWalls(c.walls, kx, ky, 14)) kx = base.x + base.w / 2 - side * (base.w / 2 + 28);
        if (!this.inWalls(c.walls, kx, ky, 14)) c.crates.push({ x: kx, y: ky, r: 15, hp: 40, dead: false, hit: 0 });
      }
    }
    var nb = r() < 0.55 ? 1 + Math.floor(r() * 3) : 0;
    for (var bi = 0; bi < nb; bi++) {
      var bx = ox + 60 + r() * (b - 120), by = oy + 60 + r() * (b - 120), pair = r() < 0.4;
      if (this.inWalls(c.walls, bx, by, 24) || this.inIsles(c.isles, bx, by, 40) || this.inIsles(over, bx, by, 40)) continue;
      c.crates.push({ x: bx, y: by, r: 11, hp: 12, dead: false, hit: 0, ex: true });
      if (pair && !this.inWalls(c.walls, bx + 26, by + 10, 10)) c.crates.push({ x: bx + 26, y: by + 10, r: 11, hp: 12, dead: false, hit: 0, ex: true });
    }
    for (var ci = 0; ci < c.crates.length; ci++) {
      if (c.crates[ci].ex) continue;
      var lr2 = r() * 12;
      c.crates[ci].loot = lr2 < 4 ? 'scrap' : (lr2 < 7 ? 'heal' : (lr2 < 9 ? 'rage' : (lr2 < 11 ? 'haste' : 'shield')));
    }
    this.postApply(c, cx, cy);
  },

  tier: function (x, y) {
    var K = this.K.isle;
    return Math.min(K.tiers, Math.floor(Math.sqrt(x * x + y * y) / K.depth));
  },

  isleDef: function (cx, cy) {
    var key = cx + ':' + cy, D = this.isleDefs, d = D[key];
    if (d !== undefined) return d;
    d = null;
    var K = this.K.isle, b = this.block, ox = cx * b, oy = cy * b;
    var r = this.rng(cx + 7919, cy - 3571);
    var first = cx === 0 && cy === -1, roll = r();
    if (!(cx === 0 && cy === 0) && (first || roll < K.chance)) {
      var ix = ox + 260 + r() * (b - 520), iy = oy + 260 + r() * (b - 520);
      if (first) { ix = ox + 430; iy = oy + 330; }
      var t = first ? 0 : this.tier(ix, iy);
      var R0 = (135 + r() * 65) * (1 + K.grow * t), n = 2 + Math.floor(r() * 3) + (t >> 1);
      var set = [{ x: ix, y: iy, r: R0, main: 1 }];
      for (var i = 1; i < n; i++) {
        var la = r() * 6.28, lr = R0 * (0.5 + r() * 0.3);
        set.push({ x: ix + Math.cos(la) * R0 * 0.85, y: iy + Math.sin(la) * R0 * 0.85, r: lr, main: 0 });
      }
      d = { x: ix, y: iy, r: R0, tier: t, set: set, first: first, seed: Math.floor(r() * 1e6) };
    }
    if (this.nDefs > 1500) { D = this.isleDefs = {}; this.nDefs = 0; }
    D[key] = d;
    this.nDefs++;
    return d;
  },

  campCard: function (c) { if (c.fb) return c.fb === 2;
    if ((c.tier || 0) < this.K.camp.card) return false;
    return !c.out || c.seed % 2 === 0;
  },
  outDef: function (cx, cy) {
    var K = this.K.out, n = K.cell, h = n >> 1, sx = Math.floor((cx + h) / n), sy = Math.floor((cy + h) / n);
    if (cx !== sx * n || cy !== sy * n) return null;
    var r = this.rng(sx + 6151, sy - 1213);
    if (r() >= K.chance) return null;
    var b = this.block, x = cx * b + 230 + r() * (b - 460), y = cy * b + 230 + r() * (b - 460);
    if (x * x + y * y < K.min * K.min) return null;
    var t = Math.max(1, this.tier(x, y));
    return { x: x, y: y, r: 900, tier: t, set: [{ x: x, y: y, r: 900, main: 1 }], seed: Math.floor(r() * 1e6), out: true };
  },
  outAt: function (x, y, pad) {
    if (this.sea) return false;
    var b = this.block, cx0 = Math.floor(x / b), cy0 = Math.floor(y / b);
    for (var cx = cx0 - 1; cx <= cx0 + 1; cx++) {
      for (var cy = cy0 - 1; cy <= cy0 + 1; cy++) {
        var o = this.chunk(cx, cy).camp;
        if (o && o.out && Math.abs(x - o.x) < o.ring + pad && Math.abs(y - o.y) < o.ring + pad) return true;
      }
    }
    return false;
  },

  inIsles: function (isles, x, y, pad) {
    for (var i = 0; i < isles.length; i++) {
      var q = isles[i], dx = x - q.x, dy = y - q.y, rr = q.r + pad;
      if (rr > 0 && dx * dx + dy * dy < rr * rr) return true;
    }
    return false;
  },

  postPlan: function (cx, cy) {
    var key = cx + ':' + cy, P = this.postDefs, d = P[key];
    if (d !== undefined) return d;
    var def = this.sea ? this.isleDef(cx, cy) : this.outDef(cx, cy);
    d = def ? this.postBuild(def, cx, cy) : null;
    if (this.nPosts > 1500) { P = this.postDefs = {}; this.nPosts = 0; }
    P[key] = d;
    this.nPosts++;
    return d;
  },

  rectHit: function (list, a, pad) {
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      if (a.x < w.x + w.w + pad && a.x + a.w > w.x - pad && a.y < w.y + w.h + pad && a.y + a.h > w.y - pad) return true;
    }
    return false;
  },

  postBuild: function (def, cx, cy) {
    var self = this, K = this.K.post, r = this.rng(cx - 4409, cy + 2207), T = def.tier;
    var ix = def.x, iy = def.y, R0 = def.r, set = def.set, Ry = K.yard + K.yardT * T, i, j, k;
    var dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    var u = r(), hulk = T >= 2 && r() < K.hulk, kind = 'wild';
    var fence = def.out ? 'jwall' : 'bwall';
    if (def.out) { kind = 'base'; hulk = false; }
    else if (def.first) kind = 'fish';
    else if (T === 0) kind = u < K.fish ? 'fish' : 'wild';
    else if (T === 1) kind = u < K.fish ? 'fish' : (u < K.fish + K.town1 ? 'town' : 'wild');
    else kind = u < K.base ? 'base' : (u < K.base + K.town ? 'town' : 'wild');
    if (kind === 'wild' && !hulk) return null;
    var others = [];
    for (i = -1; i <= 1 && !def.out; i++) {
      for (j = -1; j <= 1; j++) {
        var nd = (i || j) ? this.isleDef(cx + i, cy + j) : null;
        if (nd) others = others.concat(nd.set);
      }
    }
    var p = { kind: kind, x: ix, y: iy, walls: [], props: [], lights: [], keep: [], stash: null };
    var no = [];
    var land = function (x, y, pad) { return self.inIsles(set, x, y, pad); };
    var away = function (a, x, y, d) {
      var qx = U.clamp(x, a.x, a.x + a.w) - x, qy = U.clamp(y, a.y, a.y + a.h) - y;
      return qx * qx + qy * qy >= d * d;
    };
    var far = function (a, pad) {
      if (!away(a, 0, 0, 260)) return false;
      for (var q = 0; q < others.length; q++) if (!away(a, others[q].x, others[q].y, others[q].r + (pad || 90))) return false;
      return true;
    };
    var ok = function (a, pad) {
      return away(a, ix, iy, Ry) && !self.rectHit(p.walls, a, pad) && !self.rectHit(no, a, 0) && far(a);
    };
    var at = function (D, m, lat, along, across) {
      var x = ix + D[0] * m - D[1] * lat, y = iy + D[1] * m + D[0] * lat;
      var w = D[0] ? along : across, h = D[0] ? across : along;
      return { x: x - w / 2, y: y - h / 2, w: w, h: h };
    };
    var pt = function (D, m, lat) { return [ix + D[0] * m - D[1] * lat, iy + D[1] * m + D[0] * lat]; };
    var shore = function (D, lat) {
      var o = pt(D, 0, lat);
      if (!land(o[0], o[1], 0)) return -1;
      for (var s = 8; s < 900; s += 8) if (!land(o[0] + D[0] * s, o[1] + D[1] * s, 0)) return s;
      return -1;
    };
    var wall = function (a, kind2, extra) {
      a.kind = kind2;
      for (var f in extra) a[f] = extra[f];
      p.walls.push(a);
      return a;
    };
    var prop = function (k2, x, y, a, s, sea) {
      if (!sea && !land(x, y, -6)) return false;
      if (self.inWalls(p.walls, x, y, s * 1.2) || U.dist2(x, y, ix, iy) < 70 * 70) return false;
      p.props.push({ k: k2, x: x, y: y, a: a, s: s });
      p.keep.push({ x: x, y: y, r: s * 1.7 });
      return true;
    };
    var fire = function (x, y) {
      if (prop('fire', x, y, r() * 6.28, 9)) p.lights.push({ k: 'fire', x: x, y: y, h: 2, ph: r() * 6.28 });
    };
    var face = function (a, x, y) {
      var dx = x - (a.x + a.w / 2), dy = y - (a.y + a.h / 2);
      return Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1];
    };

    var fish = function () {
      var k0 = Math.floor(r() * 4), hw = 54 + r() * 14, hd = 40 + r() * 8, pl = 80 + r() * 34;
      var po = (r() - 0.5) * hw * 0.4, lo = (r() - 0.5) * R0 * 0.5, side = r() < 0.5 ? 1 : -1;
      for (k = 0; k < 4; k++) {
        var D = dirs[(k0 + k) % 4], s = shore(D, lo), hut = null, m;
        if (s < 0) continue;
        for (m = s - hd / 2 + 8; m <= s + 26; m += 6) {
          var a = at(D, m, lo, hd, hw);
          if (ok(a, 10)) { hut = a; break; }
        }
        if (!hut) continue;
        var pier = at(D, m + hd / 2 + pl / 2 - 2, lo + po, pl, 17);
        if (!ok(pier, -4)) continue;
        wall(hut, 'hut', { door: [-D[0], -D[1]] });
        wall(pier, 'pier', { door: D });
        var b0 = pt(D, m - hd / 2 - 24, lo + side * (hw / 2 + 30));
        prop('skiff', b0[0], b0[1], Math.atan2(D[1], D[0]) + (r() - 0.5) * 0.7, 12);
        for (j = 0; j < 2; j++) {
          var n0 = pt(D, s - 16, lo - side * (hw / 2 + 34 + j * 44));
          prop('net', n0[0], n0[1], Math.atan2(D[0], -D[1]) + (r() - 0.5) * 0.3, 12);
        }
        var f0 = pt(D, m - hd / 2 - 58, lo + (r() - 0.5) * 40);
        fire(f0[0], f0[1]);
        var s0 = pt(D, m - hd / 2 - 12, lo - side * (hw / 2 - 6));
        prop('stack', s0[0], s0[1], r() * 6.28, 10);
        return true;
      }
      return false;
    };

    var town = function () {
      var n = 2 + Math.floor(r() * (T >= 2 ? 4 : 3)), a0 = r() * 6.283, huts = [], m;
      for (i = 0; i < n; i++) {
        var an = a0 + i / n * 6.283 + (r() - 0.5) * 0.5, hw = 50 + r() * 30, hh = 40 + r() * 20, sw = r() < 0.5;
        var W = sw ? hh : hw, H = sw ? hw : hh, ca = Math.cos(an), sa = Math.sin(an);
        for (m = Ry; m < R0 + 60; m += 8) {
          var hx = ix + ca * m, hy = iy + sa * m, a = { x: hx - W / 2, y: hy - H / 2, w: W, h: H };
          if (!away(a, ix, iy, Ry)) continue;
          if (!land(hx, hy, 16)) break;
          if (ok(a, 26)) { huts.push(wall(a, 'hut', { door: face(a, ix, iy) })); break; }
        }
      }
      if (!huts.length) return false;
      var k0 = Math.floor(r() * 4), lo = (r() - 0.5) * R0 * 0.4, pl = 90 + r() * 30;
      for (k = 0; k < 4; k++) {
        var D = dirs[(k0 + k) % 4], s = shore(D, lo);
        if (s < 0) continue;
        var pier = null;
        for (m = s - 24; m <= s; m += 6) {
          var pa = at(D, m + pl / 2, lo, pl, 17);
          if (ok(pa, 18)) { pier = pa; break; }
        }
        if (pier) { wall(pier, 'pier', { door: D }); break; }
      }
      var fa = r() * 6.283, fd = Ry * (0.55 + r() * 0.25);
      fire(ix + Math.cos(fa) * fd, iy + Math.sin(fa) * fd);
      for (i = 0; i < huts.length; i++) {
        var h0 = huts[i], dr = h0.door, hcx = h0.x + h0.w / 2, hcy = h0.y + h0.h / 2, ext = dr[0] ? h0.h / 2 : h0.w / 2;
        var sd = r() < 0.5 ? 1 : -1;
        prop('stack', hcx + dr[0] * 10 - dr[1] * sd * (ext + 12), hcy + dr[1] * 10 + dr[0] * sd * (ext + 12), r() * 6.28, 10);
        if (i === 0) {
          var bk = dr[0] ? h0.w / 2 : h0.h / 2;
          prop('garden', hcx - dr[0] * (bk + 24), hcy - dr[1] * (bk + 24), r() * 6.28, 10);
        }
      }
      if (huts.length > 1) {
        var A = huts[0], Bh = huts[1], ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx2 = Bh.x + Bh.w / 2, by2 = Bh.y + Bh.h / 2;
        if (U.dist2(ax, ay, bx2, by2) < 260 * 260) prop('laundry', (ax + bx2) / 2, (ay + by2) / 2, Math.atan2(by2 - ay, bx2 - ax), 12);
      }
      return true;
    };

    var base = function () {
      var H = Ry + 6, t = 16, E = H + t, bw = 104;
      for (k = 0; k < 4; k++) if (!land(ix + (k & 1 ? E : -E), iy + (k & 2 ? E : -E), 46)) return false;
      if (!far({ x: ix - E, y: iy - E, w: 2 * E, h: 2 * E }, 50)) return false;
      if (def.out) { p.ring = E; p.clear = [{ x: ix - E - 70, y: iy - E - 70, w: 2 * E + 140, h: 2 * E + 140 }]; }
      var main = Math.floor(r() * 4), nb = T >= 3 || r() < 0.35 ? 2 : 1, second = (main + 1 + Math.floor(r() * 3)) % 4;
      var off = [(r() - 0.5) * H * 0.6, (r() - 0.5) * H * 0.6];
      var bs = -1, bl = 92 + r() * 16, bo = (r() - 0.5) * H * 0.5;
      if (T >= 3) {
        for (k = 0; k < 4 && bs < 0; k++) {
          var sk = (main + 2 + k) % 4, c0 = pt(dirs[sk], E + 18, bo);
          if (sk !== main && !(nb === 2 && sk === second) && land(c0[0], c0[1], 24)) bs = sk;
        }
      }
      var gaps = [];
      for (var sd = 0; sd < 4; sd++) {
        var D = dirs[sd], span = D[1] ? E : H, cuts = [];
        if (sd === main) cuts.push([off[0] - bw / 2, off[0] + bw / 2, 1]);
        if (nb === 2 && sd === second) cuts.push([off[1] - bw / 2, off[1] + bw / 2, 1]);
        if (sd === bs) cuts.push([bo - bl / 2, bo + bl / 2, 0]);
        cuts.sort(function (x, y) { return x[0] - y[0]; });
        for (k = 0; k < cuts.length; k++) {
          if (cuts[k][2]) {
            var gc = pt(D, H + t / 2, (cuts[k][0] + cuts[k][1]) / 2);
            gaps.push(gc);
            no.push(at(D, H - 30, (cuts[k][0] + cuts[k][1]) / 2, 60, bw));
            no.push(at(D, E + 30, (cuts[k][0] + cuts[k][1]) / 2, 60, bw));
          }
        }
        var from = -span;
        for (k = 0; k <= cuts.length; k++) {
          var to = k < cuts.length ? cuts[k][0] : span;
          if (to - from >= 20) wall(at(D, H + t / 2, (from + to) / 2, t, to - from), fence);
          if (k < cuts.length) from = cuts[k][1];
        }
        if (sd === bs) wall(at(D, (H - 2 + E + 36) / 2, bo, E + 36 - (H - 2), bl), 'bunker', { door: [-D[0], -D[1]] });
      }
      for (k = 0; k < p.walls.length; k++) {
        var w0 = p.walls[k];
        if (w0.kind !== fence) continue;
        var hor = w0.w >= w0.h, lo0 = hor ? w0.x : w0.y, hi0 = lo0 + (hor ? w0.w : w0.h);
        w0.gap = [0, 0];
        for (j = 0; j < gaps.length; j++) {
          var gx = gaps[j][0], gy = gaps[j][1];
          if (hor ? (gy < w0.y || gy > w0.y + w0.h) : (gx < w0.x || gx > w0.x + w0.w)) continue;
          var g = hor ? gx : gy;
          if (Math.abs(g - lo0) < bw / 2 + 2) w0.gap[0] = 1;
          if (Math.abs(g - hi0) < bw / 2 + 2) w0.gap[1] = 1;
        }
      }
      var orng = { x: ix, y: iy, E: E, Q: E + 96, gaps: gaps, s: null };
      for (k = 0; k < p.walls.length; k++) if (p.walls[k].kind === fence || p.walls[k].kind === 'bunker') p.walls[k].ring = orng;
      var Dm = dirs[main], tw = null;
      for (k = -1; k <= 1 && !tw; k += 2) {
        var ta = at(Dm, E + 17, off[0] + k * (bw / 2 + 17), 30, 30), tc = pt(Dm, E + 17, off[0] + k * (bw / 2 + 17));
        if (land(tc[0], tc[1], 30) && ok(ta, -1)) tw = wall(ta, 'tower', { door: Dm });
      }
      var cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]], mc = Math.floor(r() * 4), mh = 104 + r() * 24;
      var mx = ix + cs[mc][0] * (H - 14), my = iy + cs[mc][1] * (H - 14);
      var ma = { x: mx - 8, y: my - 8, w: 16, h: 16 };
      if (ok(ma, 4)) {
        wall(ma, 'mast', { mh: mh });
        p.lights.push({ k: 'mast', x: mx, y: my, h: mh + 3, ph: r() * 1.6 });
      }
      var nc = 2 + Math.floor(r() * (T >= 3 ? 3 : 2)), placed = 0, c1 = Math.floor(r() * 3);
      for (k = 0; k < 6 && placed < nc; k++) {
        var cc = cs[(mc + 1 + (c1 + (k >> 1)) % 3) % 4], hz = (k & 1) === 0, L2 = 58 + r() * 14, D2 = 26 + r() * 4;
        var qx = ix + cc[0] * H, qy = iy + cc[1] * H, sh2 = hz ? 0 : D2 + 12;
        var x0 = hz ? qx - cc[0] * (6 + L2) : qx - cc[0] * (6 + D2), y0 = hz ? qy - cc[1] * (6 + D2) : qy - cc[1] * (6 + sh2 + L2);
        var x1 = qx - cc[0] * 6, y1 = qy - cc[1] * (6 + sh2);
        var ca2 = { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) };
        if (ok(ca2, 4)) { wall(ca2, 'cont', { two: T >= 3 && r() < 0.45 }); placed++; }
      }
      if (T >= 3) {
        var zs = r() < 0.5 ? 1 : -1, rows = [[zs * 40, 110], [-zs * 130, 90]];
        for (k = 0; k < rows.length; k++) {
          var ra = at(Dm, E + 64, off[0] + rows[k][0], 18, rows[k][1]), rc = pt(Dm, E + 64, off[0] + rows[k][0]);
          if (land(rc[0], rc[1], 40) && ok(ra, 8)) wall(ra, 'blocks');
        }
      }
      for (k = -1; k <= 1; k += 2) {
        var sb = pt(Dm, E + 14, off[0] + k * (bw / 2 + 26));
        prop('sandbag', sb[0], sb[1], Math.atan2(Dm[0], -Dm[1]), 10);
      }
      return true;
    };

    var ship = function () {
      var L = 196 + r() * 64, W = 54 + r() * 16, k0 = Math.floor(r() * 4), lo = (r() - 0.5) * R0 * 0.6;
      var side = r() < 0.5 ? 1 : -1, loot = ['rage', 'haste', 'shield'][Math.floor(r() * 3)];
      var ring = kind === 'base' ? { x: ix - Ry - 60, y: iy - Ry - 60, w: 2 * Ry + 120, h: 2 * Ry + 120 } : null;
      for (k = 0; k < 4; k++) {
        var D = dirs[(k0 + k) % 4], s = shore(D, lo);
        if (s < 0) continue;
        var m = s + L * 0.05, a = at(D, m, lo, L, W);
        if (!ok(a, 24) || (ring && self.rectHit([ring], a, 0))) continue;
        wall(a, 'hulk', { door: [-D[0], -D[1]] });
        for (j = 0; j < 3; j++) {
          var sp = j < 2 ? pt(D, m - L * 0.4 + 14, lo + (j ? -side : side) * (W / 2 + 22)) : pt(D, m - L / 2 - 26, lo);
          if (land(sp[0], sp[1], -6) && !self.inWalls(p.walls, sp[0], sp[1], 22) && U.dist2(sp[0], sp[1], ix, iy) > 70 * 70) {
            p.stash = { x: sp[0], y: sp[1], loot: loot };
            break;
          }
        }
        return true;
      }
      return false;
    };

    if (kind === 'base' && !base()) {
      if (def.out) return null;
      p.walls.length = 0; no.length = 0; kind = p.kind = 'town';
    }
    if (def.out) {
      var fa = r() * 6.283;
      fire(ix + Math.cos(fa) * Ry * 0.62, iy + Math.sin(fa) * Ry * 0.62);
      for (k = 0; k < 2; k++) {
        var sa2 = fa + 2 + k * 1.6 + r() * 0.6, sd2 = Ry * (0.6 + r() * 0.25);
        prop('stack', ix + Math.cos(sa2) * sd2, iy + Math.sin(sa2) * sd2, r() * 6.28, 10);
      }
    }
    if (kind === 'town' && !town()) kind = p.kind = 'wild';
    if (kind === 'fish' && !fish()) kind = p.kind = 'wild';
    if (hulk) ship();
    return p.walls.length ? p : null;
  },

  postApply: function (c, cx, cy) {
    var b = this.block, ox = cx * b, oy = cy * b, i, j, k, w, near = [], clr = [];
    var own = this.postPlan(cx, cy);
    for (i = -1; i <= 1; i++) {
      for (j = -1; j <= 1; j++) {
        var np = (i || j) ? this.postPlan(cx + i, cy + j) : own;
        if (!np) continue;
        if (np.clear) clr = clr.concat(np.clear);
        for (k = 0; k < np.walls.length; k++) {
          w = np.walls[k];
          if (w.x < ox + b + 40 && w.x + w.w > ox - 40 && w.y < oy + b + 40 && w.y + w.h > oy - 40) near.push(w);
        }
      }
    }
    if (!near.length && !clr.length) return;
    for (i = c.walls.length - 1; i >= 0; i--) if (this.rectHit(near, c.walls[i], 12) || this.rectHit(clr, c.walls[i], 0)) c.walls.splice(i, 1);
    for (i = c.crates.length - 1; i >= 0; i--) {
      var o = c.crates[i];
      if (!this.inWalls(near, o.x, o.y, o.r + 10)) continue;
      if (o.ex || !own) { c.crates.splice(i, 1); continue; }
      var dx = own.x - o.x, dy = own.y - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      for (k = 0; k < 40 && this.inWalls(near, o.x, o.y, o.r + 10); k++) {
        if (d < 14) break;
        o.x += dx / d * 12; o.y += dy / d * 12; d -= 12;
      }
      if (this.inWalls(near, o.x, o.y, o.r + 10)) c.crates.splice(i, 1);
    }
    if (!own) return;
    for (k = 0; k < own.walls.length; k++) {
      var s = own.walls[k], cp = {};
      for (var f in s) cp[f] = s[f];
      c.walls.push(cp);
    }
    var st = own.stash;
    if (st && !this.inWalls(c.walls, st.x, st.y, 20)) c.crates.push({ x: st.x, y: st.y, r: 15, hp: 40, dead: false, hit: 0, loot: st.loot, stash: true });
    c.post = own;
  },

  isleAt: function (x, y) {
    var b = this.block, cx0 = Math.floor(x / b), cy0 = Math.floor(y / b);
    for (var cx = cx0 - 1; cx <= cx0 + 1; cx++) {
      for (var cy = cy0 - 1; cy <= cy0 + 1; cy++) { var ch = this.chunk(cx, cy); if (this.inIsles((ch.kr || ch).isles, x, y, 0)) return true; }
    }
    return false;
  },
  land: function (x, y, pad) { return this.isles.length > 0 && this.inIsles(this.isles, x, y, pad || 0); },

  campTick: function () {
    var p = Game.player, K = this.K.camp, i, j;
    for (i = 0; i < this.camps.length; i++) {
      var c = this.camps[i], d2 = U.dist2(p.x, p.y, c.x, c.y);
      if (c.st === 0) {
        if (d2 < K.spawn * K.spawn && d2 > 420 * 420) this.campSpawn(c);
      } else if (c.st === 1) {
        if (d2 > K.drop * K.drop) {
          for (j = 0; j < c.list.length; j++) c.list[j].dead = true;
          c.list.length = 0; c.st = 0;
          continue;
        }
        var hit = d2 < (c.wk || K.wake) * (c.wk || K.wake);
        for (j = 0; j < c.list.length && !hit; j++) hit = c.list[j].dead || c.list[j].hp < c.list[j].maxHp;
        if (hit) this.campWake(c);
      } else if (c.st === 2) {
        var alive = 0;
        for (j = 0; j < c.list.length; j++) if (!c.list[j].dead) alive++;
        if (!alive) this.campClear(c);
      }
    }
  },
  campLead: [['brute'], ['brute', 'charger'], ['shellback', 'splitter', 'charger'], ['shellback', 'splitter', 'brute'], ['shellback', 'splitter']],
  leadHp: { brute: 1, charger: 2, shellback: 0.3, splitter: 1.2 },
  campGuard: ['grunt', 'grunt', 'spitter', 'runner', 'spitter', 'charger', 'brute'],
  campSpawn: function (c) { if (c.fb) return Forest.baseSpawn(c);
    var K = this.K.camp, T = c.tier || 0, seed = c.seed || 0, i, e;
    c.list.length = 0;
    var pool = this.campLead[Math.min(T, this.campLead.length - 1)], lead = pool[seed % pool.length];
    e = Enemies.spawn(lead, c.x, c.y - 14, true, true);
    if (e) {
      e.hp *= K.bossHp * (1 + K.tierHp * T) * (this.leadHp[lead] || 1); e.maxHp = e.hp;
      e.r *= 1.12 + 0.04 * T; e.coins *= 2 + T; e.xp *= 2 + T; e.mini = true;
      if (T >= 2 && !e.esp) { var xp0 = e.xp; Enemies.eliteSpell(e); e.xp = xp0; }
      if (e.esp === 2) e.esh = e.eshMax = e.maxHp * Enemies.K.esp.shield;
      c.list.push(e);
    }
    for (i = 0; i < T - 2; i++) {
      e = Enemies.spawn(i ? 'spitter' : 'brute', c.x + (i ? 60 : -60), c.y + 30, true, true);
      if (e) c.list.push(e);
    }
    var n = K.guards + Math.min(K.guardsMax, Math.floor(Game.time / 60 / K.guardEvery)) + K.tierGuard * T;
    var kinds = Math.min(this.campGuard.length, 3 + T);
    for (i = 0; i < n; i++) {
      var a = i / n * 6.283 + 0.4, rad = 66 + (i % 3) * 22 + T * 16;
      e = Enemies.spawn(this.campGuard[(i + seed) % kinds], c.x + Math.cos(a) * rad, c.y + Math.sin(a) * rad, false, true);
      if (e) { e.hp *= 1 + K.tierGuardHp * T; e.maxHp = e.hp; e.ang = a; c.list.push(e); }
    }
    for (i = 0; i < c.list.length; i++) { c.list[i].zz = true; c.list[i].camp = c; }
    c.st = c.list.length ? 1 : 0;
  },
  campWake: function (c) { if (c.fb) return Forest.baseWake(c);
    c.st = 2;
    for (var i = 0; i < c.list.length; i++) c.list[i].zz = false;
    FX.text(c.x, c.y - 44, I18N.t((c.tier || 0) >= 2 ? 'campWake2' : 'campWake'), CFG.col.debuff, 16);
    FX.ring(c.x, c.y, 20, 150, CFG.col.debuff, 0.5, 3);
    Snd.play('aggro');
  },
  campClear: function (c) { if (c.fb) Forest.bst.clear++;
    var K = this.K.camp, p = Game.player, x = c.x, y = c.y;
    c.st = 3;
    c.list.length = 0;
    if (p) {
      var dx = c.x - p.x, dy = c.y - p.y, dl = Math.sqrt(dx * dx + dy * dy) || 1, sd = (c.seed || 0) % 2 ? 1 : -1;
      for (var k = 0; k < 2; k++, sd = -sd) {
        var tx = c.x - dy / dl * K.chestOff * sd, ty = c.y + dx / dl * K.chestOff * sd;
        if (!this.blocked(tx, ty)) { x = tx; y = ty; break; }
      }
    }
    c.crates.push({ x: x, y: y, r: 17, hp: 60, dead: false, hit: 0, chest: true, loot: 'chest', tier: c.tier || 0, out: c.out, seed: c.seed, safe: Game.time + K.chestSafe, fb: c.fb });
    FX.ring(x, y, 10, 120, CFG.col.ally, 0.6, 4);
    FX.burst(x, y, 16, '#e8d2a0', 180, 0.6, 3);
    FX.text(x, y - 40, I18N.t('campChest'), CFG.col.ally, 16);
    Snd.play('buy');
  },
  chestOpen: function (c) { if (c.fb) return Forest.chest(c);
    var K = this.K.camp, T = c.tier || 0, i;
    c.dead = true;
    for (i = 0; i < this.camps.length; i++) if (this.camps[i].crates.indexOf(c) >= 0) this.camps[i].st = 4;
    FX.blast(c.x, c.y, 70, '#ffd27d');
    FX.burst(c.x, c.y, 26, '#ffd27d', 280, 0.8, 4);
    FX.ring(c.x, c.y, 8, 110, '#ffd27d', 0.5, 4);
    FX.shake(2);
    Snd.play('crateBreak');
    var n = Math.min(K.chestMax + K.tierMax * T, Math.round((K.chest + Game.time / 60 * K.chestPerMin) * (1 + K.tierChest * T)));
    var hold = Game.player ? Game.player.st.hold : 0;
    for (i = 0; i < n; i++) {
      var a = i / n * 6.283, rad = 30 + (i % (n > 14 ? 3 : 2)) * 16;
      Game.drops.push({ x: c.x + Math.cos(a) * rad, y: c.y + Math.sin(a) * rad, r: 13, t: 'scrap', life: 45, bob: i, crate: true });
      if (hold > 0 && Math.random() < hold) Game.drops.push({ x: c.x + Math.cos(a + 0.2) * (rad + 22), y: c.y + Math.sin(a + 0.2) * (rad + 22), r: 13, t: 'scrap', life: 45, bob: i + 1, crate: true });
    }
    Game.drops.push({ x: c.x, y: c.y, r: 13, t: 'heal', life: 45, bob: 0, crate: true });
    if (T >= K.buff) {
      var bf = ['rage', 'haste', 'shield'], b0 = Math.floor(Math.random() * 3);
      for (i = 0; i < (c.sea ? 1 : Math.min(2, T)); i++) {
        Game.drops.push({ x: c.x + (i ? 24 : -24), y: c.y - 84, r: 13, t: this.freshBuff(bf[(b0 + i) % 3]), life: 45, bob: i * 2, crate: true });
      }
    }
    if (Game.player && Game.player.alive && (c.out ? this.campCard(c) : T >= K.card && (c.sea || Math.random() < K.cardSea))) {
      Player.grantLevel(Game.player);
      FX.text(c.x, c.y - 62, I18N.t('campCard'), CFG.col.tech, 18);
    }
  },

  mineTick: function () {
    var p = Game.player, near = this.tmp, pad = this.K.mine.touch, i, j, rr;
    for (i = 0; i < this.crates.length; i++) {
      var c = this.crates[i];
      if (!c.ex || c.dead || this.land(c.x, c.y)) continue;
      rr = p.r + c.r + pad;
      if (p.alive && U.dist2(p.x, p.y, c.x, c.y) < rr * rr) { this.explode(c); continue; }
      if (c.foe) continue;
      near.length = 0;
      Game.grid.query(c.x, c.y, c.r + 40, near);
      for (j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz || e.type === 'swarm' || e.def.decoy || c.tw === e || e.calm) continue;
        rr = e.r + c.r + pad;
        if (U.dist2(e.x, e.y, c.x, c.y) < rr * rr) { this.explode(c); break; }
      }
    }
  },

  arenaMake: function (bd, px, py) {
    var K = this.K.arena, A = bd.arena, AR = A.R || K.R, s = this.arenaSpot(px, py, AR * 1.15 + 40), i;
    var r = this.rng(A.seed, A.seed * 7 + 3);
    var ga = Math.atan2(py - s.y, px - s.x);
    var a = { x: s.x, y: s.y, R: AR, Rx: AR * 1.15 + 40, ring: A.ring || K.ring, id: bd.id, look: A.look, gateA: ga, st: 0,
      t0: Game.time, late: 0, isles: [], walls: [], gate: [], cover: [], boxes: [], props: [], boss: null };
    if (A.shut) a.shut = A.shut;
    if (A.look === 'grid') this.gridIsles(a, A);
    else {
      a.isles.push({ x: s.x, y: s.y, r: K.R, main: 1 });
      for (i = 0; i < 4; i++) {
        var la = ga + Math.PI * (0.45 + (i >> 1) * 0.37) * (i % 2 ? -1 : 1) + (r() - 0.5) * 0.4;
        a.isles.push({ x: s.x + Math.cos(la) * K.R * 0.55, y: s.y + Math.sin(la) * K.R * 0.55, r: K.R * (0.42 + r() * 0.12), main: 0 });
      }
    }
    var n = Math.round(Math.PI * 2 * a.ring / K.step), g2 = (K.gate - 1) / 2;
    var f0 = r() * 6.28, f1 = r() * 6.28, f2 = r() * 6.28;
    for (i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2, ang = ga + t;
      var rr = a.ring + A.wob * (0.5 * Math.sin(t * 2 + f0) + 0.35 * Math.sin(t * 3 + f1) + 0.15 * Math.sin(t * 5 + f2));
      var bs = K.blk[0] + r() * (K.blk[1] - K.blk[0]), bx = s.x + Math.cos(ang) * rr, by = s.y + Math.sin(ang) * rr;
      var w = { x: bx - bs / 2, y: by - bs / 2, w: bs, h: bs, kind: 'cliff', look: A.look, ang: ang };
      if (i <= g2 || i >= n - g2) { w.kind = 'gate'; w.up = 0; a.gate.push(w); }
      else a.walls.push(w);
    }
    if (A.look === 'grid') {
      var KG = this.K.grid;
      a.rods = [];
      for (i = 0; i < 4; i++) {
        var ra = ga + Math.PI / 4 + i * Math.PI / 2, rx = s.x + Math.cos(ra) * KG.rodR, ry = s.y + Math.sin(ra) * KG.rodR;
        a.cover.push({ x: rx - KG.rod / 2, y: ry - KG.rod / 2, w: KG.rod, h: KG.rod, kind: 'rod', n: i });
        a.rods.push({ x: rx, y: ry, n: i });
      }
    }
    for (i = 0; i < (A.look === 'grid' ? 0 : A.cover); i++) {
      var ca = ga + Math.PI * 2 * (i + 0.5) / A.cover + (r() - 0.5) * 0.5, cd = 210 + r() * 90;
      if (A.look === 'atoll') ca = ga + (i % 2 ? -1 : 1) * (2.45 + (r() - 0.5) * 0.3);
      if (Math.abs(Math.atan2(Math.sin(ca - ga), Math.cos(ca - ga))) < 0.5) ca += 0.8;
      var cx = s.x + Math.cos(ca) * cd, cy = s.y + Math.sin(ca) * cd;
      if (A.look === 'atoll') {
        var as = 70 + r() * 26;
        a.cover.push({ x: cx - as / 2, y: cy - as / 2, w: as, h: as, kind: 'cliff', look: A.look });
      } else if (A.look === 'basalt') {
        var cs = 76 + r() * 30;
        a.cover.push({ x: cx - cs / 2, y: cy - cs / 2, w: cs, h: cs, kind: 'cliff', look: A.look });
      } else {
        var hz = r() < 0.5;
        a.cover.push({ x: cx - (hz ? 60 : 24), y: cy - (hz ? 24 : 60), w: hz ? 120 : 48, h: hz ? 48 : 120, kind: 'cont', two: true });
      }
    }
    for (i = 0; i < 16; i++) {
      var pa = ga + 0.4 + r() * (Math.PI * 2 - 0.8), pd = a.ring + 140 + r() * (a.R - a.ring - 170), kd = r();
      a.props.push({ k: kd < 0.45 ? 'palm' : (kd < 0.8 ? 'fern' : 'rock'), x: s.x + Math.cos(pa) * pd, y: s.y + Math.sin(pa) * pd,
        a: r() * 6.28, s: 0.85 + r() * 0.4, ci: r() });
    }
    if (A.look === 'atoll') {
      for (i = 0; i < 46; i++) {
        var sa = r() * 6.28, out = i >= 30, sd = out ? K.ring + 110 + r() * (K.R - K.ring - 150) : 70 + r() * (K.ring - 170);
        a.props.push({ k: r() < 0.5 ? 'star' : 'shell', x: s.x + Math.cos(sa) * sd, y: s.y + Math.sin(sa) * sd,
          a: r() * 6.28, s: 0.8 + r() * 0.5, ci: r() });
      }
    }
    if (A.look === 'grid') this.gridMap(a);
    this.arenas.push(a);
    for (var key in this.chunks) {
      var kk = key.split(':');
      this.arenaStrip(this.chunks[key], +kk[0], +kk[1]);
    }
    return a;
  },

  deepSea: function (px, py) {
    var KK = Bosses.K.kraken, a0 = Math.random() * Math.PI * 2, best = null, bs = -1, i, j;
    for (i = 0; i < 12; i++) {
      var g = a0 + i / 12 * Math.PI * 2, x = px + Math.cos(g) * KK.off, y = py + Math.sin(g) * KK.off, s = 1e12;
      for (j = 0; j < this.arenas.length; j++) s = Math.min(s, U.dist2(x, y, this.arenas[j].x, this.arenas[j].y));
      if (s > bs) { bs = s; best = { x: x, y: y }; }
    }
    var a = { x: best.x, y: best.y, R: KK.flow[1], Rx: KK.sweep, ring: KK.ring, id: 'kraken', look: 'open', open: true, gateA: 0, st: 1,
      t0: Game.time, late: 1, isles: [], walls: [], gate: [], cover: [], boxes: [], props: [], boss: null };
    this.arenas.push(a);
    Bosses.krFlood(a);
    return a;
  },
  sinkT: 1.5,
  sinkK: function (t0, up) {
    var f = U.clamp((Game.time - t0) / this.sinkT, 0, 1);
    f = f * f * (3 - 2 * f);
    return up ? f : 1 - f;
  },
  riseK: function (q) {
    if (q.kt === undefined) return 1;
    var k = this.sinkK(q.kt, true);
    if (k >= 1) delete q.kt;
    return k;
  },

  gridIsles: function (a, A) {
    var r = this.rng(A.seed * 3 + 11, A.seed + 5), L = [], i, j, ring = a.ring, Ri = ring - 120, T = this.K.grid.T;
    var put = function (x, y, rr, k) { L.push({ x: x, y: y, r: rr, k: k }); };
    var nb = Math.round(Math.PI * 2 * (ring + 70) / 185);
    for (i = 0; i < nb; i++) {
      var ba = (i + (r() - 0.5) * 0.3) / nb * Math.PI * 2, bd = ring + 70 + (r() - 0.5) * 24;
      put(Math.cos(ba) * bd, Math.sin(ba) * bd, 200 + r() * 30, 'band');
    }
    for (i = 0; i < 4; i++) {
      var la = Math.PI * (0.45 + (i >> 1) * 0.37) * (i % 2 ? -1 : 1) + (r() - 0.5) * 0.4;
      put(Math.cos(la) * (ring + 160), Math.sin(la) * (ring + 160), 190 + r() * 50, 'band');
    }
    put(0, 0, 108, 'mid');
    for (i = 0; i < 2; i++) { var ma = r() * 6.28; put(Math.cos(ma) * 92, Math.sin(ma) * 92, 50 + r() * 14, 'mid'); }
    var nc = 6, a0 = r() * 6.28;
    for (i = 0; i < nc; i++) {
      var ca = a0 + i / nc * Math.PI * 2 + (r() - 0.5) * 0.5, cd = 230 + r() * 120;
      var x = Math.cos(ca) * cd, y = Math.sin(ca) * cd, dir = ca + (r() < 0.5 ? 1 : -1) * Math.PI / 2, rr = 50 + r() * 34;
      var steps = 3 + Math.floor(r() * 3);
      for (j = 0; j < steps; j++) {
        put(x, y, rr, 'cont');
        var nr = 42 + r() * 40, nx, ny, nd, tries = 0;
        dir += (r() - 0.5) * 1.4;
        do {
          nx = x + Math.cos(dir) * (rr + nr) * 0.6; ny = y + Math.sin(dir) * (rr + nr) * 0.6; nd = Math.sqrt(nx * nx + ny * ny);
          if (nd < 200 || nd > Ri - 20) dir += 0.9;
        } while ((nd < 200 || nd > Ri - 20) && ++tries < 6);
        x = nx; y = ny; rr = nr;
      }
    }
    for (i = 0; i < 6; i++) { var ia = r() * 6.28, id = 170 + r() * (Ri - 210); put(Math.cos(ia) * id, Math.sin(ia) * id, 24 + r() * 14, 'isl'); }
    var fix = 0, m;
    for (;;) {
      m = this.gridScan(L, 0, 0, ring, true);
      if (fix >= 24 || (m.maxW <= T && m.maxL <= T)) break;
      fix++;
      if (m.maxW > T) { put(m.wx, m.wy, 30 + r() * 10, 'isl'); continue; }
      var best = null;
      for (i = 0; i < L.length; i++) {
        var q = L[i];
        if (q.k === 'band' || q.k === 'mid') continue;
        if ((q.x - m.lx) * (q.x - m.lx) + (q.y - m.ly) * (q.y - m.ly) < q.r * q.r && (!best || q.r > best.r)) best = q;
      }
      if (!best) break;
      best.r *= 0.8;
      if (best.r < 26) L.splice(L.indexOf(best), 1);
    }
    a.gridM = { maxW: Math.round(m.maxW), maxL: Math.round(m.maxL), land: +m.land.toFixed(2), p90W: Math.round(m.p90W), p90L: Math.round(m.p90L), n: L.length, fix: fix };
    var c = Math.cos(a.gateA), sn = Math.sin(a.gateA);
    for (i = 0; i < L.length; i++) {
      var o = L[i];
      a.isles.push({ x: a.x + o.x * c - o.y * sn, y: a.y + o.x * sn + o.y * c, r: o.r, main: i ? 0 : 1 });
    }
  },
  gridScan: function (L, cx, cy, ring, stat) {
    var g = this.K.grid.g, H = ring - 80, n = Math.ceil(2 * H / g), N = n * n, Ri = ring - 120, IN = ring - 90;
    var ty = new Int8Array(N), dW = new Float32Array(N), dL = new Float32Array(N), i, j, k, BIG = 1e9;
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var x = -H + (i + 0.5) * g, y = -H + (j + 0.5) * g;
      k = j * n + i;
      ty[k] = x * x + y * y > IN * IN ? 0 : (this.inIsles(L, cx + x, cy + y, 0) ? 2 : 1);
      dW[k] = ty[k] === 1 ? 0 : BIG;
      dL[k] = ty[k] === 2 ? 0 : BIG;
    }
    var pass = function (D) {
      var a = g, b = g * 1.4142, v;
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
        k = j * n + i; v = D[k];
        if (i > 0) v = Math.min(v, D[k - 1] + a);
        if (j > 0) { v = Math.min(v, D[k - n] + a); if (i > 0) v = Math.min(v, D[k - n - 1] + b); if (i < n - 1) v = Math.min(v, D[k - n + 1] + b); }
        D[k] = v;
      }
      for (j = n - 1; j >= 0; j--) for (i = n - 1; i >= 0; i--) {
        k = j * n + i; v = D[k];
        if (i < n - 1) v = Math.min(v, D[k + 1] + a);
        if (j < n - 1) { v = Math.min(v, D[k + n] + a); if (i < n - 1) v = Math.min(v, D[k + n + 1] + b); if (i > 0) v = Math.min(v, D[k + n - 1] + b); }
        D[k] = v;
      }
    };
    pass(dW); pass(dL);
    var o = { n: n, g: g, x0: cx - H, y0: cy - H, ty: ty, dW: dW, dL: dL };
    if (!stat) return o;
    var nl = 0, nn = 0, aw = [], al = [];
    o.maxW = o.maxL = o.wx = o.wy = o.lx = o.ly = 0;
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var x2 = -H + (i + 0.5) * g, y2 = -H + (j + 0.5) * g, dd = x2 * x2 + y2 * y2;
      k = j * n + i;
      if (dd > Ri * Ri || dd < 90 * 90 || !ty[k]) continue;
      nn++;
      if (ty[k] === 2) { nl++; al.push(dW[k]); if (dW[k] > o.maxL) { o.maxL = dW[k]; o.lx = x2; o.ly = y2; } }
      else { aw.push(dL[k]); if (dL[k] > o.maxW) { o.maxW = dL[k]; o.wx = x2; o.wy = y2; } }
    }
    aw.sort(function (p, q) { return p - q; }); al.sort(function (p, q) { return p - q; });
    o.land = nl / (nn || 1); o.p90W = aw[Math.floor(aw.length * 0.9)] || 0; o.p90L = al[Math.floor(al.length * 0.9)] || 0;
    return o;
  },
  gridMap: function (a) {
    var G = a.grid = this.gridScan(a.isles, a.x, a.y, a.ring, false), deep = 26, Ri = a.ring - 130, Rb = 150, i, j;
    G.pw = []; G.pl = [];
    for (j = 0; j < G.n; j++) for (i = 0; i < G.n; i++) {
      var k = j * G.n + i, x = G.x0 + (i + 0.5) * G.g, y = G.y0 + (j + 0.5) * G.g, d2 = U.dist2(x, y, a.x, a.y);
      if (!G.ty[k] || d2 > Ri * Ri || d2 < Rb * Rb) continue;
      if (G.ty[k] === 1 && G.dL[k] >= deep) G.pw.push(x, y);
      else if (G.ty[k] === 2 && G.dW[k] >= deep) G.pl.push(x, y);
    }
  },

  arenaSpot: function (px, py, Rx) {
    var K = this.K.arena, b = this.block, best = null, bs = -1, i;
    Rx = Rx || K.R * 1.15 + 40;
    var d0 = Math.max(K.dMin, Game.viewRadius() + Rx + 150), seen = [];
    for (var k in this.seen) { var q = k.split(':'); seen.push((+q[0] + 0.5) * b, (+q[1] + 0.5) * b); }
    for (var pass = 0; pass < 4 && !best; pass++) {
      for (var t = 0; t < 36; t++) {
        var a = Math.random() * Math.PI * 2, d = d0 + Math.random() * (K.dMax - K.dMin) + pass * 450;
        var x = px + Math.cos(a) * d, y = py + Math.sin(a) * d;
        if (x * x + y * y < (Rx + 900) * (Rx + 900) || !this.arenaClear(x, y, Rx, pass === 3)) continue;
        var sc = 1e12;
        for (i = 0; i < seen.length; i += 2) sc = Math.min(sc, U.dist2(x, y, seen[i], seen[i + 1]));
        sc = Math.sqrt(sc) + Math.random() * 200;
        if (sc > bs) { bs = sc; best = { x: x, y: y }; }
      }
    }
    if (best) return best;
    var ha = Math.atan2(Bosses.headY, Bosses.headX), dd = d0 + K.dMax - K.dMin;
    return { x: px + Math.cos(ha) * dd, y: py + Math.sin(ha) * dd };
  },
  arenaClear: function (x, y, Rx, loose) {
    var b = this.block, i, j, k, pad = Rx + 640;
    for (i = 0; i < this.arenas.length; i++) {
      var o = this.arenas[i], rr0 = Rx + o.Rx + 200;
      if (U.dist2(x, y, o.x, o.y) < rr0 * rr0) return false;
    }
    for (i = Math.floor((x - pad) / b); i <= Math.floor((x + pad) / b); i++) {
      for (j = Math.floor((y - pad) / b); j <= Math.floor((y + pad) / b); j++) {
        var d = this.isleDef(i, j);
        if (!d) continue;
        for (k = 0; k < d.set.length; k++) {
          var q = d.set[k], rr = Rx + q.r + 80;
          if (U.dist2(x, y, q.x, q.y) > rr * rr) continue;
          if (!loose) return false;
          var pp = this.postPlan(i, j);
          if (this.chunk(i, j).camp || (pp && pp.walls.length)) return false;
        }
      }
    }
    return true;
  },
  gone: [],
  isGone: function (cx, cy) {
    var b = this.block;
    for (var i = 0; i < this.gone.length; i++) { var g = this.gone[i]; if (U.dist2((cx + 0.5) * b, (cy + 0.5) * b, g.x, g.y) < g.R * g.R) return true; }
    return false;
  },
  goneStrip: function (c, cx, cy) { if (this.isGone(cx, cy)) { c.walls = []; c.isles = []; c.camp = null; c.post = null; } },
  arenaStrip: function (c, cx, cy) {
    var b = this.block, ox = cx * b, oy = cy * b, i, j;
    for (i = 0; i < this.arenas.length; i++) {
      var a = this.arenas[i], R = a.Rx;
      if (a.x + R < ox || a.x - R > ox + b || a.y + R < oy || a.y - R > oy + b) continue; if (a.open) { Bosses.krUnder(c); continue; }
      for (j = c.walls.length - 1; j >= 0; j--) {
        var w = c.walls[j], qx = U.clamp(a.x, w.x, w.x + w.w), qy = U.clamp(a.y, w.y, w.y + w.h);
        if (U.dist2(qx, qy, a.x, a.y) < R * R) c.walls.splice(j, 1);
      }
      for (j = c.crates.length - 1; j >= 0; j--) if (U.dist2(c.crates[j].x, c.crates[j].y, a.x, a.y) < R * R) c.crates.splice(j, 1);
    }
  },
  arenaNear: function (x, y, radius) {
    var N = this.near, i, j;
    for (i = 0; i < this.arenas.length; i++) {
      var a = this.arenas[i], rr = radius + a.Rx;
      if (U.dist2(x, y, a.x, a.y) > rr * rr) continue;
      for (j = 0; j < a.isles.length; j++) this.isles.push(a.isles[j]);
      if (a.isles.length) this.isleSets.push(a.isles);
      for (j = 0; j < a.walls.length; j++) N.push(a.walls[j]);
      for (j = 0; j < a.cover.length; j++) N.push(a.cover[j]);
      for (j = 0; j < a.boxes.length; j++) N.push(a.boxes[j]);
      if (a.st === 1) for (j = 0; j < a.gate.length; j++) N.push(a.gate[j]);
    }
  },
  arenaWall: function (x, y, pad) {
    for (var i = 0; i < this.arenas.length; i++) {
      var a = this.arenas[i], rr = a.Rx + pad;
      if (U.dist2(x, y, a.x, a.y) > rr * rr) continue;
      if (this.inWalls(a.walls, x, y, pad) || this.inWalls(a.cover, x, y, pad) || this.inWalls(a.boxes, x, y, pad) ||
        (a.st === 1 && this.inWalls(a.gate, x, y, pad))) return true;
    }
    return false;
  },
  arenaAt: function (x, y, pad) {
    for (var i = 0; i < this.arenas.length; i++) {
      var a = this.arenas[i], rr = a.Rx + pad;
      if (U.dist2(x, y, a.x, a.y) < rr * rr && this.inIsles((a.kr || a).isles, x, y, pad)) return a;
    }
    return null;
  },
  outside: function (pt) {
    var a = this.shut;
    if (!a) return Bosses.krE ? Bosses.krIn(pt) : pt;
    var dx = pt.x - a.x, dy = pt.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, R = a.ring + 160;
    if (d < R) { pt.x = a.x + dx / d * R; pt.y = a.y + dy / d * R; }
    return pt;
  },
  arenaBox: function (a, x, y, life) {
    var K = this.K.arena, ang = Math.atan2(y - a.y, x - a.x), hz = Math.abs(Math.sin(ang)) > Math.abs(Math.cos(ang));
    var w = { x: x - (hz ? K.box : K.boxW) / 2, y: y - (hz ? K.boxW : K.box) / 2, w: hz ? K.box : K.boxW, h: hz ? K.boxW : K.box,
      kind: 'cont', life: life };
    a.boxes.push(w);
    if (a.boxes.length > K.boxes) this.arenaFall(a.boxes.shift());
    return w;
  },
  arenaFall: function (w) {
    w.fall = 0;
    this.falling.push(w);
    FX.burst(w.x + w.w / 2, w.y + w.h / 2, 12, '#c9b08a', 200, 0.8, 6);
  },
  arenaBreak: function (a) { if (a.open) return Bosses.krDry(a);
    var K = this.K.arena, i, step = Math.PI * 2 / K.pass, hw = K.passW / 2 * K.step / a.ring;
    a.st = 2;
    if (this.shut === a) this.shut = null;
    for (i = a.walls.length - 1; i >= 0; i--) {
      var t = a.walls[i].ang - a.gateA;
      t -= Math.round(t / step) * step;
      if (Math.abs(t) < hw) { this.arenaFall(a.walls[i]); a.walls.splice(i, 1); }
    }
    for (i = 0; i < a.gate.length; i++) this.arenaFall(a.gate[i]);
    a.gate.length = 0;
    while (a.boxes.length) this.arenaFall(a.boxes.pop());
    FX.shake(14);
  },

  refresh: function (x, y, radius) {
    this.near.length = 0;
    this.crates.length = 0;
    this.isles.length = 0; this.pools.length = 0; if (this.forest) this.bridges.length = 0;
    this.isleSets.length = 0;
    this.camps.length = 0;
    this.lights.length = 0;
    var b = this.block;
    var x0 = Math.floor((x - radius) / b), x1 = Math.floor((x + radius) / b);
    var y0 = Math.floor((y - radius) / b), y1 = Math.floor((y + radius) / b);
    for (var cx = x0; cx <= x1; cx++) {
      for (var cy = y0; cy <= y1; cy++) {
        var c = this.chunk(cx, cy);
        for (var i = 0; i < c.walls.length; i++) this.near.push(c.walls[i]);
        for (var j = 0; j < c.crates.length; j++) if (!c.crates[j].dead) this.crates.push(c.crates[j]);
        for (var q = 0; q < c.isles.length; q++) this.isles.push(c.isles[q]); if (c.pools) for (var pq = 0; pq < c.pools.length; pq++) this.pools.push(c.pools[pq]); if (c.bridges) for (pq = 0; pq < c.bridges.length; pq++) this.bridges.push(c.bridges[pq]);
        if (c.isles.length) this.isleSets.push(c.isles);
        if (c.camp) this.camps.push(c.camp);
        if (c.post) for (var li = 0; li < c.post.lights.length; li++) this.lights.push(c.post.lights[li]);
      }
    }
    if (this.forest && Forest.tbr.length) for (i = 0; i < Forest.tbr.length; i++) if (Forest.tbr[i].on) this.bridges.push(Forest.tbr[i]);
    if (this.arenas.length) this.arenaNear(x, y, radius); if (this.forest && (Forest.logs.length || Forest.wrecks.length || Forest.tp || Forest.hy || Forest.moSolid())) Forest.nearLogs();
    if (this.nChunks > 220) {
      var keys = Object.keys(this.chunks);
      for (var k = 0; k < keys.length; k++) {
        var p = keys[k].split(':');
        if (Math.abs(p[0] - x / b) > 6 || Math.abs(p[1] - y / b) > 6) { delete this.chunks[keys[k]]; this.nChunks--; }
      }
    }
  },

  blocked: function (x, y) {
    for (var i = 0; i < this.near.length; i++) {
      var w = this.near[i];
      if (x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h) return true;
    }
    return false;
  },

  segBlocked: function (x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0;
    for (var i = 0; i < this.near.length; i++) {
      var w = this.near[i], t0 = 0, t1 = 1, a, b, c;
      if (Math.abs(dx) < 1e-6) { if (x0 <= w.x || x0 >= w.x + w.w) continue; }
      else {
        a = (w.x - x0) / dx; b = (w.x + w.w - x0) / dx;
        if (a > b) { c = a; a = b; b = c; }
        if (a > t0) t0 = a;
        if (b < t1) t1 = b;
        if (t0 > t1) continue;
      }
      if (Math.abs(dy) < 1e-6) { if (y0 <= w.y || y0 >= w.y + w.h) continue; }
      else {
        a = (w.y - y0) / dy; b = (w.y + w.h - y0) / dy;
        if (a > b) { c = a; a = b; b = c; }
        if (a > t0) t0 = a;
        if (b < t1) t1 = b;
        if (t0 > t1) continue;
      }
      return true;
    }
    return false;
  },

  freeAt: function (x, y, pad) {
    var b = this.block, cx0 = Math.floor(x / b), cy0 = Math.floor(y / b);
    for (var cx = cx0 - 1; cx <= cx0 + 1; cx++) {
      for (var cy = cy0 - 1; cy <= cy0 + 1; cy++) {
        var ws = this.chunk(cx, cy).walls;
        for (var i = 0; i < ws.length; i++) {
          var w = ws[i];
          if (x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + pad) return false;
        }
      }
    }
    return !(this.arenas.length && this.arenaWall(x, y, pad));
  },

  blockingWall: function (o, pad) {
    pad = pad || 6;
    for (var i = 0; i < this.near.length; i++) {
      var w = this.near[i]; if (w.rw) { if (Forest.barkGap(o, w) < pad) return w; continue; }
      var cx = U.clamp(o.x, w.x, w.x + w.w);
      var cy = U.clamp(o.y, w.y, w.y + w.h);
      var dx = o.x - cx, dy = o.y - cy;
      if (dx * dx + dy * dy < (o.r + pad) * (o.r + pad)) return w;
    }
    return null;
  },

  resolve: function (o) {
    var rr = o.r + 1;
    for (var i = 0; i < this.near.length; i++) {
      var w = this.near[i]; if (w.rw) { Forest.pushBark(o, w); continue; }
      if (o.x + rr < w.x || o.x - rr > w.x + w.w || o.y + rr < w.y || o.y - rr > w.y + w.h) continue;
      var cx = U.clamp(o.x, w.x, w.x + w.w);
      var cy = U.clamp(o.y, w.y, w.y + w.h);
      var dx = o.x - cx, dy = o.y - cy;
      var d2 = dx * dx + dy * dy;
      if (d2 > o.r * o.r) continue;

      if (d2 > 0.0001) {
        var d = Math.sqrt(d2);
        var push = o.r - d;
        o.x += dx / d * push;
        o.y += dy / d * push;
      } else {
        var left = o.x - w.x, right = w.x + w.w - o.x;
        var top = o.y - w.y, bottom = w.y + w.h - o.y;
        var m = Math.min(left, right, top, bottom);
        if (m === left) o.x = w.x - o.r;
        else if (m === right) o.x = w.x + w.w + o.r;
        else if (m === top) o.y = w.y - o.r;
        else o.y = w.y + w.h + o.r;
      }
    }
  },

  hitCrate: function (c, dmg) {
    if (c.dead || c.safe > Game.time) return;
    c.hp -= dmg;
    c.hit = 0.1;
    if (c.hp > 0) { Snd.play('crate'); return; }
    if (c.ex) { this.explode(c); return; }
    if (c.chest) { this.chestOpen(c); return; }
    c.dead = true;
    FX.blast(c.x, c.y, 40, '#ffcf7a');
    FX.burst(c.x, c.y, 14, '#c9a06a', 200, 0.5, 3);
    FX.ring(c.x, c.y, 6, 60, '#ffd27d', 0.3, 2);
    Snd.play('crateBreak');
    this.drop(c.x, c.y, c.loot, true);
  },

  touchCrates: function (p) {
    for (var i = 0; i < this.crates.length; i++) {
      var c = this.crates[i];
      if (c.ex || c.dead) continue;
      var rr = p.r + c.r;
      if (U.dist2(p.x, p.y, c.x, c.y) < rr * rr) this.hitCrate(c, c.hp);
    }
  },

  damageArea: function (x, y, rad, dmg, cd) {
    for (var i = 0; i < this.crates.length; i++) {
      var o = this.crates[i];
      if (o.dead || o.safe > Game.time) continue;
      var rr = rad + o.r;
      if (U.dist2(x, y, o.x, o.y) > rr * rr) continue;
      if (o.ex) { this.explode(o); continue; }
      if (cd) {
        if ((o.areaCd || 0) > Game.time) continue;
        o.areaCd = Game.time + cd;
      }
      this.hitCrate(o, dmg);
    }
  },

  boomR: 125,
  explode: function (c) {
    if (c.dead) return;
    c.dead = true;
    var R = this.boomR, p = Game.player;
    FX.blast(c.x, c.y, R, '#ff8a3c');
    FX.ring(c.x, c.y, 10, R, '#ff8a3c', 0.35, 5);
    FX.burst(c.x, c.y, 18, '#ff7a2c', 260, 0.6, 4);
    FX.shake(3);
    Snd.play('barrel');
    var dmg = 42 * Enemies.hpMult();
    var near = [];
    if (!c.foe) Game.grid.query(c.x, c.y, R, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.calm || U.dist2(c.x, c.y, e.x, e.y) > R * R) continue;
      Enemies.damage(e, e.boss ? dmg * 0.35 : dmg, false, c.x, c.y, 40);
    }
    if (p && p.alive && U.dist2(c.x, c.y, p.x, p.y) < R * R * 0.4) p.hurt(p.st.maxHp * 0.12);
    this.igniteNear(c.x, c.y, R * 0.8);
    if (Bosses.oils.length) Bosses.oilBlast(c.x, c.y, R * 0.8);
  },

  igniteNear: function (x, y, rad) {
    for (var i = 0; i < this.crates.length; i++) {
      var o = this.crates[i];
      if (o.ex && !o.dead && U.dist2(x, y, o.x, o.y) < rad * rad) this.explode(o);
    }
  },

  drop: function (x, y, t, crate) {
    if (Game.fit) return;
    var roll = t || U.weighted([
      { w: 4, t: 'scrap' },
      { w: 3, t: 'heal' },
      { w: 2, t: 'rage' },
      { w: 2, t: 'haste' },
      { w: 1, t: 'shield' }
    ]).t;
    Game.drops.push({ x: x, y: y, r: 13, t: this.freshBuff(roll), life: 25, bob: Math.random() * 6.28, crate: !!crate });
  },

  freshBuff: function (t) {
    var p = Game.player, b = p && p.buffs;
    if (!b || !(t === 'rage' || t === 'haste' || t === 'shield')) return t;
    var D = Game.drops || [], lie = {}, i;
    for (i = 0; i < D.length; i++) lie[D[i].t] = 1;
    if (!(b[t] > 0) && !lie[t]) return t;
    var free = [], all = ['rage', 'haste', 'shield'];
    for (i = 0; i < all.length; i++) if (!(b[all[i]] > 0) && !lie[all[i]]) free.push(all[i]);
    if (free.length) return U.pick(free);
    return p.hp < p.st.maxHp ? 'heal' : 'scrap';
  },

  postCol: {
    hut: ['#5a4636', '#8a6a45', '#a07c52'], pier: ['#4a3a2c', '#7a6248', '#8a6a45'],
    bwall: ['#5f5d58', '#8a877f', '#a8a49a'], jwall: ['#4a2a22', '#7a4a2a', '#8a6a2f'], bunker: ['#5f5d58', '#8d8a80', '#a8a49a'],
    blocks: ['#4d4b47', '#7f7c74', '#9a978f'], tower: ['#4a3e34', '#6b4f33', '#8a6a45'],
    mast: ['#7a3424', '#cfc8b4', '#a8402c'], cont: ['#4a2a22', '#7a3424', '#a0503a'],
    hulk: ['#3a2a24', '#5a3a2c', '#8a4a2a'],
    cliff: ['#3f474c', '#6f7b80', '#87939a'], gate: ['#5a4a38', '#8a7a64', '#b39a78'],
    rod: ['#5f5c56', '#e8c22a', '#16161a']
  },

  tideK: function () {
    var q = this.tide, k = q ? this.sinkK(q.t0, q.up) : 1;
    if (q && q.up && k >= 1) this.tide = null;
    return k;
  },

  draw: function (ctx) {
    var i; if (this.forest) Forest.drawWater(ctx); if (this.forest && this.camps.length) Forest.drawBases(ctx);
    for (i = 0; i < this.isles.length; i++) {
      var q = this.isles[i];
      ctx.fillStyle = '#b8a070';
      ctx.beginPath(); ctx.arc(q.x, q.y, (q.r + 10) * this.riseK(q), 0, Math.PI * 2); ctx.fill();
    }
    for (i = 0; i < this.isles.length; i++) {
      q = this.isles[i];
      ctx.fillStyle = '#e2cf9c';
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0, q.r * this.riseK(q) - 4), 0, Math.PI * 2); ctx.fill();
    }
    for (i = 0; i < this.sunk.length; i++) {
      var sk = this.sinkK(this.sunk[i].t0), ss = this.sunk[i].s, sj;
      for (sj = 0; sj < ss.length; sj++) {
        ctx.globalAlpha = 0.5 * sk; ctx.fillStyle = '#e8fbff';
        ctx.beginPath(); ctx.arc(ss[sj].x, ss[sj].y, ss[sj].r * sk + 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = '#b8a070';
      for (sj = 0; sj < ss.length; sj++) { ctx.beginPath(); ctx.arc(ss[sj].x, ss[sj].y, ss[sj].r * sk, 0, Math.PI * 2); ctx.fill(); }
    }
    if (Bosses.krE && Bosses.krE.arena) Bosses.krFlow2d(ctx, Bosses.krE.arena);
    for (i = 0; i < this.near.length; i++) {
      var w = this.near[i], pc = this.postCol[w.kind]; if (w.rw) { Forest.drawBark(ctx, w, pc); continue; } if (w.kind === 'tproot') continue;
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      ctx.fillRect(w.x + 6, w.y + 8, w.w, w.h);
      ctx.fillStyle = pc ? pc[0] : '#26404b';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = pc ? pc[1] : '#35606e';
      ctx.fillRect(w.x, w.y, w.w, 7);
      ctx.strokeStyle = pc ? pc[2] : '#4e8496';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#7fb3c2';
      ctx.fillRect(w.x + 4, w.y + 11, 3, 3);
      ctx.fillRect(w.x + w.w - 7, w.y + 11, 3, 3);
      if (w.kind === 'rod') {
        var rcx = w.x + w.w / 2, rcy = w.y + w.h / 2;
        GlowCache.draw(ctx, 'rgba(154,132,255,.55)', rcx, rcy - 6, 26, 0.7 + 0.3 * Math.sin((Game.time || 0) * 6 + w.n));
        ctx.fillStyle = '#9aa0a8';
        ctx.beginPath(); ctx.arc(rcx, rcy - 4, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9a84ff';
        ctx.beginPath(); ctx.arc(rcx, rcy - 6, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    var tm = Game.time || 0; if (this.forest && this.camps.length) Forest.drawBaseLights(ctx);
    for (i = 0; i < this.lights.length; i++) {
      var l = this.lights[i];
      if (l.k === 'mast') {
        var on = (tm + l.ph) % 1.6 < 0.5;
        if (on) GlowCache.draw(ctx, 'rgba(255,70,50,.55)', l.x, l.y, 30, 1);
        ctx.fillStyle = on ? '#ff4a32' : '#5a1a14';
        ctx.beginPath(); ctx.arc(l.x, l.y, 4, 0, Math.PI * 2); ctx.fill();
      } else {
        GlowCache.draw(ctx, 'rgba(255,130,50,.4)', l.x, l.y, 26, 0.6 + 0.3 * Math.sin(tm * 7 + l.ph));
        ctx.fillStyle = '#3a3632';
        ctx.beginPath(); ctx.arc(l.x, l.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8502a';
        ctx.beginPath(); ctx.arc(l.x, l.y, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (i = 0; i < this.crates.length; i++) {
      var c = this.crates[i];
      if (c.hit > 0) c.hit -= 0.016;
      if (c.ex) {
        ctx.fillStyle = c.hit > 0 ? '#ffffff' : '#b8301e';
        ctx.strokeStyle = '#e8ab2f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      }
      var med = c.loot === 'heal';
      if (c.chest) GlowCache.draw(ctx, c.fb === 2 ? 'rgba(95,240,224,.5)' : 'rgba(255,210,125,.5)', c.x, c.y, c.r * 2.8, 0.6 + 0.4 * Math.sin(Game.time * 5));
      if (med) GlowCache.draw(ctx, 'rgba(126,224,138,.45)', c.x, c.y, c.r * 2.6, 0.55 + 0.45 * Math.sin(Game.time * 5));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.fillStyle = c.hit > 0 ? '#ffffff' : (med ? '#e9f3ea' : '#7a5a34');
      ctx.strokeStyle = med ? CFG.col.heal : (c.sea ? '#7dffd0' : '#ffd27d');
      ctx.lineWidth = c.sea ? 3 : 2;
      ctx.fillRect(-c.r, -c.r, c.r * 2, c.r * 2);
      ctx.strokeRect(-c.r, -c.r, c.r * 2, c.r * 2);
      if (med) {
        ctx.fillStyle = CFG.col.heal;
        ctx.fillRect(-c.r * 0.6, -c.r * 0.2, c.r * 1.2, c.r * 0.4);
        ctx.fillRect(-c.r * 0.2, -c.r * 0.6, c.r * 0.4, c.r * 1.2);
      } else {
        ctx.beginPath();
        ctx.moveTo(-c.r, -c.r); ctx.lineTo(c.r, c.r);
        ctx.moveTo(c.r, -c.r); ctx.lineTo(-c.r, c.r);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
};
