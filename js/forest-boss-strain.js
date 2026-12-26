(function () {
  var F = Forest, TAU = Math.PI * 2, HALF = Math.PI / 2;

  var K = {
    c: '#ff4a32', th: '#e4ff78', core: '#c8ff3a', gold: '#ffd27d', soil: '#8a7552', cream: '#f3e7cd',
    ring: 480, near: 130, jump: 330, pad: 90, n: 58, w: 54, grow: 0.9, fall: 1.2,
    body: 70, r0: 76, r1: 20, R: [306, 332], capR: 33, wig: 10,
    shield: 0.35, open: 1.6, win: 4,
    cap: { hp: 0.055, cold: 0.5, hot: 2, v: 0.16, vHot: 0.75, off: 10, grow: 4, first: 0.8 },
    imp: { swell: 0.5, run: 1.05, leg: 0.6, gap: 0.45, r: 150, touch: 22, w: 56, dmg: 0.78, cap: 0.26, slow: 1.5, back: 0.45, ring: 5, lead: 1.35 },
    root: { first: 7, every: 8, again: 1.1, tell: 1, sp: 195, band: 36, lane: 46, da: 0.3, see: 0.45, dmg: 1.2, cap: 0.4 },
    sp: { n: 3, n2: 5, r: 66, fly: 1, gap: 0.22, out: [80, 170], dmg: 0.55, cap: 0.2, slow: 0.8 },
    rest: [1, 1.5], rest2: [0.7, 1.1], restR: 1.8, restR2: 0.8,
    ret: { first: 3, every: 7.5, every2: 6, n: 2, n2: 3, max: 6, max2: 8, types: ['grunt', 'runner', 'spitter', 'runner', 'grunt', 'brute'], air: 2 },
    fin: { sp: 330, life: 15 }
  };

  var B = null, A = null, D = [], G = [], gNext = 0, O = { x: 0, y: 0 };
  function clean() { B = null; A = F.stA = null; D.length = 0; G.length = 0; gNext = 0; }
  function live() { var n = 0, i; if (A) for (i = 0; i < A.C.length; i++) if (A.C[i].st === 2) n++; return n; }

  function pt(c, u, o) {
    var t = Game.time, r = K.r0 + (c.D - K.r1 - K.r0) * u, s = Math.sin(u * Math.PI);
    var w = s * K.wig * (Math.sin(u * 5.1 + t * 0.9 + c.ph) + 0.4 * Math.sin(u * 11.3 - t * 1.7 + c.ph * 2));
    o.x = A.x + c.ca * r - c.sa * w; o.y = A.y + c.sa * r + c.ca * w;
    return o;
  }
  function ptR(c, n, u, o) {
    var t = Game.time, dx = n.x - c.x, dy = n.y - c.y, L = Math.sqrt(dx * dx + dy * dy) || 1, s = Math.sin(u * Math.PI);
    var mx = (c.x + n.x) / 2 - A.x, my = (c.y + n.y) / 2 - A.y, ml = Math.sqrt(mx * mx + my * my) || 1, q = (K.r1 + (L - K.r1 * 2) * u) / L;
    var w = s * (30 + K.wig * (0.8 * Math.sin(u * 6.3 + t * 1.1 + c.ph) + 0.35 * Math.sin(u * 12.1 - t * 1.6 + n.ph)));
    o.x = c.x + dx * q + mx / ml * w; o.y = c.y + dy * q + my / ml * w;
    return o;
  }
  function at(s, u, o) {
    if (!s.f) return pt(s.c, u, o);
    return s.dir > 0 ? ptR(s.f, s.c, u, o) : ptR(s.c, s.f, 1 - u, o);
  }
  function side(c, x, y, d) {
    var u = (d - K.r0) / (c.D - K.r1 - K.r0);
    if (u >= 1 || u <= 0) { O.x = A.x + c.ca * d; O.y = A.y + c.sa * d; } else pt(c, u, O);
    return U.dist(x, y, O.x, O.y);
  }
  function lane(d) { return Math.min(K.root.lane, Math.max(26, d * K.root.da)); }

  function dust(x, y, h, n, R, c, up) {
    if (Save.data.set.low) n = Math.ceil(n * 0.4);
    for (var i = 0; i < n && D.length < 340; i++) {
      var a = Math.random() * TAU, v = R * U.rand(0.5, 2.7), T = U.rand(0.9, 2.1);
      D.push({ x: x, y: y, h: h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: U.rand(20, 130) * (up || 1), t: T, T: T, s: U.rand(3, 8), c: c, ph: Math.random() * 6.28, to: 0 });
    }
  }
  function dustTick(dt) {
    var p = Game.player, k = Math.exp(-2.6 * dt), kh = Math.exp(-1.7 * dt);
    for (var i = D.length - 1; i >= 0; i--) {
      var q = D[i];
      if ((q.t -= dt) <= 0) { D[i] = D[D.length - 1]; D.pop(); continue; }
      if (q.to) {
        var dx = p.x - q.x, dy = p.y - q.y, l = Math.sqrt(dx * dx + dy * dy) || 1, sp = 90 + 340 * (1 - q.t / q.T);
        q.vx += (dx / l * sp - q.vx) * 6 * dt; q.vy += (dy / l * sp - q.vy) * 6 * dt; q.h += (24 - q.h) * 3 * dt;
        if (l < p.r) q.t = 0;
      } else {
        q.vx = q.vx * k + Math.sin(Game.time * 2.1 + q.ph) * 16 * dt; q.vy *= k; q.vh = (q.vh - 26 * dt) * kh;
        q.h = Math.max(3, q.h + q.vh * dt);
      }
      q.x += q.vx * dt; q.y += q.vy * dt;
    }
  }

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
    var p = Game.player, d = U.dist(e.x, e.y, p.x, p.y), a, i;
    if (d > K.ring - K.near) {
      dust(e.x, e.y, 30, 26, 120, 2); FX.burst(e.x, e.y, 14, K.soil, 220, 0.5, 5);
      a = Input.move.x || Input.move.y ? F.hd : U.angleTo(p.x, p.y, e.x, e.y);
      e.x = p.x + Math.cos(a) * K.jump; e.y = p.y + Math.sin(a) * K.jump;
      dust(e.x, e.y, 20, 30, 150, 0); FX.burst(e.x, e.y, 22, K.soil, 280, 0.6, 6);
    }
    e.anchorX = e.tcx = e.x; e.anchorY = e.tcy = e.y;
    F.moClear(e.x, e.y, K.ring + K.pad, 0);
    var a0 = U.angleTo(e.x, e.y, p.x, p.y) + TAU / 12;
    A = F.stA = { e: e, x: e.x, y: e.y, ring: K.ring, R: K.ring, Rx: K.ring, st: 1, walls: [], gate: [], gateA: 0, boxes: [], boss: e, segs: [], roots: [], up: 0, t: 0,
      end: false, a0: a0, C: [], S: [], W: [], P: [], bk: null, gT: K.ret.first, gN: 0, ln: 0, L: null, lv: null, rg: 0, sw: 0, op: 0, fl: null, die: 0, hq: 0, hv: 0, hot: 0, be: 0, hu: d > K.ring - K.near ? 0 : 1, av: 0, dv: 0 };
    for (i = 0; i < K.n; i++) {
      a = a0 + i / K.n * TAU;
      var rx = A.x + Math.cos(a) * K.ring, ry = A.y + Math.sin(a) * K.ring;
      A.segs.push({ x: rx - K.w / 2, y: ry - K.w / 2, w: K.w, h: K.w, kind: 'tproot', inst: true });
      A.roots.push({ x: rx, y: ry, a: a, d: Math.random() * 0.45, s: U.rand(0.85, 1.2), f: i % 2, r: U.rand(-0.35, 0.35), lab: i % 5 === 2 ? 1 + (i % 3) : 0 });
    }
    for (i = 0; i < 6; i++) {
      a = a0 + i / 6 * TAU;
      var R = U.rand(K.R[0], K.R[1]), c = { i: i, a: a, ca: Math.cos(a), sa: Math.sin(a), D: R, x: A.x + Math.cos(a) * R, y: A.y + Math.sin(a) * R, ph: Math.random() * 6.28,
        st: 1, t: 0, T: K.cap.first, w: 0.25 + Math.min(i, 6 - i) * 0.12, g: 0, th: 0, hot: false, hs: 0, q: 0, qv: 0, fh: 0, e: null, mk: null, lit: 0 };
      A.C.push(c);
    }
    World.shut = A; e.arena = A;
    keep(true);
    FX.ring(A.x, A.y, 60, K.ring, K.soil, 0.8, 8, true);
    FX.shake(12);
    Snd.play('quake');
  }
  function keep(all) {
    var p = Game.player, L = Game.enemies, i, d = U.dist(p.x, p.y, A.x, A.y), lim = K.ring - K.w / 2 - 4;
    if (d > lim - p.r + 14 || (all && d > lim - p.r)) { var a = Math.atan2(p.y - A.y, p.x - A.x); p.x = A.x + Math.cos(a) * (lim - p.r - 6); p.y = A.y + Math.sin(a) * (lim - p.r - 6); F.lx = p.x; F.ly = p.y; }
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
    var i, L = [];
    stop();
    A.end = true; A.t = 0; A.die = 0; A.W.length = 0; A.P.length = 0; A.L = null; A.bk = null;
    if (A.st < 2) World.arenaBreak(A);
    if (A.e.arena === A) A.e.arena = null;
    for (i = 0; i < 150; i++) {
      var a = Math.random() * TAU, d = 26 + Math.sqrt(Math.random()) * (K.ring - 70);
      L.push({ x: A.x + Math.cos(a) * d, y: A.y + Math.sin(a) * d, d: d / K.fin.sp + U.rand(0.1, 0.5), s: U.rand(0.7, 1.35), a: Math.random() * 6.28, c: Math.floor(Math.random() * 5) });
    }
    A.fl = L;
  }

  function capUp(c) {
    var e = Enemies.spawn('stcap', c.x, c.y, false, true);
    if (!e) return;
    e.owner = B; e.pylon = true; e.r = K.capR; e.hp = e.maxHp = B.maxHp * K.cap.hp; e.ang = 0; e.stc = c; e.phase = c.ph;
    c.e = e; c.st = 2; c.t = 0; c.g = 1; c.qv = 5;
  }
  function capOff(c) {
    c.st = 0; c.t = K.cap.off; c.hot = false; c.fh = 0;
    unmark(c);
    if (c.e) { c.e.dead = true; c.e = null; }
  }
  function capDown(c) {
    var hot = c.hot;
    capOff(c);
    c.lit = 1;
    dust(c.x, c.y, 34, 22, 110, 2); FX.burst(c.x, c.y, 14, K.cream, 230, 0.5, 5); FX.ring(c.x, c.y, 12, 70, K.th, 0.35, 4, true);
    if (hot && A.e.state === 'fight' && !(A.e.openT > 0)) return back(c);
    Snd.play('krCut');
  }
  function caps(dt) {
    var i, c, p = Game.player;
    for (i = 0; i < 6; i++) {
      c = A.C[i];
      if (c.w > 0) { c.w -= dt; continue; }
      c.th = U.clamp(c.th + (c.st ? dt / 0.7 : (A.bk && A.bk.c === c ? 0 : -dt / 0.6)), 0, 1);
      c.lit = Math.max(0, c.lit - dt / 0.8);
      if (c.st === 2) {
        if (!c.e || c.e.dead || Game.enemies.indexOf(c.e) < 0) { capDown(c); continue; }
        c.e.x = c.x; c.e.y = c.y;
        if (p.alive) Bosses.pushRound(p, c.x, c.y, 15);
      } else if (c.st === 1) {
        if (c.th < 1) continue;
        c.t += dt; c.g = Math.min(1, c.t / c.T);
        if (c.g >= 1) { capUp(c); FX.ring(c.x, c.y, 10, 54, K.th, 0.35, 3, true); }
      } else { c.g = Math.max(0, c.g - dt * 5); if ((c.t -= dt) <= 0) { c.st = 1; c.t = 0; c.T = K.cap.grow; Snd.play('krGrow'); } }
      c.hs += ((c.hot ? 1 : 0) - c.hs) * Math.min(1, dt * (c.hot ? 3 : 9));
      c.fh = Math.max(0, c.fh - dt * 5);
      c.qv += (-c.q * 210 - c.qv * 11) * dt; c.q = U.clamp(c.q + c.qv * dt, -0.55, 0.6);
    }
  }

  function mark(c, t) { if (!c.mk || c.mk.t <= 0) c.mk = Bosses.mark({ k: 'disc', x: c.x, y: c.y, r: K.imp.r, t: t, c: K.c, o: B }); c.hot = true; }
  function trail(c, t) { if (!c.ln || c.ln.t <= 0) c.ln = Bosses.mark({ k: 'line', x: A.x + c.ca * K.body, y: A.y + c.sa * K.body, a: c.a, len: c.D - K.body, w: K.imp.w, t: t, c: K.c, o: B, kw: 1 }); }
  function unmark(c) { if (c.mk) { c.mk.t = 0; c.mk = null; } if (c.ln) { c.ln.t = 0; c.ln = null; } }
  function runs(c) { for (var i = 0; i < A.S.length; i++) if (A.S[i].c === c && !A.S[i].f) return Math.min(1, A.S[i].t / A.S[i].T); return 0; }
  function go(c, ch, dir) {
    if (c.st !== 2) return;
    A.S.push({ c: c, f: null, t: 0, T: K.imp.run, ch: ch || null, dir: dir || 1 });
    mark(c, K.imp.run);
    if (ch && ch.length) mark(ch[0], K.imp.run + K.imp.leg);
    A.hv -= 7;
    Snd.play('threadTell');
  }
  function stop() {
    if (!A) return;
    A.S.length = 0;
    for (var j = 0; j < A.P.length; j++) if (A.P[j].mk) A.P[j].mk.t = 0;
    A.P.length = 0;
    for (var i = 0; i < 6; i++) { A.C[i].hot = false; unmark(A.C[i]); }
    if (B && B.m) { B.m.q = []; }
  }
  function sparks(dt) {
    var S = A.S, p = Game.player, i, s, n;
    for (i = S.length - 1; i >= 0; i--) {
      s = S[i]; s.t += dt;
      if (s.c.st !== 2) { S.splice(i, 1); continue; }
      if (!s.f && !s.hit) {
        pt(s.c, Math.min(1, s.t / s.T), O);
        if (U.dist(p.x, p.y, O.x, O.y) < K.imp.touch + p.r && hurt(K.imp.dmg, K.imp.cap)) {
          s.hit = true; p.slowT = Math.max(p.slowT, K.imp.slow);
          dust(p.x, p.y, 24, 20, 80, 0); FX.ring(p.x, p.y, 10, 80, K.th, 0.35, 7, true); FX.shake(6); Snd.play('pop');
        }
      }
      if (s.t < s.T) continue;
      clap(s.c);
      n = s.ch && s.ch.shift();
      if (!n || n.st !== 2) { S.splice(i, 1); if (s.ch) s.ch.forEach(function (c) { unmark(c); c.hot = false; }); continue; }
      s.f = s.c; s.c = n; s.t = 0; s.T = K.imp.leg;
      mark(n, s.T);
      if (s.ch.length && s.ch[0].st === 2) mark(s.ch[0], s.T + K.imp.leg);
    }
    var b = A.bk;
    if (!b || (b.t += dt) < K.imp.back) return;
    A.bk = null; A.op = Math.max(A.op, 0.1); A.hv += 9;
    if (A.e.state !== 'fight') return;
    A.e.m.act = 0; A.e.t1 = K.rest2[0];
    Bosses.open(A.e, K.win, K.open, 'strain');
    dust(A.x, A.y, 60, 40, 150, 1); FX.shake(9);
    FX.ring(A.x, A.y, 30, 190, K.gold, 0.5, 7, true);
  }
  function clap(c) {
    var p = Game.player, I = K.imp;
    c.mk = null; c.hot = false; c.hs = 0; c.qv = -13;
    dust(c.x, c.y, 46, 46, I.r, 0);
    FX.ring(c.x, c.y, 24, I.r, K.th, 0.42, 9, true); FX.ring(c.x, c.y, 10, I.r * 0.8, K.c, 0.3, 4, true);
    if (U.dist2(p.x, p.y, c.x, c.y) < 490000) { FX.shake(5); Snd.play('pop'); }
    if (p.alive && U.dist(p.x, p.y, c.x, c.y) < I.r + p.r * 0.4 && hurt(I.dmg, I.cap)) p.slowT = Math.max(p.slowT, I.slow);
  }
  function back(c) {
    stop();
    A.bk = { c: c, t: 0 };
    A.e.m.act = 3; A.e.aim = 0; A.L = null;
    FX.ring(c.x, c.y, 16, 120, K.gold, 0.45, 6, true);
    dust(c.x, c.y, 30, 16, 90, 1);
    Snd.play('snap');
  }
  function hurt(k, cap) {
    var p = Game.player;
    if (!B || !p.alive || p.dashT > 0 || p.inv > 0) return false;
    p.hurt(Math.min(B.dmg * k, cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor))));
    return true;
  }

  function spores(n) {
    var K1 = K.sp, p = F.see(), a0 = Math.random() * TAU, own = p === Game.player ? 1 : 0, i, a, r, x, y, d;
    var pa = Math.atan2(p.y - A.y, p.x - A.x) + A.av * K1.fly * own, pd = U.clamp(U.dist(p.x, p.y, A.x, A.y) + A.dv * K1.fly * own, K.body + 20, K.ring - 70), px = A.x + Math.cos(pa) * pd, py = A.y + Math.sin(pa) * pd;
    for (i = 0; i < n; i++) {
      a = a0 + i / Math.max(1, n - 1) * TAU; r = i ? U.rand(K1.out[0], K1.out[1]) : 0;
      x = px + Math.cos(a) * r; y = py + Math.sin(a) * r;
      d = U.dist(x, y, A.x, A.y); if (d > K.ring - 60) { x = A.x + (x - A.x) / d * (K.ring - 60); y = A.y + (y - A.y) / d * (K.ring - 60); }
      A.P.push({ x: x, y: y, t: -i * K1.gap, mk: Bosses.mark({ k: 'disc', x: x, y: y, r: K1.r, t: K1.fly + i * K1.gap, c: K.c, o: B }) });
    }
    A.hv += 6; Snd.play('oilThrow');
  }
  function sporeTick(dt) {
    var K1 = K.sp, p = Game.player, i, o;
    for (i = A.P.length - 1; i >= 0; i--) {
      o = A.P[i]; o.t += dt;
      if (o.t < K1.fly) {
        if (o.t > 0 && D.length < 330) D.push({ x: A.x + (o.x - A.x) * o.t / K1.fly, y: A.y + (o.y - A.y) * o.t / K1.fly, h: 70 + 190 * Math.sin(o.t / K1.fly * Math.PI) - 60 * o.t / K1.fly, vx: 0, vy: 0, vh: 0, t: 0.35, T: 0.35, s: 9, c: 0, ph: 0, to: 0 });
        continue;
      }
      A.P.splice(i, 1);
      dust(o.x, o.y, 14, 18, 80, 0); FX.ring(o.x, o.y, 10, K1.r, K.th, 0.35, 6, true); FX.burst(o.x, o.y, 8, K.c, 190, 0.4, 4); Snd.play('pop');
      if (p.alive && U.dist(p.x, p.y, o.x, o.y) < K1.r + p.r * 0.4 && hurt(K1.dmg, K1.cap)) { p.slowT = Math.max(p.slowT, K1.slow); FX.shake(5); }
    }
  }

  function waves(dt) {
    var p = Game.player, R = K.root, i, j, w, d, ok;
    for (i = A.W.length - 1; i >= 0; i--) {
      w = A.W[i]; w.r += R.sp * dt;
      if (w.r > K.ring - 24) { A.W.splice(i, 1); continue; }
      if (w.hit || !p.alive) continue;
      d = U.dist(p.x, p.y, A.x, A.y);
      if (Math.abs(d - w.r) > R.band / 2 + p.r * 0.5) continue;
      ok = false;
      for (j = 0; j < 6 && !ok; j++) if (w.L[j] && side(A.C[j], p.x, p.y, d) < lane(d)) ok = true;
      if (ok || !hurt(R.dmg, R.cap)) continue;
      w.hit = true; FX.shake(8); FX.burst(p.x, p.y, 12, K.soil, 240, 0.5, 5);
    }
  }

  function guests(dt) {
    var R = K.ret, L = Game.enemies, n = 0, i, p = Game.player, e = A.e;
    if (e.state !== 'fight' || (A.gT -= dt) > 0) return;
    A.gT = e.ph ? R.every2 : R.every;
    for (i = 0; i < L.length; i++) if (L[i].stM && !L[i].dead) n++;
    var a = U.angleTo(A.x, A.y, p.x, p.y) + Math.PI + U.rand(-0.8, 0.8), k = Math.min(e.ph ? R.n2 : R.n, (e.ph ? R.max2 : R.max) - n);
    for (i = 0; i < k; i++) {
      var b = a + (i - (k - 1) / 2) * 0.16, x = A.x + Math.cos(b) * (K.ring - 62), y = A.y + Math.sin(b) * (K.ring - 62), o = Enemies.put(R.types[A.gN++ % R.types.length], x, y);
      if (!o) continue;
      o.stM = 1; World.resolve(o);
      FX.burst(x, y, 9, K.soil, 200, 0.5, 5); FX.ring(x, y, 8, 46, K.soil, 0.35, 4, true);
    }
    if (F.airN() >= R.air) return;
    F.pairing = true;
    o = Enemies.spawn('probe', A.x + Math.cos(a + 0.5) * K.ring, A.y + Math.sin(a + 0.5) * K.ring, false, true);
    F.pairing = false;
    if (o) o.stM = 1;
  }

  function tick(dt) {
    if (D.length) dustTick(dt);
    if (Game.player.tr.strain) sprout();
    if (B && (B.dead || Game.enemies.indexOf(B) < 0)) B = null;
    if (A && !A.end && (A.st === 2 || A.e !== B)) finish();
    if (A && A.end) {
      A.t += dt; A.die += dt; A.up = Math.max(0, 1 - A.t / K.fall); A.hu = U.clamp(1.25 - A.t / 1.5, 0, 1); A.op = Math.max(0, A.op - dt * 2);
      for (var i = 0; i < 6; i++) { var c = A.C[i]; if (c.st && A.die * K.fin.sp > c.D) { dust(c.x, c.y, 34, 14, 90, 2); capOff(c); c.t = 1e9; } if (!c.st) c.g = Math.max(0, c.g - dt * 2.2); }
      if (A.t > K.fin.life) A = F.stA = null;
    }
    if (!B) return;
    if (B.state === 'sleep') {
      if (B.tcx !== B.anchorX || B.tcy !== B.anchorY) { B.tcx = B.anchorX; B.tcy = B.anchorY; B.tcl = 1; B.tcT = 0; }
      if (B.tcl && (B.tcT -= dt) <= 0) { B.tcT = 0.5; B.tcl = F.moClear(B.tcx, B.tcy, K.ring + K.pad, Game.viewRadius() + 140); }
      return;
    }
    if (!A || A.e !== B) begin(B);
    A.t += dt; A.up = Math.min(1, A.t / K.grow); A.hu = Math.min(1, A.hu + dt / 0.7);
    B.x = A.x; B.y = A.y; B.atkCd = 1;
    keep(false);
    if (Game.player.alive) Bosses.pushRound(Game.player, A.x, A.y, K.body);
    A.rg = U.clamp(A.rg + (B.ph ? dt / 1.1 : -dt), 0, 1);
    drive(dt); caps(dt); sparks(dt); sporeTick(dt); waves(dt); guests(dt);
    var m = B.m, win = B.openT > 0 && B.openK > 1;
    A.sw += ((m.act === 1 ? 1 : 0) - A.sw) * Math.min(1, dt * (m.act === 1 ? 5 : 11));
    A.op += ((win ? 1 : 0) - A.op) * Math.min(1, dt * (win ? 7 : 5));
    A.ln += ((A.L ? 1 : 0) - A.ln) * Math.min(1, dt * 7);
    if (!A.L && A.W.length) A.ln = Math.max(A.ln, 0.75);
    A.hot = Math.max(0, A.hot - dt * 5);
    A.hv += (-A.hq * 150 - A.hv * 8) * dt; A.hq = U.clamp(A.hq + A.hv * dt, -0.4, 0.5);
    A.be += dt * (win ? 2.6 : 1.1 + A.sw * 2);
  }

  function reset(e) {
    var m = e.m;
    if (!e.dead) B = e;
    if (A && A.e === e) { stop(); A.W.length = 0; A.bk = null; A.L = null; }
    m.act = 0; m.t = 0; m.r2 = 0; m.q = []; m.n = e.ph ? 0 : (m.n || 0);
    if (m.rt === undefined) m.rt = K.root.first;
    e.aim = 0;
  }
  function near() {
    var p = F.see(), T = K.imp.swell + K.imp.run, L = A.C.filter(function (c) { return c.st === 2; }), i, j = 1;
    var a = Math.atan2(p.y - A.y, p.x - A.x), d = U.dist(p.x, p.y, A.x, A.y);
    if (p === Game.player) { a += U.clamp(A.av * T, -K.imp.lead, K.imp.lead); d = U.clamp(d + A.dv * T, 120, K.ring - 90); }
    var x = A.x + Math.cos(a) * d, y = A.y + Math.sin(a) * d;
    L.forEach(function (c) { c.d = U.dist2(c.x, c.y, x, y); c.dn = U.dist2(c.x, c.y, p.x, p.y); });
    L.sort(function (a, b) { return a.d - b.d; });
    for (i = 2; i < L.length; i++) if (L[i].dn < L[j].dn) j = i;
    if (j > 1) { a = L[1]; L[1] = L[j]; L[j] = a; }
    return L;
  }
  function lanes() {
    var p = Game.player, d = U.dist(p.x, p.y, A.x, A.y), a = Math.atan2(p.y - A.y, p.x - A.x), b = 9, o = { n: 0, t: 0, L: null };
    o.L = A.C.map(function (c) {
      if (!(c.st === 2 || (c.st === 1 && c.th > 0.95))) return false;
      o.n++; b = Math.min(b, Math.abs(Math.atan2(Math.sin(c.a - a), Math.cos(c.a - a))));
      return true;
    });
    o.t = K.root.see + Math.max(0, b * d - lane(d)) / (p.st.speed || 200) - Math.max(0, d - K.r0) / K.root.sp;
    return o;
  }
  function drive(dt) {
    var p = Game.player, a = Math.atan2(p.y - A.y, p.x - A.x), d = U.dist(p.x, p.y, A.x, A.y), k = Math.min(1, dt * 4);
    if (A.la !== undefined && dt > 0) { A.av += (U.clamp(Math.atan2(Math.sin(a - A.la), Math.cos(a - A.la)) / dt, -3, 3) - A.av) * k; A.dv += (U.clamp((d - A.ld) / dt, -400, 400) - A.dv) * k; }
    A.la = a; A.ld = d;
  }
  function rest(e) { var r = e.ph ? K.rest2 : K.rest; e.m.act = 0; e.t1 = U.rand(r[0], r[1]); }
  function ai(e, dt) {
    var m = e.m, I = K.imp, L, n, i, q;
    e.vx = e.vy = 0;
    if (!A || A.e !== e || A.up < 1) return;
    if (m.act !== 4) m.rt -= dt;
    m.t -= dt;
    if (m.act === 3) return;
    if (m.act === 1) {
      e.aim = Math.max(0.01, m.t);
      if (m.t > 0) return;
      e.aim = 0; m.act = 2; m.t = 0;
    }
    if (m.act === 2) {
      while (m.q.length && m.t <= 0) { q = m.q.shift(); m.t += q.gap; go(q.c, q.ch, q.dir); }
      if (!m.q.length && !A.S.length) rest(e);
      return;
    }
    if (m.act === 4) {
      e.aim = Math.max(0.01, m.t);
      if (m.t > 0) return;
      e.aim = 0;
      A.W.push({ r: K.r0 - 8, hit: false, L: A.L }); A.L = null;
      if (e.ph && !m.r2) { m.r2 = 1; m.t = K.root.again; A.L = A.lv; Snd.play('titanTell'); }
      else { m.r2 = 0; m.act = 0; m.rt = K.root.every; e.t1 = e.ph ? K.restR2 : K.restR; }
      A.hv += 12; FX.shake(8); FX.ring(A.x, A.y, 40, 130, K.soil, 0.4, 8, true); FX.burst(A.x, A.y, 18, K.soil, 280, 0.6, 6);
      Snd.play('quake');
      return;
    }
    if ((e.t1 -= dt) > 0) return;
    L = near();
    if (!L.length) { e.t1 = 0.4; return; }
    if (m.rt <= 0 && (n = lanes()).n > 1 && (!K.root.see || n.t < K.root.tell)) {
      m.act = 4; m.t = K.root.tell;
      A.L = A.lv = n.L;
      Snd.play('titanTell');
      return;
    }
    m.act = 1; m.t = I.swell; m.n++; m.q = [];
    if (e.ph && m.n % 2) {
      var dir = Math.abs(A.av) < 0.08 ? (Math.random() < 0.5 ? 1 : -1) : (A.av > 0 ? -1 : 1), ch = [], c = L[0];
      for (i = 1; i < I.ring; i++) { c = A.C[(c.i + dir + 6) % 6]; if (c.st !== 2) break; ch.push(c); }
      m.q.push({ c: L[0], ch: ch, dir: dir, gap: 0 });
      n = 1;
    } else {
      n = Math.min(L.length, e.ph ? 3 : (m.n < 3 || m.n % 3 === 0 ? 1 : 2));
      for (i = 0; i < n; i++) m.q.push({ c: L[i], ch: null, dir: 1, gap: e.ph ? I.gap : 0 });
    }
    L[0].hot = true; if (!e.ph && n > 1) L[1].hot = true;
    for (i = 0; i < m.q.length; i++) trail(m.q[i].c, I.swell + i * m.q[i].gap + I.run);
    spores(e.ph ? K.sp.n2 : K.sp.n);
    Snd.play('hiveTell');
  }

  function hit(e, amount, x, y) {
    if (e.stc) {
      var c = e.stc, C = K.cap;
      amount = F.hyCap(e, amount * (c.hot ? C.hot : C.cold), c.hot ? C.vHot : C.v);
      if (amount > 0) { F.kGold = c.hot; c.fh = 1; c.qv -= c.hot ? 1.6 : 0.9; }
      return amount;
    }
    if (e !== B || !A || A.e !== e) return amount;
    A.hot = 1;
    if (e.openT > 0 && e.openK > 1) { A.hv -= 0.8; return amount; }
    if (!live()) return amount;
    if (Math.random() < 0.3) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, K.cream, 150);
    return amount * K.shield;
  }

  F.stG = G;
  function sprout() {
    var L = Game.enemies, N = Trophy.N.incub, i, e;
    for (i = 0; i < L.length; i++) {
      e = L[i];
      if (!e.dead || !e.elite || e.boss || e.stg || !(e.hp <= 0)) continue;
      e.stg = 1;
      if (Game.time < gNext) continue;
      gNext = Game.time + N.cd;
      for (var j = 0, n = 0; j < G.length; j++) if (!G[j].out) n++;
      if (n >= N.max) for (j = 0; j < G.length; j++) if (!G[j].out) { G[j].out = 1; break; }
      G.push({ x: e.x, y: e.y, g: 0, t: N.life, ph: Math.random() * 6.28, on: 0, out: 0, q: 0, qv: 6 });
      dust(e.x, e.y, 10, 12, 70, 0); Snd.play('krGrow');
    }
  }
  function incub(p, s, dt, N) {
    sprout();
    N = N.incub;
    var need = p.hp < p.st.maxHp - 1;
    for (var i = G.length - 1; i >= 0; i--) {
      var g = G[i];
      g.qv += (-g.q * 190 - g.qv * 10) * dt; g.q = U.clamp(g.q + g.qv * dt, -0.5, 0.5);
      if (g.out) { g.g -= dt * (g.out > 1 ? 5 : 2.6); if (g.g <= 0) G.splice(i, 1); continue; }
      g.g = Math.min(1, g.g + dt / 0.6); g.on += ((need ? 1 : 0) - g.on) * Math.min(1, dt * 7);
      if (need && g.g > 0.8 && U.dist2(g.x, g.y, p.x, p.y) < (N.r + p.r) * (N.r + p.r)) {
        var h = p.hp; p.heal(p.st.maxHp * N.heal); need = p.hp < p.st.maxHp - 1; g.out = 2; g.qv = 12;
        for (var j = 0; j < 16 && D.length < 340; j++) D.push({ x: g.x + U.rand(-16, 16), y: g.y + U.rand(-12, 12), h: 36, vx: U.rand(-190, 190), vy: U.rand(-190, 190), vh: 0, t: 1.1, T: 1.1, s: U.rand(5, 8), c: 0, ph: 0, to: 1 });
        dust(g.x, g.y, 34, 16, 90, 0); FX.ring(g.x, g.y, 14, N.r + 40, '#8fe04a', 0.4, 7, true); FX.text(p.x, p.y - 44, '+' + Math.round(p.hp - h), '#8dff9a', 20);
        Snd.play('pop'); Snd.play('heal');
      } else if ((g.t -= dt) <= 0) g.out = 1;
    }
  }

  var FC = ['#ffffff', '#ffd84a', '#ff9ecb', '#b59bff', '#ffb36b'], DC = ['#d8ff6a', '#ffd27d', '#fff1d6'];
  function path(ctx, fn, k) { for (var i = 0; i <= 16; i++) { fn(i / 16 * k); if (i) ctx.lineTo(O.x, O.y); else ctx.moveTo(O.x, O.y); } }
  function vein(ctx, fn, k, on, w) {
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); path(ctx, fn, k);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = '#2b2a16'; ctx.lineWidth = w * 2.1; ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = on > 0.5 ? '#f6ffd0' : K.cream; ctx.lineWidth = w; ctx.stroke();
    ctx.globalAlpha = 0.35 + 0.55 * on; ctx.strokeStyle = K.th; ctx.lineWidth = w * 0.45; ctx.stroke();
  }
  var DOT2 = [[0, -0.36, 0.17], [-0.45, -0.2, 0.13], [0.45, -0.22, 0.14], [-0.2, 0, 0.09], [0.25, -0.01, 0.1], [-0.74, 0.01, 0.07], [0.74, 0, 0.07]];
  function drawCap(ctx, x, y, r, g, q, hs, fh, ph, own) {
    if (g <= 0) return;
    var t = Game.time, k = (0.35 + 0.65 * g) * r, wx = k * (1 - q * 0.42) * (1 + hs * 0.2), wy = k * (1.05 + q * 0.5) * (1 + hs * 0.2), up = k * (0.42 + q * 0.3), by = y + k * 0.42, i, a, z;
    var ell = function (X, Y, a, b, s, e) { ctx.beginPath(); ctx.ellipse(X, Y, a, b, 0, s || 0, e === undefined ? TAU : e); };
    var ring = function (s, e) { ell(x, by - k * 0.08, k * 0.52, k * 0.25, s, e); ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = k * 0.24; ctx.stroke(); ctx.strokeStyle = '#97a3ab'; ctx.lineWidth = k * 0.12; ctx.stroke(); };
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.globalAlpha = 0.32; ctx.fillStyle = '#000'; ell(x, by + 2, k * 1.02, k * 0.44); ctx.fill();
    ctx.globalAlpha = 1; if (!own) ring(Math.PI, TAU);
    ctx.fillStyle = K.cream; ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - k * 0.33, by); ctx.quadraticCurveTo(x - k * 0.2, y, x - k * 0.27, y - up); ctx.lineTo(x + k * 0.27, y - up); ctx.quadraticCurveTo(x + k * 0.2, y, x + k * 0.33, by); ctx.quadraticCurveTo(x, by + k * 0.16, x - k * 0.33, by); ctx.fill(); ctx.stroke();
    if (!own) {
      ring(0, Math.PI);
      ctx.fillStyle = Math.sin(t * (hs > 0.2 ? 22 : 4) + ph) > 0 ? K.c : '#7a2a1c'; ell(x + k * 0.4, by + k * 0.08, k * 0.1, k * 0.1); ctx.fill();
    }
    y -= up;
    ctx.fillStyle = own ? '#f4f7dc' : '#e9dbf8'; ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 2.2; ell(x, y + wy * 0.1, wx * 0.99, wy * 0.42); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = own ? '#a9bd74' : '#a98bcb'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (i = 0; i < 9; i++) { a = 0.28 + i * 0.323; ctx.moveTo(x + Math.cos(a) * wx * 0.3, y + wy * (0.12 + Math.sin(a) * 0.14)); ctx.lineTo(x + Math.cos(a) * wx * 0.93, y + wy * (0.1 + Math.sin(a) * 0.39)); }
    ctx.stroke();
    ctx.fillStyle = fh > 0.4 ? '#ffffff' : own ? (hs > 0.5 ? '#a8ec62' : '#7ccf45') : (hs > 0.5 ? '#b47dff' : '#8a5bd0'); ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - wx, y + wy * 0.08); ctx.bezierCurveTo(x - wx * 0.98, y - wy * 1.02, x + wx * 0.98, y - wy * 1.02, x + wx, y + wy * 0.08); ctx.quadraticCurveTo(x, y + wy * 0.36, x - wx, y + wy * 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.beginPath(); ctx.ellipse(x - wx * 0.36, y - wy * 0.42, wx * 0.36, wy * 0.14, -0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = own ? '#ffffff' : hs > 0.3 ? '#fdffe0' : K.core;
    for (i = 0; i < 7; i++) { z = DOT2[i]; ell(x + wx * z[0], y + wy * z[1], k * z[2] * (1 + hs * 0.45), k * z[2] * 0.86 * (1 + hs * 0.45)); ctx.fill(); }
  }
  function glow(ctx, c, x, y, r, a) { ctx.globalAlpha = a; ctx.drawImage(GlowCache.get(c, 64), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
  function bar(ctx, e, y) {
    var w = 54; ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - w / 2, y, w, 5);
    ctx.fillStyle = e.def.trim; ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 5);
  }
  function drawWave(ctx) {
    var i, j, w, n, H = K.root, C = A.C, Ls = A.lv, k = A.ln, m = B && B.m, z;
    if (!Ls || k < 0.02) return;
    if (A.L && m) {
      z = U.lerp(80, K.ring - 26, U.clamp(1 - m.t / H.tell, 0, 1));
      var gr = ctx.createRadialGradient(A.x, A.y, 0, A.x, A.y, z);
      gr.addColorStop(0, 'rgba(255,74,50,.2)'); gr.addColorStop(0.86, 'rgba(255,74,50,.26)'); gr.addColorStop(1, 'rgba(255,74,50,0)');
      ctx.globalAlpha = k; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(A.x, A.y, z, 0, TAU); ctx.fill();
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (i = 0; i < 6; i++) if (Ls[i]) {
      ctx.beginPath(); path(ctx, function (u) { pt(C[i], u, O); }, 1); ctx.lineTo(A.x + C[i].ca * (K.ring - 60), A.y + C[i].sa * (K.ring - 60));
      for (n = 0; n < 5; n++) { ctx.globalAlpha = 0.09 * k; ctx.strokeStyle = n < 2 ? '#ffffff' : K.th; ctx.lineWidth = H.lane * 2 * (1.12 - n * 0.2); ctx.stroke(); }
    }
    for (j = 0; j < A.W.length; j++) {
      w = A.W[j];
      for (i = 0; i < 90; i++) {
        var a = A.a0 + (i + 0.5) / 90 * TAU, ca = Math.cos(a), sa = Math.sin(a), x = A.x + ca * w.r, y = A.y + sa * w.r, ok = false;
        for (n = 0; n < 6 && !ok; n++) if (w.L[n] && side(C[n], x, y, w.r) < lane(w.r) + 6) ok = true;
        if (ok) continue;
        ctx.lineCap = 'butt'; ctx.strokeStyle = K.c;
        for (n = 0; n < 3; n++) { ctx.globalAlpha = 0.16; ctx.lineWidth = 58 - n * 17; ctx.beginPath(); ctx.arc(A.x, A.y, w.r - 6, a - TAU / 180, a + TAU / 180 + 0.002); ctx.stroke(); }
        var h = 17 + 7 * Math.sin(i * 2.4 + Game.time * 9);
        ctx.globalAlpha = 1; ctx.fillStyle = i % 2 ? '#b98556' : '#dca873'; ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - sa * 9 - ca * 9, y + ca * 9 - sa * 9); ctx.lineTo(x + ca * h, y + sa * h); ctx.lineTo(x + sa * 9 - ca * 9, y - ca * 9 - sa * 9); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }
  function draw(ctx) {
    var i, q, c, t = Game.time;
    ctx.save();
    if (A) {
      var dead = A.end ? A.die * K.fin.sp : 0;
      if (!A.end) { var gr = ctx.createRadialGradient(A.x, A.y, 20, A.x, A.y, 190); gr.addColorStop(0, 'rgba(243,231,205,.5)'); gr.addColorStop(1, 'rgba(243,231,205,0)'); ctx.globalAlpha = A.up; ctx.fillStyle = gr; ctx.fillRect(A.x - 190, A.y - 190, 380, 380); }
      if (A.up > 0) for (i = 0; i < A.roots.length; i++) {
        q = A.roots[i];
        var g = U.clamp(A.up * (1 + q.d) - q.d, 0, 1), px = -Math.sin(q.a), py = Math.cos(q.a), ca = Math.cos(q.a), sa = Math.sin(q.a);
        if (g <= 0) continue;
        ctx.globalAlpha = 1; ctx.lineCap = 'round';
        if (q.lab) {
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a + HALF + q.r); ctx.scale(g, g);
          ctx.fillStyle = '#e9ecea'; ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, -13); ctx.lineTo(26, -15); ctx.lineTo(34, -2); ctx.lineTo(20, 14); ctx.lineTo(-30, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffb02e'; ctx.fillRect(-28, 3, 44, 4); ctx.fillStyle = '#59646e'; ctx.fillRect(-22, -9, 16, 7); ctx.restore();
          continue;
        }
        ctx.beginPath(); ctx.moveTo(q.x - px * 32 * g, q.y - py * 32 * g); ctx.quadraticCurveTo(q.x + ca * 22 * q.s * g, q.y + sa * 22 * q.s * g, q.x + px * 32 * g, q.y + py * 32 * g);
        ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 23 * g * q.s; ctx.stroke(); ctx.strokeStyle = q.f ? '#8a6547' : '#75543a'; ctx.lineWidth = 16 * g * q.s; ctx.stroke();
      }
      if (!A.end) drawWave(ctx);
      if (!A.end) for (i = 0; i < 6; i++) {
        c = A.C[i]; if (!c.ln || c.ln.t <= 0) continue;
        var u0 = runs(c), kl = Math.min(1, (c.ln.T - c.ln.t) / 0.15);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = K.c; ctx.beginPath();
        for (q = 0; q <= 10; q++) { pt(c, u0 + (1 - u0) * q / 10, O); if (q) ctx.lineTo(O.x, O.y); else ctx.moveTo(O.x, O.y); }
        for (q = 0; q < 4; q++) { ctx.globalAlpha = 0.15 * kl; ctx.lineWidth = K.imp.w * (1.1 - q * 0.24); ctx.stroke(); }
      }
      for (i = 0; i < 6; i++) {
        c = A.C[i];
        var n = A.C[(i + 1) % 6], on = c.hs > 0.05 ? c.hs : 0;
        if (A.end) on = 0;
        if (A.rg > 0 && c.th > 0.9 && n.th > 0.9 && c.st && n.st) vein(ctx, function (u) { ptR(c, n, u, O); }, A.rg, Math.min(c.hs, n.hs), 4.5);
        if (c.th > 0.02 && !(A.end && dead > c.D)) vein(ctx, function (u) { pt(c, A.end ? U.lerp(U.clamp(dead / c.D, 0, 1), 1, u) : u, O); }, A.end ? 1 : c.th, Math.max(on, A.lv && A.lv[i] ? A.ln * 0.8 : 0), 6);
      }
      for (i = 0; i < A.S.length + (A.bk ? 1 : 0); i++) {
        var s = A.S[i], k = s ? Math.min(1, s.t / s.T) : 1 - Math.min(1, A.bk.t / K.imp.back);
        for (q = 5; q >= 0; q--) {
          var u = U.clamp(k + (s ? -1 : 1) * q * 0.045, 0, 1);
          if (s) at(s, u, O); else pt(A.bk.c, u, O);
          ctx.globalAlpha = (1 - q / 6) * 0.8; ctx.fillStyle = q ? (s ? K.th : K.gold) : '#ffffff';
          if (!q) glow(ctx, s ? 'rgba(228,255,120,.95)' : 'rgba(255,205,100,.95)', O.x, O.y, 46 + 5 * Math.sin(t * 30), 1);
          ctx.beginPath(); ctx.arc(O.x, O.y, q ? 14 - q * 1.7 : 9, 0, TAU); ctx.fill();
        }
      }
      if (A.fl) for (i = 0; i < A.fl.length; i++) {
        q = A.fl[i];
        var fg = U.clamp((A.die - q.d) / 0.5, 0, 1) * U.clamp((K.fin.life - A.t) / 1.5, 0, 1);
        if (fg <= 0) continue;
        ctx.globalAlpha = 1; ctx.fillStyle = FC[q.c];
        for (var j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(q.x + Math.cos(q.a + j * 1.257) * 5 * q.s * fg, q.y + Math.sin(q.a + j * 1.257) * 5 * q.s * fg, 3.6 * q.s * fg, 0, TAU); ctx.fill(); }
        ctx.fillStyle = q.c === 1 ? '#c8702a' : '#ffcf3a'; ctx.beginPath(); ctx.arc(q.x, q.y, 2.8 * q.s * fg, 0, TAU); ctx.fill();
      }
      for (i = 0; i < 6; i++) { c = A.C[i]; drawCap(ctx, c.x, c.y, K.capR, c.g, c.q, c.hs, c.fh, c.ph); if (c.st === 2 && c.e && !c.e.dead) bar(ctx, c.e, c.y - K.capR * 1.75); }
    }
    for (i = 0; i < G.length; i++) {
      q = G[i];
      var ga = U.clamp(q.g, 0, 1) * (q.t < 4 ? 0.6 + 0.4 * Math.sin(q.t * 11) : 1), IR = Trophy.N.incub.r;
      if (!q.out) {
        ctx.fillStyle = K.core; ctx.globalAlpha = (0.05 + 0.1 * q.on) * ga; ctx.beginPath(); ctx.arc(q.x, q.y, IR, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#8fe04a'; ctx.lineWidth = 3; ctx.globalAlpha = (0.3 + 0.55 * q.on) * ga; ctx.stroke();
        if (q.on > 0.05) { var pr = 1 - (t * 0.8) % 1; ctx.strokeStyle = '#eaffc0'; ctx.globalAlpha = 0.7 * q.on * (1 - pr) * ga; ctx.beginPath(); ctx.arc(q.x, q.y, IR * pr, 0, TAU); ctx.stroke(); }
      }
      drawCap(ctx, q.x, q.y, 24, Math.max(0, q.g), q.q, q.on, 0, q.ph, true);
    }
    for (i = 0; i < D.length; i++) { q = D[i]; ctx.globalAlpha = Math.min(1, q.t / q.T * 1.6) * 0.9; ctx.fillStyle = DC[q.c]; ctx.beginPath(); ctx.arc(q.x, q.y - q.h * 0.5, q.s * 0.5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawE(ctx, e) {
    var z = e.state === 'sleep', t = Game.time, op = A && !z ? A.op : 0, sw = A && !z ? A.sw : 0, q = A && !z ? A.hq : 0, i, a, r = K.body / 1.16;
    var be = A && !z ? A.be : t * 0.35, pu = 1 + 0.07 * Math.sin(be * 6) + sw * 0.25 + q * 0.3;
    ctx.save(); ctx.translate(e.x, e.y); ctx.globalAlpha = z ? 0.75 : 1; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 8, r * 1.35, r * 1.15, 0, 0, TAU); ctx.fill();
    if (op > 0.02) glow(ctx, 'rgba(255,210,125,.75)', 0, 0, r * (1.5 + op), 1); else glow(ctx, 'rgba(200,255,58,.45)', 0, 0, r * (1.3 + 0.4 * sw), 1);
    ctx.fillStyle = '#e9ecea'; ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 3; ctx.beginPath();
    for (i = 0; i < 8; i++) { a = (i + 0.5) / 8 * TAU; ctx.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 4; for (i = 0; i < 8; i += 2) { a = i / 8 * TAU; ctx.beginPath(); ctx.arc(0, 0, r * 0.98, a - 0.16, a + 0.16); ctx.stroke(); }
    if (op > 0.02) glow(ctx, 'rgba(255,210,125,.6)', 0, 0, r * 0.95, Math.min(1, op * 1.5));
    ctx.fillStyle = op > 0.4 ? '#ffd257' : '#a7e62e'; ctx.strokeStyle = '#33401a'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (i = 0; i <= 14; i++) { a = i / 14 * TAU; var rr = r * 0.5 * pu * (1 + 0.08 * Math.sin(a * 3 + be * 3)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.12, r * 0.2 * pu, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(235,252,255,.85)'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(210,245,255,.18)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.74 * (1 + sw * 0.08), 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, -2.5, -1.7); ctx.stroke();
    ctx.lineCap = 'round';
    for (i = 0; i < 8; i++) {
      a = i / 8 * TAU + 0.2 + 0.05 * Math.sin(t * 1.3 + i); var o1 = U.clamp(op * 1.4 - (i % 3) * 0.13, 0, 1), r2 = U.lerp(0.42 - sw * 0.08, 1.5, o1), b = a + U.lerp(0.55, 0.12, o1) + 0.06 * Math.sin(t * 2 + i * 2);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); ctx.quadraticCurveTo(Math.cos(a + 0.1) * r * U.lerp(0.95, 1.35, o1), Math.sin(a + 0.1) * r * U.lerp(0.95, 1.35, o1), Math.cos(b) * r * r2, Math.sin(b) * r * r2);
      ctx.strokeStyle = '#3a2f22'; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = e.flash > 0 ? '#ffffff' : K.cream; ctx.lineWidth = 7.5; ctx.stroke();
    }
    if (e.openT > 0 && e.openK > 1) { ctx.globalAlpha = 0.9; ctx.strokeStyle = K.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r * 1.75, -HALF, -HALF + TAU * e.openT / K.win); ctx.stroke(); }
    if (z) { ctx.globalAlpha = 0.7; ctx.fillStyle = '#e8d5bd'; ctx.font = '700 16px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('z z', 0, -r - 16); }
    ctx.restore();
  }

  var X = F.V, P = null, mixc = function (a, b, k) { return X.mix(a, b, k); };
  function myc(root) { return function (t, up) { var c = mixc('#c9b48c', '#fbf3df', 0.5 + 0.5 * up); return root > t ? mixc(c, '#9a7cc4', (1 - t / root) * 0.7) : c; }; }
  function fingG(top) {
    var T = X.tri();
    if (!top) {
      X.tube(T, [[-10, -12, 0], [-1, 6, 0], [11, 22, 1], [17, 40, 0], [15, 57, 0]], [15, 13, 10.5, 8.8, 7.6], 7, myc(0.6));
      X.tube(T, [[4, 8, 8], [16, 14, 15], [24, 6, 20], [30, -6, 21]], [6, 5, 3.6, 1.5], 5, myc(0));
      X.tube(T, [[13, 34, -5], [22, 42, -11], [25, 52, -13]], [4, 3, 0.8], 5, myc(0));
    } else {
      X.tube(T, [[0, -4, 0], [-2, 14, 0], [-10, 32, 1], [-23, 47, 0], [-37, 55, -1], [-48, 53, -1]], [7.9, 7.2, 6.2, 5, 3.4, 0.8], 7, myc(0));
      X.tube(T, [[-6, 24, 4], [0, 36, 9], [-4, 46, 12]], [3.6, 2.6, 0.7], 5, myc(0));
    }
    return T.geo();
  }
  function footG() {
    var T = X.tri();
    X.tube(T, [[36, 22, 0], [50, 20, 1], [62, 10, -1], [78, 3, 1], [98, 0.5, 0]], [12, 12, 10, 6.5, 2.2], 7, myc(0.45));
    X.tube(T, [[52, 14, 6], [66, 6, 15], [84, 1, 20]], [6, 4.6, 1.2], 5, myc(0));
    X.tube(T, [[50, 14, -6], [62, 6, -16], [76, 1, -24]], [6, 4.2, 1.2], 5, myc(0));
    return T.geo();
  }
  function shard(T, a0, a1, h) {
    var n = h.length - 1, i, k, R0 = 70, lean = 0.3, th = 6, rad = Math.PI / 180, B = [0, 9, 15];
    var at = function (j, y, inn) { var a = (a0 + (a1 - a0) * j / n) * rad, r = R0 + y * lean - (inn ? th : 0); return [Math.cos(a) * r, y + 6, Math.sin(a) * r]; };
    for (i = 0; i < n; i++) {
      var y0 = h[i], y1 = h[i + 1];
      for (k = 0; k < 3; k++) {
        var b0 = B[k], c = k === 0 ? '#59646e' : (k === 1 ? '#ffb02e' : (i % 2 ? '#e9ecea' : '#f7f9f8')), t0 = k < 2 ? Math.min(B[k + 1], y0) : y0, t1 = k < 2 ? Math.min(B[k + 1], y1) : y1;
        if (t0 <= b0 && t1 <= b0) continue;
        T.q(at(i, b0), at(i, Math.max(b0, t0)), at(i + 1, Math.max(b0, t1)), at(i + 1, b0), c);
      }
      T.q(at(i, 0, 1), at(i + 1, 0, 1), at(i + 1, y1, 1), at(i, y0, 1), i % 2 ? '#b9c3c9' : '#c9d2d7');
      T.q(at(i, y0), at(i, y0, 1), at(i + 1, y1, 1), at(i + 1, y1), '#4a535b');
    }
    T.q(at(0, 0), at(0, 0, 1), at(0, h[0], 1), at(0, h[0]), '#4a535b');
    T.q(at(n, 0, 1), at(n, 0), at(n, h[n]), at(n, h[n], 1), '#4a535b');
  }
  function padM() {
    var M = Models, B3 = M.B, Tr = M.T, i, a, T = X.tri(), m = M.build(function (raw) {
      var k = X.kit(raw);
      k.cy(8, 72, 66, 8, '#2b2d30', 0, 4, 0); k.cy(8, 65, 57, 12, '#e9ecea', 0, 14, 0); k.cy(8, 50, 46, 5, '#aab4bb', 0, 22, 0);
      k.cy(12, 40, 37, 9, '#3a4249', 0, 26, 0); k.cy(12, 33, 33, 3, '#59646e', 0, 31, 0);
      k.g(Tr(38, 1.7, 4, 28), K.core, 0, 27, 0, HALF);
      k(B3(38, 5, 34), '#c9d2d7', 0, 9, 74, 0.32); for (i = -1; i <= 1; i++) k(B3(6, 1.2, 30), i ? '#2b2d30' : '#ffb02e', i * 12, 12.4, 74, 0.32);
      for (i = 0; i < 8; i++) { a = (i + 0.5) / 8 * TAU; k(B3(10, 2.4, 3.4), i % 2 ? '#59646e' : '#ffb02e', Math.cos(a) * 57, 20.6, Math.sin(a) * 57, 0, -a, 0); k.g(B3(3, 2, 3), i % 3 ? '#8ff0ff' : '#ffb02e', Math.cos(a + 0.2) * 52, 22, Math.sin(a + 0.2) * 52, 0, -a, 0); }
    });
    shard(T, 232, 308, [34, 58, 70, 60, 74, 66, 40]); shard(T, 182, 224, [22, 44, 52, 30]); shard(T, 318, 360, [30, 50, 38, 20]); shard(T, 20, 56, [16, 26, 14]); shard(T, 126, 162, [12, 20, 28, 16]);
    m.geo = join([m.geo, T.geo()]);
    return m;
  }
  function join(list) {
    var L = list.filter(function (g) { return !!g; }).map(function (g) { var q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); return q; });
    return L.length > 1 ? THREE.mergeGeometries(L) : L[0];
  }
  function tiny(T, x, y, z, s, lx, lz) {
    var i, n = 7, tx = x + lx * s * 7, tz = z + lz * s * 7, ty = y + 11 * s;
    X.tube(T, [[x, y, z], [x + lx * s * 3, y + 6 * s, z + lz * s * 3], [tx, ty, tz]], [2.6 * s, 2 * s, 1.7 * s], 5, myc(0));
    for (i = 0; i < n; i++) { var a = i / n * TAU, b = (i + 1) / n * TAU, r = 6.4 * s, p = [tx + Math.cos(a) * r, ty - s, tz + Math.sin(a) * r], q = [tx + Math.cos(b) * r, ty - s, tz + Math.sin(b) * r], m = [tx + Math.cos(a) * r * 0.62, ty + 3.4 * s, tz + Math.sin(a) * r * 0.62], v = [tx + Math.cos(b) * r * 0.62, ty + 3.4 * s, tz + Math.sin(b) * r * 0.62];
      T.q(p, m, v, q, '#8a5bd0'); T.t(m, [tx, ty + 5 * s, tz], v, i % 3 ? '#a57ae6' : '#d2ff4a'); T.t(p, q, [tx, ty - 1.6 * s, tz], '#e6d6f7'); }
  }
  function tinyG() {
    var T = X.tri(), L = [[-52, 60, -62, 1.5, -0.5, -0.4], [-40, 70, -70, 1.05, 0.3, -0.5], [34, 74, -72, 1.35, 0.5, -0.3], [48, 60, -66, 0.9, 0.8, 0], [-80, 36, -20, 1.25, -0.9, 0.2], [82, 40, -24, 1.3, 0.9, 0], [76, 24, 34, 1.1, 0.8, 0.5], [-74, 24, 42, 1.15, -0.8, 0.6], [30, 22, 54, 0.85, 0.3, 0.8], [-34, 22, 52, 0.95, -0.4, 0.8]], i;
    for (i = 0; i < L.length; i++) tiny(T, L[i][0], L[i][1], L[i][2], L[i][3], L[i][4], L[i][5]);
    return T.geo();
  }
  function glassG(top) {
    var L = top ? [[33.5, 0], [31.5, 14], [25, 28], [14, 37], [0, 40]] : [[21, 0], [30, 7], [34, 22], [34.4, 40], [33.5, 48]];
    return new THREE.LatheGeometry(L.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 20);
  }
  function capM(top) {
    var M = Models, i, a;
    return M.build(function (raw) {
      var k = X.kit(raw);
      if (top) { k(M.T(34, 2.6, 5, 20), '#59646e', 0, 1, 0, HALF); k(M.T(32.6, 1.2, 4, 20), '#ffb02e', 0, 5, 0, HALF); k.cy(8, 10, 7, 6, '#3a4249', 0, 41, 0); k.cy(6, 5, 5, 5, '#ffb02e', 0, 46, 0); k.seg(1.3, 0.7, 4, '#d9dfe3', 0, 46, 0, 7, 66, -3); k.g(M.S(2, 6, 4), '#ff5a3a', 7, 67, -3); k.seg(1.6, 1.6, 5, '#ffb02e', -7, 42, 2, -20, 26, 8); }
      for (i = 0; !top && i < 6; i++) { a = i / 6 * TAU; k(M.B(2.6, 46, 3.4), '#8b969e', Math.cos(a) * 34, 26, Math.sin(a) * 34, 0, -a, 0); }
      if (!top) { k(M.T(35, 2.4, 5, 20), '#aab4bb', 0, 47, 0, HALF); k(M.T(24, 3, 5, 18), '#59646e', 0, 3, 0, HALF); }
    });
  }
  function collarM() {
    var M = Models, i, a;
    return M.build(function (raw) {
      var k = X.kit(raw);
      k.cy(10, 21, 19, 5, '#24282b', 0, 2.5, 0); k(M.T(16.5, 3.6, 6, 14), '#59646e', 0, 8, 0, HALF, 0, 0, 1, 1, 1.25); k(M.T(16.6, 1.3, 4, 14), '#ffb02e', 0, 12.4, 0, HALF);
      for (i = 0; i < 4; i++) { a = i * HALF + 0.78; k(M.B(6, 6, 5), '#aab4bb', Math.cos(a) * 19, 8, Math.sin(a) * 19, 0, -a, 0); }
      k(M.B(13, 12, 8), '#e9ecea', 4, 9, 21); k(M.B(9, 3, 1.4), '#2b2d30', 4, 11.6, 25.2); k.seg(0.8, 0.5, 4, '#d9dfe3', 9, 14, 20, 13, 31, 19);
      k.g(M.B(4, 2.4, 1), '#ffffff', 4, 7, 25.4); k.g(M.S(1.9, 6, 4), '#ffffff', 13, 32, 19);
      k.seg(1.8, 1.8, 5, '#2b2d30', -14, 6, 12, -30, 1, 22); k.seg(1.8, 1.2, 5, '#2b2d30', -30, 1, 22, -44, 0, 18);
    });
  }
  function stalkG() {
    var T = X.tri(), i, n = 11;
    X.tube(T, [[0, -6, 0], [0, 4, 0], [1.2, 14, 0.6], [0.6, 24, 0], [0, 36, 0]], [17, 14.5, 11, 9.6, 10.5], 9, myc(0.3));
    for (i = 0; i < n; i++) { var a = i / n * TAU, b = (i + 1) / n * TAU, d = i % 2 ? 4 : 0, e = i % 2 ? 0 : 4; T.q([Math.cos(a) * 10, 27, Math.sin(a) * 10], [Math.cos(b) * 10, 27, Math.sin(b) * 10], [Math.cos(b) * 18, 19 - e, Math.sin(b) * 18], [Math.cos(a) * 18, 19 - d, Math.sin(a) * 18], i % 2 ? '#fbf3df' : '#e9dcbd'); }
    return T.geo();
  }
  var PAL = ['#a97cf0', '#8a5bd0', '#6b40b4', '#e6d6f7', '#c9aef0'], DOT = ['#d8ff5a', '#c2f53a'];
  function domeM(pal, dot) {
    var pr = [[0, 24], [9, 23], [18, 19], [25, 12], [29.5, 4], [30, -1], [27, -4.5]], n = 14, i, j, T = X.tri(), G = X.tri();
    for (j = 0; j < pr.length - 1; j++) for (i = 0; i < n; i++) {
      var a = i / n * TAU, b = (i + 1) / n * TAU, p = pr[j], q = pr[j + 1], c = j > 4 ? pal[3] : (i + j) % 3 ? pal[Math.min(2, j >> 1)] : mixc(pal[Math.min(2, j >> 1)], '#ffffff', 0.09);
      T.q([Math.cos(a) * p[0], p[1], Math.sin(a) * p[0]], [Math.cos(b) * p[0], p[1], Math.sin(b) * p[0]], [Math.cos(b) * q[0], q[1], Math.sin(b) * q[0]], [Math.cos(a) * q[0], q[1], Math.sin(a) * q[0]], c);
      if (j === 5) T.t([Math.cos(a) * 27, -4.5, Math.sin(a) * 27], [Math.cos(b) * 27, -4.5, Math.sin(b) * 27], [0, -1, 0], i % 2 ? pal[3] : pal[4]);
    }
    var D3 = [[0.2, 0.2, 5.4], [1.1, 0.62, 4.4], [2.3, 0.55, 3.4], [3.3, 0.66, 4.8], [4.4, 0.5, 3.8], [5.3, 0.68, 4.2], [0.5, 0.86, 3], [1.8, 0.88, 3.4], [2.9, 0.9, 2.8], [3.9, 0.87, 3.2], [5, 0.92, 2.9], [5.9, 0.88, 2.6]];
    D3.forEach(function (d) {
      var rr = d[1] * 30, y = 0, k;
      for (k = 0; k < pr.length - 1; k++) if (rr >= pr[k][0] && rr <= pr[k + 1][0]) { y = pr[k][1] + (pr[k + 1][1] - pr[k][1]) * (rr - pr[k][0]) / (pr[k + 1][0] - pr[k][0] || 1); break; }
      var N = new THREE.Vector3(Math.cos(d[0]) * d[1], 1.15 - d[1] * 0.62, Math.sin(d[0]) * d[1]).normalize(), U1 = new THREE.Vector3(-N.z, 0, N.x).normalize(), V1 = new THREE.Vector3().crossVectors(U1, N), c0 = [Math.cos(d[0]) * rr + N.x * 2, y + N.y * 2, Math.sin(d[0]) * rr + N.z * 2], z;
      for (z = 0; z < 7; z++) { var f = function (w) { var c1 = Math.cos(w) * d[2], s1 = Math.sin(w) * d[2]; return [c0[0] - N.x * 1.7 + U1.x * c1 + V1.x * s1, c0[1] - N.y * 1.7 + U1.y * c1 + V1.y * s1, c0[2] - N.z * 1.7 + U1.z * c1 + V1.z * s1]; }; G.t(c0, f((z + 1) / 7 * TAU), f(z / 7 * TAU), z % 2 ? dot[0] : dot[1]); }
    });
    return { geo: T.geo(), glow: G.geo() };
  }
  function labM(v) {
    var M = Models, B3 = M.B, T = X.tri(), m = M.build(function (raw) {
      var k = X.kit(raw), i;
      if (!v) {
        k(B3(26, 74, 12), '#e9ecea', -21, 30, 0, 0, 0, 0.05); k(B3(22, 52, 12), '#f7f9f8', 6, 19, 0, 0, 0, -0.04); k(B3(18, 32, 12), '#dfe4e6', 27, 9, 1, 0.05, 0, -0.16);
        k(B3(72, 8, 13.4), '#ffb02e', 2, 6, 0); k(B3(74, 6, 15), '#59646e', 2, -4, 0); k(B3(16, 18, 13), '#2b3a44', -21, 46, 0, 0, 0, 0.05); k.g(B3(12, 14, 13.6), '#7fd6ea', -21, 46, 0, 0, 0, 0.05);
        k(B3(20, 3, 13), '#59646e', 6, 34, 0); k(B3(3, 24, 13.2), '#aab4bb', -7, 20, 0); k.seg(1.6, 1.6, 5, '#ffb02e', 34, 20, 0, 40, 36, 3); k.seg(1.4, 1, 4, '#3a4249', -30, 66, 0, -38, 84, -4);
        for (i = 0; i < 3; i++) k(B3(4, 4, 13.6), '#59646e', 0 + i * 6, 26, 0);
      } else {
        k(B3(66, 34, 30), '#e9ecea', 0, 14, 0, 0.1, 0, 0.17); k(B3(67, 7, 31), '#ffb02e', 0, 20, 0, 0.1, 0, 0.17); k(B3(30, 20, 31.4), '#2b3a44', -12, 8, 0, 0.1, 0, 0.17); k.g(B3(24, 5, 32), '#8ff0a0', -12, 12, 0, 0.1, 0, 0.17);
        k(B3(8, 40, 34), '#59646e', 32, 20, 0, 0.1, 0, 0.17); k.cy(8, 9, 9, 16, '#aab4bb', 10, 36, -2, 0, 0, 0.17); k(B3(30, 3, 26), '#f7f9f8', 40, 2, 16, 0.2, 0.5, -0.1);
        k.seg(2, 1.4, 5, '#3a4249', -34, 14, 6, -46, 2, 14);
      }
    });
    if (!v) { X.tube(T, [[-40, -8, 9], [-33, 16, 9], [-24, 40, 8], [-12, 56, 7], [2, 48, 8]], [6, 5, 4, 3, 1], 5, myc(0)); X.tube(T, [[30, -8, 9], [22, 12, 9], [12, 28, 8], [10, 42, 7]], [5.5, 4.4, 3, 0.8], 5, myc(0)); tiny(T, -30, 62, 2, 1.2, -0.5, 0.4); tiny(T, 8, 44, 3, 0.95, 0.4, 0.5); }
    else { X.tube(T, [[-38, -8, 16], [-22, 18, 17], [0, 32, 13], [20, 30, 15]], [6, 5, 4, 1], 5, myc(0)); tiny(T, 2, 34, 6, 1.35, 0.1, 0.6); tiny(T, -14, 28, 9, 0.95, -0.4, 0.5); }
    m.geo = join([m.geo, T.geo()]);
    return m;
  }
  function tuftG() {
    var T = X.tri(), f = function (t, up) { return up > 0.4 ? '#ffffff' : (up > -0.3 ? '#cfcfcf' : '#8f8f8f'); };
    X.tube(T, [[-11, -8, 0], [-8, 13, 1], [2, 27, 0], [17, 31, -1]], [8.5, 7.2, 4.6, 0.7], 5, f);
    X.tube(T, [[-6, -8, 6], [0, 8, 9], [11, 14, 10]], [5, 4, 0.6], 4, f);
    return T.geo();
  }
  function bloomG(stem) {
    var T = X.tri(), i;
    if (stem) { T.t([-0.7, 0, 0], [0.7, 0, 0], [0, 15, 0], '#5f9a3c'); T.t([0, 0, -0.7], [0, 15, 0], [0, 0, 0.7], '#6fb046'); T.t([0, 4, 0], [7, 7, 2], [3, 3, 3], '#7cc552'); T.t([0, 3, 0], [-6, 6, -2], [-3, 2, 2], '#6fb046');
      for (i = 0; i < 6; i++) T.t([0, 18.6, 0], [Math.cos((i + 1) * 1.0472) * 2.6, 17, Math.sin((i + 1) * 1.0472) * 2.6], [Math.cos(i * 1.0472) * 2.6, 17, Math.sin(i * 1.0472) * 2.6], '#ffd23e'); return T.geo(); }
    for (i = 0; i < 5; i++) { var a = i * 1.2566, u = function (d, r, y) { return [Math.cos(a + d) * r, y, Math.sin(a + d) * r]; }; T.q(u(0, 1.4, 15.6), u(-0.5, 6.4, 17.4), u(0, 9.6, 16.4), u(0.5, 6.4, 17.4), i % 2 ? '#ffffff' : '#ececec'); }
    return T.geo();
  }

  var PM = function (o) { o.transparent = true; o.depthWrite = false; o.blending = THREE.CustomBlending; o.blendSrc = THREE.OneFactor; o.blendDst = THREE.OneMinusSrcAlphaFactor; return new THREE.ShaderMaterial(o); };
  var OUT = '  #include <colorspace_fragment>\n';
  function col3(h) { var c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); }
  function ribbon() {
    var N = [], i, j, k, q = 0, I = [], RB = { main: [], side: [], ring: [], n: 0 };
    var add = function (np) { var o = { i: q, np: np }, z; for (z = 0; z < np - 1; z++) { var b = q + z * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } q += np * 2; return o; };
    for (i = 0; i < 6; i++) RB.main.push(add(26));
    for (i = 0; i < 6; i++) RB.ring.push(add(18));
    for (i = 0; i < 6; i++) { k = []; for (j = 0; j < 6; j++) k.push(add(6)); RB.side.push(k); }
    var g = new THREE.BufferGeometry();
    RB.p = new THREE.BufferAttribute(new Float32Array(q * 3), 3); RB.a = new THREE.BufferAttribute(new Float32Array(q * 4), 4); RB.g = new THREE.BufferAttribute(new Float32Array(q * 2), 2);
    RB.p.setUsage(THREE.DynamicDrawUsage); RB.a.setUsage(THREE.DynamicDrawUsage); RB.g.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', RB.p); g.setAttribute('aR', RB.a); g.setAttribute('aG', RB.g); g.setIndex(I);
    RB.u = { uT: { value: 0 }, uD: { value: 0 }, uC: { value: col3(K.cream) }, uL: { value: col3(K.core) }, uW: { value: col3('#fbffd8') }, uO: { value: col3('#241f12') } };
    var m = PM({ uniforms: RB.u, side: THREE.DoubleSide,
      vertexShader: 'attribute vec4 aR;\nattribute vec2 aG;\nvarying vec4 vR;\nvarying vec2 vG;\nvoid main() { vR = aR; vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT; uniform float uD; uniform vec3 uC; uniform vec3 uL; uniform vec3 uW; uniform vec3 uO;', 'varying vec4 vR; varying vec2 vG;', 'void main() {',
        '  float d = abs(vR.y) * vR.z, g = clamp(vG.x, 0.0, 1.0);',
        '  float rc = vR.w * (1.0 + 0.16 * sin(vR.x * 0.23 + vR.w * 9.0) + 0.1 * sin(vR.x * 0.51)) * (1.0 + 0.35 * g);',
        '  float bead = smoothstep(0.86, 1.0, sin(vR.x * 0.05 - uT * 2.6)) * 0.75;',
        '  float core = 1.0 - smoothstep(rc - 0.9, rc + 0.5, d), rim = (1.0 - smoothstep(rc + 1.2, rc + 3.4, d)) * 0.62;',
        '  float hal = pow(max(0.0, 1.0 - d / vR.z), 2.0) * (0.10 + 0.16 * uD + 0.62 * g);',
        '  vec3 cc = mix(uC, uW, clamp(g + bead, 0.0, 1.0)); cc = mix(cc, uL, (0.22 + 0.3 * uD) * (1.0 - g) * (1.0 - smoothstep(0.0, rc, d)));',
        '  cc *= mix(0.72, 1.0, 1.0 - smoothstep(rc * 0.3, rc, d));',
        '  gl_FragColor = vec4(cc, 1.0);', OUT, '  vec3 C = gl_FragColor.rgb;', '  gl_FragColor = vec4(uL, 1.0);', OUT, '  vec3 H = gl_FragColor.rgb;', '  gl_FragColor = vec4(uO, 1.0);', OUT, '  vec3 R = gl_FragColor.rgb;',
        '  vec3 c = H * hal; float a = hal * 0.45;', '  c = c * (1.0 - rim) + R * rim; a = a * (1.0 - rim) + rim;', '  c = c * (1.0 - core) + C * core; a = a * (1.0 - core) + core;',
        '  gl_FragColor = vec4(c, a) * vG.y;', '}'].join('\n') });
    RB.mesh = new THREE.Mesh(g, m); RB.mesh.frustumCulled = false; RB.mesh.renderOrder = 4.6;
    return RB;
  }
  function field() {
    var u = { uT: { value: 0 }, uK: { value: 0 }, uA: { value: 0 }, uN: { value: 0 }, uW: { value: new THREE.Vector2(-999, -999) }, uA0: { value: 0 }, uP: { value: [] }, uC: { value: col3(K.c) }, uL: { value: col3('#f4ffc8') }, uR: { value: K.ring } }, i;
    for (i = 0; i < 6; i++) u.uP.value.push(new THREE.Vector3(0, 320, 0));
    var g = new THREE.PlaneGeometry(2, 2).rotateX(-HALF);
    var m = PM({ uniforms: u,
      vertexShader: 'varying vec2 vP;\nvoid main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT; uniform float uK; uniform float uA; uniform float uN; uniform vec2 uW; uniform float uA0; uniform vec3 uP[6]; uniform vec3 uC; uniform vec3 uL; uniform float uR;', 'varying vec2 vP;', 'void main() {',
        '  float d = length(vP) * uR; if (d > uR - 6.0 || d < 40.0) discard;',
        '  float an = atan(vP.y, vP.x) - uA0, st = 1.04719755, id = floor(an / st + 0.5), da = an - id * st;',
        '  vec3 L = uP[int(mod(id + 12.0, 6.0))];',
        '  float u = clamp((d - ' + K.r0.toFixed(1) + ') / (L.y - ' + (K.r0 + K.r1).toFixed(1) + '), 0.0, 1.0), s = sin(u * 3.14159265);',
        '  float w = s * ' + K.wig.toFixed(1) + ' * (sin(u * 5.1 + uT * 0.9 + L.x) + 0.4 * sin(u * 11.3 - uT * 1.7 + L.x * 2.0));',
        '  float off = abs(d * sin(da) - w), hw = min(' + K.root.lane.toFixed(1) + ', max(26.0, d * ' + K.root.da.toFixed(2) + ')) + 6.0;',
        '  float ln = L.z * (1.0 - smoothstep(hw - 9.0, hw + 3.0, off));',
        '  float edge = L.z * exp(-pow((off - hw + 4.0) / 5.0, 2.0));',
        '  float fr = mix(50.0, uR - 14.0, uK), front = 1.0 - smoothstep(fr - 46.0, fr, d), rimF = exp(-pow((d - fr + 20.0) / 16.0, 2.0)) * step(uK, 0.995);',
        '  float vn = sin(an * 34.0 + 2.4 * sin(d * 0.045 + an * 5.0) + 1.2 * sin(d * 0.11)); vn = smoothstep(0.72, 1.0, vn) * (0.6 + 0.4 * sin(d * 0.09 - uT * 9.0));',
        '  float out1 = 1.0 - smoothstep(uR - 60.0, uR - 10.0, d), ahead = step(uW.x, d) * step(uW.y, d);',
        '  float red = (1.0 - ln) * front * ahead * out1 * uA * (0.20 + 0.34 * vn + 0.5 * rimF);',
        '  float lit = ln * uN * out1 * (0.17 + 0.05 * sin(uT * 7.0 - d * 0.05)) + edge * uN * out1 * 0.6;',
        '  gl_FragColor = vec4(uC, 1.0);', OUT, '  vec3 C = gl_FragColor.rgb;', '  gl_FragColor = vec4(uL, 1.0);', OUT, '  vec3 H = gl_FragColor.rgb;',
        '  gl_FragColor = vec4(C * red + H * lit, red + lit * 0.7);', '}'].join('\n') });
    var o = { mesh: new THREE.Mesh(g, m), u: u }; o.mesh.frustumCulled = false; o.mesh.renderOrder = 4.4;
    return o;
  }
  function motes() {
    var n = 340, g = new THREE.BufferGeometry(), o = { p: new THREE.BufferAttribute(new Float32Array(n * 3), 3), c: new THREE.BufferAttribute(new Float32Array(n * 4), 4), s: new THREE.BufferAttribute(new Float32Array(n), 1), u: { uS: { value: 600 } } };
    o.p.setUsage(THREE.DynamicDrawUsage); o.c.setUsage(THREE.DynamicDrawUsage); o.s.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', o.p); g.setAttribute('aC', o.c); g.setAttribute('aS', o.s);
    var m = PM({ uniforms: o.u,
      vertexShader: 'attribute vec4 aC; attribute float aS; uniform float uS; varying vec4 vC;\nvoid main() { vC = aC; vec4 q = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = aS * uS / -q.z; }',
      fragmentShader: ['varying vec4 vC;', 'void main() {', '  float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;', '  float h = pow(1.0 - d, 2.0), k = 1.0 - smoothstep(0.24, 0.42, d);',
        '  gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), k * 0.65), 1.0);', OUT, '  float a = clamp(h * 0.55 + k, 0.0, 1.0) * vC.a;', '  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (0.25 + 0.6 * k));', '}'].join('\n') });
    o.mesh = new THREE.Points(g, m); o.mesh.frustumCulled = false; o.mesh.renderOrder = 6.2;
    return o;
  }
  function coreMat() {
    var u = { uT: { value: 0 }, uH: { value: 0 }, uB: { value: 1 }, uA: { value: col3('#5fae12') }, uC: { value: col3('#c8ff3a') }, uG: { value: col3('#f39a1c') }, uE: { value: col3('#ffe07a') } };
    var m = new THREE.ShaderMaterial({ uniforms: u,
      vertexShader: ['uniform float uT; varying vec3 vN; varying vec3 vQ;', 'void main() {', '  vec3 p = position; float w = sin(p.x * 3.1 + uT * 1.7) * 0.07 + sin(p.y * 4.3 - uT * 2.1) * 0.06 + sin(p.z * 3.7 + uT * 1.3) * 0.07;',
        '  vQ = p; p *= 1.0 + w; mat4 mv = modelViewMatrix * instanceMatrix; vN = normalize(mat3(mv) * normal); gl_Position = projectionMatrix * mv * vec4(p, 1.0); }'].join('\n'),
      fragmentShader: ['uniform float uT; uniform float uH; uniform float uB; uniform vec3 uA; uniform vec3 uC; uniform vec3 uG; uniform vec3 uE; varying vec3 vN; varying vec3 vQ;', 'void main() {',
        '  float f = clamp(vN.z, 0.0, 1.0), v = sin(vQ.x * 6.0 + uT) + sin(vQ.y * 7.0 - uT * 1.4) + sin(vQ.z * 6.5 + uT * 0.8);',
        '  float s = smoothstep(0.35, 1.5, v); vec3 a = mix(uA, uG, uH), b = mix(uC, uE, uH);',
        '  vec3 c = mix(a, b, clamp(f * 0.55 + s * 0.6, 0.0, 1.0)); c = mix(c, vec3(1.0, 1.0, 0.86), pow(f, 5.0) * 0.55 + s * 0.25);',
        '  gl_FragColor = vec4(c * uB, 1.0);', OUT, '}'].join('\n') });
    m.u = u; return m;
  }
  function glassMat() {
    return PM({ uniforms: { uC: { value: col3('#dcf6ff') } }, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vN; varying vec3 vV;\nvoid main() { mat4 mv = modelViewMatrix * instanceMatrix; vec4 q = mv * vec4(position, 1.0); vN = normalize(mat3(mv) * normal); vV = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
      fragmentShader: ['uniform vec3 uC; varying vec3 vN; varying vec3 vV;', 'void main() {', '  vec3 n = normalize(vN); float f = 1.0 - abs(dot(n, normalize(vV)));',
        '  float a = 0.05 + 0.6 * pow(f, 2.4) + 0.75 * smoothstep(0.955, 0.985, dot(n, normalize(vec3(-0.55, 0.5, 0.62))));', '  gl_FragColor = vec4(uC, 1.0);', OUT, '  gl_FragColor = vec4(gl_FragColor.rgb * a, a * 0.6);', '}'].join('\n') });
  }

  function batches(V, add) {
    var B3 = View3D.Batch, m, i;
    P = X.stb = { fing: [], lab: [], labG: [] };
    var mk = function (geo, mat, n, sh) { var b = add(new B3(geo, mat, n, true)); b.mesh.castShadow = sh !== false; b.mesh.renderOrder = 2; return b; };
    var gl = function (geo, n, w) { var b = add(new B3(geo, V.matGlow, n, true, w)); b.mesh.renderOrder = 2; return b; };
    m = padM(); P.pad = mk(m.geo, V.matLit, 1); P.padG = gl(m.glow, 1, P.pad); P.tiny = mk(tinyG(), V.matLit, 1);
    P.fing = [mk(fingG(0), V.matLit, 8), mk(fingG(1), V.matLit, 8)]; P.foot = mk(footG(), V.matLit, 6);
    m = capM(0); P.rib = mk(m.geo, V.matLit, 1); m = capM(1); P.lid = mk(m.geo, V.matLit, 1); P.lidG = gl(m.glow, 1, P.lid);
    P.cmat = coreMat(); P.core = add(new B3(new THREE.IcosahedronGeometry(1, 3), P.cmat, 1, false)); P.core.mesh.renderOrder = 2;
    var gm = glassMat(); P.glass = [add(new B3(glassG(0), gm, 1, false)), add(new B3(glassG(1), gm, 1, false))]; P.glass[0].mesh.renderOrder = P.glass[1].mesh.renderOrder = 2.6;
    m = collarM(); P.col = mk(m.geo, V.matLit, 6); P.colG = gl(m.glow, 6, P.col); P.stalk = mk(stalkG(), V.matLit, 9);
    m = domeM(PAL, DOT); P.dome = mk(m.geo, V.matLit, 6); P.domeG = gl(m.glow, 6, P.dome);
    m = domeM(['#a4e85c', '#7ccf45', '#57a83a', '#f4f7dc', '#d8eab0'], ['#ffffff', '#f3ffe0']); P.dome2 = mk(m.geo, V.matLit, 3); P.dome2G = gl(m.glow, 3, P.dome2);
    P.root = [mk(X.tpRoot(0), V.matLit, 40), mk(X.tpRoot(1), V.matLit, 40)];
    for (i = 0; i < 2; i++) { m = labM(i); P.lab.push(mk(m.geo, V.matLit, 9)); P.labG.push(gl(m.glow, 9, P.lab[i])); }
    P.tuft = mk(tuftG(), V.matLit, 420); P.petal = mk(bloomG(0), X.matLeaf, 150, false); P.stem = mk(bloomG(1), X.matLeaf, 150, false);
    var own = function (o, mesh) { mesh.visible = false; o.n = 0; o.mesh = mesh; o.begin = function () { o.n = 0; }; o.end = function () { mesh.visible = o.n > 0; }; return add(o); };
    P.orb = add(new B3(new THREE.SphereGeometry(1, 10, 8), V.matFlat, 24, true)); P.orb.mesh.renderOrder = 2;
    P.rb = ribbon(); own(P.rb, P.rb.mesh); P.fd = field(); own(P.fd, P.fd.mesh); P.mt = motes(); own(P.mt, P.mt.mesh);
  }
  var oldB = X.batches;
  X.batches = function (V, add) { oldB.call(this, V, add); batches(V, add); };

  var MA = new THREE.Matrix4(), MB = new THREE.Matrix4(), MC = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler(), P1 = new THREE.Vector3(), S1 = new THREE.Vector3(), LG = [], VS = [], PX = [], PY = [];
  function mat(M, x, y, z, rx, ry, rz, sx, sy, sz) { E1.set(rx, ry, rz, 'YXZ'); Q1.setFromEuler(E1); P1.set(x, y, z); S1.set(sx, sy, sz); return M.compose(P1, Q1, S1); }
  function ease(k) { k = U.clamp(k, 0, 1); return 1 - (1 - k) * (1 - k); }
  var FA = [28, 352, 310, 270, 230, 188, 152];
  function fing(i, x, y, z, o, w, s) {
    var a = FA[i] / 360 * TAU;
    mat(MA, x + Math.cos(a) * 45 * s, y + 27 * s, z + Math.sin(a) * 45 * s, 0, -a, -(o * 0.7 + w), s, s, s);
    mat(MB, 15, 57, 0, 0, 0, -(o * 1.15 + w * 1.7), 1, 1, 1).premultiply(MA);
  }
  function mush(D3, G3, x, y, s, g, q, sw, fl, ph, lit, col) {
    var t = Game.time, k = ease(g), h = 36 * s * (0.2 + 0.8 * k) * (1 + q * 0.45), w = s * (0.22 + 0.78 * k) * (1 + 0.28 * sw + 0.035 * sw * Math.sin(t * 27)), W = X.stW || (X.stW = Models.color('#ffffff')), i, b = 1 + 1.3 * fl;
    P.stalk.tint(P.stalk.putM(mat(MA, x, 0, y, 0, ph, 0, s * (0.35 + 0.65 * k) * (1 - q * 0.25), h / 36, s * (0.35 + 0.65 * k) * (1 - q * 0.25))), W, b);
    i = D3.putM(mat(MA, x, h, y, Math.cos(t * 1.1 + ph) * 0.05, ph, Math.sin(t * 1.3 + ph) * 0.06 + q * 0.12, w * (1 - q * 0.4), w * (1 + q * 0.6), w * (1 - q * 0.4)));
    D3.tint(i, W, b * (1 + 0.28 * sw)); G3.tint(i, col, lit);
    return h;
  }
  function vine(o, n, L, w0, w1, hw) {
    var R = P.rb, p = R.p.array, a = R.a.array, g = R.g.array, i, j, q = o.i;
    for (i = 0; i < o.np; i++) {
      var k = Math.min(i, n - 1), i0 = Math.max(0, k - 1), i1 = Math.min(n - 1, k + 1), dx = PX[i1] - PX[i0], dy = PY[i1] - PY[i0], l = Math.sqrt(dx * dx + dy * dy) || 1, w = w0 + (w1 - w0) * k / (n - 1);
      for (j = -1; j <= 1; j += 2, q++) {
        p[q * 3] = PX[k] - dy / l * hw * j; p[q * 3 + 1] = 2.2; p[q * 3 + 2] = PY[k] + dx / l * hw * j;
        a[q * 4] = L * k / (n - 1); a[q * 4 + 1] = j; a[q * 4 + 2] = hw; a[q * 4 + 3] = w * (1 + 0.7 * LG[k]);
        g[q * 2] = LG[k]; g[q * 2 + 1] = VS[k];
      }
    }
    R.n = 1;
  }
  function hide(o) { var g = P.rb.g.array, p = P.rb.p.array, i; for (i = o.i; i < o.i + o.np * 2; i++) { g[i * 2 + 1] = 0; p[i * 3] = A.x; p[i * 3 + 1] = -9; p[i * 3 + 2] = A.y; } }
  function seen(x, y, dead) { return A.end ? U.clamp((U.dist(x, y, A.x, A.y) - dead) / 50, 0, 1) : 1; }
  function threads(V, dead) {
    var i, j, k, c, n, s, u, o, L, low = Save.data.set.low, t = Game.time;
    for (i = 0; i < 6; i++) {
      c = A.C[i]; o = P.rb.main[i]; n = o.np;
      var th = ease(c.th), base = Math.max(c.hs * 0.3, A.lv && A.lv[i] ? A.ln * 0.5 : 0), bs = [];
      for (j = 0; j < A.S.length; j++) { s = A.S[j]; if (!s.f && s.c === c) bs.push(s.t / s.T); }
      if (A.bk && A.bk.c === c) bs.push(1 - A.bk.t / K.imp.back);
      if (th < 0.02) { hide(o); for (j = 0; j < 6; j++) hide(P.rb.side[i][j]); continue; }
      L = c.D - K.r0 - K.r1;
      for (k = 0; k < n; k++) {
        u = k / (n - 1) * th; pt(c, u, O); PX[k] = O.x; PY[k] = O.y; LG[k] = base; VS[k] = seen(O.x, O.y, dead);
        for (j = 0; j < bs.length; j++) { var d = u - bs[j]; LG[k] = Math.max(LG[k], Math.exp(-d * d * (d > 0 ? 420 : 60))); }
      }
      vine(o, n, L * th, 6.6, 4.2, 24);
      for (j = 0; j < 6; j++) {
        var q = P.rb.side[i][j], u0 = 0.1 + 0.145 * j, g = low ? 0 : ease((th - u0) * 5), sg = j % 2 ? 1 : -1, a, l1;
        if (g < 0.03) { hide(q); continue; }
        pt(c, u0 + 0.02, O); var x1 = O.x, y1 = O.y; pt(c, u0, O);
        a = Math.atan2(y1 - O.y, x1 - O.x) + sg * (0.75 + 0.25 * Math.sin(c.ph + j * 2.1)); l1 = (34 + 22 * Math.sin(c.ph * 3 + j * 1.7)) * g;
        var li = 0; for (k = 0; k < bs.length; k++) li = Math.max(li, Math.exp(-Math.pow((u0 - bs[k]) * 9, 2)));
        for (k = 0; k < 6; k++) { var v = k / 5, sd = Math.sin(v * 3.4 + t * 0.8 + j * 1.9) * 7 * v; PX[k] = O.x + Math.cos(a + sg * v * 0.5) * l1 * v - Math.sin(a) * sd; PY[k] = O.y + Math.sin(a + sg * v * 0.5) * l1 * v + Math.cos(a) * sd; LG[k] = li * (1 - v * 0.6); VS[k] = seen(PX[k], PY[k], dead) * (1 - v * 0.35); }
        vine(q, 6, l1, 2.7, 0.7, 9);
      }
    }
    for (i = 0; i < 6; i++) {
      c = A.C[i]; n = A.C[(i + 1) % 6]; o = P.rb.ring[i];
      if (A.rg < 0.02 || c.th < 0.9 || n.th < 0.9 || !c.st || !n.st) { hide(o); continue; }
      bs = [];
      for (j = 0; j < A.S.length; j++) { s = A.S[j]; if (s.f === c && s.c === n && s.dir > 0) bs.push(s.t / s.T); else if (s.f === n && s.c === c && s.dir < 0) bs.push(1 - s.t / s.T); }
      for (k = 0; k < o.np; k++) {
        u = k / (o.np - 1) * ease(A.rg); ptR(c, n, u, O); PX[k] = O.x; PY[k] = O.y; LG[k] = Math.min(c.hs, n.hs) * 0.35; VS[k] = seen(O.x, O.y, dead);
        for (j = 0; j < bs.length; j++) { d = u - bs[j]; LG[k] = Math.max(LG[k], Math.exp(-d * d * 90)); }
      }
      vine(o, o.np, 300 * A.rg, 4.6, 4.6, 18);
    }
    P.rb.p.needsUpdate = P.rb.a.needsUpdate = P.rb.g.needsUpdate = true;
    P.rb.u.uT.value = t; P.rb.u.uD.value = V.dark || 0;
  }
  function spark(V, s, gold) {
    var W = V.markCol('#ffffff'), c = V.markCol(gold ? K.gold : K.core), dk = V.markCol(gold ? '#7a4a10' : '#3f6a08'), k = s ? Math.min(1, s.t / s.T) : 1 - Math.min(1, A.bk.t / K.imp.back), i, q, u, z = 1 + 0.12 * Math.sin(Game.time * 31);
    for (i = 6; i >= 0; i--) {
      u = k + (s ? -1 : 1) * i * 0.035; if (u < 0 || u > 1) continue;
      if (s) at(s, u, O); else pt(A.bk.c, u, O);
      var r = i ? 11 - i * 1.3 : 13 * z;
      if (!i) { q = V.rings.put(O.x, 2.9, O.y, 0, 40 * z, 1, 40 * z); V.rings.disc(q, dk, 0, 1.3, 0.75, 1); q = V.rings.put(O.x, 3, O.y, 0, 31 * z, 1, 31 * z); V.rings.disc(q, c, 0, 0.9, 1, 1); q = V.glows.put(O.x, 3.2, O.y, 0, 92, 1, 92); V.glows.disc(q, c, 0, 1.7, 1, 0.75); V.halo(O.x, 17, O.y, 28, W, 0.9); }
      q = P.orb.put(O.x, r * 0.75, O.y, 0, r, r, r); P.orb.tint(q, i > 1 ? c : W, 1.15);
    }
  }
  function claws(V, w) {
    var L = w.cl, i, q, g, r, k = Save.data.set.low ? 2 : 1;
    if (!L) {
      L = w.cl = [];
      for (r = 84; r < K.ring - 30; r += 25) {
        var n = Math.floor(TAU * r / 33);
        for (i = 0; i < n; i++) {
          var a = (i + (r % 50 ? 0.5 : 0)) / n * TAU + Math.random() * 0.4 * TAU / n, x = A.x + Math.cos(a) * r, y = A.y + Math.sin(a) * r, ok = true, j;
          for (j = 0; j < 6 && ok; j++) if (w.L[j] && side(A.C[j], x, y, r) < lane(r) + 9) ok = false;
          if (ok) L.push({ x: x, y: y, r: r, a: a + U.rand(-0.35, 0.35), s: U.rand(0.8, 1.25) });
        }
      }
    }
    if (!w.col) w.col = X.tpHex(A.x, A.y);
    for (i = 0; i < L.length; i += k) {
      q = L[i]; g = (w.r - q.r + 26) / 26;
      if (g <= 0 || g > 4.4) continue;
      g = g < 1 ? ease(g) * 1.12 : 1.12 * (1 - Math.pow((g - 1) / 3.4, 1.6));
      if (g <= 0.02) continue;
      r = P.tuft.putR(q.x, -(1 - g) * 34 * q.s, q.y, 0, -q.a, -0.35 * (1 - g), q.s * (0.85 + 0.25 * g)); P.tuft.tint(r, w.col, 1);
    }
  }
  function heart(V, x, y, z, up, op, sw, q, be, hot, th) {
    var t = Game.time, W = V.markCol('#ffffff'), y0 = -(1 - ease(up)) * 150, i, b = 1 + 0.18 * hot, k, pu = 0.5 + 0.5 * Math.sin(be * 6), g = V.markCol(op > 0.4 ? K.gold : K.core), lit = z ? 0.45 : 0.9 + 0.5 * sw + 0.3 * op;
    k = P.pad.put(x, y0, y, 0, 1, 1, 1); P.pad.tint(k, W, b); P.padG.tint(k, W, lit);
    P.tiny.tint(P.tiny.put(x, y0, y, 0, 1, 1, 1), W, b);
    P.rib.tint(P.rib.put(x, y0 + 31, y, 0, 1, 1, 1), W, b);
    mat(MC, x - 10 * op, y0 + 79 + 44 * ease(op) + 1.5 * sw * Math.sin(t * 30), y - 26 * op, -0.5 * op, 0, 0.32 * op + 0.02 * Math.sin(t * 2), 1, 1, 1);
    P.lid.tint(P.lid.putM(MC), W, b); P.lidG.tint(0, W, lit); P.glass[1].putM(MC); P.glass[0].put(x, y0 + 31, y, 0, 1, 1, 1);
    for (i = 0; i < 7; i++) {
      var o = ease(op * 1.45 - (i * 3 % 7) * 0.065);
      fing(i, x, y0, y, o * (1 + 0.06 * Math.sin(t * 3 + i * 1.3)), 0.028 * Math.sin(t * 1.4 + i * 0.9) + 0.11 * sw + q * 0.14, 1);
      P.fing[0].tint(P.fing[0].putM(MA), W, b); P.fing[1].tint(P.fing[1].putM(MB), W, b);
    }
    if (th) for (i = 0; i < 6; i++) { k = (0.42 + 0.58 * ease(A.C[i].th)) * ease(A.up * 1.4); if (k > 0.02) P.foot.tint(P.foot.putM(mat(MA, x, y0, y, 0, -A.C[i].a, 0, 0.55 + 0.45 * k, k, 0.5 + 0.5 * k)), W, b); }
    var r = 21 * (1 + (z ? 0.03 : 0.07) * pu + 0.24 * sw + 0.34 * op + q * 0.35);
    P.core.putM(mat(MA, x, y0 + 60 + 12 * op, y, 0, t * 0.5, 0, r, r * 1.12, r));
    var c = P.cmat.u; c.uT.value = t * (1 + sw); c.uH.value = op; c.uB.value = z ? 0.5 : 1 + 0.35 * sw + 0.12 * op + 0.22 * hot;
    if (up > 0.5) { V.halo(x, y0 + 62, y, 50 + 26 * sw + 34 * op + 6 * pu, g, z ? 0.12 : 0.3 + 0.25 * sw + 0.1 * op); }
  }
  var LOW = { f_grass: 1, f_flower: 1, f_fern: 1, f_pebble: 1, f_twig: 1, f_leaf: 1, f_hoar: 1, f_clod: 1, f_paw: 1, f_sprout: 1, f_dot: 1, f_gfern: 1, f_cup: 1, f_fan: 1, f_cone: 1, f_slab: 1 };
  function weed(q, d, x, y) {
    if (d < 106) return true;
    if (!A || d > K.ring - 20) return false;
    if (!LOW[q.k]) return true;
    for (var i = 0; i < 6; i++) { var c = A.C[i]; if (U.dist2(q.x, q.y, c.x, c.y) < 3000 || (d < c.D && Math.abs((q.x - x) * c.sa - (q.y - y) * c.ca) < 24 && (q.x - x) * c.ca + (q.y - y) * c.sa > 0)) return true; }
    return false;
  }
  function mow(V, x, y, key) {
    var L = V.decoList, i, j, n, N, q;
    if (L) for (i = 0; i < L.length; i++) {
      N = L[i].near;
      if (L[i].stK === key || !N || !N.length) continue;
      L[i].stK = key;
      for (j = n = 0; j < N.length; j++) { q = N[j]; if (q.k.indexOf('f_trunk') && weed(q, U.dist(q.x, q.y, x, y), x, y)) continue; N[n++] = q; }
      if (n < N.length) { N.length = n; X.nSrc = null; }
    }
  }
  function sync(V) {
    var t = Game.time, i, j, q, c, W, dead, e = B && !B.dead ? B : null, m;
    if (!P) return;
    W = V.markCol('#ffffff');
    if (D.length) {
      var pa = P.mt.p.array, ca = P.mt.c.array, sa = P.mt.s.array, C3 = [V.markCol(DC[0]), V.markCol(DC[1]), V.markCol(DC[2])];
      for (i = 0; i < D.length; i++) { q = D[i]; c = C3[q.c]; pa[i * 3] = q.x; pa[i * 3 + 1] = q.h; pa[i * 3 + 2] = q.y; ca[i * 4] = c.r; ca[i * 4 + 1] = c.g; ca[i * 4 + 2] = c.b; ca[i * 4 + 3] = Math.min(1, q.t / q.T * 1.7) * (0.75 + 0.25 * Math.sin(t * 9 + q.ph)); sa[i] = q.s * 2.7; }
      P.mt.p.needsUpdate = P.mt.c.needsUpdate = P.mt.s.needsUpdate = true; P.mt.n = 1; P.mt.mesh.geometry.setDrawRange(0, D.length);
      P.mt.u.uS.value = V.renderer.domElement.height * 0.5 / Math.tan(V.camera.fov * Math.PI / 360);
    }
    for (i = 0; i < G.length; i++) {
      q = G[i]; var gk = ease(Math.max(0, q.g)), R = Trophy.N.incub.r, bl = q.t < 4 ? 0.6 + 0.4 * Math.sin(q.t * 11) : 1;
      mush(P.dome2, P.dome2G, q.x, q.y, 0.95, q.g, q.q, q.on * 0.5, q.out > 1 ? 1 - q.g : 0, q.ph, 0.7 + 0.8 * q.on, W);
      c = V.markCol('#8fe04a');
      if (!q.out) { j = V.rings.put(q.x, 1.9, q.y, 0, R * gk, 1, R * gk); V.rings.disc(j, c, 0.055, 1.1, 0.12 + 0.24 * q.on, (0.35 + 0.6 * q.on) * gk * bl); }
      if (!q.out && q.on > 0.05) { var pr = 1 - (t * 0.8) % 1; j = V.rings.put(q.x, 2, q.y, 0, R * pr, 1, R * pr); V.rings.disc(j, V.markCol('#eaffc0'), 0.06, 0, 0, 0.8 * q.on * (1 - pr) * bl); }
      V.halo(q.x, 42, q.y, 46 + 30 * q.on, c, (0.1 + 0.35 * q.on + 0.2 * (V.dark || 0)) * gk * bl);
    }
    if (e && (!A || A.e !== e)) mow(V, e.x, e.y, 'z' + Math.round(e.x) + ':' + Math.round(e.y));
    else if (A && !A.end) mow(V, A.x, A.y, A);
    if (e && (!A || A.e !== e)) heart(V, e.x, e.y, true, 1, 0, 0, 0, t * 0.35, e.flash > 0 ? 1 : 0, false);
    if (!A) return;
    m = A.e.m || {}; dead = A.end ? A.die * K.fin.sp : -99;
    for (i = 0; i < A.roots.length; i++) {
      var r = A.roots[i], g = ease(A.up * (1 + r.d) - r.d);
      if (g <= 0) continue;
      if (!r.col) r.col = X.tpHex(r.x, r.y);
      if (r.lab) { j = (r.lab - 1) % 2; q = P.lab[j].putR(r.x, -(1 - g) * 110, r.y, r.r * 0.3, -(r.a + HALF) + r.r * 0.6, r.r * 0.3, 0.98 + 0.12 * r.r); P.lab[j].tint(q, W, 1); P.labG[j].tint(q, W, 0.7 + 0.3 * Math.sin(t * 2 + i * 1.7)); }
      q = P.root[r.f].putR(r.x + (r.lab ? Math.cos(r.a) * 20 : 0), -(1 - g) * 120 * r.s, r.y + (r.lab ? Math.sin(r.a) * 20 : 0), 0, -(r.a + HALF) + r.r * 0.5, r.r * 0.25, r.s * (r.lab ? 0.8 : 1)); P.root[r.f].tint(q, r.col, 1);
    }
    c = V.markCol(K.cream);
    if (!A.end) { q = V.decals.put(A.x, 0.9, A.y, 0, 190 * A.up, 1, 190 * A.up); V.decals.disc(q, c, 0, 1.5, 0.5, 0.8); }
    threads(V, dead);
    if (!A.end) for (i = 0; i < 6; i++) {
      q = A.C[i]; if (!q.ln || q.ln.t <= 0) continue;
      var u0 = runs(q), r0 = u0 ? K.r0 + (q.D - K.r1 - K.r0) * u0 : K.body, kl = 1 - q.ln.t / q.ln.T;
      j = V.lines.line(q.x, q.y, A.x + q.ca * r0, A.y + q.sa * r0, K.imp.w * 1.5, 1.6); V.lines.strip(j, V.markCol(K.c), q.D - r0, -60, 1, (0.45 + 0.4 * kl) * Math.min(1, (q.ln.T - q.ln.t) / 0.15));
    }
    var u = P.fd.u, w = A.W[0];
    if (!A.end && (A.ln > 0.03 || w)) {
      P.fd.n = 1; P.fd.mesh.position.set(A.x, 2, A.y); P.fd.mesh.scale.set(K.ring, 1, K.ring);
      u.uT.value = t; u.uA0.value = A.a0; u.uK.value = A.L ? U.clamp(1 - m.t / K.root.tell, 0, 1) : 1; u.uA.value = A.L ? Math.min(1, u.uK.value * 4) : (w ? 1 : 0); u.uN.value = A.ln;
      u.uW.value.set(w ? w.r - 10 : -999, A.W[1] ? A.W[1].r - 10 : -999);
      for (i = 0; i < 6; i++) u.uP.value[i].set(A.C[i].ph, A.C[i].D, A.lv && A.lv[i] ? 1 : 0);
    }
    for (i = 0; i < A.W.length; i++) claws(V, A.W[i]);
    for (i = 0; i < 6; i++) {
      c = A.C[i]; g = ease(A.up * 1.5 - 0.12 * (i % 3));
      if (g <= 0) continue;
      var bl = c.st !== 2 ? 0.25 : (Math.sin(t * (c.hs > 0.15 ? 24 : 3.2) + c.ph) > 0 ? 1.6 : 0.4);
      q = P.col.put(c.x, -(1 - g) * 26, c.y, 0, 1, 1, 1); P.col.tint(q, W, 1); P.colG.tint(q, V.markCol(c.hs > 0.15 ? '#ff4a32' : (c.st === 2 ? '#8dff5a' : '#ffb02e')), bl);
      q = V.decals.put(c.x, 0.9, c.y, 0, 62 * g, 1, 62 * g); V.decals.disc(q, V.markCol(K.cream), 0, 1.4, 0.5, A.end ? 0.8 * seen(c.x, c.y, dead) : 0.8);
      if (c.g <= 0.01) continue;
      var h = mush(P.dome, P.domeG, c.x, c.y, 1.16, c.g, c.q, c.hs, c.fh, c.ph, 0.95 + 0.55 * c.hs * (0.6 + 0.4 * Math.sin(t * 24)), W);
      V.halo(c.x, h + 16, c.y, (44 + 44 * c.hs) * c.g, V.markCol(c.hs > 0.3 ? '#eaff9a' : '#b48cff'), (0.1 + 0.18 * (V.dark || 0) + 0.45 * c.hs) * c.g);
    }
    for (i = 0; i < A.S.length; i++) spark(V, A.S[i], false);
    if (A.bk) spark(V, null, true);
    heart(V, A.x, A.y, false, A.hu, A.op, A.sw, A.hq, A.be, Math.max(A.hot, A.e.flash > 0 ? 0.6 : 0), true);
    if (!A.end && A.e.openT > 0 && A.e.openK > 1) {
      var gd = V.markCol(K.gold), R0 = 104, p2 = (t * 0.9) % 1, fr = U.clamp(A.e.openT / K.win, 0, 1), nn = Math.ceil(30 * fr);
      q = V.rings.put(A.x, 2.6, A.y, 0, R0 + 5, 1, R0 + 5); V.rings.disc(q, gd, 8 / R0, 0, 0, 0.95);
      q = V.rings.put(A.x, 2.6, A.y, 0, R0 + 60 * (1 - p2), 1, R0 + 60 * (1 - p2)); V.rings.disc(q, gd, 0.05, 0, 0, 0.7 * p2);
      for (j = 0; j < nn; j++) { var b0 = -HALF + j / 30 * TAU, b1 = b0 + TAU / 30; q = V.lines.line(A.x + Math.cos(b0) * (R0 + 15), A.y + Math.sin(b0) * (R0 + 15), A.x + Math.cos(b1) * (R0 + 15), A.y + Math.sin(b1) * (R0 + 15), 9, 2.8); V.lines.strip(q, V.markCol('#fff1b0'), 24, 0, 0, 0.95); }
    }
    if (A.fl) {
      var FL = [0, 1, 2, 3, 4].map(function (n) { return V.markCol(FC[n]); }), wn = X.stW;
      if (dead < K.ring) { q = V.rings.put(A.x, 2.2, A.y, 0, dead + 20, 1, dead + 20); V.rings.disc(q, V.markCol('#fff6d8'), 34 / (dead + 20), 0, 0, 0.5 * (1 - dead / K.ring)); }
      for (i = 0; i < A.fl.length; i++) {
        q = A.fl[i]; g = (A.die - q.d) / 0.55;
        if (g <= 0) continue;
        g = (g < 1 ? 1 - Math.pow(1 - g, 3) * Math.cos(g * 7) : 1) * U.clamp((K.fin.life - A.t) / 1.4, 0, 1) * q.s * 1.35;
        if (g <= 0.02) continue;
        j = 0.07 * Math.sin(t * 1.6 + q.a * 3);
        P.stem.putR(q.x, 0, q.y, j, q.a, j, g); P.petal.tint(P.petal.putR(q.x, 0, q.y, j, q.a, j, g), FL[q.c], 1);
      }
    }
  }
  function main() {
    var L = [], Gl = [], m, i, a, M0 = new THREE.Matrix4(), k = 1 / 70;
    var put = function (g, arr, M) { g = g.clone(); g.applyMatrix4(M); arr.push(g); };
    var I = new THREE.Matrix4(); m = padM(); put(m.geo, L, I); put(m.glow, Gl, I); put(tinyG(), L, I);
    m = capM(0); put(m.geo, L, mat(M0, 0, 31, 0, 0, 0, 0, 1, 1, 1)); m = capM(1); mat(M0, -4, 90, -6, -0.12, 0, 0.12, 1, 1, 1); put(m.geo, L, M0); put(m.glow, Gl, M0);
    m = Models.build(function (raw) { raw(new THREE.IcosahedronGeometry(23, 1), '#a6e82a', 0, 62, 0, 0, 0.4, 0, 1, 1.1, 1, 'glow'); raw(new THREE.IcosahedronGeometry(9, 1), '#f4ffc0', 4, 70, 15, 0, 0, 0, 1, 1, 1, 'glow'); });
    put(m.glow, Gl, I);
    var f0 = fingG(0), f1 = fingG(1), fo = footG();
    for (i = 0; i < 7; i++) { fing(i, 0, 0, 0, 0.3, 0, 1); put(f0, L, MA); put(f1, L, MB); }
    for (i = 0; i < 6; i++) put(fo, L, mat(M0, 0, 0, 0, 0, -(i + 0.25) / 6 * TAU, 0, 1, 1, 1));
    var co = collarM(), st = stalkG(), d = domeM(PAL, DOT);
    [[-84, 72, 0.98], [58, 92, 0.8]].forEach(function (q) { mat(M0, q[0], 0, q[1], 0, 0, 0, q[2], q[2], q[2]); put(co.geo, L, M0); put(co.glow, Gl, M0); put(st, L, M0); mat(M0, q[0], 36 * q[2], q[1], 0.12, 0, 0, q[2] * 1.1, q[2] * 1.1, q[2] * 1.1); put(d.geo, L, M0); put(d.glow, Gl, M0); });
    var S = new THREE.Matrix4().makeScale(k, k, k);
    L = join(L); L.applyMatrix4(S); Gl = join(Gl); Gl.applyMatrix4(S);
    return { main: { geo: L, glow: Gl }, fit: 1.7, thumb: null };
  }

  F.reg('strain', {
    slot: 5, floor: 62, K: K,
    def: {
      shape: 6, hpMul: 0.48, dmgMul: 1.4, speed: 0, r: 50, tier: 1, body: '#efe6cf', trim: '#d2ff4a', phases: [0.5],
      ru: { n: 'ШТАММ', d: 'Живое сердце лаборатории и шесть грибов вокруг. По нитям от него бежит импульс: куда добежит, там хлопнут споры. Пока цел хоть один гриб, сердце держит урон (x0.35). Разбей гриб, пока импульс бежит к нему, - сердце раскроется (урон x1.6). Волна корней не задевает того, кто стоит на нити' },
      en: { n: 'STRAIN', d: 'The living heart of the lab and six mushrooms around it. A pulse runs along the threads: where it arrives, spores burst. While any mushroom stands, the heart shrugs off damage (x0.35). Break a mushroom while the pulse runs to it and the heart opens (damage x1.6). The root wave spares anyone standing on a thread' },
      tr: { n: 'SUŞ', d: 'Laboratuvarın canlı kalbi ve çevresinde altı mantar. İplikler boyunca bir darbe koşar: vardığı yerde sporlar patlar. Tek mantar bile ayaktaysa kalp hasarı tutar (x0.35). Darbe ona koşarken mantarı kır, kalp açılır (hasar x1.6). Kök dalgası ipliğin üstünde durana dokunmaz' },
      de: { n: 'STAMM', d: 'Das lebende Herz des Labors und sechs Pilze ringsum. Über die Fäden läuft ein Impuls: Wo er ankommt, platzen Sporen. Solange ein Pilz steht, hält das Herz Schaden ab (x0.35). Zerstöre einen Pilz, während der Impuls zu ihm läuft, und das Herz öffnet sich (Schaden x1.6). Die Wurzelwelle verschont, wer auf einem Faden steht' },
      es: { n: 'CEPA', d: 'El corazón vivo del laboratorio y seis setas a su alrededor. Un impulso corre por los hilos: donde llega, estallan esporas. Mientras quede una seta, el corazón aguanta el daño (x0.35). Rompe una seta mientras el impulso corre hacia ella y el corazón se abre (daño x1.6). La ola de raíces no toca a quien está sobre un hilo' },
      pt: { n: 'CEPA', d: 'O coração vivo do laboratório e seis cogumelos em volta. Um impulso corre pelos fios: onde chega, estouram esporos. Enquanto houver um cogumelo, o coração segura o dano (x0.35). Quebre um cogumelo enquanto o impulso corre até ele e o coração se abre (dano x1.6). A onda de raízes não atinge quem está sobre um fio' },
      ai: ai, onPhase: function (e) { e.t1 = 0.7; e.m.rt = Math.max(e.m.rt, 3); }, onReset: reset
    },
    foes: { stcap: { hp: 100, speed: 0, dmg: 0, r: 27, coins: 0, xp: 4, body: '#8a5bd0', trim: '#d2ff4a', from: 1e9, w: 0, pylon: true, heavy: true, hyl: true, ru: 'Шляпка', en: 'Cap' } },
    tr: {
      ic: '❀', N: { incub: { max: 2, life: 20, r: 85, heal: 0.1, cd: 15 } }, step: incub,
      st: function (N) { N = N.incub; return [['heal', N.heal * 100], ['t', N.life, 'capT'], ['n', N.max, 'caps'], ['cd', N.cd]]; },
      ru: { n: 'ИНКУБАТОР', d: 'На месте убитой элиты растёт гриб. Рядом с машиной он лопается и сразу её чинит' },
      en: { n: 'INCUBATOR', d: 'A mushroom grows where an elite enemy dies. When the car gets close, it bursts and repairs the car at once' },
      tr: { n: 'KULUÇKA', d: 'Ölen elit düşmanın yerinde mantar biter. Makine yaklaşınca patlar ve onu hemen onarır' },
      de: { n: 'INKUBATOR', d: 'Wo ein Elitegegner stirbt, wächst ein Pilz. Kommt die Maschine nah heran, platzt er und repariert sie sofort' },
      es: { n: 'INCUBADORA', d: 'Donde muere un enemigo de élite crece una seta. Cuando la máquina se acerca, revienta y la repara al instante' },
      pt: { n: 'INCUBADORA', d: 'Onde morre um inimigo de elite cresce um cogumelo. Quando a máquina chega perto, ele estoura e a conserta na hora' }
    },
    clean: clean, tick: tick, lair: lair, hit: hit, draw: draw, drawE: drawE, main: main, sync: sync,
    fx: function (V, e, c, g) { g.visible = false; },
    solid: function () { return !!A && A.st < 2; },
    near: function (N) { if (A && A.st < 2) for (var i = 0; i < A.segs.length; i++) N.push(A.segs[i]); }
  });
})();
