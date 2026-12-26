(function () {
  var F = Forest, X = F.V, HP = Math.PI / 2;
  F.K.bees = {
    p: 0.6, spring: 0.85, r: 205, off: 8, edge: 60, pad: 46, gap: 70, see: 1100,
    n: 16, s: 1.3, v: 105, scare: 115, shot: 75, run: 270, fear: [1.4, 2.6],
    heal: 0.4, jar: -52, c: '#ffc23a',
    row: [-34, 10, 54, 98, 142], col: ['#ff7ac8', '#f6f2ff', '#9a6cff', '#5ab4ff', '#ffc2ea'], hue: [2, 4, 1, 3, 2],
    hive: [[-150, 0], [-86, -8], [0, -14], [86, -8], [150, 0]], hy: -92
  };
  World.postCol.hive = ['#8a8168', '#efe6cf', '#f2a93a'];
  F.hvL = []; F.hvT = 0; F.hvS = 1; F.hvSaid = false; F.honey = false;
  F.hvR = function () { this.hvS = this.hvS * 16807 % 2147483647; return this.hvS / 2147483647; };

  F.hiveOf = function (d) {
    if (d.hive !== undefined) return d.hive;
    d.hive = null;
    var K = this.K.bees, S = this.K.cell * World.block, R = K.r, M = R + K.edge, r = World.rng(d.gx * 43 + 19, d.gy * 37 - 23), w = {}, i, j;
    if (!d.paths.length || r() >= K.p) return null;
    var sd = Math.floor(r() * 1e6), B = this.basesOf(d), g = d.glade;
    for (i = 0; i < 24; i++) {
      var P = d.paths[Math.floor(r() * d.paths.length)], n = 1 + Math.floor(r() * (P.length - 2)), sg = r() < 0.5 ? -1 : 1, k = R + this.K.pathW + K.off + r() * 50;
      if (P.length < 3) continue;
      var a = P[n - 1], z = P[n + 1], L = U.dist(a.x, a.y, z.x, z.y) || 1, x = P[n].x - (z.y - a.y) / L * k * sg, y = P[n].y + (z.x - a.x) / L * k * sg, ok = true;
      if (x < d.gx * S + M || x > (d.gx + 1) * S - M || y < d.gy * S + M || y > (d.gy + 1) * S - M) continue;
      if (x * x + y * y < (this.K.clear + R + 80) * (this.K.clear + R + 80) || (this.bioAt(x, y, w).spring || 0) < K.spring || this.wetIn(d.pools, x, y, R + K.pad)) continue;
      if (g && U.dist(x, y, g.x, g.y) < g.r + R + K.gap) continue;
      for (j = 0; j < d.paths.length && ok; j++) if (this.pathD2(d.paths[j], x, y) < (R + this.K.pathW) * (R + this.K.pathW)) ok = false;
      for (j = 0; j < B.length && ok; j++) if (U.dist(x, y, B[j].x, B[j].y) < B[j].R * this.K.base.clr + R + K.gap) ok = false;
      if (ok) return (d.hive = this.hiveMake(Math.round(x), Math.round(y), sd));
    }
    return null;
  };
  F.hiveMake = function (x, y, sd) {
    var K = this.K.bees, o = { x: x, y: y, r: K.r, hv: 1, seed: sd, walls: [], hs: [], rows: [], b: null, qt: 0 }, i, j, s;
    for (i = 0; i < K.hive.length; i++) {
      var q = K.hive[i], big = i === 2, w = big ? 66 : 48, h = big ? 40 : 32, cx = x + q[0], cy = y + K.hy + q[1];
      o.walls.push({ x: cx - w / 2, y: cy - h / 2, w: w, h: h, kind: 'hive', inst: true, low: true, a: 0, hq: big });
      o.hs.push({ x: cx, y: cy + h / 2 + 7, z: big ? 17 : 13 });
    }
    for (j = 0; j < K.row.length; j++) {
      var dy = K.row[j], half = Math.sqrt((K.r - 20) * (K.r - 20) - dy * dy), n = Math.max(1, Math.round((half - 30) / 64)), l = (half - 30) / n;
      for (s = -1; s <= 1; s += 2) for (i = 0; i < n; i++) o.rows.push({ x: x + s * (30 + l * (i + 0.5)), y: y + dy, l: l, c: (j + sd) % K.col.length, i: i });
    }
    return o;
  };

  var fill0 = F.fill, reset0 = F.reset, tick0 = F.tick, water0 = F.drawWater, draw0 = F.draw;
  F.fill = function (c, cx, cy) {
    fill0.call(this, c, cx, cy);
    var b = World.block, ox = cx * b, oy = cy * b, i, j;
    for (i = 0; i < c.glades.length; i++) {
      var o = c.glades[i];
      if (!o.hv) continue;
      for (j = c.crates.length - 1; j >= 0; j--) if (!c.crates[j].chest && U.dist2(c.crates[j].x, c.crates[j].y, o.x, o.y) < o.r * o.r) c.crates.splice(j, 1);
      for (j = 0; j < o.walls.length; j++) {
        var w = o.walls[j], mx = w.x + w.w / 2, my = w.y + w.h / 2;
        if (mx >= ox && mx < ox + b && my >= oy && my < oy + b && !this.broken[Math.round(w.x) + ':' + Math.round(w.y)]) c.walls.push(w);
      }
    }
  };
  F.reset = function () { reset0.call(this); this.hvL.length = 0; this.hvT = 0; this.hvS = 1; this.hvSaid = this.honey = false; };

  F.tick = function (dt) {
    tick0.call(this, dt);
    var p = Game.player, L = this.hvL, i, o;
    if (!p) return;
    if ((this.hvT -= dt) <= 0) {
      this.hvT = 0.5; L.length = 0;
      var b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), S = this.K.bees.see;
      for (i = 0; i < A.length; i++) if ((o = this.hiveOf(A[i])) && U.dist2(o.x, o.y, p.x, p.y) < S * S) { L.push(o); if (!o.b) this.beeBorn(o); }
    }
    for (i = 0; i < L.length; i++) this.beeField(L[i], p, dt);
  };
  F.beeBorn = function (o) {
    o.b = [];
    for (var i = 0; i < this.K.bees.n; i++) {
      var q = o.hs[i % o.hs.length], b = { x: q.x, y: q.y, z: q.z, vx: 0, vy: 0, a: 1.57, s: 3, t: this.hvR() * 2.5, tx: q.x, ty: q.y, tz: q.z, h: i % o.hs.length, n: 0, ph: this.hvR() * 6.28 };
      if (i % 3) { this.beeAim(b, o, null); b.x = b.tx; b.y = b.ty; b.z = b.tz; b.s = 1; b.t = this.hvR() * 2; }
      o.b.push(b);
    }
  };
  F.beeAim = function (b, o, p) {
    for (var k = 0; k < 5; k++) {
      var w = o.rows[Math.floor(this.hvR() * o.rows.length)];
      b.tx = w.x + (this.hvR() - 0.5) * w.l * 0.86; b.ty = w.y + (this.hvR() - 0.5) * 18;
      if (!p || U.dist2(p.x, p.y, b.tx, b.ty) > 28900) break;
    }
    b.tz = 17 + this.hvR() * 5; b.s = 0;
  };
  F.beeFlee = function (b, x, y) {
    var K = this.K.bees, a = Math.atan2(b.y - y, b.x - x) + (this.hvR() - 0.5) * 1.3, v = K.run * (0.8 + 0.4 * this.hvR());
    b.s = 4; b.t = U.lerp(K.fear[0], K.fear[1], this.hvR()); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.tz = 52 + this.hvR() * 36;
  };
  F.beeField = function (o, p, dt) {
    var K = this.K.bees, B = o.b, q, D = U.dist2(p.x, p.y, o.x, o.y), near = p.alive && D < (o.r + 140) * (o.r + 140), i, j, k, b, u;
    if (near) {
      if (!this.hvSaid && D < (o.r + 20) * (o.r + 20)) { this.hvSaid = true; FX.text(o.x, o.y + K.hy - 40, I18N.t('beeName'), K.c, 22); FX.texts[FX.texts.length - 1].life = 2; }
      if (!this.honey && U.dist2(p.x, p.y, o.x, o.y + K.jar) < (p.r + 24) * (p.r + 24)) this.honeyTake(p, o);
    }
    if ((o.qt -= dt) <= 0) for (o.qt = 0.08, k = 0; k < 2; k++) {
      q = k ? Game.ebullets : Game.bullets;
      for (i = 0; i < q.length; i++) {
        u = q[i];
        if (U.dist2(u.x, u.y, o.x, o.y) > (o.r + 40) * (o.r + 40)) continue;
        for (j = 0; j < B.length; j++) if (B[j].s !== 4 && U.dist2(u.x, u.y, B[j].x, B[j].y) < K.shot * K.shot) this.beeFlee(B[j], u.x, u.y);
      }
    }
    for (i = 0; i < B.length; i++) {
      b = B[i]; b.t -= dt; b.ph += dt * 9;
      if (near && b.s !== 4 && U.dist2(p.x, p.y, b.x, b.y) < K.scare * K.scare) this.beeFlee(b, p.x, p.y);
      if (b.s === 4) {
        j = Math.exp(-dt * 1.1); b.vx *= j; b.vy *= j;
        if (b.t <= 0) this.beeAim(b, o, p);
      } else if (b.s & 1) {
        b.vx = (b.tx + Math.cos(b.ph * 0.31) * 3 - b.x) * 3; b.vy = (b.ty + Math.sin(b.ph * 0.23) * 3 - b.y) * 3;
        if (b.t <= 0) {
          if (b.s === 1 && ++b.n > 2) { b.n = 0; b.s = 2; u = o.hs[b.h]; b.tx = u.x; b.ty = u.y; b.tz = u.z; }
          else this.beeAim(b, o, p);
        }
      } else {
        var dx = b.tx - b.x, dy = b.ty - b.y, L = Math.sqrt(dx * dx + dy * dy) || 1, v = Math.min(K.v, L * 3.4 + 12), w = Math.sin(b.ph * 0.5) * 0.35;
        b.vx += ((dx - dy * w) / L * v - b.vx) * Math.min(1, dt * 5); b.vy += ((dy + dx * w) / L * v - b.vy) * Math.min(1, dt * 5);
        if (L < 7) { b.s++; b.t = b.s === 1 ? 0.8 + this.hvR() * 1.8 : 0.8 + this.hvR(); }
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.tz - b.z) * Math.min(1, dt * 3);
      if (b.vx * b.vx + b.vy * b.vy > 144) b.a = U.turn(b.a, Math.atan2(b.vy, b.vx), 8 * dt);
    }
  };
  F.HON = 20; F.HP1 = 2;
  F.honeyEat = function (p, n) {
    var D = Save.data, up = (D.hon | 0) < this.HON, T = FX.texts, h = Math.round(Math.min(n * p.healK, p.st.maxHp - p.hp));
    if (up) { D.hon = (D.hon | 0) + 1; p.st.maxHp += this.HP1; p.hp += this.HP1; Save.flush(); }
    p.heal(n);
    if (h > 0) { FX.text(p.x, p.y - 32, I18N.t('st_hp') + ' +' + h, CFG.col.heal, 19); T[T.length - 1].life = 1.5; }
    if (up) { FX.text(p.x, p.y - 58, I18N.t('honUp').replace('{n}', D.hon).replace('{m}', this.HON).replace('{h}', this.HP1), this.K.bees.c, 18); T[T.length - 1].life = 2.6; }
  };
  F.honeyNo = function (p) { return p.hp >= p.st.maxHp - 1 && (Save.data.hon | 0) >= this.HON; };
  F.honeyTake = function (p, o) {
    var K = this.K.bees;
    if (this.honeyNo(p)) { if (!(p.fullT > 0)) { p.fullT = 5; FX.text(p.x, p.y - 30, I18N.t('hpFull'), CFG.col.heal, 15); } return; }
    this.honey = true;
    this.honeyEat(p, p.st.maxHp * K.heal);
    FX.ring(o.x, o.y + K.jar, 8, 80, K.c, 0.5, 5); FX.burst(o.x, o.y + K.jar, 14, K.c, 170, 0.5, 4);
    Snd.play('coin');
  };

  (function () {
    var W = {
      ru: { beeName: 'ПАСЕКА-7', honUp: 'Мёд {n} из {m}: +{h} к здоровью навсегда' }, en: { beeName: 'APIARY-7', honUp: 'Honey {n} of {m}: +{h} max health forever' }, tr: { beeName: 'ARILIK-7', honUp: 'Bal {n}/{m}: kalıcı +{h} can' },
      de: { beeName: 'IMKEREI-7', honUp: 'Honig {n} von {m}: dauerhaft +{h} Leben' }, es: { beeName: 'COLMENAR-7', honUp: 'Miel {n} de {m}: +{h} de vida para siempre' }, pt: { beeName: 'APIÁRIO-7', honUp: 'Mel {n} de {m}: +{h} de vida para sempre' }
    };
    for (var l in W) { if (!I18N[l]) continue; for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k]; }
  })();

  F.drawWater = function (ctx) {
    water0.call(this, ctx);
    var K = this.K.bees, i, j, k;
    for (i = 0; i < this.hvL.length; i++) for (j = 0; j < this.hvL[i].rows.length; j++) {
      var w = this.hvL[i].rows[j];
      ctx.fillStyle = 'rgba(40,24,34,.55)'; ctx.fillRect(w.x - w.l / 2, w.y - 14, w.l - 3, 28);
      ctx.fillStyle = K.col[w.c]; ctx.beginPath();
      for (k = 0; k < 12; k++) { var x = w.x + ((k + 0.5) / 12 - 0.5) * w.l, y = w.y + (k % 2 * 2 - 1) * 6 + (k * 7 % 5 - 2); ctx.moveTo(x + 5, y); ctx.arc(x, y, 5, 0, Math.PI * 2); }
      ctx.fill();
    }
  };
  F.draw = function (ctx) {
    draw0.call(this, ctx);
    var K = this.K.bees, i, j, b, o;
    for (i = 0; i < this.hvL.length; i++) {
      o = this.hvL[i];
      ctx.save();
      for (j = 0; j < o.hs.length; j++) { ctx.fillStyle = K.c; ctx.fillRect(o.hs[j].x - 9, o.hs[j].y - 12, 18, 3); }
      if (!this.honey) { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(o.x, o.y + K.jar, 12, 0, 6.3); ctx.fill(); ctx.fillStyle = K.c; ctx.beginPath(); ctx.arc(o.x, o.y + K.jar, 7.5, 0, 6.3); ctx.fill(); ctx.fillStyle = CFG.col.heal; ctx.fillRect(o.x - 4, o.y + K.jar - 1, 8, 2); ctx.fillRect(o.x - 1, o.y + K.jar - 4, 2, 8); }
      for (j = 0; j < o.b.length; j++) {
        b = o.b[j]; var y = b.y - b.z * 0.5, f = 3 + 3 * Math.abs(Math.sin(Game.time * 40 + b.ph));
        ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(b.x, y); ctx.rotate(b.a);
        ctx.fillStyle = 'rgba(230,255,251,.6)'; ctx.fillRect(-2, -f - 3, 4, f * 2 + 6);
        ctx.fillStyle = '#2a2420'; ctx.fillRect(-7, -3, 13, 6); ctx.fillStyle = K.c; ctx.fillRect(-5, -3, 3, 6); ctx.fillRect(0, -3, 3, 6);
        ctx.restore();
      }
      ctx.restore();
    }
  };
  F.beeMap = function (ctx, cx, cy, k) {
    var p = Game.player, K = this.K.bees, i, j;
    if (this.honey) return;
    ctx.strokeStyle = K.c; ctx.lineWidth = 1.5;
    for (i = 0; i < this.hvL.length; i++) {
      var x = cx + (this.hvL[i].x - p.x) * k, y = cy + (this.hvL[i].y - p.y) * k;
      ctx.beginPath(); for (j = 0; j < 6; j++) ctx.lineTo(x + Math.cos(j * 1.0472) * 4.5, y + Math.sin(j * 1.0472) * 4.5); ctx.closePath(); ctx.stroke();
    }
  };

  X.frowG = function () {
    var T = this.glowTri(), r = World.rng(77, 5), i, k, n = 12;
    T.g = 0; T.k = 0;
    [[-14, 0.25, 0, 2.8, '#4a3440'], [0, 2.8, 14, 0.25, '#38262f']].forEach(function (q) {
      T.t([-32, q[1], q[0]], [-32, q[3], q[2]], [32, q[1], q[0]], q[4]); T.t([32, q[1], q[0]], [-32, q[3], q[2]], [32, q[3], q[2]], q[4]);
    });
    for (i = 0; i < n; i++) {
      var x = -32 + (i + 0.5) * 64 / n + (r() - 0.5) * 3, z = (i % 2 * 2 - 1) * 6.2 + (r() - 0.5) * 4, h = 8 + r() * 6, R = 5.8 + r() * 2, a0 = r() * 6.28;
      var at = function (a, q, y) { return [x + Math.cos(a) * q, y, z + Math.sin(a) * q]; };
      T.k = 0; T.g = 0;
      T.t([x - 0.7, 1, z], [x + 0.7, 1, z], [x, h, z], '#1f9a7c');
      for (k = 0; k < 2; k++) T.t([x, 1.6, z], at(a0 + k * 3, 6.5, 5.2), at(a0 + k * 3 + 0.8, 5.4, 2.2), k ? '#1a8a74' : '#23a084');
      for (k = 0; k < 6; k++) {
        var a = a0 + k * 1.0472, pl = at(a - 0.42, R * 0.62, h + 1.3), pr = at(a + 0.42, R * 0.62, h + 1.3);
        T.k = 1;
        T.tg([x, h, z], pl, pr, '#ffffff', '#ffffff', '#ffffff', 0.95, 0.55, 0.55);
        T.tg(pl, at(a, R, h + 2.2), pr, '#ffffff', '#d8cce6', '#ffffff', 0.55, 0.25, 0.55);
      }
      T.k = 0; T.bead([x, h + 1.4, z], 1.7, '#fff2c0', 0.8);
    }
    return T.geo();
  };
  X.hiveM = function (big) {
    var M = Models, B = M.B, C = M.C, S = M.S, self = this, w = big ? 66 : 48, d = big ? 40 : 32, h = big ? 34 : 24, top = h + 7, i;
    return M.build(function (raw) {
      var a = self.kit(raw), dk = '#3a4038', ol = '#6a7458', am = '#f2a93a', n = big ? 9 : 7;
      for (i = -1; i <= 1; i += 2) a(B(5, 4, d - 2), dk, i * w * 0.36, 2, 0);
      a(B(w, h, d), '#efe6cf', 0, 4 + h / 2, 0);
      for (i = 0; i < n; i++) a(B(2.4, h - 5, 1.4), '#d6c9a8', -w / 2 + (i + 0.5) * w / n, 4 + h / 2, d / 2 + 0.6);
      a(B(w + 1.4, 3.6, d + 3), am, 0, 4 + h * 0.8, 0);
      a(B(w + 3, 3, d + 4), ol, 0, h + 5.5, 0);
      var hx = big ? -w * 0.02 : w * 0.06, hz = big ? -d * 0.1 : 0, q = big ? 5 : 4.2;
      for (i = 0; i < 7; i++) {
        var an = (i - 1) * 1.0472, x = i ? hx + Math.cos(an) * q * 1.86 : hx, z = i ? hz + Math.sin(an) * q * 1.86 : hz;
        if (i % 3 === 0) a.g(C(q, q, 2, 6), '#ffc85a', x, top + 0.8, z); else a(C(q, q, 2, 6), i % 2 ? am : '#ffbe4a', x, top + 0.8, z);
      }
      a.g(B(w * 0.42, 2.8, 0.8), '#ffcf70', 0, 4 + h * 0.34, d / 2 + 1.6);
      a(B(w * 0.52, 1.4, 8), '#8a6b4a', 0, 4 + h * 0.2, d / 2 + 4);
      if (!big) {
        a(C(0.5, 0.9, 18, 5), '#9aa4a0', w * 0.4, top + 9, -d * 0.32); a.g(S(1.7, 6, 4), '#7dffb0', w * 0.4, top + 18.6, -d * 0.32);
        a(C(2.4, 2.9, 3, 8), dk, -w * 0.37, top + 1.5, d * 0.2); a.g(C(2, 2.1, 2.6, 8), '#ffd27a', -w * 0.37, top + 4, d * 0.2);
        return;
      }
      a(C(1.3, 2.1, 44, 6), '#59634a', w * 0.36, top + 22, -d * 0.3);
      a(B(26, 1.4, 1.4), '#8a947e', w * 0.36, top + 31, -d * 0.3);
      for (i = -1; i <= 1; i += 2) a(M.K(5.4, 3, 8), '#f2f4f5', w * 0.36 + i * 12, top + 34, -d * 0.3, 0.5, 0, Math.PI - i * 0.5);
      a(C(3.2, 3.8, 3, 8), dk, w * 0.36, top + 45, -d * 0.3); a.g(S(3.6, 8, 6), '#ffd27a', w * 0.36, top + 49, -d * 0.3);
      var tl = -0.8, uy = Math.cos(tl), uz = Math.sin(tl), py = top + 9, pz = d * 0.3, sx = -w * 0.32;
      a(B(19, 18, 1.4), '#2b302a', sx, py, pz, tl, 0, 0);
      a.g(B(11, 2.8, 1), '#ffd27a', sx, py + uy * 4.6 + 0.8, pz + uz * 4.6 + 0.8, tl, 0, 0);
      a.g(B(2.8, 11.5, 1), '#ffd27a', sx + 1.6, py - uy * 1.6 + 0.8, pz - uz * 1.6 + 0.8, tl, 0, -0.42);
    });
  };
  X.beeM = function () {
    var M = Models, C = M.C, K = M.K, S = M.S, self = this, am = '#ffbe2e', dk = '#2a2420';
    return M.build(function (raw) {
      var a = self.kit(raw), seg = function (r1, r0, h, hex, x) { a(C(r1, r0, h, 7), hex, x, 0, 0, 0, 0, -HP); };
      a(K(2, 4, 6), dk, -7.6, 0, 0, 0, 0, HP);
      seg(3.3, 2.1, 2.6, am, -4.4); seg(3.7, 3.3, 2.2, dk, -2); seg(3.6, 3.7, 2.4, am, 0.3); seg(3, 3.6, 2, dk, 2.5);
      a(S(3, 7, 5), '#4a433c', 4.8, 0.2, 0);
      for (var i = -1; i <= 1; i += 2) { a.g(S(1.3, 6, 4), '#7dffe8', 6.7, 0.9, i * 1.7); a.seg(0.3, 0.2, 3, dk, 6, 2, i * 1, 9.4, 5, i * 2.4); }
    });
  };
  X.beeWingG = function () {
    var W = [[0.5, 0, 0], [4, 3, 5], [3, 6, 11], [-1.2, 6, 11.6], [-2.8, 3, 5.6]], H = [[-1.8, 0, 0], [-1.2, 2.4, 5.4], [-4.2, 3.4, 8], [-5.6, 2.2, 4.4]], P = [], s, i;
    var fan = function (Q) { for (i = 1; i < Q.length - 1; i++) [Q[0], Q[i], Q[i + 1]].forEach(function (v) { P.push(v[0], v[1], v[2] * s); }); };
    for (s = -1; s <= 1; s += 2) { fan(W); fan(H); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals();
    return g;
  };
  X.jarM = function () {
    var M = Models, B = M.B, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(C(11, 12.5, 8, 9), '#7c5e40', 0, 4, 0); a(C(10, 10, 0.8, 9), '#c49a68', 0, 8.3, 0);
      a.g(C(6.6, 6.6, 12, 8), '#ffb52e', 0, 14.6, 0); a(C(7.2, 7.2, 2.8, 8), '#efe6cf', 0, 22, 0);
      a(B(8.4, 8.4, 1), '#f6f2e6', 0, 14.6, 6.4); a.g(B(6, 1.9, 0.6), '#37c25e', 0, 14.6, 7.1); a.g(B(1.9, 6, 0.6), '#37c25e', 0, 14.6, 7.1);
    });
  };

  var bat0 = X.batches, deco0 = X.deco, sync0 = X.sync;
  X.batches = function (V, add) {
    bat0.call(this, V, add);
    var B = View3D.Batch, P = this.hvb = {}, mt = this.bioMat(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), 'thing'), k, m, b;
    b = this.NB.f_frow = add(new B(this.frowG(), this.matBloom, 90, true)); b.mesh.receiveShadow = true;
    for (k = 0; k < 2; k++) {
      m = this.hiveM(!!k); b = V.props[k ? 'f_hiveQ' : 'f_hive'] = add(new B(m.geo, mt, k ? 6 : 24, true));
      b.mesh.castShadow = b.mesh.receiveShadow = true;
      add(new B(m.glow, V.matGlow, k ? 6 : 24, false, b));
    }
    m = this.beeM(); P.bee = add(new B(m.geo, V.matLit, 48, false)); P.bee.mesh.castShadow = true; P.beeG = add(new B(m.glow, V.matGlow, 48, false, P.bee));
    P.wing = add(new B(this.beeWingG(), new THREE.MeshBasicMaterial({ color: '#e6fffb', opacity: 0.55, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 48, false));
    m = this.jarM(); P.jar = add(new B(m.geo, V.matLit, 2, false)); P.jar.mesh.castShadow = true; add(new B(m.glow, V.matGlow, 2, false, P.jar));
  };
  X.deco = function (cx, cy, res, r) {
    deco0.call(this, cx, cy, res, r);
    var c = World.chunk(cx, cy), b = World.block, ox = cx * b, oy = cy * b, K = F.K.bees, i, j;
    for (i = 0; i < c.glades.length; i++) if (c.glades[i].hv) for (j = 0; j < c.glades[i].rows.length; j++) {
      var q = c.glades[i].rows[j], o;
      if (q.x < ox || q.x >= ox + b || q.y < oy || q.y >= oy + b) continue;
      o = { k: 'f_frow', x: q.x, y: q.y, a: 0, s: q.l / 64, sq: 1, c: Models.color(K.col[q.c]), cn: null, lo: 0, h: 0 };
      o.gl = [q.i ? 46 : 62, 0.5, K.hue[q.c]];
      res.near.push(o);
    }
    for (j = 0; j < c.walls.length; j++) {
      var w = c.walls[j];
      if (w.kind === 'hive') res.props.push({ k: w.hq ? 'f_hiveQ' : 'f_hive', x: w.x + w.w / 2, y: w.y + w.h / 2, a: 0, s: 1, c: Models.color('#ffffff'), wl: w });
    }
    return res;
  };
  X.sync = function (V, cx, cy) {
    sync0.call(this, V, cx, cy);
    var P = this.hvb, L = F.hvL, K = F.K.bees, t = Game.time || 0, dark = V.dark || 0, i, j, k, o, b;
    if (!P || !L.length) return;
    var am = this._hva || (this._hva = Models.color('#ffc85a')), gr = this._hvg || (this._hvg = Models.color(CFG.col.heal));
    for (i = 0; i < L.length; i++) {
      o = L[i];
      if (Math.abs(o.x - cx) > 950 || Math.abs(o.y - cy) > 850) continue;
      for (j = 0; j < o.b.length; j++) {
        b = o.b[j]; var z = b.z + Math.sin(b.ph * 0.6) * 1.6;
        P.bee.put(b.x, z, b.y, b.a, K.s, K.s, K.s);
        P.wing.put(b.x, z + 2.6 * K.s, b.y, b.a, K.s, K.s * (0.25 + 0.95 * Math.abs(Math.sin(t * 38 + b.ph))), K.s);
        if (dark > 0.3) V.halo(b.x, z, b.y, 9, am, (dark - 0.3) * 0.5);
      }
      for (j = 0; j < o.walls.length; j++) {
        var w = o.walls[j], x = w.x + w.w / 2, y = w.y + w.h / 2;
        if (F.broken[Math.round(w.x) + ':' + Math.round(w.y)]) continue;
        V.halo(o.hs[j].x, o.hs[j].z, o.hs[j].y, w.w * 0.34, am, 0.12 + dark * 0.4);
        if (w.hq) V.halo(x + w.w * 0.36, 90, y - w.h * 0.3, 20 + dark * 10, am, 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4)) + dark * 0.2);
      }
      if (F.honey) continue;
      y = o.y + K.jar;
      P.jar.put(o.x, 0, y, 0, 1, 1, 1);
      V.halo(o.x, 15, y, 21 + 3 * Math.sin(t * 3), am, 0.4 + dark * 0.2);
      k = V.rings.put(o.x, 1.6, y, 0, 25 + 2 * Math.sin(t * 3), 1, 25 + 2 * Math.sin(t * 3)); if (k >= 0) V.rings.disc(k, gr, 0.12, 0, 0, 0.7);
    }
  };
})();
