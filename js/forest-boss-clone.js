(function () {
  var F = Forest, TAU = Math.PI * 2, HALF = Math.PI / 2;

  var K = {
    c: '#ff4a32', gold: '#ffd27d', pr: '#5fd8ff', blue: '#2f8fe8', pale: '#e8f6ff', cu: '#d08a4c',
    ring: 460, near: 120, jump: 290, pad: 80, n: 40, w: 66, grow: 0.9, fall: 1.3, print: 1.6,
    size: 2.2, open: 1.6, win: 3.5,
    col: { R: 250, r: 24, hit: 12 },
    mv: { sp: 170, sp2: 195, near: 230 },
    gun: { first: 1.2, every: 1.7, every2: 1.35, k: 0.8, pw: 0.75, cap: 0.2, cpw: 0.35, sp: 300, gap: 0.11 },
    mir: { first: 8, every: 14, tell: 1.4, time: 6.5, arm: 0.9, cap: 1150, shot: 1.05, k: 0.24, gold: 62, dmg: 0.5, dcap: 0.2 },
    mini: { hp: 0.12, r: 0.5, print: 1.8, back: 20, sp: 185, near: 180, shot: 2, k: 0.25, cap: 0.1 },
    tw: { T: 80, tau: 4, pw: 0.75, lo: 0.3, hi: 1.9 },
    rest: [1.5, 2.1], rest2: [1, 1.5],
    t: {
      ring: { tell: 1.15, r: 185, run: 0.9, stop: 0.5, dmg: 0.9, cap: 0.34 },
      line: { tell: 1.15, lock: 0.42, turn: 3.4, lead: 0.5, len: 460, sp: 980, dmg: 1.1, cap: 0.4 },
      discs: { s: 'discs', tell: 1.15, r: 70, n: 5, n2: 8, R: 145, dmg: 0.55, cap: 0.2 },
      turret: { tell: 0.7, n: 2, n2: 3, life: 7, every: 1, k: 0.3, cap: 0.1, sp: 310 },
      arcs: { tell: 0.95, next: 0.62, n: 3, n2: 5, da: 0.42, w: 40, dmg: 0.75, cap: 0.27 },
      blades: { tell: 0.8, n: 4, n2: 6, R: 215, T: 3.2, w: 2.1, r: 24, dmg: 0.45, cap: 0.16 },
      rockets: { s: 'rockets', tell: 1, n: 5, n2: 7, gap: 0.34, r: 62, lead: 0.35, dmg: 0.6, cap: 0.24 },
      ice: { s: 'ice', tell: 1.1, r: 150, T: 4.5, dmg: 0.45, cap: 0.18 }
    },
    ret: { first: 5, every: 8.5, every2: 7, n: 2, n2: 3, max: 5, max2: 7, types: ['runner', 'grunt', 'spitter', 'runner', 'brute'], air: 2 }
  };
  var SK = { orbit: 'blades', disc: 'blades', turret: 'turret', zenit: 'turret', buddy: 'turret', chain: 'arcs', plasma: 'arcs', siphon: 'arcs',
    nova: 'ring', boom: 'ring', shove: 'ring', thorns: 'ring', tether: 'line', gaff: 'line', ram: 'line', liftoff: 'line', dash: 'line', turbo: 'line', anchor: 'line', torpedo: 'line',
    spore: 'discs', burn: 'discs', stash: 'discs', snare: 'discs', tire: 'discs', splash: 'discs', rocket: 'rockets', split: 'rockets', dome: 'ice', frost: 'ice', stealth: 'ice' };
  var SPARE = ['nova', 'rocket', 'chain'];

  var B = null, A = null, G = null, O = { x: 0, y: 0 };
  function clean() { B = null; A = F.clA = null; G = null; }
  function refl(x, y, th, o) { var dx = x - A.x, dy = y - A.y, c = Math.cos(2 * th), s = Math.sin(2 * th); o.x = A.x + dx * c + dy * s; o.y = A.y + dx * s - dy * c; return o; }
  function dose(k, cap) { var p = Game.player; return Math.min(B.dmg * k, cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor))); }
  function hurt(k, cap, s) {
    var p = Game.player;
    if (!B || !p.alive || p.dashT > 0 || p.inv > 0) return false;
    if (A) A.hs = s;
    p.hurt(dose(k, cap));
    return true;
  }
  function picks(p) {
    var L = [], out = [], used = {}, id, s, i;
    for (id in p.skills) if (p.skills[id] > 0 && SK[id] && (s = Skills.byId(id))) L.push({ id: id, k: SK[id], ic: s.ic, v: p.skills[id] + (p.evo[id] ? 10 : 0) + (s.kind === 'spell' ? 2 : 0) });
    L.sort(function (a, b) { return b.v - a.v || (a.id < b.id ? -1 : 1); });
    for (i = 0; i < SPARE.length; i++) L.push({ id: SPARE[i], k: SK[SPARE[i]], ic: (Skills.byId(SPARE[i]) || {}).ic || '◎', v: 0 });
    for (i = 0; i < L.length && out.length < 3; i++) if (!used[L[i].k]) { used[L[i].k] = 1; out.push(L[i]); }
    return out;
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
      FX.burst(e.x, e.y, 14, K.pr, 240, 0.5, 5);
      a = Input.move.x || Input.move.y ? F.hd : U.angleTo(p.x, p.y, e.x, e.y);
      e.x = p.x + Math.cos(a) * K.jump; e.y = p.y + Math.sin(a) * K.jump;
    }
    e.anchorX = e.tcx = e.x; e.anchorY = e.tcy = e.y;
    F.moClear(e.x, e.y, K.ring + K.pad, 0);
    var a0 = U.angleTo(e.x, e.y, p.x, p.y);
    A = F.clA = { e: e, x: e.x, y: e.y, ring: K.ring, R: K.ring, Rx: K.ring, st: 1, walls: [], gate: [], gateA: 0, boxes: [], boss: e, segs: [], up: 0, t: 0, end: false, die: 0, a0: a0,
      C: [], H: [], Z: [], mi: null, miT: 0, L: picks(p), n: 0, pr: d > K.ring - K.near ? 0 : 0.35, th: 0, ax: 0, thm: 0, gT: K.ret.first, gN: 0, hot: 0, op: 0, gan: 1, tch: 0, hint: 0, raw: 0, ft: 0, kd: 1, tr: [], skin: p.skin, chr: p.char.id, gun: p.gun, hd: a0, ta: a0, rc: 0 };
    for (i = 0; i < K.n; i++) {
      a = a0 + i / K.n * TAU;
      var rx = A.x + Math.cos(a) * K.ring, ry = A.y + Math.sin(a) * K.ring;
      A.segs.push({ x: rx - K.w / 2, y: ry - K.w / 2, w: K.w, h: K.w, kind: 'tproot', inst: true, a: a, cx: rx, cy: ry, d: Math.abs(i / K.n - 0.5) * 0.8 });
    }
    for (i = 0; i < 4; i++) { a = a0 + (i + 0.5) / 4 * TAU; A.C.push({ x: A.x + Math.cos(a) * K.col.R, y: A.y + Math.sin(a) * K.col.R, a: a, on: 1, use: 0, g: 0, fl: 0, lit: 0 }); }
    World.shut = A; e.arena = A;
    keep(true);
    FX.ring(A.x, A.y, 60, K.ring, K.pr, 0.8, 8, true);
    FX.shake(8);
    Snd.play('zapTell');
  }
  function keep(all) {
    var p = Game.player, L = Game.enemies, i, d = U.dist(p.x, p.y, A.x, A.y), lim = K.ring - K.w / 2 + 4;
    if (d > lim - p.r + 10 || (all && d > lim - p.r)) { var a = Math.atan2(p.y - A.y, p.x - A.x); p.x = A.x + Math.cos(a) * (lim - p.r - 6); p.y = A.y + Math.sin(a) * (lim - p.r - 6); F.lx = p.x; F.ly = p.y; }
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
  function fit(o, r, cols) {
    var d = U.dist(o.x, o.y, A.x, A.y) || 1, lim = K.ring - K.w / 2 - r, i, c;
    if (d > lim) { o.x = A.x + (o.x - A.x) / d * lim; o.y = A.y + (o.y - A.y) / d * lim; }
    for (i = 0; cols && i < 4; i++) { c = A.C[i]; d = U.dist(o.x, o.y, c.x, c.y) || 1; if (d < r + K.col.r) { o.x = c.x + (o.x - c.x) / d * (r + K.col.r); o.y = c.y + (o.y - c.y) / d * (r + K.col.r); } }
  }
  function finish() {
    if (A.mi && A.mi.e) { A.mi.e.dead = true; FX.burst(A.mi.x, A.mi.y, 16, K.pr, 240, 0.6, 5); }
    A.mi = null; wipe();
    A.end = true; A.t = 0; A.die = 0; A.dx = A.e.x; A.dy = A.e.y;
    if (A.st < 2) World.arenaBreak(A);
    if (A.e.arena === A) A.e.arena = null;
    if (A.e.hp <= 0) A.C.forEach(function (c, i) { c.on = 1; c.fl = 1; A.Z.push({ x: c.x, y: c.y, a: U.angleTo(c.x, c.y, A.dx, A.dy), len: U.dist(c.x, c.y, A.dx, A.dy), t: 0.55 + i * 0.12, s: i * 23, g: 1 }); });
    if (A.e.hp <= 0) { Snd.play('rodZap'); FX.shake(9); Snd.play('unmute'); FX.ring(A.dx, A.dy, 20, K.ring, K.pr, 1.1, 6, true); }
  }
  function wipe() {
    if (!A) return;
    A.H.forEach(function (h) { if (h.mk) h.mk.t = 0; }); A.H.length = 0; A.ax = 0;
    if (A.e.m && A.e.m.mk) { A.e.m.mk.t = 0; A.e.m.mk = null; }
  }

  function add(h) { h.t = h.t || 0; h.age = 0; A.H.push(h); return h; }
  function blast(x, y, r, t, dmg, cap, o) {
    var h = add({ k: 'b', x: x, y: y, r: r, t: t, T: t, dmg: dmg, cap: cap, mk: Bosses.mark({ k: 'disc', x: x, y: y, r: r, t: t, c: K.c, o: B }) });
    if (o) for (var k in o) h[k] = o[k];
    return h;
  }
  function hazards(dt) {
    var p = Game.player, i, j, h, d, a, s = F.see();
    for (i = A.H.length - 1; i >= 0; i--) {
      h = A.H[i]; h.age += dt;
      if (h.k === 'b') {
        if ((h.t -= dt) > 0) continue;
        A.H.splice(i, 1);
        FX.ring(h.x, h.y, h.r * 0.3, h.r, K.pr, 0.4, 8, true); FX.burst(h.x, h.y, 10, h.ice ? K.pale : K.pr, 260, 0.45, 5);
        if (U.dist2(p.x, p.y, h.x, h.y) < 360000) { FX.shake(4); if (!h.mute) Snd.play(h.ice ? 'freeze' : h.fly ? 'boom' : 'pop'); }
        if (p.alive && U.dist(p.x, p.y, h.x, h.y) < h.r + p.r * 0.4) hurt(h.dmg, h.cap, h.s);
        if (h.ice) add({ k: 'i', x: h.x, y: h.y, r: h.r, T: h.ice });
      } else if (h.k === 'l') {
        if ((h.t -= dt) > 0) continue;
        A.H.splice(i, 1);
        A.Z.push({ x: h.x, y: h.y, a: h.a, len: h.len, t: 0.3, s: Math.random() * 99 });
        d = (p.x - h.x) * Math.cos(h.a) + (p.y - h.y) * Math.sin(h.a); a = Math.abs((p.y - h.y) * Math.cos(h.a) - (p.x - h.x) * Math.sin(h.a));
        if (p.alive && d > 0 && d < h.len && a < h.w / 2 + p.r * 0.5) hurt(h.dmg, h.cap, 'arcs');
        if (!h.mute) { Snd.play('zap'); FX.shake(5); }
      } else if (h.k === 'i') {
        if (h.age > h.T) { A.H.splice(i, 1); continue; }
        if (p.alive && p.dashT <= 0 && U.dist(p.x, p.y, h.x, h.y) < h.r) p.slowT = Math.max(p.slowT, 0.15);
      } else if (h.k === 't') {
        if (h.age > h.T) { A.H.splice(i, 1); FX.burst(h.x, h.y, 10, K.pr, 200, 0.4, 4); continue; }
        h.a = U.turn(h.a, U.angleTo(h.x, h.y, s.x, s.y), 4 * dt); h.rc = Math.max(0, h.rc - dt * 6);
        if (h.age < 0.6 || (h.cd -= dt) > 0) continue;
        h.cd = K.t.turret.every; h.rc = 1;
        shot(h.x + Math.cos(h.a) * 20, h.y + Math.sin(h.a) * 20, h.a, K.t.turret.sp, K.t.turret.k, K.t.turret.cap, 6, 'turret');
      } else if (h.k === 's') {
        var T = K.t.blades, u = h.age / T.T;
        if (u >= 1 || !B) { A.H.splice(i, 1); continue; }
        h.x = B.x; h.y = B.y; h.R = T.R * Math.sin(u * Math.PI); h.a += T.w * h.dir * dt;
        for (j = 0; j < h.n; j++) {
          a = h.a + j / h.n * TAU;
          if (!h.hit && p.alive && U.dist(p.x, p.y, h.x + Math.cos(a) * h.R, h.y + Math.sin(a) * h.R) < T.r + p.r * 0.7 && hurt(T.dmg, T.cap, 'blades')) h.hit = 1;
        }
        if (h.hit) h.hit = Math.max(0, h.hit - dt);
      }
    }
    for (i = A.Z.length - 1; i >= 0; i--) if ((A.Z[i].t -= dt) <= 0) A.Z.splice(i, 1);
  }
  function shot(x, y, a, sp, k, cap, r, s) {
    var n = Game.ebullets.length;
    Game.spawnEnemyBullet(x, y, a, sp, dose(k, cap), K.c, { r: r || 6, life: 3.5 });
    var q = Game.ebullets[n]; if (q) { q.c = K.c; q.bc = K.c; q.cs = s; q.spear = s === 'gun'; }
  }

  function guests(dt) {
    var R = K.ret, L = Game.enemies, n = 0, i, p = Game.player, e = A.e;
    if (e.state !== 'fight' || (A.gT -= dt) > 0) return;
    A.gT = e.ph ? R.every2 : R.every;
    for (i = 0; i < L.length; i++) if (L[i].clS && !L[i].dead) n++;
    var a = U.angleTo(A.x, A.y, p.x, p.y) + Math.PI + U.rand(-0.8, 0.8), k = Math.min(e.ph ? R.n2 : R.n, (e.ph ? R.max2 : R.max) - n), o;
    for (i = 0; i < k; i++) {
      var b = a + (i - (k - 1) / 2) * 0.16, x = A.x + Math.cos(b) * (K.ring - 66), y = A.y + Math.sin(b) * (K.ring - 66);
      if (!(o = Enemies.put(R.types[A.gN++ % R.types.length], x, y))) continue;
      o.clS = 1; World.resolve(o); FX.ring(x, y, 8, 46, K.pr, 0.35, 4, true);
    }
    if (F.airN() >= R.air) return;
    F.pairing = true;
    o = Enemies.spawn('probe', A.x + Math.cos(a + 0.5) * K.ring, A.y + Math.sin(a + 0.5) * K.ring, false, true);
    F.pairing = false;
    if (o) o.clS = 1;
  }

  function mini(dt) {
    var M = K.mini, q = A.mi, e = A.e, p = Game.player, s = F.see(), c, i;
    if (!q) {
      if (!e.ph || e.state !== 'fight' || (A.miT -= dt) > 0) return;
      q = A.mi = { e: null, x: A.x, y: A.y, hd: A.a0, ta: A.a0, pr: 0, cd: M.shot, side: 1, r: e.r * M.r };
      F.moveTag(e, 'mini', { x: A.x, y: A.y, r: e.r }); Snd.play('krGrow'); return;
    }
    if (!q.e) {
      q.pr += dt / M.print;
      if (q.pr < 1) return;
      q.pr = 1; q.e = Enemies.spawn('clmini', q.x, q.y, false, true);
      if (!q.e) { A.mi = null; A.miT = 2; return; }
      q.e.owner = B; q.e.pylon = true; q.e.clm = q; q.e.r = q.r; q.e.hp = q.e.maxHp = B.maxHp * M.hp;
      FX.ring(q.x, q.y, 8, 70, K.pr, 0.4, 5, true);
    }
    if (q.e.dead || Game.enemies.indexOf(q.e) < 0) { FX.burst(q.x, q.y, 18, K.pr, 260, 0.6, 5); Snd.play('decoyPop'); A.mi = null; A.miT = M.back; return; }
    var ox = q.x, oy = q.y;
    if (e.m.act > 4 && !(e.openT > 0)) {
      refl(p.x, p.y, A.thm, O); glide(q, O, e.m.act === 5 ? 520 : K.mir.cap, dt); fit(q, q.r, false);
      if (e.m.act === 6) for (i = 0; i < 4; i++) { c = A.C[i]; if (c.on && c.lit >= 1 && U.dist(q.x, q.y, c.x, c.y) < q.r + K.col.r + K.col.hit) { bolt(c, q.x, q.y); q.e.hp = 0; Enemies.kill(q.e); return; } }
      if (U.dist2(ox, oy, q.x, q.y) > 0.5) q.hd = U.turn(q.hd, Math.atan2(q.y - oy, q.x - ox), 12 * dt);
    } else drive(q, dt, M.near, M.sp, q);
    q.ta = U.turn(q.ta, U.angleTo(q.x, q.y, s.x, s.y), 6 * dt);
    if ((q.cd -= dt) <= 0) { q.cd = M.shot; shot(q.x + Math.cos(q.ta) * q.r, q.y + Math.sin(q.ta) * q.r, q.ta, 290, M.k, M.cap, 5, 'mini'); }
    q.e.x = q.x; q.e.y = q.y; q.e.vx = q.e.vy = 0; q.e.atkCd = 1;
  }

  function tick(dt) {
    if (G) { G.v = Math.max(0, G.v - dt * 1.6); }
    if (B && (B.dead || Game.enemies.indexOf(B) < 0)) B = null;
    if (A && !A.end && (A.st === 2 || A.e !== B)) finish();
    if (A && A.end) {
      A.t += dt; A.die += dt; A.up = Math.max(0, 1 - Math.max(0, A.t - 1.6) / K.fall);
      for (var j = A.Z.length - 1; j >= 0; j--) if ((A.Z[j].t -= dt) <= 0) A.Z.splice(j, 1);
      for (j = 0; j < 4; j++) A.C[j].fl = Math.max(0, A.C[j].fl - dt);
      if (A.e.hp <= 0 && A.die < 1.6 && (A.db = (A.db || 0) - dt) <= 0) { A.db = 0.08; FX.burst(A.dx + U.rand(-22, 22), A.dy + U.rand(-22, 22), 3, Math.random() < 0.5 ? K.pr : K.pale, 200, 0.7, 5); }
      if (A.t > 4) A = F.clA = null;
    }
    if (!B) return;
    if (B.state === 'sleep') {
      if (B.tcx !== B.anchorX || B.tcy !== B.anchorY) { B.tcx = B.anchorX; B.tcy = B.anchorY; B.tcl = 1; B.tcT = 0; }
      if (B.tcl && (B.tcT -= dt) <= 0) { B.tcT = 0.5; B.tcl = F.moClear(B.tcx, B.tcy, K.ring + K.pad, Game.viewRadius() + 140); }
      return;
    }
    if (!A || A.e !== B) begin(B);
    var p = Game.player, m = B.m, win = B.openT > 0 && B.openK > 1, i, c, d;
    A.t += dt; A.up = Math.min(1, A.t / K.grow); A.pr = Math.min(1, A.pr + dt / K.print);
    B.vx = B.vy = 0; B.atkCd = 1; B.r = K.size * p.r;
    A.gan = U.clamp(A.gan + (A.pr < 1 || (A.mi && !A.mi.e) ? dt * 2 : -dt * 1.4), 0, 1);
    A.op += ((win ? 1 : 0) - A.op) * Math.min(1, dt * (win ? 8 : 4)); A.hot = Math.max(0, A.hot - dt * 6); A.rc = Math.max(0, A.rc - dt * 8);
    if (m.act < 5) A.ax = Math.max(0, A.ax - dt * 3);
    fit(B, B.r, m.act !== 6 && m.act !== 5);
    for (i = 0; i < 4; i++) {
      c = A.C[i]; c.g = Math.min(1, A.up * 1.6); c.fl = Math.max(0, c.fl - dt * 1.4); c.lit = U.clamp(c.lit + (c.on && m.act === 6 && (c.use || (A.mi && A.mi.e)) ? dt / K.mir.arm : -dt * 3), 0, 1);
      if (p.alive) Bosses.pushRound(p, c.x, c.y, K.col.r);
    }
    keep(false); guests(dt); mini(dt); hazards(dt);
    if (B && A.pr >= 1 && p.alive) twin(dt);
    if (A.pr >= 1 && (!A.tr.length || U.dist2(A.tr[0].x, A.tr[0].y, B.x, B.y) > 484)) { A.tr.unshift({ x: B.x, y: B.y, h: A.hd, t: Game.time }); if (A.tr.length > 13) A.tr.pop(); }
    A.tch -= dt;
    if (A.tch <= 0 && p.alive && !win && A.pr >= 1 && (U.dist(p.x, p.y, B.x, B.y) < B.r * 0.85 + p.r || (A.mi && A.mi.e && U.dist(p.x, p.y, A.mi.x, A.mi.y) < A.mi.r + p.r)) && hurt(K.mir.dmg, K.mir.dcap, 'touch')) { A.tch = 1.1; FX.ring(p.x, p.y, 10, 70, K.pr, 0.3, 5, true); }
  }

  function reset(e) {
    var m = e.m;
    if (!e.dead) B = e;
    if (A && A.e === e) wipe();
    m.act = 0; m.t = 0; m.mk = null; m.q = 0; m.s = m.s || 0; m.side = m.side || 1; m.sT = 0; m.gq = 0; m.gc = 0;
    if (m.mt === undefined) { m.mt = K.mir.first; m.gt = K.gun.first; }
    e.aim = 0;
  }
  function drive(o, dt, near, sp, st) {
    var s = F.see(), a = U.angleTo(s.x, s.y, o.x, o.y) + st.side * 0.8, tx = s.x + Math.cos(a) * near, ty = s.y + Math.sin(a) * near, i, c, dx, dy, d;
    st.sT = (st.sT || 0) - dt;
    if (U.dist(tx, ty, A.x, A.y) > K.ring - 90) { d = U.angleTo(A.x, A.y, tx, ty); tx = A.x + Math.cos(d) * (K.ring - 100); ty = A.y + Math.sin(d) * (K.ring - 100); if (st.sT <= 0) { st.side = -st.side; st.sT = 2.5; } }
    dx = tx - o.x; dy = ty - o.y; d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
    var slow = Math.min(1, d / 40);
    for (i = 0; i < 4; i++) { c = A.C[i]; var ex = o.x - c.x, ey = o.y - c.y, ed = Math.sqrt(ex * ex + ey * ey) || 1, f = 1.8 * U.clamp(1 - (ed - 40) / 70, 0, 1); dx += (ex / ed * 0.6 - ey / ed * st.side) * f; dy += (ey / ed * 0.6 + ex / ed * st.side) * f; }
    o.hd = U.turn(o.hd, Math.atan2(dy, dx), 6 * dt);
    o.x += Math.cos(o.hd) * sp * slow * dt; o.y += Math.sin(o.hd) * sp * slow * dt;
    fit(o, o.r, true);
  }
  function glide(o, t, cap, dt) {
    var dx = t.x - o.x, dy = t.y - o.y, d = Math.sqrt(dx * dx + dy * dy), v = Math.min(d * (1 - Math.exp(-15 * dt)), cap * dt);
    if (d > 0.01) { o.x += dx / d * v; o.y += dy / d * v; }
  }
  function rest(e) { var r = e.ph ? K.rest2 : K.rest; e.m.act = 0; e.aim = 0; e.t1 = U.rand(r[0], r[1]); if (e.m.mk) { e.m.mk.t = 0; e.m.mk = null; } }
  function gun(e, dt, k, every) {
    var m = e.m, g = A.gun, N = K.gun, n = U.clamp(Math.round(g.count || 1), 1, 6), q = g.cd < 0.17 ? 5 : g.cd < 0.4 ? 3 : g.cd < 0.8 ? 2 : 1, i, a;
    if (n > 2) q = Math.min(q, 2);
    if (m.gq > 0) {
      if ((m.gc -= dt) > 0) return;
      m.gc = N.gap; m.gq--; A.rc = 1;
      a = A.ta + (q > 1 ? U.rand(-1, 1) * Math.min(0.12, (g.spread || 0) * 0.5) : 0);
      for (i = 0; i < n; i++) shot(e.x + Math.cos(A.ta) * e.r * 1.1, e.y + Math.sin(A.ta) * e.r * 1.1, a + (i - (n - 1) / 2) * 0.13, N.sp * U.clamp((g.speed || 620) / 620, 0.8, 1.25), k / Math.pow(n * q, N.pw), N.cap / Math.pow(n * q, N.cpw), U.clamp(4 + (g.size || 4) * 0.6, 5, 9), 'gun');
      Snd.play('spit');
      return;
    }
    if ((m.gt -= dt) <= 0) { m.gt = every; m.gq = q; m.gc = 0; }
  }
  function ai(e, dt) {
    var m = e.m, s = F.see(), T, r, i;
    e.vx = e.vy = 0;
    if (!A || A.e !== e || A.up < 1 || A.pr < 1) return;
    A.ta = U.turn(A.ta, U.angleTo(e.x, e.y, s.x, s.y), 7 * dt);
    if (m.act < 5) m.mt -= dt;
    m.t -= dt;
    if (m.act > 4) return mirror(e, m, dt);
    if (m.act === 1) {
      T = K.t[m.k]; e.aim = Math.max(0.01, m.t);
      if (m.k === 'ring' && m.t > T.stop) { drive2(e, dt, 30, (e.ph ? K.mv.sp2 : K.mv.sp) * T.run); }
      if (m.k === 'line' && !m.lk) {
        r = s === Game.player ? s.st.speed * T.lead : 0;
        m.a = U.turn(m.a, U.angleTo(e.x, e.y, s.x + Input.move.x * r, s.y + Input.move.y * r), T.turn * dt); lane(e, m, T);
        if (m.t <= T.lock) { m.lk = true; FX.ring(e.x, e.y, e.r, e.r + 34, K.c, 0.25, 5, true); Snd.play('tell'); }
      }
      if (m.t > 0) return;
      e.aim = 0; m.act = 2; m.t = 0; m.q = 0; go(e, m, T); return;
    }
    if (m.act === 2) return run(e, m, dt);
    drive2(e, dt, K.mv.near, e.ph ? K.mv.sp2 : K.mv.sp);
    gun(e, dt, K.gun.k, e.ph ? K.gun.every2 : K.gun.every);
    if ((e.t1 -= dt) > 0 || m.gq) return;
    if (m.mt <= 0) return axis(e, m);
    r = A.L[m.s % A.L.length]; m.k = r.k; m.act = 1; m.t = K.t[r.k].tell; tell(e, m, K.t[r.k]);
  }
  function drive2(e, dt, near, sp) { var q = A.dr || (A.dr = { side: 1 }); q.x = e.x; q.y = e.y; q.hd = A.hd; q.r = e.r; drive(q, dt, near, sp, q); e.x = q.x; e.y = q.y; A.hd = q.hd; }

  function tell(e, m, T) {
    var s = F.see(), a = U.angleTo(e.x, e.y, s.x, s.y), i, n, b, d, c;
    m.a = a;
    if (m.k === 'ring') m.mk = Bosses.mark({ k: 'disc', x: e.x, y: e.y, r: T.r, t: T.tell, c: K.c, o: e, follow: true });
    else if (m.k === 'line') {
      m.x0 = e.x; m.y0 = e.y; m.lk = false;
      m.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: a, len: 40, w: e.r * 2.1, t: T.tell, c: K.c, o: e, fade: true });
      lane(e, m, T);
    } else if (m.k === 'discs') {
      n = e.ph ? T.n2 : T.n; b = Math.random() * TAU;
      for (i = 0; i < n; i++) { d = i ? (i < 5 ? T.R : T.R * 1.9) : 0; c = b + i * (i < 5 ? HALF : TAU / 3); put(s.x + Math.cos(c) * d, s.y + Math.sin(c) * d, T.r, T.tell + (i ? 0.12 * (i % 4) : 0), T, i ? { mute: 1 } : null); }
    } else if (m.k === 'arcs') {
      fan(e, a, e.ph ? T.n2 : T.n, T.tell);
    } else if (m.k === 'blades') m.mk = Bosses.mark({ k: 'ring', x: e.x, y: e.y, r: T.R, w: T.r * 2.2, t: T.tell + 0.4, tell: T.tell, c: K.c, o: e });
    else if (m.k === 'ice') put(s.x, s.y, T.r, T.tell, T, { ice: T.T });
    F.moveTag(e, m.k); Snd.play(m.k === 'line' ? 'rushTell' : m.k === 'arcs' ? 'zapTell' : m.k === 'ice' ? 'frostTell' : m.k === 'blades' ? 'rainTell' : 'tell');
  }
  function lane(e, m, T) {
    var a = m.a, d = Math.min(T.len, edge(e.x, e.y, a) - e.r), i, c;
    for (i = 0; i < 4; i++) { c = A.C[i]; var u = (c.x - e.x) * Math.cos(a) + (c.y - e.y) * Math.sin(a), w = Math.abs((c.y - e.y) * Math.cos(a) - (c.x - e.x) * Math.sin(a)); if (u > 0 && w < e.r + K.col.r) d = Math.min(d, Math.max(40, u - e.r - K.col.r)); }
    m.len = Math.max(40, d); m.mk.a = A.hd = a; m.mk.len = m.len + e.r;
  }
  function fan(e, a, n, t) {
    var T = K.t.arcs, i, b, d;
    for (i = 0; i < n; i++) { b = a + (i - (n - 1) / 2) * T.da; d = edge(e.x, e.y, b) - 20; add({ k: 'l', x: e.x + Math.cos(b) * e.r, y: e.y + Math.sin(b) * e.r, a: b, len: d - e.r, w: T.w, t: t, dmg: T.dmg, cap: T.cap, mute: i, mk: Bosses.mark({ k: 'line', x: e.x + Math.cos(b) * e.r, y: e.y + Math.sin(b) * e.r, a: b, len: d - e.r, w: T.w, t: t, c: K.c, o: e, fade: true }) }); }
  }
  function edge(x, y, a) { var dx = x - A.x, dy = y - A.y, b = dx * Math.cos(a) + dy * Math.sin(a), R = K.ring - K.w / 2; return -b + Math.sqrt(Math.max(0, b * b - dx * dx - dy * dy + R * R)); }
  function put(x, y, r, t, T, o) { var d = U.dist(x, y, A.x, A.y) || 1, R = K.ring - 50; if (d > R) { x = A.x + (x - A.x) / d * R; y = A.y + (y - A.y) / d * R; } o = o || {}; o.s = T.s; return blast(x, y, r, t, T.dmg, T.cap, o); }
  function go(e, m, T) {
    var i, n, a, p = Game.player;
    if (m.k === 'ring') {
      m.mk = null; FX.ring(e.x, e.y, e.r, T.r, K.pr, 0.4, 12, true); FX.ring(e.x, e.y, 10, T.r * 0.7, K.pale, 0.3, 5, true); FX.shake(8); Snd.play('dome');
      if (p.alive && U.dist(p.x, p.y, e.x, e.y) < T.r + p.r * 0.4) hurt(T.dmg, T.cap, 'ring');
    } else if (m.k === 'line') { m.hit = false; m.mk = null; Snd.play('ram'); }
    else if (m.k === 'arcs') { m.t = T.next; fan(e, m.a, (e.ph ? T.n2 : T.n) + 1, T.next); }
    else if (m.k === 'turret') {
      n = e.ph ? T.n2 : T.n;
      for (i = 0; i < n; i++) { a = A.hd + HALF + i / n * TAU; var h = add({ k: 't', x: e.x + Math.cos(a) * 84, y: e.y + Math.sin(a) * 84, a: A.ta, T: T.life, cd: 0.3 + i * 0.25, rc: 0 }); fit(h, 22, true); FX.ring(h.x, h.y, 6, 40, K.pr, 0.35, 4, true); }
      Snd.play('buddy');
    } else if (m.k === 'blades') { add({ k: 's', x: e.x, y: e.y, n: e.ph ? T.n2 : T.n, a: Math.random() * TAU, dir: Math.random() < 0.5 ? 1 : -1, R: 0, hit: 0 }); m.t = T.T; Snd.play('saw'); }
    else if (m.k === 'rockets') { m.q = e.ph ? T.n2 : T.n; m.t = 0; }
  }
  function run(e, m, dt) {
    var T = K.t[m.k], p = Game.player, s = F.see();
    if (m.k === 'line') {
      var d = U.dist(e.x, e.y, m.x0, m.y0), v = Math.min(T.sp * dt, m.len - d);
      e.x += Math.cos(m.a) * v; e.y += Math.sin(m.a) * v;
      if (!m.hit && p.alive && U.dist(p.x, p.y, e.x, e.y) < e.r + p.r && hurt(T.dmg, T.cap, 'line')) { m.hit = true; FX.shake(9); }
      if (d + v < m.len - 1) return;
    } else if (m.k === 'rockets') {
      drive2(e, dt, K.mv.near, K.mv.sp * 0.6);
      if (m.t > 0) return;
      if (m.q-- > 0) { m.t = T.gap; A.rc = 1; put(s.x + (s === p ? Input.move.x * p.st.speed * T.lead : 0) + U.rand(-14, 14), s.y + (s === p ? Input.move.y * p.st.speed * T.lead : 0) + U.rand(-14, 14), T.r, T.tell, T, { fly: 1, x0: e.x, y0: e.y }); Snd.play('rocket'); return; }
    } else if (m.k === 'blades') { drive2(e, dt, 140, K.mv.sp * 0.45); if (m.t > 0) return; }
    else if (m.k === 'arcs' && m.t > 0) return;
    m.s++; rest(e);
  }

  function axis(e, m) {
    var p = Game.player, i, j, th, best = 0, bs = -1, s;
    for (i = 0; i < 4; i++) {
      th = A.a0 + (i + 0.5) / 4 * Math.PI; refl(p.x, p.y, th, O); s = 400 - Math.abs(U.dist(O.x, O.y, p.x, p.y) - 300);
      for (j = 0; j < 4; j++) s = Math.min(s, U.dist(O.x, O.y, A.C[j].x, A.C[j].y) * 2);
      if (s > bs) { bs = s; best = i; }
    }
    A.th = A.a0 + (best + 0.5) / 4 * Math.PI; A.thm = A.th + HALF;
    A.C.forEach(function (c) { c.on = 1; refl(c.x, c.y, A.th, O); c.use = U.dist(O.x, O.y, c.x, c.y) < K.col.R * 1.2 ? 1 : 0; });
    m.act = 5; m.t = K.mir.tell; m.gt = K.mir.shot; m.gq = 0; e.aim = 0;
    if (e.tagD && e.tagD.mir) FX.text(e.x, e.y - 58, I18N.t('clMir'), K.pale, 20); else F.moveTag(e, 'mir');
    Snd.play('frostTell');
  }
  function mirror(e, m, dt) {
    var p = Game.player, ox = e.x, oy = e.y, i, c;
    A.ax = Math.min(1, A.ax + dt * 3);
    refl(p.x, p.y, A.th, O); glide(e, O, m.act === 5 ? 560 : K.mir.cap, dt); fit(e, e.r, false);
    if (U.dist2(ox, oy, e.x, e.y) > 0.4) A.hd = U.turn(A.hd, Math.atan2(e.y - oy, e.x - ox), 14 * dt);
    if (m.act === 5) {
      if (m.t > 0) return;
      m.act = 6; m.t = K.mir.time;
      if (A.hint++ < 2) FX.text(p.x, p.y - 52, I18N.t('clHint'), '#ffb021', 21);
      return;
    }
    for (i = 0; i < 4; i++) { c = A.C[i]; if (c.on && c.use && c.lit >= 1 && U.dist(e.x, e.y, c.x, c.y) < e.r + K.col.r + K.col.hit) return zap(e, m, c); }
    gun(e, dt, K.mir.k * 1.6, K.mir.shot);
    if (m.t <= 0) { m.mt = K.mir.every; rest(e); }
  }
  function zap(e, m, c) {
    bolt(c, e.x, e.y); wipe();
    m.act = 0; m.gq = 0; m.mt = K.mir.every; e.t1 = 0.8;
    Bosses.open(e, K.win, K.open, 'clone');
    FX.text(e.x, e.y - 56, I18N.t('clZap'), K.gold, 21); FX.shake(10);
  }
  function bolt(c, x, y) {
    c.on = 0; c.fl = 1;
    for (var i = 0; i < 3; i++) A.Z.push({ x: c.x, y: c.y, a: U.angleTo(c.x, c.y, x, y) + (i - 1) * 0.5, len: U.dist(c.x, c.y, x, y) + 20, t: 0.45 + i * 0.1, s: i * 31, g: 1 });
    FX.ring(c.x, c.y, 20, 150, K.gold, 0.5, 8, true); FX.burst(x, y, 24, K.gold, 320, 0.6, 5);
    Snd.play('rodZap');
  }

  function twin(dt) {
    var W = K.tw, n0 = B.maxHp / W.T;
    A.ft += dt;
    A.kd += (U.clamp(Math.pow(n0 / Math.max(1, (A.raw + n0 * W.tau) / (A.ft + W.tau)), W.pw), W.lo, W.hi) - A.kd) * Math.min(1, dt);
  }
  function hit(e, amount, x, y) {
    if (e.clm) return F.hyCap(e, amount, 0.45);
    if (e !== B || !A || A.e !== e) return amount;
    A.hot = 1;
    if (A.pr < 1) return amount * 0.3;
    A.raw += amount; amount *= A.kd;
    if (e.hp <= amount && !A.lrn) { A.lrn = 1; e.flK *= A.raw / e.maxHp; }
    if (e.openT > 0 && e.openK > 1) return amount;
    if (Math.random() < 0.25) FX.spray(x, y, U.angleTo(e.x, e.y, x, y), 2, K.pr, 150);
    return amount;
  }

  var CD = ['discCd', 'rocketCd', 'shoveCd', 'gaffCd', 'novaCd', 'sporeCd', 'stormCd', 'snareCd', 'plasmaCd', 'liftCd', 'domeCd', 'stCd', 'tireCd'];
  function replica(p, s, dt, N) {
    var i, f, v, g = G; N = N.replica;
    if (!g || g.p !== p) { g = G = { p: p, n: 0, l: {}, q: [], v: 0 }; for (i = 0; i < CD.length; i++) g.l[CD[i]] = p[CD[i]] || 0; return; }
    for (i = 0; i < CD.length; i++) {
      f = CD[i]; v = p[f];
      if (typeof v !== 'number') continue;
      if (v > g.l[f] + 0.9 && !g.q.some(function (q) { return q.f === f; }) && ++g.n >= N.n) { g.n = 0; g.q.push({ f: f, t: N.t, st: 0, old: 0 }); }
      g.l[f] = v;
    }
    for (i = g.q.length - 1; i >= 0; i--) {
      var q = g.q[i]; q.t -= dt;
      if (!q.st) { if (q.t > 0) continue; q.st = 1; q.old = p[q.f]; p[q.f] = 0; q.t = 0.25; g.l[q.f] = 1e9; continue; }
      if (p[q.f] <= 0.02 && q.t > 0) continue;
      if (p[q.f] > 0.6) { g.v = 1; g.k = (g.k || 0) + 1; FX.text(p.x, p.y - 40, '×2', K.pr, 19); FX.ring(p.x, p.y, 12, 74, K.pr, 0.35, 5, true); Snd.play('decoy'); }
      p[q.f] = Math.max(0.05, q.old - (0.25 - q.t)); g.l[q.f] = p[q.f]; g.q.splice(i, 1);
    }
  }

  var W = {
    ru: { clMir: 'ЗЕРКАЛО', clZap: 'РАЗРЯД', clHint: 'В ЗОЛОТОЙ КРУГ!' }, en: { clMir: 'MIRROR', clZap: 'DISCHARGE', clHint: 'INTO A GOLD CIRCLE!' },
    tr: { clMir: 'AYNA', clZap: 'DEŞARJ', clHint: 'ALTIN DAİREYE!' }, de: { clMir: 'SPIEGEL', clZap: 'ENTLADUNG', clHint: 'IN DEN GOLDKREIS!' },
    es: { clMir: 'ESPEJO', clZap: 'DESCARGA', clHint: '¡AL CÍRCULO DORADO!' }, pt: { clMir: 'ESPELHO', clZap: 'DESCARGA', clHint: 'NO CÍRCULO DOURADO!' }
  }, lg, wk;
  for (lg in W) for (wk in W[lg]) if (I18N[lg] && I18N[lg][wk] === undefined) I18N[lg][wk] = W[lg][wk];

  var CV = null, IM = {};
  function ease(k) { k = U.clamp(k, 0, 1); return 1 - (1 - k) * (1 - k) * (1 - k); }
  function icon(ch) { var i = IM[ch]; if (!i) { i = IM[ch] = new Image(); i.src = Glyph.url(ch); } return i.complete && i.width ? i : null; }
  function car2(ctx, x, y, r, hd, ta, pr, op, hot, w) {
    var S = 180, H = S / 2, R = 44, q = CV || (CV = document.createElement('canvas')), g, i, y0;
    if (q.width !== S) q.width = q.height = S;
    g = q.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, S, S);
    Content.drawChar(g, H, H, R, w.chr, w.skin, hd, false);
    g.save(); g.translate(H, H); g.rotate(ta); g.fillStyle = '#cfe6f5'; g.strokeStyle = '#1d4f86'; g.lineWidth = 4; g.beginPath(); g.rect(R * 0.2, -R * 0.17, R * 1.15, R * 0.34); g.fill(); g.stroke(); g.restore();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = op > 0.02 ? 'rgba(255,206,110,' + (0.35 + 0.35 * op) + ')' : 'rgba(' + (hot > 0.5 ? '58,146,236' : '18,92,184') + ',.74)'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(210,238,255,.38)'; g.lineWidth = 1.5; g.beginPath(); for (i = 0; i <= S; i += 11) { g.moveTo(i, 0); g.lineTo(i, S); g.moveTo(0, i); g.lineTo(S, i); } g.stroke();
    y0 = (Game.time * 70) % S; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, S - y0, S, 5);
    if (pr < 1) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, 0, S, S * (0.9 - pr * 0.8)); g.globalCompositeOperation = 'source-over'; g.fillStyle = K.pr; g.fillRect(H - R * 1.3, S * (0.9 - pr * 0.8) - 2, R * 2.6, 5); }
    var k = r / R * S;
    ctx.save(); ctx.shadowColor = op > 0.02 ? K.gold : '#0f4f94'; ctx.shadowBlur = 14; ctx.drawImage(q, x - k / 2, y - k / 2, k, k); ctx.restore();
  }
  function pad2(ctx, x, y, g) {
    ctx.fillStyle = '#c9d8e3'; ctx.strokeStyle = '#3f5f78'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 58, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(47,143,232,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 44, 0, TAU); ctx.moveTo(x - 44, y); ctx.lineTo(x + 44, y); ctx.moveTo(x, y - 44); ctx.lineTo(x, y + 44); ctx.stroke();
    ctx.fillStyle = '#eef5fa'; ctx.strokeStyle = '#33485a'; [[-66, 0], [66, 0]].forEach(function (q) { ctx.beginPath(); ctx.rect(x + q[0] - 9, y - 13, 18, 26); ctx.fill(); ctx.stroke(); });
    if (g > 0.02) { var yy = y + Math.sin(Game.time * 3) * 34; ctx.globalAlpha = g; ctx.strokeStyle = K.pr; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 60, yy); ctx.lineTo(x + 60, yy); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  function zig(ctx, x, y, a, len, s) {
    ctx.beginPath(); ctx.moveTo(x, y);
    for (var i = 1; i <= 9; i++) { var u = i / 9, o = i < 9 ? Math.sin(s + i * 2.7 + Math.floor(Game.time * 30) * 1.9) * 15 : 0; ctx.lineTo(x + Math.cos(a) * len * u - Math.sin(a) * o, y + Math.sin(a) * len * u + Math.cos(a) * o); }
    ctx.stroke();
  }
  function draw(ctx) {
    var t = Game.time, i, j, q, c, up, R, a, h;
    if (B && B.state === 'sleep') { ctx.save(); pad2(ctx, B.x, B.y, 1); ctx.restore(); }
    q = Game.player; if (!A && G && G.v > 0 && q.tr.clone && q.alive) { a = q.ang + HALF; h = 32 * ease(2 - G.v * 2); ctx.save(); ctx.globalAlpha = Math.min(1, G.v * 2.5); car2(ctx, q.x + Math.cos(a) * h, q.y + Math.sin(a) * h, q.r * 1.15, q.ang, q.ang, 1, 0, 0, { chr: q.char.id, skin: q.skin }); ctx.restore(); }
    if (!A) return;
    up = ease(A.up); R = K.ring * up;
    ctx.save(); ctx.lineCap = 'round';
    if (R > 4) {
      ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = '#d7e3eb'; ctx.beginPath(); ctx.arc(A.x, A.y, R, 0, TAU); ctx.fill(); ctx.clip();
      ctx.globalAlpha = 0.55; ctx.strokeStyle = '#9fbdd1'; ctx.lineWidth = 2; ctx.beginPath();
      for (i = -9; i <= 9; i++) { ctx.moveTo(A.x + i * 50, A.y - R); ctx.lineTo(A.x + i * 50, A.y + R); ctx.moveTo(A.x - R, A.y + i * 50); ctx.lineTo(A.x + R, A.y + i * 50); } ctx.stroke();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = K.blue; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(A.x, A.y, K.col.R, 0, TAU); ctx.stroke();
      ctx.restore();
      pad2(ctx, A.x, A.y, A.gan);
    }
    for (i = 0; i < K.n; i++) {
      q = A.segs[i]; h = ease(A.up * 1.8 - q.d); if (h <= 0.01) continue;
      ctx.save(); ctx.translate(q.cx, q.cy); ctx.rotate(q.a); ctx.globalAlpha = h; ctx.fillStyle = '#f2f7fb'; ctx.strokeStyle = '#33485a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-14 * h, -34, 28 * h, 68); ctx.fill(); ctx.stroke();
      ctx.fillStyle = i % 5 ? K.blue : '#ffb02e'; ctx.fillRect(-4, -26, 6, 52); ctx.restore();
    }
    if (A.ax > 0.01 && !A.end) {
      ctx.globalAlpha = A.ax; var ca = Math.cos(A.th), sa = Math.sin(A.th), L = (K.ring - 36) * A.ax;
      ctx.strokeStyle = K.blue; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(A.x - ca * L, A.y - sa * L); ctx.lineTo(A.x + ca * L, A.y + sa * L); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 60; ctx.stroke(); ctx.setLineDash([]);
      if (A.mi && A.mi.e) { ctx.strokeStyle = K.pr; ctx.lineWidth = 5; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(A.x + sa * L, A.y - ca * L); ctx.lineTo(A.x - sa * L, A.y + ca * L); ctx.stroke(); ctx.setLineDash([]); }
      for (i = 0; i < 4; i++) { c = A.C[i]; if (!c.on || !c.use) continue; refl(c.x, c.y, A.th, O); a = 0.5 + 0.5 * Math.sin(t * 6); ctx.globalAlpha = A.ax * (0.28 + 0.14 * a) * (0.4 + 0.6 * c.lit); ctx.fillStyle = K.gold; ctx.beginPath(); ctx.arc(O.x, O.y, K.mir.gold, 0, TAU); ctx.fill(); ctx.globalAlpha = A.ax; ctx.strokeStyle = '#c8801c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(O.x, O.y, K.mir.gold - 4 * a, 0, TAU); ctx.stroke(); }
      if (Game.player.alive) { q = Game.player; ctx.strokeStyle = '#33485a'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.globalAlpha = 0.6 * A.ax; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(A.e.x, A.e.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = A.ax; }
      refl(Game.player.x + Input.move.x * 110, Game.player.y + Input.move.y * 110, A.th, O); ctx.strokeStyle = K.pr; ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.beginPath(); ctx.moveTo(A.e.x, A.e.y); ctx.lineTo(O.x, O.y); ctx.stroke(); ctx.setLineDash([]);
    }
    if (!A.end) {
      ctx.strokeStyle = K.blue; ctx.lineWidth = 7; ctx.lineCap = 'butt'; ctx.setLineDash([8, 6]);
      for (i = 0; i + 1 < A.tr.length; i++) { q = A.tr[i]; c = A.tr[i + 1]; a = 0.7 * (1 - (t - c.t) / 1.5); if (a <= 0) break; ctx.globalAlpha = a; for (j = -1; j < 2; j += 2) { h = j * A.e.r * 0.62; ctx.beginPath(); ctx.moveTo(q.x - Math.sin(q.h) * h, q.y + Math.cos(q.h) * h); ctx.lineTo(c.x - Math.sin(c.h) * h, c.y + Math.cos(c.h) * h); ctx.stroke(); } }
      ctx.setLineDash([]); ctx.lineCap = 'round'; ctx.globalAlpha = 1;
      q = Cos.cur('auras'); if (q.col && A.pr >= 1) { c = Player.auraCv; Player.auraCv = A.au2; Player.drawAura(ctx, A.e, q, A.e.r * 2.4); A.au2 = Player.auraCv; Player.auraCv = c; }
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < 4; i++) {
      c = A.C[i]; h = c.g * (A.end ? A.up : 1); if (h < 0.02) continue; var rr = K.col.r * h;
      ctx.fillStyle = '#5d7286'; ctx.strokeStyle = '#22303c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x, c.y, rr + 5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = K.cu; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(0, rr - 3), 0, TAU); ctx.stroke();
      ctx.fillStyle = c.on ? (c.lit > 0.4 && c.use ? K.gold : K.pr) : '#39454f'; ctx.beginPath(); ctx.arc(c.x, c.y, rr * 0.55, 0, TAU); ctx.fill();
      if (c.lit > 0.05) { ctx.strokeStyle = c.use ? K.gold : K.pr; ctx.globalAlpha = c.lit; ctx.lineWidth = 3; for (j = 0; j < 3; j++) zig(ctx, c.x, c.y, t * 2 + j * 2.1, 44, j + i); ctx.globalAlpha = 1; }
    }
    for (i = 0; i < A.H.length; i++) {
      q = A.H[i];
      if (q.k === 'i') { a = Math.min(1, q.age * 5, (q.T - q.age) * 2); ctx.globalAlpha = 0.45 * a; ctx.fillStyle = '#a8e2ff'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.9 * a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); for (j = 0; j < 6; j++) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.cos(j * 1.047 + 0.3) * q.r * 0.85, q.y + Math.sin(j * 1.047 + 0.3) * q.r * 0.85); } ctx.stroke(); }
      else if (q.k === 't') { h = ease(q.age / 0.6) * Math.min(1, (q.T - q.age) * 3); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(h, h); ctx.fillStyle = '#e4f1fa'; ctx.strokeStyle = '#1d4f86'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(4 - q.rc * 5, -5, 26, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = K.c; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill(); ctx.restore(); }
      else if (q.k === 's') for (j = 0; j < q.n; j++) {
        a = q.a + j / q.n * TAU; ctx.save(); ctx.translate(q.x + Math.cos(a) * q.R, q.y + Math.sin(a) * q.R); ctx.rotate(t * 14); ctx.fillStyle = '#eaf5fc'; ctx.strokeStyle = K.c; ctx.lineWidth = 3; ctx.beginPath();
        for (h = 0; h < 16; h++) { var r2 = h % 2 ? 24 : 15; ctx.lineTo(Math.cos(h / 16 * TAU) * r2, Math.sin(h / 16 * TAU) * r2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
    for (i = 0; i < A.H.length; i++) { q = A.H[i]; if (q.k !== 'b' || !q.fly) continue; a = 1 - q.t / q.T; h = 4 * a * (1 - a) * 120; c = q.x0 + (q.x - q.x0) * a; j = q.y0 + (q.y - q.y0) * a; ctx.globalAlpha = 0.25; ctx.fillStyle = '#0b2a44'; ctx.beginPath(); ctx.arc(c, j, 7, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#ffe2b0'; ctx.strokeStyle = K.c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c, j - h, 9, 0, TAU); ctx.fill(); ctx.stroke(); }
    for (i = 0; i < A.Z.length; i++) { q = A.Z[i]; ctx.globalAlpha = Math.min(1, q.t * 5); ctx.strokeStyle = q.g ? K.gold : K.pr; ctx.lineWidth = 11; zig(ctx, q.x, q.y, q.a, q.len, q.s); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; zig(ctx, q.x, q.y, q.a, q.len, q.s); }
    ctx.globalAlpha = 1;
    if (A.mi) car2(ctx, A.mi.x, A.mi.y, A.mi.r, A.mi.hd, A.mi.ta, A.mi.pr, 0, 0, A);
    if (A.end && A.die < 1.6) car2(ctx, A.dx, A.dy, K.size * 13, A.hd, A.ta, 1 - A.die / 1.6, 0, 0.6, A);
    ctx.restore();
  }
  function drawE(ctx, e) {
    var p = Game.player, z = e.state === 'sleep', r = K.size * p.r;
    if (z || !A) { car2(ctx, e.x, e.y, r, -HALF, -HALF, 0.45 + 0.3 * Math.sin(Game.time * 0.9), 0, 0, { chr: p.char.id, skin: p.skin }); return; }
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#0b2a44'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 7, r * 1.2, r, 0, 0, TAU); ctx.fill(); ctx.restore();
    car2(ctx, e.x, e.y, r, A.hd, A.ta, A.pr, A.op, A.hot, A);
    var n = nextIc(e), im = n && icon(n.ic), s = n && n.on ? 1.15 + 0.1 * Math.sin(Game.time * 14) : 0.85;
    if (!im) return;
    ctx.save(); ctx.translate(e.x, e.y - r - 34); ctx.scale(s, s); ctx.fillStyle = n.on ? K.c : '#17456f'; ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill(); ctx.stroke(); ctx.drawImage(im, -13, -13, 26, 26); ctx.restore();
  }
  function nextIc(e) {
    var m = e.m;
    if (!A || A.end || A.pr < 1 || e.openT > 0 || m.act > 4) return null;
    return { ic: A.L[m.s % A.L.length].ic, on: m.act > 0 };
  }

  var X = F.V, P = null, TOP = 2.6;
  function bld(fn) {
    return Models.build(function (raw) {
      fn(function (w, h, d, c, x, y, z, rx, ry, rz, gl) { raw(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz, 1, 1, 1, gl); },
        function (r0, r1, h, n, c, x, y, z, gl) { raw(new THREE.CylinderGeometry(r0, r1, h, n), c, x, y, z, 0, 0, 0, 1, 1, 1, gl); },
        function (r, w, n, c, x, y, z, gl) { raw(new THREE.TorusGeometry(r, w, 5, n), c, x, y, z, HALF, 0, 0, 1, 1, 1, gl); }, raw);
    });
  }
  function padG() {
    return bld(function (bx, cy, to) {
      cy(66, 69, 2, 20, '#b7c8d4', 0, 1.2, 0); cy(57, 58, 0.8, 20, '#edf4f8', 0, 2.4, 0);
      to(48, 1.1, 36, '#49b8ff', 0, 2.8, 0, 'glow'); to(27, 0.8, 28, '#2f8fe8', 0, 2.8, 0, 'glow');
      for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; bx(9, 0.7, i % 2 ? 1.6 : 3.4, i % 2 ? '#7fa6c0' : '#ffb02e', Math.cos(a) * 56, 3, Math.sin(a) * 56, 0, -a, 0); }
      [-1, 1].forEach(function (s) { bx(30, 1.4, 50, '#8397a6', s * 84, 1.4, 0); bx(24, 0.6, 44, '#2c3c49', s * 84, 2.2, 0); });
    });
  }
  function gantG() {
    return bld(function (bx, cy, to) {
      [-1, 1].forEach(function (s) {
        var x = s * 84;
        bx(22, 20, 40, '#e2eaf0', x, 10, 0); bx(23, 4, 41, '#ffb02e', x, 17, 0); bx(23.4, 4.2, 9, '#26333d', x, 17, 8, 0, 0, 0); bx(23.4, 4.2, 9, '#26333d', x, 17, -10);
        cy(5, 5, 92, 8, '#8fa4b3', x, 62, -11); cy(5, 5, 92, 8, '#8fa4b3', x, 62, 11); bx(5, 88, 7, '#33485a', x + s * 5, 62, 0); bx(20, 7, 38, '#e2eaf0', x, 108, 0); bx(4, 3, 26, '#5fd8ff', x - s * 9, 110, 0, 0, 0, 0, 'glow');
        for (var i = 0; i < 7; i++) bx(1.4, 1.6, 16, '#5fd8ff', x - s * 1.5, 28 + i * 12, 0, 0, 0, 0, 'glow');
      });
    });
  }
  function barG() {
    return bld(function (bx, cy, to, raw) {
      bx(166, 6, 7, '#dfe8ee', 0, 8, -9); bx(166, 6, 7, '#dfe8ee', 0, 8, 9); bx(168, 2, 4, '#33485a', 0, 12, 0);
      [-1, 1].forEach(function (s) { bx(18, 14, 32, '#46586a', s * 84, 8, 0); });
      bx(26, 15, 28, '#f4f8fb', 0, 13, 0); bx(27, 4, 29, '#2f8fe8', 0, 15, 0); raw(new THREE.CylinderGeometry(6, 1.6, 10, 8), '#d08a4c', 0, 2, 0);
      bx(118, 1.4, 1.8, '#c8f6ff', 0, 0, 0, 0, 0, 0, 'glow'); bx(1.8, 1.4, 74, '#c8f6ff', 0, 0, 0, 0, 0, 0, 'glow');
    });
  }
  function wallG(v) {
    return bld(function (bx, cy, to) {
      bx(15, 6, 67, '#43566a', 0, 3, 0); bx(10, 46, 64, '#edf3f7', 0, 28, 0); bx(13, 5, 67, '#c4d3de', 0, 53, 0); bx(11.4, 7, 64.4, '#2f8fe8', 0, 13, 0); bx(11, 1.2, 64.2, '#8ea5b5', 0, 35, 0);
      bx(1.6, 2.6, 58, '#7fe9ff', -6.4, 48, 0, 0, 0, 0, 'glow'); bx(1.6, 2.6, 58, '#7fe9ff', 6.4, 48, 0, 0, 0, 0, 'glow');
      [-21, 21].forEach(function (z) { bx(4, 38, 5, '#5b6e7e', 11, 19, z, 0, 0, 0.36); bx(12, 3, 8, '#43566a', 14, 1.5, z); });
      var i;
      if (v === 1) for (i = 0; i < 5; i++) bx(12, 1.8, 34, '#33485a', 0, 21 + i * 3, 0, 0, 0, 0.35);
      if (v === 2) { bx(12.4, 20, 40, '#1c2a35', 0, 28, 0); [-6.6, 6.6].forEach(function (x) { for (i = 0; i < 6; i++) bx(0.8, 3 + (i * 5 % 11), 3.4, i === 3 ? '#ffb02e' : '#5fd8ff', x, 23 + (i * 5 % 11) / 2, -14 + i * 5.6, 0, 0, 0, 'glow'); }); }
    });
  }
  function colG() {
    return bld(function (bx, cy, to) {
      var i, a;
      cy(28, 32, 8, 8, '#43566a', 0, 4, 0); cy(22, 27, 5, 8, '#edf3f7', 0, 10.5, 0); cy(9, 12, 58, 10, '#cfdde7', 0, 40, 0);
      for (i = 0; i < 6; i++) to(15 - i * 0.6, 2.7, 14, i % 2 ? '#b9733a' : '#dd9a5c', 0, 18 + i * 6.6, 0);
      for (i = 0; i < 3; i++) cy(18 - i * 2.6, 18 - i * 2.6, 2.6, 12, '#f6fafc', 0, 58 + i * 5.4, 0);
      for (i = 0; i < 4; i++) { a = i / 4 * TAU + 0.4; bx(3, 22, 4, '#5b6e7e', Math.cos(a) * 14, 80, Math.sin(a) * 14, 0, -a, -0.3); bx(26, 3, 5, '#ffb02e', Math.cos(a) * 24, 8.5, Math.sin(a) * 24, 0, -a, 0); }
    });
  }
  function turG() {
    return bld(function (bx, cy, to, raw) {
      for (var i = 0; i < 3; i++) { var a = i / 3 * TAU + 0.5; bx(17, 3.4, 6, '#3f6f9c', Math.cos(a) * 11, 3, Math.sin(a) * 11, 0, -a, 0); }
      cy(9, 12, 11, 8, '#7fb6dc', 0, 9, 0); raw(new THREE.IcosahedronGeometry(12, 1), '#e2f3fd', 0, 19, 0, 0, 0, 0, 1, 0.82, 1); bx(26, 6, 7, '#dcecf7', 17, 20, 0); bx(5, 8, 9, '#2c5f92', 30, 20, 0); bx(3, 4, 8, '#ff4a32', 10.5, 23, 0, 0, 0, 0, 'glow');
    });
  }
  function sawG() {
    return bld(function (bx, cy, to) {
      cy(20, 20, 3.4, 16, '#dcecf7', 0, 0, 0); cy(9, 9, 5, 10, '#2f6fae', 0, 0, 0); to(20, 1.5, 20, '#ff6a4a', 0, 0, 0, 'glow');
      for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; bx(11, 3, 6, '#f4fafd', Math.cos(a) * 21, 0, Math.sin(a) * 21, 0, -a + 0.6, 0); }
    });
  }

  function blue(V, u, glow) {
    var m = (glow ? V.matGlow : V.matLit).clone();
    m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = 1;
    m.onBeforeCompile = function (s) {
      for (var k in u) s.uniforms[k] = u[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCl = position;');
      var f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl; uniform float uT; uniform float uP; uniform float uO; uniform float uH;');
      if (glow) { s.fragmentShader = f.replace('#include <color_fragment>', '#include <color_fragment>\n  if (vCl.y > uP) discard;\n  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.35, 0.9, 1.0), vec3(1.0, 0.72, 0.25), uO), 0.7);'); return; }
      s.fragmentShader = f.replace('#include <color_fragment>', ['#include <color_fragment>', '  if (vCl.y > uP) discard;',
        '  float hole = sin(vCl.x * 2.7 + 0.8) + sin(vCl.z * 3.3 + 2.1) + sin(vCl.y * 4.1 + vCl.x * 1.9);',
        '  vec2 g1 = abs(fract(vec2(vCl.x + vCl.y * 0.7 + vCl.z, vCl.x - vCl.y * 0.7 - vCl.z) * 5.0) - 0.5);',
        '  if (hole > 1.3 && max(g1.x, g1.y) < 0.34) discard;',
        '  float lum = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11));',
        '  vec3 bl = mix(vec3(0.004, 0.075, 0.40), vec3(0.42, 0.80, 1.0), smoothstep(0.0, 0.5, lum));',
        '  diffuseColor.rgb = mix(diffuseColor.rgb, bl, 0.84) * (0.84 + 0.16 * step(0.24, fract(vCl.y * 12.0)));',
        '  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.60, 0.16), uO * 0.78);', '  diffuseColor.a = 0.95;'].join('\n'))
        .replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>',
          '  float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);',
          '  float scan = 1.0 - smoothstep(0.0, 0.07, abs(vCl.y - fract(uT * 0.42) * 2.4)), edge = 1.0 - smoothstep(0.0, 0.1, uP - vCl.y);',
          '  totalEmissiveRadiance += mix(vec3(0.06, 0.42, 0.95), vec3(1.0, 0.55, 0.08), uO) * (rim * 0.55 + 0.1 + uH * 0.3 + uO * 0.06) + vec3(0.45, 0.92, 1.0) * (scan * 0.7 + edge * 1.5);',
          '  if (hole > 1.3) totalEmissiveRadiance += vec3(0.04, 0.26, 0.5);'].join('\n'));
    };
    return m;
  }
  function edge3(u) {
    var m = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    m.onBeforeCompile = function (s) {
      for (var k in u) s.uniforms[k] = u[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCl = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCl; uniform float uT; uniform float uP; uniform float uO; uniform float uH;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  if (vCl.y > uP) discard;\n  float sc = 1.0 - smoothstep(0.0, 0.25, abs(vCl.y - fract(uT * 0.42) * 2.4));\n  diffuseColor = vec4(mix(mix(vec3(0.42, 0.86, 1.0), vec3(1.0, 0.86, 0.5), uO), vec3(1.0), clamp(sc + uH, 0.0, 1.0) * 0.8), 0.62 + 0.38 * max(sc, uO));');
    };
    return m;
  }
  function floorT() {
    var S = 1024, c = document.createElement('canvas'), g, i, h, k = S / 2 / (K.ring + 22); c.width = c.height = S; g = c.getContext('2d');
    g.fillStyle = '#c4d1db'; g.fillRect(0, 0, S, S);
    for (i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.26)' : 'rgba(80,115,142,.10)'; g.fillRect(Math.floor(Math.random() * 20) * 53.5, Math.floor(Math.random() * 20) * 53.5, 53.5, 53.5); }
    for (i = 0; i <= 20; i++) { g.strokeStyle = i % 4 ? 'rgba(110,150,178,.42)' : 'rgba(47,120,190,.6)'; g.lineWidth = i % 4 ? 1.4 : 2.6; g.beginPath(); g.moveTo(i * 53.5 - 23, 0); g.lineTo(i * 53.5 - 23, S); g.moveTo(0, i * 53.5 - 23); g.lineTo(S, i * 53.5 - 23); g.stroke(); }
    g.translate(S / 2, S / 2); g.scale(k, k);
    g.strokeStyle = 'rgba(47,143,232,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, K.col.R, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, K.col.R - 9, 0, TAU); g.stroke();
    for (i = 0; i < 72; i++) { h = K.col.R - (i % 6 ? 24 : 36); g.strokeStyle = 'rgba(47,120,190,.62)'; g.lineWidth = i % 6 ? 1.6 : 3; g.beginPath(); g.moveTo(Math.cos(i / 72 * TAU) * (K.col.R - 13), Math.sin(i / 72 * TAU) * (K.col.R - 13)); g.lineTo(Math.cos(i / 72 * TAU) * h, Math.sin(i / 72 * TAU) * h); g.stroke(); }
    g.strokeStyle = 'rgba(47,143,232,.5)'; g.lineWidth = 19; g.beginPath(); g.arc(0, 0, 104, 0, TAU); g.stroke(); g.strokeStyle = '#f7fbfd'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 104, 0, TAU); g.stroke();
    for (i = 0; i < 72; i++) { g.strokeStyle = i % 2 ? '#f0a72c' : '#33424e'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, K.ring - 44, i / 72 * TAU, (i + 1) / 72 * TAU); g.stroke(); }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function badge() { var c = document.createElement('canvas'), t; c.width = c.height = 96; t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { g: c.getContext('2d'), t: t, key: '' }; }
  function badgeSet(b, ch, on) {
    var im = icon(ch), key = ch + on + !!im, g = b.g;
    if (b.key === key) return; b.key = key;
    g.clearRect(0, 0, 96, 96); g.fillStyle = on ? '#e8402a' : '#123a5e'; g.strokeStyle = '#eaf6ff'; g.lineWidth = 6; g.beginPath(); g.arc(48, 48, 42, 0, TAU); g.fill(); g.stroke();
    if (im) g.drawImage(im, 17, 17, 62, 62); b.t.needsUpdate = true;
  }

  function batches(V, add) {
    var mk = function (g, n) { var b = add(new View3D.Batch(g.geo, V.matLit, n, true)), q; b.mesh.castShadow = true; b.mesh.renderOrder = 2; if (g.glow) { q = add(new View3D.Batch(g.glow, V.matGlow, n, true, b)); q.mesh.renderOrder = 2; } b.gl = q; return b; };
    var own = function (mesh) { var o = { n: 0, mesh: mesh }; mesh.visible = false; mesh.frustumCulled = false; o.begin = function () { o.n = 0; }; o.end = function () { mesh.visible = o.n > 0; }; return add(o); };
    P = X.clb = { pad: mk(padG(), 1), gant: mk(gantG(), 1), bar: mk(barG(), 1), wall: [mk(wallG(0), K.n), mk(wallG(1), 10), mk(wallG(2), 10)], col: mk(colG(), 4), tur: mk(turG(), 6), saw: mk(sawG(), 8), rig: [] };
    P.ball = add(new View3D.Batch(Models.build(function (raw) { raw(new THREE.IcosahedronGeometry(1, 2), '#ffffff', 0, 0, 0, 0, 0, 0, 1, 1, 1, 'glow'); }).glow, V.matGlow, 8, true)); P.ball.mesh.renderOrder = 2;
    P.floor = own(new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-HALF), new THREE.MeshLambertMaterial({ map: floorT(), transparent: true, depthWrite: false })));
    P.floor.mesh.receiveShadow = true; P.floor.mesh.renderOrder = 1.4;
    var u = { uT: { value: 0 }, uK: { value: 0 } };
    P.mir = own(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU;\nvoid main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uT; uniform float uK; varying vec2 vU;\nvoid main() { float e = smoothstep(0.0, 0.08, vU.x) * smoothstep(0.0, 0.08, 1.0 - vU.x); float a = pow(1.0 - vU.y, 1.7) * (0.42 + 0.2 * sin(vU.x * 70.0 - uT * 5.0) * sin(vU.x * 23.0 + uT * 2.0)); gl_FragColor = vec4(0.16, 0.60, 1.0, a * e * uK);\n#include <colorspace_fragment>\n}' })));
    P.mir.u = u; P.mir.mesh.renderOrder = 5.5;
    for (var i = 0; i < 2; i++) {
      var w = { uT: { value: 0 }, uP: { value: TOP }, uO: { value: 0 }, uH: { value: 0 } }, r = { u: w, m: blue(V, w, false), mg: blue(V, w, true), me: edge3(w), g: new THREE.Group(), ch: new THREE.Group(), tu: new THREE.Group(), ba: new THREE.Group(), key: '', L: [] };
      r.g.add(r.ch); r.g.add(r.tu); r.tu.add(r.ba); r.o = own(r.g); r.b = badge();
      if (!i) { r.s = own(new THREE.Sprite(new THREE.SpriteMaterial({ map: r.b.t, transparent: true, depthTest: false, depthWrite: false }))); r.s.mesh.renderOrder = 9; }
      P.rig.push(r);
    }
  }
  var oldB = X.batches;
  X.batches = function (V, add) { oldB.call(this, V, add); batches(V, add); };

  function parts(chr, skin, gid, p) {
    var sk = Content.skin(skin), m = Models.player(chr, sk, gid, ''), k = p ? Models.kit(chr, sk, gid, '', p.skills, p.evo, p.tr && p.tr.driller) : { chassis: {}, turret: {}, barrel: {} };
    var j = function (a, b) { return a && b ? THREE.mergeGeometries([a, b]) || a : a || b || null; };
    return { ch: [j(m.chassis.geo, k.chassis.geo), j(m.chassis.glow, k.chassis.glow)], tu: [j(m.turret.geo, k.turret.geo), j(m.turret.glow, k.turret.glow)], ba: [j(m.barrel.geo, k.barrel.geo), j(m.barrel.glow, k.barrel.glow)] };
  }
  function build(key, chr, skin, gid) {
    if (P.rig[0].key === key) return;
    var q = parts(chr, skin, gid, Game.player), old = P.geo, k, i;
    for (k in q) if (q[k][0]) q[k][2] = new THREE.EdgesGeometry(q[k][0], 32);
    P.geo = q;
    P.rig.forEach(function (r) {
      r.key = key; r.L.forEach(function (m) { m.parent.remove(m); }); r.L = [];
      ['ch', 'tu', 'ba'].forEach(function (n) { for (i = 0; i < 2; i++) if (q[n][i]) { var m = new THREE.Mesh(q[n][i], i ? r.mg : r.m); m.renderOrder = 3.5; m.castShadow = !i; r[n].add(m); r.L.push(m); } if (q[n][2]) { m = new THREE.LineSegments(q[n][2], r.me); m.renderOrder = 3.6; r[n].add(m); r.L.push(m); } });
    });
    if (old) for (k in old) for (i = 0; i < 3; i++) if (old[k][i]) old[k][i].dispose();
  }
  function rig(i, x, h, y, r, hd, ta, pr, op, hot, rc) {
    var q = P.rig[i]; if (pr <= 0.01) return;
    q.o.n = 1; q.g.position.set(x, h, y); q.g.scale.set(r, r, r); q.ch.rotation.y = -hd; q.tu.rotation.y = -ta; q.ba.position.x = -(rc || 0) * 0.22;
    q.u.uT.value = Game.time; q.u.uP.value = pr >= 1 ? 9 : pr * TOP; q.u.uO.value = op; q.u.uH.value = hot;
  }
  function printer(V, x, y, k, pr) {
    var W = V.markCol('#ffffff'), up = ease(k);
    P.pad.put(x, 0, y, 0, 1, 1, 1);
    if (up < 0.02) return;
    P.gant.put(x, -118 * (1 - up), y, 0, 1, 1, 1);
    P.bar.put(x, 6 + pr * TOP * K.size * 13 - 118 * (1 - up), y, 0, 1, 1, 1);
    V.halo(x, 30, y, 90, V.markCol(K.pr), 0.3 * up);
  }
  function zag(V, x, y, a, len, s, col, w, al) {
    var px = x, py = y, i, u, o, nx, ny, f = Math.floor(Game.time * 30) * 1.9, W = V.markCol('#ffffff'), k;
    for (i = 1; i <= 8; i++) {
      u = i / 8; o = i < 8 ? Math.sin(s + i * 2.7 + f) * 17 : 0; nx = x + Math.cos(a) * len * u - Math.sin(a) * o; ny = y + Math.sin(a) * len * u + Math.cos(a) * o;
      k = V.lines.line(px, py, nx, ny, w, 26); V.lines.strip(k, col, len / 8, 0, 1, al); k = V.lines.line(px, py, nx, ny, w * 0.36, 27); V.lines.strip(k, W, len / 8, 0, 0, al); px = nx; py = ny;
    }
  }
  function mow(V, x, y, R, key) {
    var L = V.decoList, i, j, n, N, q;
    if (L) for (i = 0; i < L.length; i++) {
      N = L[i].near; if (L[i].clK === key || !N || !N.length) continue;
      L[i].clK = key;
      for (j = n = 0; j < N.length; j++) { q = N[j]; if (q.k.indexOf('f_trunk') && U.dist2(q.x, q.y, x, y) < R * R) continue; N[n++] = q; }
      if (n < N.length) { N.length = n; X.nSrc = null; }
    }
  }
  function sync(V) {
    if (!P) return;
    var t = Game.time, p = Game.player, e = B && !B.dead ? B : null, W = V.markCol('#ffffff'), CP = V.markCol(K.pr), CG = V.markCol(K.gold), CB = V.markCol(K.blue), CO = V.markCol('#ff9d12'), i, j, q, c, k, h, a, up, R, m;
    if (!A && G && G.v > 0 && p.tr.clone && p.alive && !(e && e.state === 'sleep' && U.dist2(e.x, e.y, p.x, p.y) < 1e6)) { build('z:' + p.char.id + p.skin + p.gun.id, p.char.id, p.skin, p.gun.id); a = p.ang + HALF; k = 1 - G.v; rig(1, p.x + Math.cos(a) * 30 * ease(k * 2), 0, p.y + Math.sin(a) * 30 * ease(k * 2), p.r, p.ang, p.ang, G.v > 0.35 ? 1 : G.v / 0.35, 0, 0.6, 0); }
    if (e && e.state === 'sleep' && (!A || A.e !== e)) {
      mow(V, e.x, e.y, 124, 'z' + Math.round(e.x) + ':' + Math.round(e.y)); build('z:' + p.char.id + p.skin + p.gun.id, p.char.id, p.skin, p.gun.id);
      k = 0.42 + 0.22 * Math.sin(t * 0.9); printer(V, e.x, e.y, 1, k); rig(0, e.x, 2, e.y, K.size * p.r, -HALF, -HALF, k, 0, 0, 0); return;
    }
    if (!A) return;
    if (!A.key) A.key = 'a' + (++X.clN || (X.clN = 1)) + A.chr + A.skin + A.gun.id;
    build(A.key, A.chr, A.skin, A.gun.id); if (!A.end) mow(V, A.x, A.y, K.ring + 40, A.key);
    up = ease(A.up); R = (K.ring + 22) * up;
    if (R > 4) { P.floor.n = 1; P.floor.mesh.position.set(A.x, 1.1, A.y); P.floor.mesh.scale.set(R, 1, R); if (up < 1) { j = V.rings.put(A.x, 2, A.y, 0, R, 1, R); V.rings.disc(j, CP, 9 / R, 0, 0, 0.9); } }
    if (up > 0.3) printer(V, A.x, A.y, A.end ? 0 : A.gan, A.mi && !A.mi.e ? A.mi.pr * K.mini.r : A.pr);
    for (i = 0; i < K.n; i++) { q = A.segs[i]; h = ease(A.up * 1.8 - q.d); if (h < 0.02) continue; P.wall[i % 8 === 3 ? 1 : i % 8 === 7 ? 2 : 0].put(q.cx, -60 * (1 - h), q.cy, q.a, 1, 1, 1.13); }
    for (i = 0; i < 4; i++) {
      c = A.C[i]; h = c.g * (A.end ? up : 1); if (h < 0.02) continue; q = c.use && c.lit > 0.05 ? CO : CP;
      P.col.put(c.x, -100 * (1 - ease(h)), c.y, c.a, 1, 1, 1);
      k = 10 + 2 * Math.sin(t * 9 + i) * c.lit; j = P.ball.put(c.x, 88 - 100 * (1 - ease(h)), c.y, 0, k, k, k); P.ball.tint(j, c.on ? q : V.markCol('#2b3a46'), c.on ? 1 + 0.5 * c.lit : 1);
      if (c.on) V.halo(c.x, 88, c.y, 34 + 44 * c.lit, q, 0.35 + 0.4 * c.lit);
      j = V.rings.put(c.x, 1.7, c.y, 0, 46, 1, 46); V.rings.disc(j, c.lit > 0.05 ? q : CB, 0.09, 0, 0.12 + 0.2 * c.lit, 0.8 * h);
      if (c.lit > 0.3) for (j = 0; j < 2; j++) zag(V, c.x, c.y, t * 2.3 + j * Math.PI + i, 40, i * 7 + j, q, 7, 0.8 * c.lit);
      if (c.fl > 0) { j = V.glows.put(c.x, 2, c.y, 0, 150, 1, 150); V.glows.disc(j, CG, 0, 1.5, 1, c.fl); }
    }
    if (A.ax > 0.01 && !A.end) {
      var ca = Math.cos(A.th), sa = Math.sin(A.th), L = (K.ring - 36) * A.ax;
      j = V.lines.line(A.x - ca * L, A.y - sa * L, A.x + ca * L, A.y + sa * L, 34, 1.9); V.lines.strip(j, CB, L * 2, -70, 2, 0.95 * A.ax); j = V.lines.line(A.x - ca * L, A.y - sa * L, A.x + ca * L, A.y + sa * L, 6, 2.1); V.lines.strip(j, W, L * 2, 0, 0, 0.9 * A.ax);
      if (A.mi && A.mi.e) { h = -sa * L; k = ca * L; j = V.lines.line(A.x - h, A.y - k, A.x + h, A.y + k, 9, 1.8); V.lines.strip(j, CP, L * 2, 30, 2, 0.7 * A.ax); }
      P.mir.n = 1; P.mir.mesh.position.set(A.x, 2, A.y); P.mir.mesh.rotation.y = -A.th; P.mir.mesh.scale.set(L * 2, 52, 1); P.mir.u.uT.value = t; P.mir.u.uK.value = A.ax;
      for (i = 0; i < 4; i++) {
        c = A.C[i]; if (!c.on || !c.use) continue; refl(c.x, c.y, A.th, O); k = K.mir.gold; a = 0.5 + 0.5 * Math.sin(t * 6);
        j = V.rings.put(O.x, 1.9, O.y, 0, k, 1, k); V.rings.disc(j, CO, 0.15, 0, 0.3 + 0.3 * c.lit + 0.1 * a, A.ax); h = k * (1 - (t * 0.8) % 1); j = V.rings.put(O.x, 2, O.y, 0, h, 1, h); V.rings.disc(j, V.markCol('#fff3d0'), 0.1, 0, 0, 0.8 * A.ax * c.lit);
        j = V.glows.put(O.x, 1.8, O.y, 0, k * 1.5, 1, k * 1.5); V.glows.disc(j, CG, 0, 1.6, 1, (0.18 + 0.2 * c.lit) * A.ax); j = V.lines.line(O.x, O.y, c.x, c.y, 8, 1.8); V.lines.strip(j, CO, U.dist(O.x, O.y, c.x, c.y), 24, 0, 0.8 * A.ax);
      }
      if (e && p.alive) { j = V.lines.line(p.x, p.y, e.x, e.y, 6, 1.9); V.lines.strip(j, W, U.dist(p.x, p.y, e.x, e.y), 20, 0, 0.75 * A.ax); a = (p.x - A.x) * ca + (p.y - A.y) * sa; j = V.rings.put(A.x + ca * a, 2.2, A.y + sa * a, 0, 13, 1, 13); V.rings.disc(j, W, 0.2, 0, 0.35, 0.9 * A.ax); }
      refl(p.x + Input.move.x * 120, p.y + Input.move.y * 120, A.th, O); k = U.dist(O.x, O.y, A.e.x, A.e.y); if (k > 20) { j = V.lines.line(A.e.x, A.e.y, O.x, O.y, 11, 2.2); V.lines.strip(j, CP, k, 18, 0, 0.8 * A.ax); j = V.rings.put(O.x, 2.1, O.y, 0, 24, 1, 24); V.rings.disc(j, CP, 0.16, 0, 0.12, 0.8 * A.ax); }
    }
    for (i = 0; i < A.H.length; i++) {
      q = A.H[i];
      if (q.k === 'i') { a = Math.min(1, q.age * 5, (q.T - q.age) * 2); j = V.rings.put(q.x, 1.6, q.y, 0, q.r, 1, q.r); V.rings.disc(j, V.markCol('#8fd6ff'), 0.05, 0.4, 0.5, 0.85 * a); for (j = 0; j < 6; j++) { h = j * 1.047 + q.x; k = V.lines.line(q.x + Math.cos(h) * 12, q.y + Math.sin(h) * 12, q.x + Math.cos(h + 0.12) * q.r * 0.9, q.y + Math.sin(h + 0.12) * q.r * 0.9, 7, 1.8); V.lines.strip(k, W, q.r, -50, 0, 0.8 * a); } }
      else if (q.k === 't') { h = ease(q.age / 0.6) * Math.min(1, (q.T - q.age) * 3); P.tur.put(q.x - Math.cos(q.a) * q.rc * 5, 0, q.y - Math.sin(q.a) * q.rc * 5, q.a, h * 1.25, h * 1.25, h * 1.25); j = V.rings.put(q.x, 1.7, q.y, 0, 30, 1, 30); V.rings.disc(j, V.markCol(K.c), 0.1, 0, 0.1, 0.7 * h); if (q.age > 0.6 && q.cd < 0.4) { j = V.lines.line(q.x, q.y, q.x + Math.cos(q.a) * 230, q.y + Math.sin(q.a) * 230, 5, 2); V.lines.strip(j, V.markCol(K.c), 230, -160, 0, 0.55); } }
      else if (q.k === 's') for (j = 0; j < q.n; j++) { a = q.a + j / q.n * TAU; k = P.saw.put(q.x + Math.cos(a) * q.R, 15, q.y + Math.sin(a) * q.R, t * 15, 1.15, 1.15, 1.15); h = V.glows.put(q.x + Math.cos(a) * q.R, 1.6, q.y + Math.sin(a) * q.R, 0, 40, 1, 40); V.glows.disc(h, V.markCol(K.c), 0, 1.5, 1, 0.5); }
      else if (q.k === 'b' && q.fly) { k = 1 - q.t / q.T; h = 4 * k * (1 - k) * 230 + 12; j = P.ball.put(q.x0 + (q.x - q.x0) * k, h, q.y0 + (q.y - q.y0) * k, 0, 8, 8, 8); P.ball.tint(j, V.markCol('#ffe2b0'), 1.3); V.halo(q.x0 + (q.x - q.x0) * k, h, q.y0 + (q.y - q.y0) * k, 34, V.markCol('#ff8a4a'), 0.6); }
    }
    for (i = 0; i < A.Z.length; i++) { q = A.Z[i]; zag(V, q.x, q.y, q.a, q.len, q.s, q.g ? CG : CP, 24, Math.min(1, q.t * 5)); }
    if (A.end) { if (A.die < 1.6 && A.e.hp <= 0) { k = 1 - A.die / 1.6; rig(0, A.dx, 0, A.dy, K.size * p.r, A.hd, A.ta, k * 0.62, 0, 0.7, 0); j = V.glows.put(A.dx, 1.8, A.dy, 0, 130 * k, 1, 130 * k); V.glows.disc(j, CP, 0, 1.5, 1, 0.8 * k); V.halo(A.dx, 30, A.dy, 120, CP, 0.6 * k); } return; }
    if (!e) return;
    m = e.m; k = e.r;
    j = V.glows.put(e.x, 1.5, e.y, 0, k * 2.4, 1, k * 2.4); V.glows.disc(j, A.op > 0.3 ? CG : CP, 0, 1.6, 1, 0.35 + 0.4 * A.op); j = V.rings.put(e.x, 1.7, e.y, 0, k * 1.55, 1, k * 1.55); V.rings.disc(j, A.op > 0.3 ? CG : CB, 0.07, 0, 0.1, 0.85);
    if (m.act === 2 && m.k === 'line') { j = V.lines.line(m.x0, m.y0, e.x, e.y, k * 1.7, 3); V.lines.strip(j, CP, U.dist(m.x0, m.y0, e.x, e.y) + 1, 0, 1, 0.7); }
    rig(0, e.x, 0, e.y, k, A.hd, A.ta, A.pr, A.op, A.hot * 0.6, A.rc);
    if (A.op > 0.3) V.halo(e.x, 34, e.y, 70, CG, 0.45 * A.op);
    for (i = 0; i + 1 < A.tr.length; i++) {
      q = A.tr[i]; c = A.tr[i + 1]; a = 0.75 * (1 - (t - c.t) / 1.5); if (a <= 0) break;
      for (j = -1; j < 2; j += 2) { h = V.lines.line(q.x - Math.sin(q.h) * j * k * 0.62, q.y + Math.cos(q.h) * j * k * 0.62, c.x - Math.sin(c.h) * j * k * 0.62, c.y + Math.cos(c.h) * j * k * 0.62, 9, 1.5); V.lines.strip(h, CB, U.dist(q.x, q.y, c.x, c.y), 8, 0, a); }
    }
    q = V.cosB.aura; c = V.cosB.auraGlow; V.cosB.aura = P.au; V.cosB.auraGlow = P.ag; V.syncAura({ x: e.x, y: e.y, st: { pickup: 1e9 } }, k); P.au = V.cosB.aura; P.ag = V.cosB.auraGlow; V.cosB.aura = q; V.cosB.auraGlow = c;
    q = V.shotLook().shape; q = q === 'bolt' ? null : V.shotSet(q, false);
    if (q) for (i = 0; i < Game.ebullets.length; i++) { c = Game.ebullets[i]; if (c.cs !== 'gun') continue; h = U.clamp(c.r, 6, 9) * 1.3; j = q.body.put(c.x, 21, c.y, c.ang + t * q.spin, h, h, h); if (j >= 0) q.body.tint(j, V.markCol(K.c), 1.3); }
    if (A.mi) rig(1, A.mi.x, 0, A.mi.y, A.mi.r, A.mi.hd, A.mi.ta, A.mi.pr, 0, 0.15, 0);
    q = nextIc(e);
    if (q) { c = P.rig[0]; badgeSet(c.b, q.ic, q.on); c.s.n = 1; h = q.on ? 46 + 5 * Math.sin(t * 16) : 34; c.s.mesh.position.set(e.x, k * 2.1 + 48, e.y - 30); c.s.mesh.scale.set(h, h, 1); c.s.mesh.material.opacity = q.on ? 1 : 0.85; }
  }
  function main() {
    var d = Save.data, q = parts(d.char || Content.chars[0].id, d.skin, d.gun || 'smg', null), L = [q.ch[0], q.tu[0], q.ba[0]].filter(Boolean), Gl = [q.ch[1], q.tu[1], q.ba[1]].filter(Boolean), S = new THREE.Matrix4().makeScale(1 / 40, 1 / 40, 1 / 40), pd = padG();
    L.forEach(function (g) { var c = g.attributes.color.array, i, l, k; for (i = 0; i < c.length; i += 3) { l = U.clamp((c[i] * 0.3 + c[i + 1] * 0.59 + c[i + 2] * 0.11) / 0.6, 0, 1); k = 0.86; c[i] += (0.015 + 0.5 * l * l - c[i]) * k; c[i + 1] += (0.13 + 0.72 * l - c[i + 1]) * k; c[i + 2] += (0.55 + 0.45 * l - c[i + 2]) * k; } });
    pd.geo.applyMatrix4(S); pd.glow.applyMatrix4(S); L.push(pd.geo); Gl.push(pd.glow);
    return { main: { geo: THREE.mergeGeometries(L), glow: THREE.mergeGeometries(Gl) }, fit: 1.9, thumb: null };
  }
  function dry(x, y) { return !!A && !A.end && A.up > 0.4 && U.dist2(x, y, A.x, A.y) < K.ring * K.ring; }
  var hw0 = F.hullWet, wd0 = F.wade;
  F.hullWet = function (x, y, d) { return dry(x, y) ? false : hw0.call(this, x, y, d); };
  if (wd0) F.wade = function (e) { return dry(e.x, e.y) ? 1 : wd0.call(this, e); };

  F.reg('clone', {
    slot: 7, floor: 75, K: K,
    def: {
      shape: 6, hpMul: 0.48, dmgMul: 1.4, speed: 0, r: 29, tier: 1, body: '#cfe9fb', trim: '#5fd8ff', phases: [0.5],
      ru: { n: 'КЛОН', d: 'Учёные отсканировали твою машину и напечатали копию. Стреляет твоей пушкой и берёт три твоих лучших способности: значок над ним - какое следующее. В ЗЕРКАЛЕ повторяет твои движения через линию на полу. Проедь через золотой круг - он влетит в столб и раскроется (урон x1.6)' },
      en: { n: 'CLONE', d: 'Scientists scanned your car and printed a copy. It fires your gun and uses your three best abilities: the icon above it shows the next one. In MIRROR it repeats your moves across the line on the floor. Drive through a gold circle and it slams into a pillar and opens up (damage x1.6)' },
      tr: { n: 'KLON', d: 'Bilim insanları arabanı tarayıp kopyasını bastı. Senin silahınla ateş eder, en iyi üç yeteneğini kullanır: üstündeki simge sıradakini gösterir. AYNA sırasında hareketlerini yerdeki çizginin öbür yanında tekrarlar. Altın daireden geç, direğe çarpıp açılır (hasar x1.6)' },
      de: { n: 'KLON', d: 'Forscher haben dein Auto gescannt und eine Kopie gedruckt. Sie schießt mit deiner Kanone und nutzt deine drei besten Fähigkeiten: Das Symbol darüber zeigt die nächste. Im SPIEGEL wiederholt sie deine Bewegungen jenseits der Linie am Boden. Fahr durch einen Goldkreis, dann rammt sie eine Säule und öffnet sich (Schaden x1.6)' },
      es: { n: 'CLON', d: 'Los científicos escanearon tu coche e imprimieron una copia. Dispara con tu arma y usa tus tres mejores habilidades: el icono de arriba muestra la siguiente. En ESPEJO repite tus movimientos al otro lado de la línea del suelo. Cruza un círculo dorado y chocará con una columna y se abrirá (daño x1.6)' },
      pt: { n: 'CLONE', d: 'Os cientistas escanearam seu carro e imprimiram uma cópia. Ela atira com a sua arma e usa suas três melhores habilidades: o ícone em cima mostra a próxima. No ESPELHO repete seus movimentos do outro lado da linha no chão. Passe por um círculo dourado e ela bate numa coluna e se abre (dano x1.6)' },
      moves: {
        ring: { ru: 'УДАРНАЯ ВОЛНА', en: 'SHOCKWAVE', tr: 'ŞOK DALGASI', de: 'DRUCKWELLE', es: 'ONDA DE CHOQUE', pt: 'ONDA DE CHOQUE' },
        line: { ru: 'ТАРАН', en: 'RAM', tr: 'KOÇBAŞI', de: 'RAMMSTOSS', es: 'EMBESTIDA', pt: 'INVESTIDA' },
        discs: { ru: 'КРУГИ ВЗРЫВОВ', en: 'BLAST CIRCLES', tr: 'PATLAMA HALKALARI', de: 'SPRENGKREISE', es: 'CÍRCULOS EXPLOSIVOS', pt: 'CÍRCULOS EXPLOSIVOS' },
        turret: { ru: 'ТУРЕЛИ', en: 'TURRETS', tr: 'TARETLER', de: 'GESCHÜTZE', es: 'TORRETAS', pt: 'TORRETAS' },
        arcs: { ru: 'ВЕЕР МОЛНИЙ', en: 'LIGHTNING FAN', tr: 'YILDIRIM YELPAZESİ', de: 'BLITZFÄCHER', es: 'ABANICO DE RAYOS', pt: 'LEQUE DE RAIOS' },
        blades: { ru: 'КЛИНКИ ПО КРУГУ', en: 'BLADE RING', tr: 'BIÇAK HALKASI', de: 'KLINGENKREIS', es: 'CÍRCULO DE CUCHILLAS', pt: 'CÍRCULO DE LÂMINAS' },
        rockets: { ru: 'РАКЕТЫ', en: 'ROCKETS', tr: 'ROKETLER', de: 'RAKETEN', es: 'COHETES', pt: 'FOGUETES' },
        ice: { ru: 'ЛЕДЯНОЙ КРУГ', en: 'ICE CIRCLE', tr: 'BUZ HALKASI', de: 'EISKREIS', es: 'CÍRCULO DE HIELO', pt: 'CÍRCULO DE GELO' },
        mir: { ru: 'ЗЕРКАЛО', en: 'MIRROR', tr: 'AYNA', de: 'SPIEGEL', es: 'ESPEJO', pt: 'ESPELHO' },
        mini: { ru: 'ПЕЧАТАЕТ КОПИЮ', en: 'PRINTS A COPY', tr: 'KOPYA BASIYOR', de: 'DRUCKT EINE KOPIE', es: 'IMPRIME UNA COPIA', pt: 'IMPRIME UMA CÓPIA' }
      },
      ai: ai, onPhase: function (e) { e.t1 = 0.7; e.m.mt = Math.max(e.m.mt, 5); if (A) A.miT = 0; }, onReset: reset
    },
    foes: { clmini: { hp: 100, speed: 0, dmg: 0, r: 15, coins: 0, xp: 6, body: '#cfe9fb', trim: '#5fd8ff', from: 1e9, w: 0, pylon: true, heavy: true, hyl: true, ru: 'Копия', en: 'Copy' } },
    tr: {
      ic: '⧉', N: { replica: { n: 8, t: 0.3 } }, step: replica,
      st: function (N) { N = N.replica; return [['n', N.n, 'per'], ['t', N.t, 'repT']]; },
      ru: { n: 'РЕПЛИКА', d: 'Способность машины иногда срабатывает второй раз подряд' },
      en: { n: 'REPLICA', d: 'Now and then an ability of the car fires a second time in a row' },
      tr: { n: 'REPLİKA', d: 'Makinenin yeteneği arada bir üst üste ikinci kez çalışır' },
      de: { n: 'REPLIK', d: 'Ab und zu löst eine Fähigkeit der Maschine gleich ein zweites Mal aus' },
      es: { n: 'RÉPLICA', d: 'De vez en cuando una habilidad de la máquina se activa dos veces seguidas' },
      pt: { n: 'RÉPLICA', d: 'De vez em quando uma habilidade da máquina dispara duas vezes seguidas' }
    },
    clean: clean, tick: tick, lair: lair, hit: hit, draw: draw, drawE: drawE, main: main, sync: sync,
    fx: function (V, e, c, g) { g.visible = false; },
    solid: function () { return !!A && A.st < 2; },
    near: function (N) { if (A && A.st < 2) for (var i = 0; i < A.segs.length; i++) N.push(A.segs[i]); }
  });
})();
