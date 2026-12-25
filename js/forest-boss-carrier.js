(function () {
  var F = Forest, X = F.V, TAU = Math.PI * 2, HALF = Math.PI / 2;
  var K = {
    z: [124, 96], need: [4, 3],
    ex: 212, ey: 206, er: 44, HL: 222, HW: 100,
    zoom: 0.86,
    crash: 0.08,
    up: 2.1, fall: 1.8, down: 9, downK: 1.6, air: 35, land: 2.4, sit: 8, sitK: 1.4,
    half: 0.5, near: 165,
    eng: { t: 5, cyc: [1, 0.92, 0.85], v: 0.24, min: 60 },
    rest: [[0.7, 1], [0.45, 0.7]],
    bomb: { n: [3, 4], w: 96, gap: 84, len: 580, tell: [0.95, 0.9], k: 1, cap: 0.38, beat: [0.9, 0.5], tell2: [0.68, 0.9] },
    rk: { n: 6, r: 72, gap: 0.22, tell: [0.8, 0.75], k: 0.7, cap: 0.22, max: 2 },
    duo: { n: 4, t: 0.95, gap: 0.3 },
    hat: { t: 1.4, fly: 1, dogs: 2, air: 2, max: 7, life: 9 },
    fallK: 1.2, fallCap: 0.42, landK: 0.8, landCap: 0.3,
    wind: { r: 124, v: 120 },
    c: ['#ff4a32', '#ffb02e', '#7dff8a', '#3fd8ff']
  };
  var EX = [K.ex, K.ex, -K.ex, -K.ex], EY = [-K.ey, K.ey, -K.ey, K.ey];
  var B = null, A = null, W = null, O = { x: 0, y: 0 }, Q = { x: 0, y: 0 };
  function ease(k) { k = U.clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function at(m, lx, ly, o) { var c = Math.cos(m.a), s = Math.sin(m.a); o = o || O; o.x = m.x + lx * c - ly * s; o.y = m.y + lx * s + ly * c; return o; }
  function loc(m, x, y, o) { var c = Math.cos(m.a), s = Math.sin(m.a), dx = x - m.x, dy = y - m.y; o = o || Q; o.x = dx * c + dy * s; o.y = -dx * s + dy * c; return o; }
  function out4(m) { var i, n = 0; for (i = 0; i < 4; i++) if (m.ef[i] <= 0) n++; return n; }
  function puff(m, k, x, h, y, r, T, vx, vh, vy) { if (m.pf.length < 120) m.pf.push({ k: k, x: x, h: h, y: y, r: r, t: 0, T: T, vx: vx || 0, vh: vh || 0, vy: vy || 0, a: Math.random() * TAU }); }
  function hat(m, lx, ly) { return m.z + lx * m.tp - ly * m.tr; }
  function fresh(e) {
    return { e: e, st: 'nest', t: 0, x: e.x, y: e.y, a: -0.42, z: 0, z0: 0, vx: 0, vy: 0, yaw: U.chance(0.5) ? 0.09 : -0.09, airT: 0, cyc: 0, lands: 0, ph: 0,
      ef: [1, 1, 1, 1], E: [null, null, null, null], rs: [0, 0, 0, 0], ro: [0, 1, 2, 3], fl: [0, 0, 0, 0], ig: [0, 0, 0, 0],
      act: 0, actT: 0, n: 0, turn: 0, rest: 1, last: 0, bay: 0, bayT: 0, lid: [0, 0, 0, 0, 0, 0], hat: 0, hatT: 0, sh: 0, shB: 0,
      tp: 0, tr: 0, L: [], R: [], P: [], G: [], pf: [], sm: 0, du: 0, hits: 0, tcx: null, tcy: 0, tcT: 0, tcl: 0, hot: 0, esc: 0, tr2: [] };
  }
  function hurt(k, cap) {
    var p = Game.player;
    if (!B || !p.alive || p.dashT > 0 || p.inv > 0) return false;
    p.hurt(Math.min(B.dmg * k, cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor))));
    return true;
  }

  function engines(e, m) {
    var i, o, H = Math.max(K.eng.min, K.eng.t * F.g2dps(Game.player) * K.eng.cyc[Math.min(m.cyc, 2)]);
    for (i = 0; i < 4; i++) {
      if (m.ef[i] <= 0 || m.E[i]) continue;
      at(m, EX[i], EY[i]);
      if (!(o = Enemies.spawn('cveng', O.x, O.y, false, true))) continue;
      o.air = 1; o.netNo = 1e9; o.owner = e; o.cvN = i; o.maxHp = H; o.hp = Math.max(1, H * m.ef[i]); o.r = K.er; o.hyQ = undefined;
      m.E[i] = o;
    }
  }
  function drop(m) { for (var i = 0; i < 4; i++) { var o = m.E[i]; m.E[i] = null; if (o) o.dead = true; } }
  function calm(m) {
    var i; for (i = 0; i < m.L.length; i++) m.L[i].mk.t = 0; for (i = 0; i < m.R.length; i++) m.R[i].mk.t = 0; for (i = 0; i < m.P.length; i++) m.P[i].mk.t = 0;
    m.L.length = m.R.length = m.P.length = 0; m.act = 0; m.bayT = m.hatT = 0;
  }
  function out(e, m, i) {
    var L, j, h = hat(m, EX[i], EY[i]);
    m.ef[i] = 0; m.fl[i] = 1.6;
    at(m, EX[i], EY[i]);
    FX.text(O.x, O.y - 118, I18N.t('cvO' + i), K.c[i], 22);
    FX.ring(O.x, O.y, 20, 150, K.c[i], 0.6, 5); FX.shake(7); Snd.play('boom');
    for (j = 0; j < 14; j++) { L = j / 14 * TAU; puff(m, j % 3 ? 0 : 1, O.x + Math.cos(L) * 20, h + 6, O.y + Math.sin(L) * 20, U.rand(12, 24), U.rand(0.6, 1.3), Math.cos(L) * 90, U.rand(10, 70), Math.sin(L) * 90); }
    if (i === 3) { m.shB = 1; Snd.play('decoyPop'); }
    if (i === 0) { for (j = m.L.length - 1; j >= 0; j--) if (m.L[j].t > 0.42) { m.L[j].mk.t = 0; m.L.splice(j, 1); } if (m.act === 1) rest(m); }
    if (i === 1) { for (j = m.R.length - 1; j >= 0; j--) if (m.R[j].t > 0.7) { m.R[j].mk.t = 0; m.R.splice(j, 1); } m.duo = 0; if (m.act === 2) rest(m); }
    if (i === 2 && m.act === 3) rest(m);
  }

  function rest(m) { var r = K.rest[m.ph]; m.act = 0; m.rest = U.rand(r[0], r[1]); }
  function strip(e, m, x, y, a, w, T, bx) {
    var b = K.bomb, L = { x: x, y: y, a: a, w: w, t: T, T: T, s: [], mk: Bosses.mark({ k: 'line', x: x, y: y, a: a, len: b.len, w: w, t: T, c: K.c[0], o: e, edge: 1 }) }, j, o;
    for (j = 0; j < 6; j++) {
      o = at(m, U.clamp(bx === null ? (j - 2.5) * 34 : bx, -120, 150), 28 + (j % 2 ? 12 : -12), {});
      L.s.push({ x: x + Math.cos(a) * b.len * (j + 0.5) / 6, y: y + Math.sin(a) * b.len * (j + 0.5) / 6, x0: o.x, y0: o.y, k: Math.abs(j - 2.5) * 0.03 });
    }
    m.L.push(L); return L;
  }
  function bombs(e, m, two) {
    var b = K.bomb, p = F.see(), q = loc(m, p.x + F.vx * 0.85, p.y + F.vy * 0.85), cx = U.clamp(q.x, -230, 230), cy = U.clamp(q.y, -230, 230), T = (two ? b.tell2 : b.tell)[m.ph], n, i, s, l, r;
    if (!two) {
      m.wv = []; n = b.n[m.ph];
      for (i = 0; i < n; i++) { s = cx + (i - (m.turn > 3 && n > 3 ? 2 : 1)) * (b.w + b.gap); at(m, s, cy - b.len / 2); m.wv.push(strip(e, m, O.x, O.y, m.a + HALF, b.w, T, s)); }
    } else if (m.ph) for (i = 0; i < 2; i++) { at(m, cx - b.len / 2, cy + (i - 0.5) * (b.w + b.gap)); strip(e, m, O.x, O.y, m.a, b.w, T, null); }
    else for (i = 1; i < m.wv.length; i++) { l = m.wv[i - 1]; r = m.wv[i]; strip(e, m, (l.x + r.x) / 2, (l.y + r.y) / 2, l.a, b.gap, T, cx + (i - 1.5) * 60); }
    m.bayT = T + 0.5; Snd.play('tell');
  }
  function blast(m, L) {
    var b = K.bomb, p = Game.player, c = Math.cos(L.a), s = Math.sin(L.a), dx = p.x - L.x, dy = p.y - L.y, u = dx * c + dy * s, v = -dx * s + dy * c, i, q;
    if (u > 0 && u < b.len && Math.abs(v) < L.w / 2 + p.r * 0.3) hurt(b.k, b.cap);
    for (i = 0; i < 6; i++) {
      q = L.s[i];
      FX.burst(q.x, q.y, 7, i % 2 ? '#ffd27d' : '#ff7a3a', 240, 0.45, 4);
      FX.blast(q.x, q.y, 46, '#ff9a4a'); puff(m, 1, q.x, 14, q.y, 17, 0.3); puff(m, 2, q.x + U.rand(-20, 20), 10, q.y + U.rand(-20, 20), 13, 0.8, U.rand(-50, 50), 44, U.rand(-50, 50));
    }
    if (!(Game.time - m.bmT < 0.1)) { m.bmT = Game.time; FX.shake(9); Snd.play('kaboom'); }
  }
  function rocket(e, m, n) {
    var r = K.rk, T = r.tell[m.ph], p = F.see(), a = m.turn + n * 2.3, d = n % 2 ? U.rand(84, 128) : U.rand(0, 22), x = p.x + F.vx * T * 0.92 + Math.cos(a) * d, y = p.y + F.vy * T * 0.92 + Math.sin(a) * d, o = at(m, 104 + (n % 3) * 26, 34 + (n > 2 ? 18 : 0), {});
    m.lid[n] = 1;
    m.R.push({ x: x, y: y, x0: o.x, y0: o.y, h0: m.z + 40, t: T, T: T, mk: Bosses.mark({ k: 'disc', x: x, y: y, r: r.r, t: T, c: K.c[1], o: e }) });
    puff(m, 3, o.x, m.z + 46, o.y, 16, 0.6, 0, 20, 0); Snd.play('rocket');
  }
  function guards(m) { for (var i = m.G.length - 1; i >= 0; i--) if (m.G[i].dead) m.G.splice(i, 1); return m.G.length; }
  function pods(e, m) {
    var h = K.hat, i, a, o, n = Math.min(h.dogs, h.max - guards(m)), q = at(m, -190, -30, {});
    for (i = 0; i < n; i++) {
      a = m.a + Math.PI + (i ? 0.8 : -0.8);
      o = { x: q.x + Math.cos(a) * 130, y: q.y + Math.sin(a) * 130 }; World.resolve({ x: o.x, y: o.y, r: 20 });
      m.P.push({ x: o.x, y: o.y, x0: q.x, y0: q.y, h0: m.z, t: h.fly + i * 0.18, T: h.fly + i * 0.18, mk: Bosses.mark({ k: 'disc', x: o.x, y: o.y, r: 40, t: h.fly + i * 0.18, c: K.c[2], o: e }) });
    }
    F.pairing = true;
    for (i = 0; i < h.air && guards(m) + m.P.length < h.max && F.airN() < 12; i++) {
      o = Enemies.spawn('probe', q.x + U.rand(-40, 40), q.y + U.rand(-40, 40), false, true);
      if (o) { o.cvT = K.hat.life + i * 0.7; m.G.push(o); puff(m, 3, o.x, m.z - 20, o.y, 14, 0.5); }
    }
    F.pairing = false; Snd.play('swarm');
  }
  function land(m, P) {
    F.pairing = true; var o = Enemies.put('patrol', P.x, P.y); F.pairing = false;
    if (o) { World.resolve(o); m.G.push(o); }
    FX.burst(P.x, P.y, 12, '#cfe8c8', 170, 0.4, 3); FX.ring(P.x, P.y, 10, 54, K.c[2], 0.35, 3); Snd.play('scrapLand');
    puff(m, 2, P.x, 10, P.y, 20, 0.7, 0, 20, 0);
  }
  function pick(e, m) {
    var A3 = [], i, k;
    for (i = 0; i < 3; i++) if (m.ef[i] > 0 && (i < 2 || guards(m) < K.hat.max - 1)) A3.push(i + 1);
    if (!A3.length) { m.rest = 0.5; return; }
    k = m.n < 3 && A3.indexOf(m.n + 1) >= 0 ? m.n + 1 : A3.length > 1 ? U.pick(A3.filter(function (q) { return q !== m.last; })) : A3[0];
    m.act = m.last = k; m.actT = 0; m.k = 0; m.n++; m.turn = Math.random() * TAU;
    F.moveTag(e, ['bomb', 'rk', 'hat'][k - 1], m.E[k - 1]);
    if (k === 1) { bombs(e, m, 0); m.duo = m.ph && m.ef[1] > 0 ? K.duo.n : 0; m.r2 = 0; }
    if (k < 3) m.hits = 0;
    if (k === 2) Snd.play('lockClick');
    if (k === 3) { m.hatT = K.hat.t + 0.5; Snd.play('open'); }
  }
  function act(e, m, dt) {
    m.actT += dt;
    if (m.act === 1) {
      if (!m.k && m.actT > K.bomb.beat[m.ph]) { m.k = 1; bombs(e, m, 1); }
      while (m.r2 < m.duo && m.actT > K.duo.t + m.r2 * K.duo.gap) rocket(e, m, m.r2++);
      if (m.r2 >= m.duo && m.actT > K.bomb.tell2[m.ph] + K.bomb.beat[m.ph] + 0.3) rest(m);
    } else if (m.act === 2) {
      while (m.k < K.rk.n && m.actT > 0.35 + m.k * K.rk.gap) rocket(e, m, m.k++);
      if (m.actT > 0.35 + K.rk.n * K.rk.gap + 0.5) rest(m);
    } else {
      if (!m.k && m.actT > 0.5) { m.k = 1; pods(e, m); }
      if (m.actT > K.hat.t) rest(m);
    }
  }

  function goUp(e, m) {
    if (m.st === 'down') { m.cyc++; m.ef = [1, 1, 1, 1]; }
    m.st = 'up'; m.t = 0; m.z0 = m.z; m.ph = e.ph ? 1 : 0; m.act = 0; Snd.play('jet'); FX.shake(8);
  }
  function goDown(e, m, st) {
    var T = st === 'fall' ? K.fall : K.land, c = st === 'fall' ? '#ff5a3a' : '#ffb02e', i, L = K.HL * 2 + 10;
    calm(m); drop(m); m.st = st; m.t = 0; m.T = T; m.z0 = m.z; m.vx = m.vy = 0; m.r0 = m.tr; m.p0 = m.tp;
    at(m, -L / 2, 0); Bosses.mark({ k: 'line', x: O.x, y: O.y, a: m.a, len: L, w: K.HW * 2 + 12, t: T, c: c, o: e, edge: 1 });
    for (i = 0; i < 4; i++) { at(m, EX[i], EY[i]); Bosses.mark({ k: 'disc', x: O.x, y: O.y, r: 62, t: T, c: c, o: e }); }
    FX.text(m.x, m.y - 40, I18N.t(st === 'fall' ? 'cvF' : 'cvL'), c, 26);
    Snd.play(st === 'fall' ? 'overload' : 'alarm');
  }
  function under(m, x, y, r) {
    var q = loc(m, x, y), i, dx, dy;
    if (Math.abs(q.x) < K.HL + r && Math.abs(q.y) < K.HW + r) return true;
    for (i = 0; i < 4; i++) { dx = q.x - EX[i]; dy = q.y - EY[i]; if (dx * dx + dy * dy < (60 + r) * (60 + r)) return true; }
    return false;
  }
  function mow(m, n) {
    var b = World.block, cx, cy, W1, j, w;
    for (cx = Math.floor((m.x - 330) / b); cx <= Math.floor((m.x + 330) / b); cx++) for (cy = Math.floor((m.y - 330) / b); cy <= Math.floor((m.y + 330) / b); cy++) {
      W1 = World.chunk(cx, cy).walls;
      for (j = W1.length - 1; j >= 0 && n > 0; j--) { w = W1[j]; if (w.kind === 'trunk' && w.tx !== undefined && !w.low && under(m, w.tx, w.ty, (w.R || 20) * 0.7)) { F.fellTree(w); puff(m, 2, w.tx, 40, w.ty, 30, 0.8, 0, 20, 0); n--; } }
    }
  }
  function touch(e, m) {
    var hard = m.st === 'fall', p = Game.player, i, a, x, y;
    m.z = 0; e.air = 0; m.t = 0; m.hit = hard ? 1 : 0.4;
    if (under(m, p.x, p.y, p.r * 0.4)) hurt(hard ? K.fallK : K.landK, hard ? K.fallCap : K.landCap);
    mow(m, 40);
    for (i = 0; i < 16; i++) {
      a = i / 16 * TAU; at(m, Math.cos(a) * (K.HL + 20), Math.sin(a) * (K.HW + 30)); x = O.x; y = O.y;
      puff(m, 2, x, 10, y, hard ? U.rand(16, 30) : 15, hard ? U.rand(0.8, 1.5) : 0.8, (x - m.x) * 0.5, U.rand(14, 46), (y - m.y) * 0.5);
      if (hard && i % 2) FX.burst(x, y, 6, '#d8c39a', 260, 0.6, 4);
    }
    FX.ring(m.x, m.y, 120, hard ? 460 : 330, hard ? '#ffd27d' : '#e9dfc4', 0.7, hard ? 9 : 5, true);
    FX.shake(hard ? 18 : 8); Snd.play(hard ? 'collapse' : 'rockLand'); if (hard) Snd.play('kaboom');
    if (hard) { a = Math.min(e.hp - 1, e.maxHp * K.crash); if (a > 0) { e.hp -= a; FX.text(e.x, e.y - 70, String(Math.round(a)), '#ffd27d', 28); } }
    m.st = hard ? 'down' : 'sit';
    if (!hard) { m.lands++; for (i = 3; i >= 0; i--) if (m.ef[i] > 0) { out(e, m, i); break; } }
    Bosses.open(e, hard ? K.down : K.sit, hard ? K.downK : K.sitK, hard ? 'down' : 'sit');
  }
  function fly(e, m, dt, d) {
    var p = F.see(), dx = p.x - m.x, dy = p.y - m.y, q = Math.sqrt(dx * dx + dy * dy) || 1, v = U.clamp((q - K.near) * 0.75, 0, m.ph ? 190 : 160) + Math.max(0, q - 480) * 1.3, k = Math.min(1, dt * 1.5);
    m.vx += (dx / q * v - m.vx) * k; m.vy += (dy / q * v - m.vy) * k;
    m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.yaw * dt * (m.act === 1 ? 0.2 : 1);
  }
  function ai(e, dt, d) {
    var m = A, k;
    e.vx = e.vy = 0;
    if (!m || m.e !== e) { reset(e); m = A; }
    m.t += dt;
    if (m.st === 'nest' || m.st === 'down' || m.st === 'sit') goUp(e, m);
    if (m.st === 'up') {
      k = m.t / (m.z0 > 40 ? 0.9 : K.up); m.z = U.lerp(m.z0, K.z[m.ph], ease(k)); e.air = m.z > 26 ? 1 : 0;
      if (k < 1) return;
      m.st = 'air'; m.t = 0; m.airT = 0; m.rest = 0.8; engines(e, m);
      if (!m.hint) { m.hint = 1; UI.toast(I18N.t('cvT')); }
    } else if (m.st === 'air') {
      m.z = K.z[m.ph] + Math.sin(Game.time * 1.3) * 4; e.air = m.ef[3] > 0 ? 1 : 0;
      fly(e, m, dt, d); m.airT += dt;
      if (out4(m) >= K.need[m.ph]) return goDown(e, m, 'fall');
      if (m.airT > K.air - Math.min(20, m.lands * 10)) return goDown(e, m, 'land');
      if (m.act) act(e, m, dt); else if ((m.rest -= dt) <= 0) pick(e, m);
    } else {
      k = U.clamp(m.t / m.T, 0, 1); e.air = 1;
      m.z = m.st === 'fall' ? m.z0 * (1 - Math.pow(k, 2.3)) : m.z0 * (1 - ease(k));
      if (k >= 1) touch(e, m);
    }
  }
  function reset(e) {
    if (e.dead) { if (A && A.e === e) die(A); return; }
    if (!A || A.e !== e) A = fresh(e);
    B = e; calm(A); drop(A); e.air = 0; e.netNo = 1e9;
    if (e.state !== 'fight') { if (A.st !== 'nest') { A = fresh(e); } return; }
    if (A.st === 'nest') return;
    if (e.chase && (A.st === 'down' || A.st === 'sit')) goUp(e, A);
    else if (A.st !== 'down' && A.st !== 'sit') { A.st = 'up'; A.t = 0; A.z0 = A.z; }
    e.air = A.z > 26 ? 1 : 0;
  }
  function phase(e) { if (A && A.e === e) { A.ph = 1; A.hot = 1; } }
  function hit(e, amount, x, y) {
    if (e.type === 'cveng') {
      if (!A) return -1;
      if (A.E[e.cvN] === e) A.fl[e.cvN] = Math.max(A.fl[e.cvN], 0.5);
      if (!A.cap) A.cap = { maxHp: 1000 };
      amount = F.hyCap(A.cap, amount / e.maxHp * 1000, K.eng.v / K.eng.cyc[Math.min(A.cyc, 2)]);
      return amount < 0 ? -1 : amount * e.maxHp / 1000;
    }
    if (e !== B || !A || A.e !== e) return amount;
    if (A.st === 'down' || A.st === 'sit') { F.kGold = true; A.hitF = 1; return amount; }
    if (A.st === 'nest' || (A.st === 'up' && A.z < 26)) return amount;
    if (A.st !== 'air' || A.ef[3] > 0) { A.shF = 1; return -1; }
    A.hitF = 1; if (A.tr2.length < 8) A.tr2.push({ x: e.x + U.rand(-26, 26), y: e.y + U.rand(-20, 20), t: 0.16 });
    return amount * K.half;
  }

  function seg(q, x0, y0, x1, y1, R) {
    var dx = x1 - x0, dy = y1 - y0, u = U.clamp(((q.x - x0) * dx + (q.y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1), nx = q.x - x0 - dx * u, ny = q.y - y0 - dy * u, d = Math.sqrt(nx * nx + ny * ny) || 1;
    if (d < R) { q.x += nx / d * (R - d); q.y += ny / d * (R - d); }
  }
  function box(m, o) {
    var q = loc(m, o.x, o.y), x = q.x, y = q.y, r = o.r * 0.85, a = K.HL + r, b = K.HW * (x > 150 ? 0.75 : 1) + r, i;
    if (Math.abs(q.x) < a && Math.abs(q.y) < b) { if (a - Math.abs(q.x) < b - Math.abs(q.y)) q.x = q.x < 0 ? -a : a; else q.y = q.y < 0 ? -b : b; }
    for (i = 0; i < 4; i++) { seg(q, EX[i] * 0.72, EY[i] * 0.45, EX[i], EY[i], 16 + r); seg(q, EX[i], EY[i], EX[i], EY[i], 56 + r); }
    if (q.x === x && q.y === y) return;
    at(m, q.x, q.y); o.x = O.x; o.y = O.y; World.resolve(o);
  }
  function wall(m) {
    var L = Game.enemies, i, o, p = Game.player;
    if (p.alive) box(m, p);
    for (i = 0; i < L.length; i++) { o = L[i]; if (o !== m.e && !o.air && !o.dead && !o.boss && !o.def.pylon && U.dist2(o.x, o.y, m.x, m.y) < 109000) box(m, o); }
  }

  function zoom(dt, want) {
    var f = Game.zf || 1;
    if (F.hy || Math.abs(f - want) < 0.001) return;
    if ((K.zt = (K.zt || 0) - dt) > 0) return;
    K.zt = 0.03; F.hyZoom(Math.abs(f - want) < 0.006 ? want : f + (want > f ? 0.005 : -0.005));
  }
  function puffs(m, dt) {
    for (var i = m.pf.length - 1, o; i >= 0; i--) { o = m.pf[i]; if ((o.t += dt) >= o.T) { m.pf.splice(i, 1); continue; } o.x += o.vx * dt; o.h = Math.max(4, o.h + o.vh * dt); o.y += o.vy * dt; o.vx *= 1 - dt * 1.6; o.vy *= 1 - dt * 1.6; }
  }
  function tick(dt) {
    var e = B, m = A, p = Game.player, i, j, o, k, low, fly1, last, mv = 0, dx, dy, d;
    if (W) wreck(dt);
    if (e && (e.dead || Game.enemies.indexOf(e) < 0)) { if (m && m.e === e) { calm(m); drop(m); A = null; } B = e = null; }
    if (e || K.zoomed) { zoom(dt, e && e.state === 'fight' ? K.zoom : 1); K.zoomed = !!e || (Game.zf || 1) !== 1; }
    if (!e || !m) return;
    e.atkCd = 1;
    if (e.state === 'sleep') {
      m.x = e.x; m.y = e.y;
      if (m.tcx !== m.x || m.tcy !== m.y) { m.tcx = m.x; m.tcy = m.y; m.tcl = 1; m.tcT = 0; }
      if (m.tcl && (m.tcT -= dt) <= 0) { m.tcT = 0.5; m.tcl = F.moClear(m.x, m.y, 330, Game.viewRadius() + 200); }
    }
    fly1 = m.st === 'up' || m.st === 'air' || m.st === 'land'; last = (m.st === 'down' || m.st === 'sit') && e.openT < 1.5;
    for (i = 0; i < 4; i++) {
      k = m.st === 'nest' ? (e.state === 'rise' && e.riseT < CFG.boss.lair.rise - 0.1 - i * 0.3 ? 0.8 : 0) : fly1 ? (m.ef[i] > 0 ? 1 : 0) : last && (m.st === 'down' || m.ef[i] > 0) ? 0.75 : m.st === 'sit' && m.ef[i] > 0 ? 0.2 : 0;
      if (k > 0.5 && !m.ig[i]) { m.ig[i] = 1; m.fl[i] = 1.2; at(m, EX[i], EY[i]); FX.ring(O.x, O.y, 20, 120, K.c[i], 0.5, 4, true); if (i % 2 < 1 || m.st === 'nest') Snd.play('fanUp'); }
      if (k < 0.1) m.ig[i] = 0;
      m.rs[i] += (k - m.rs[i]) * Math.min(1, dt * (k > m.rs[i] ? 2.4 : 1.2));
      m.ro[i] += m.rs[i] * 26 * dt * (i % 2 ? 1 : -1); m.fl[i] = Math.max(0, m.fl[i] - dt * 2);
      at(m, EX[i], EY[i]);
      if ((o = m.E[i])) {
        if (o.dead) { m.E[i] = null; out(e, m, i); }
        else { o.x = O.x; o.y = O.y; o.vx = o.vy = 0; m.ef[i] = Math.max(0.001, o.hp / o.maxHp); }
      }
      if (m.z > 40 && m.rs[i] > 0.6 && p.alive) { dx = p.x - O.x; dy = p.y - O.y; d = Math.sqrt(dx * dx + dy * dy); if (d < K.wind.r) { k = (1 - d / K.wind.r) * m.rs[i] * K.wind.v * dt; p.x += dx / (d || 1) * k; p.y += dy / (d || 1) * k; mv = 1; } }
    }
    if (mv) World.resolve(p);
    if (e.chase) { m.x = e.x; m.y = e.y; m.z += (K.z[m.ph] - m.z) * Math.min(1, dt * 1.6); m.z0 = m.z; }
    low = m.z < 26;
    if (e.state !== 'sleep' && !e.chase) {
      loc(m, p.x, p.y); k = low ? 122 : 150; at(m, U.clamp(Q.x, -k, k), low ? 0 : U.clamp(Q.y, -36, 36)); e.x = O.x; e.y = O.y;
    }
    e.r = low ? 100 : 62; e.ang = m.a; e.m.z = m.z;
    if (low) wall(m);
    if (m.st !== 'nest' || e.state === 'rise') if ((m.mw = (m.mw || 0) - dt) <= 0) { m.mw = 0.2; mow(m, 2); }
    k = [0, 0]; if (m.st === 'air' || m.st === 'fall' || m.st === 'land') for (i = 0; i < 4; i++) if (m.ef[i] <= 0) { k[0] -= EX[i] > 0 ? 0.032 : -0.032; k[1] += EY[i] > 0 ? 0.036 : -0.036; }
    if (m.st === 'air') { k[0] += Math.sin(Game.time * 0.9) * 0.012; k[1] += Math.sin(Game.time * 1.15) * 0.014 + U.clamp((-m.vx * Math.sin(m.a) + m.vy * Math.cos(m.a)) * 0.0004, -0.06, 0.06); }
    if (m.st === 'fall') { k[0] -= 0.12 * ease(m.t / m.T) * (1 - ease(m.t / m.T * 1.2 - 0.2)) * 4; k[1] += Math.sin(m.t * 9) * 0.05; m.a += m.yaw * 1.6 * dt; }
    if (m.st === 'down') { k[0] = -0.02; k[1] = 0.035; }
    m.tp += (k[0] - m.tp) * Math.min(1, dt * 3.4); m.tr += (k[1] - m.tr) * Math.min(1, dt * 3.4);
    m.bayT = Math.max(0, m.bayT - dt); m.hatT = Math.max(0, m.hatT - dt); m.hitF = Math.max(0, (m.hitF || 0) - dt * 6); m.shF = Math.max(0, (m.shF || 0) - dt * 4); m.shB = Math.max(0, m.shB - dt * 2.2); m.hit = Math.max(0, (m.hit || 0) - dt);
    m.bay += ((m.bayT > 0 ? 1 : 0) - m.bay) * Math.min(1, dt * 7); m.hat += ((m.hatT > 0 ? 1 : 0) - m.hat) * Math.min(1, dt * 6);
    for (i = 0; i < 6; i++) m.lid[i] = Math.max(0, m.lid[i] - dt * 0.9);
    m.sh += ((m.st === 'air' && m.ef[3] > 0 ? 1 : 0) - m.sh) * Math.min(1, dt * 5);
    m.esc += ((m.st === 'air' || (m.st === 'up' && m.t > 1) ? 1 : 0) - m.esc) * Math.min(1, dt * 0.9);
    for (i = m.tr2.length - 1; i >= 0; i--) if ((m.tr2[i].t -= dt) <= 0) m.tr2.splice(i, 1);
    for (i = m.L.length - 1; i >= 0; i--) if ((m.L[i].t -= dt) <= 0) { blast(m, m.L[i]); m.L.splice(i, 1); }
    for (i = m.R.length - 1; i >= 0; i--) {
      o = m.R[i]; if ((o.t -= dt) > 0) continue;
      m.R.splice(i, 1); FX.burst(o.x, o.y, 10, '#ffb35c', 230, 0.45, 4); FX.ring(o.x, o.y, 14, K.rk.r, '#ffd27d', 0.3, 4); FX.shake(4); Snd.play('boom');
      FX.blast(o.x, o.y, 58, '#ffb35c'); puff(m, 1, o.x, 14, o.y, 18, 0.3); for (j = 0; j < 3; j++) puff(m, 2, o.x + U.rand(-24, 24), 10, o.y + U.rand(-24, 24), 12, 0.7, U.rand(-60, 60), 40, U.rand(-60, 60));
      if (m.hits < K.rk.max && U.dist2(o.x, o.y, p.x, p.y) < Math.pow(K.rk.r + p.r * 0.4, 2) && hurt(K.rk.k, K.rk.cap)) m.hits++;
    }
    for (i = m.P.length - 1; i >= 0; i--) if ((m.P[i].t -= dt) <= 0) land(m, m.P.splice(i, 1)[0]);
    for (i = m.G.length - 1; i >= 0; i--) {
      o = m.G[i]; if (o.dead || !(o.cvT > 0) || (o.cvT -= dt) > 0) continue;
      o.dead = true; for (j = 0; j < 4; j++) puff(m, j ? 0 : 3, o.x + U.rand(-6, 6), 62, o.y + U.rand(-6, 6), 9, 0.5, o.vx * 0.4, -100 - j * 12, o.vy * 0.4); FX.burst(o.x, o.y, 6, '#ffe04a', 130, 0.35, 3);
    }
    if ((m.sm -= dt) <= 0) {
      m.sm = 0.13;
      for (i = 0; i < 4; i++) if (m.ef[i] <= 0 && m.st !== 'nest') { at(m, EX[i], EY[i]); puff(m, 0, O.x + U.rand(-14, 14), hat(m, EX[i], EY[i]) + 14, O.y + U.rand(-14, 14), U.rand(12, 20), 1.3, U.rand(-14, 14), U.rand(34, 62), U.rand(-14, 14)); }
      if (m.ph && m.st !== 'nest') { at(m, U.rand(-160, 120), U.rand(-60, 60)); puff(m, 0, O.x, m.z + 46, O.y, U.rand(9, 15), 1, 0, 44, 0); }
      if (m.st === 'down' && !last) { at(m, U.rand(-180, 180), U.rand(-80, 80)); puff(m, U.chance(0.35) ? 1 : 0, O.x, 40, O.y, U.rand(12, 22), 1.1, 0, 50, 0); }
    }
    if ((m.du -= dt) <= 0 && m.z < 150) { m.du = m.st === 'up' ? 0.22 : 0.55; for (i = 0; i < 4; i++) if (m.rs[i] > 0.5 && (m.z > 2 || m.st !== 'nest')) { at(m, EX[i], EY[i]); FX.ring(O.x, O.y, 36, 128, '#e9dfc4', 0.6, 3, true); } }
    puffs(m, dt);
  }

  function die(m) {
    calm(m); drop(m); A = null; B = null;
    W = m; m.w = 1; m.t = 0; m.z0 = m.z; m.T = m.z > 26 ? 1.15 : 0.35; m.dn = 0; m.bm = 0; m.br = 0; m.fade = 0; m.es0 = m.esc; m.esc = 0; m.wt = 0; m.sh = 0; m.ph = 1;
  }
  function wreck(dt) {
    var m = W, i, k; m.t += dt; m.wt += dt; m.shB = Math.max(0, m.shB - dt * 2.2); m.bay = Math.max(0, m.bay - dt * 0.8); m.hat = Math.max(0, m.hat - dt * 0.8);
    if (!m.dn) {
      k = U.clamp(m.t / m.T, 0, 1); m.z = m.z0 * (1 - k * k); m.a += m.yaw * 3 * dt * (m.z0 > 26 ? 1 : 0); m.tr += dt * 0.12 * (m.z0 > 26 ? 1 : 0.3);
      if (k >= 1) { m.dn = 1; m.t = 0; m.z = 0; m.hit = 1; FX.shake(20); Snd.play('collapse'); FX.ring(m.x, m.y, 100, 480, '#ffd27d', 0.8, 9, true); for (i = 0; i < 18; i++) { k = i / 18 * TAU; at(m, Math.cos(k) * 230, Math.sin(k) * 130); puff(m, 2, O.x, 10, O.y, U.rand(16, 32), U.rand(0.8, 1.6), (O.x - m.x) * 0.5, U.rand(14, 46), (O.y - m.y) * 0.5); } }
    } else {
      m.br = ease(m.t / 0.9); m.tr += (0.03 - m.tr) * Math.min(1, dt * 5); m.tp += (0 - m.tp) * Math.min(1, dt * 5);
      if (m.bm < 6 && m.t > 0.15 + m.bm * 0.24) {
        i = m.bm++; if (i < 4) { at(m, EX[i], EY[i]); m.ef[i] = 0; m.fl[i] = 2; } else at(m, i === 4 ? 70 : -90, 0);
        FX.blast(O.x, O.y, i < 4 ? 110 : 170, '#ffb35c'); FX.burst(O.x, O.y, 12, i < 4 ? K.c[i] : '#ffd27d', 300, 0.7, 5); FX.shake(8); Snd.play(i < 4 ? 'boom' : 'kaboom');
        for (k = 0; k < 8; k++) puff(m, k % 2, O.x + U.rand(-30, 30), 20 + U.rand(0, 40), O.y + U.rand(-30, 30), U.rand(18, 36), U.rand(0.6, 1.4), U.rand(-60, 60), U.rand(30, 90), U.rand(-60, 60));
      }
      m.fade = U.clamp((m.t - 2.1) / 1.7, 0, 1);
      if ((m.sm -= dt) <= 0 && m.fade < 0.8) { m.sm = 0.1; at(m, U.rand(-200, 200), U.rand(-90, 90)); puff(m, U.chance(0.3) ? 1 : 0, O.x, 30, O.y, U.rand(12, 26), 1.2, 0, 54, 0); }
      if (m.t > 4.4) W = null;
    }
    for (i = 0; i < 4; i++) { m.rs[i] *= 1 - Math.min(1, dt * 1.5); m.ro[i] += m.rs[i] * 26 * dt; m.fl[i] = Math.max(0, m.fl[i] - dt * 2); }
    m.hit = Math.max(0, m.hit - dt); puffs(m, dt);
  }
  function clean() { A = B = W = null; T.length = 0; ZP.length = 0; K.zoomed = false; }
  function lair(pos, p) {
    var L = CFG.boss.lair, b = World.block, R = F.around(Math.floor(p.x / b), Math.floor(p.y / b)), best = null, bs = 1e12, i, j, q = [];
    for (i = 0; i < R.length; i++) q = q.concat(F.basesOf(R[i]));
    for (i = 0; i < R.length; i++) {
      var g = R[i].glade; if (!g) continue;
      var d = U.dist(p.x, p.y, g.x, g.y), s = Math.abs(d - (L.dMin + L.dMax) / 2);
      if (d < L.dMin * 0.8 || d > L.dMax * 1.6) continue;
      for (j = 0; j < q.length; j++) if (U.dist(g.x, g.y, q[j].x, q[j].y) < 330 + q[j].R) { s += 600; break; }
      if (s < bs) { bs = s; best = g; }
    }
    return best ? { x: best.x, y: best.y } : F.offBase(pos);
  }
  var gun2 = F.gun2, fly0 = F.fly, alt2 = F.alt2;
  F.gun2 = function (p, dt) { var e = B, a = e && e.air; if (a) e.air = 0; gun2.call(this, p, dt); if (a) e.air = a; };
  F.fly = function (e, dt, d, sp) { if (e.type === 'cveng') { e.vx = e.vy = 0; return; } fly0.call(this, e, dt, d, sp); };
  F.alt2 = function (t) { return t && t.type === 'cveng' && A ? hat(A, EX[t.cvN], EY[t.cvN]) + 6 : alt2.call(this, t); };

  var T = [], ZP = [];
  function escort(p, s, dt, N, k) {
    var i, j, z, e, b, bd, d, L = Game.enemies, a;
    N = N.escort;
    while (ZP.length < N.n) ZP.push({ x: p.x, y: p.y, a: 0, cd: 0.3 + ZP.length * 0.25, k: 0, tg: null, r: ZP.length * 2 });
    for (i = T.length - 1; i >= 0; i--) if ((T[i].t -= dt) <= 0) T.splice(i, 1);
    for (i = 0; i < N.n; i++) {
      z = ZP[i]; a = (F.hd || 0) + (i ? 2.1 : -2.1) + Math.sin(Game.time * 1.3 + i * 3) * 0.22;
      z.x += (p.x + Math.cos(a) * N.R - z.x) * Math.min(1, dt * 7); z.y += (p.y + Math.sin(a) * N.R - z.y) * Math.min(1, dt * 7);
      if (U.dist2(z.x, z.y, p.x, p.y) > 90000) { z.x = p.x; z.y = p.y; }
      z.k = Math.max(0, z.k - dt * 7); if (!z.tg || z.tg.dead) z.a = U.turn(z.a, F.hd || 0, dt * 5);
      if ((z.cd -= dt) > 0) continue;
      b = null; bd = N.range * N.range;
      for (j = 0; j < L.length; j++) {
        e = L[j]; if (e.dead || e.zz || e.inv || e.hid || (e === B && e.air)) continue;
        d = U.dist2(e.x, e.y, p.x, p.y) - e.r * e.r; if (e === ZP[1 - i].tg) d = d * 1.6 + 9000;
        if (d < bd) { bd = d; b = e; }
      }
      z.tg = b; if (!b) { z.cd = 0.15; continue; }
      z.cd = N.cd; z.k = 1; z.a = Math.atan2(b.y - z.y, b.x - z.x);
      T.push({ x: z.x + Math.cos(z.a) * 12, y: z.y + Math.sin(z.a) * 12, x1: b.x, y1: b.y, h1: b.air ? F.alt2(b) : 16, t: 0.13 });
      if (b.air) F.aa = 1;
      Enemies.damage(b, N.dmg * k, false, z.x, z.y, 0); F.aa = 0;
      Snd.play('shot', true);
    }
  }

  var TX = {
    ru: { cvF: 'ПАДАЕТ', cvL: 'ДОЗАПРАВКА', cvO0: 'БОМБ НЕТ', cvO1: 'РАКЕТ НЕТ', cvO2: 'ДЕСАНТА НЕТ', cvO3: 'ЩИТ СНЯТ', cvT: 'Гаси двигатели второй пушкой: погас двигатель - нет его приёма' },
    en: { cvF: 'GOING DOWN', cvL: 'REFUELING', cvO0: 'NO BOMBS', cvO1: 'NO ROCKETS', cvO2: 'NO DROPS', cvO3: 'SHIELD DOWN', cvT: 'Kill the engines with your second gun: each one out ends its attack' },
    tr: { cvF: 'DÜŞÜYOR', cvL: 'YAKIT ALIYOR', cvO0: 'BOMBA YOK', cvO1: 'ROKET YOK', cvO2: 'İNDİRME YOK', cvO3: 'KALKAN YOK', cvT: 'Motorları ikinci topla söndür: sönen motorun saldırısı da biter' },
    de: { cvF: 'SIE STÜRZT', cvL: 'TANKT AUF', cvO0: 'KEINE BOMBEN', cvO1: 'KEINE RAKETEN', cvO2: 'KEIN ABWURF', cvO3: 'SCHILD WEG', cvT: 'Triebwerke mit der zweiten Kanone ausschalten: Jedes weniger ist ein Angriff weniger' },
    es: { cvF: 'SE CAE', cvL: 'REPOSTANDO', cvO0: 'SIN BOMBAS', cvO1: 'SIN COHETES', cvO2: 'SIN DESEMBARCO', cvO3: 'SIN ESCUDO', cvT: 'Apaga los motores con el segundo cañón: sin motor, sin su ataque' },
    pt: { cvF: 'CAINDO', cvL: 'ABASTECENDO', cvO0: 'SEM BOMBAS', cvO1: 'SEM FOGUETES', cvO2: 'SEM DESEMBARQUE', cvO3: 'SEM ESCUDO', cvT: 'Apague os motores com o segundo canhão: sem motor, sem o ataque dele' }
  }, lg, wk;
  for (lg in TX) for (wk in TX[lg]) if (I18N[lg] && I18N[lg][wk] === undefined) I18N[lg][wk] = TX[lg][wk];

  var PL = [[-222, -66], [-196, -94], [-50, -98], [36, -114], [118, -98], [178, -62], [222, -36], [222, 34], [180, 62], [92, 88], [-60, 100], [-196, 92], [-222, 62]];
  var AR = [[150, -84], [150, 70], [-170, -86], [-170, 84]];
  function poly(c, P, k) { c.moveTo(P[0][0] * k, P[0][1] * k); for (var i = 1; i < P.length; i++) c.lineTo(P[i][0] * k, P[i][1] * k); c.closePath(); }
  function shape(c, k) {
    var i, a, s, x, y, n = 15;
    poly(c, PL, k);
    for (i = 0; i < 4; i++) {
      a = Math.atan2(EY[i] - AR[i][1], EX[i] - AR[i][0]); x = -Math.sin(a) * n; y = Math.cos(a) * n;
      c.moveTo((AR[i][0] - x) * k, (AR[i][1] - y) * k); c.lineTo((EX[i] - x) * k, (EY[i] - y) * k); c.lineTo((EX[i] + x) * k, (EY[i] + y) * k); c.lineTo((AR[i][0] + x) * k, (AR[i][1] + y) * k); c.closePath();
      s = 58 * k; c.moveTo(EX[i] * k + s, EY[i] * k); c.arc(EX[i] * k, EY[i] * k, s, 0, TAU);
    }
  }
  function ship2(ctx, m, q, z) {
    var i, j, a, t = Game.time, C, w = m.w ? 1 - (m.fade || 0) : 1, al = ctx.globalAlpha * w;
    if (al <= 0.01) return;
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.lineJoin = ctx.lineCap = 'round';
    ctx.globalAlpha = al * (0.52 - 0.2 * q); ctx.fillStyle = '#060d13'; ctx.save(); if (q > 0.5) { ctx.rotate(-m.a); ctx.translate(9, 14); ctx.rotate(m.a); } ctx.beginPath(); shape(ctx, 1); ctx.fill(); ctx.restore();
    if (q < 1) { ctx.globalAlpha = al * 0.1 * (1 - q); ctx.fillStyle = '#bfe8f5'; ctx.beginPath(); shape(ctx, 1); ctx.fill(); }
    if (q > 0.02) {
      ctx.globalAlpha = al * q; ctx.strokeStyle = '#16212b'; ctx.lineWidth = 5; ctx.fillStyle = '#5b7083'; ctx.beginPath(); shape(ctx, 1); ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#c9d6dc'; ctx.beginPath(); poly(ctx, PL, 0.9); ctx.fill();
    }
    ctx.globalAlpha = al * (0.62 + 0.3 * q); ctx.strokeStyle = q > 0.5 ? '#33475a' : '#bfe8f5'; ctx.lineWidth = 2.5; ctx.beginPath(); poly(ctx, PL, q > 0.5 ? 0.9 : 1); ctx.stroke();
    ctx.setLineDash([16, 12]); ctx.strokeStyle = q > 0.5 ? '#ff9a3c' : '#e8f7ff'; ctx.beginPath(); ctx.moveTo(-205, 10); ctx.lineTo(170, -84); ctx.stroke(); ctx.setLineDash([]);
    for (i = 0; i < 2; i++) {
      j = i ? -66 : 40; ctx.globalAlpha = al * (0.5 + 0.5 * Math.max(q, m.bay)); ctx.fillStyle = m.bay > 0.05 ? 'rgba(255,74,50,' + (0.25 + 0.6 * m.bay) + ')' : 'rgba(20,32,42,.45)'; ctx.strokeStyle = m.bay > 0.05 ? K.c[0] : '#8fb4c4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(j - 42, 5, 84, 46); ctx.fill(); ctx.stroke(); a = 23 * (1 - m.bay * 0.8); ctx.beginPath(); ctx.moveTo(j - 42, 5 + a); ctx.lineTo(j + 42, 5 + a); ctx.moveTo(j - 42, 51 - a); ctx.lineTo(j + 42, 51 - a); ctx.stroke();
    }
    for (i = 0; i < 6; i++) { ctx.globalAlpha = al * 0.9; ctx.fillStyle = m.lid[i] > 0.1 ? '#ffd27d' : '#6d8595'; ctx.beginPath(); ctx.arc(104 + (i % 3) * 26, 34 + (i > 2 ? 18 : 0), 6 + 4 * m.lid[i], 0, TAU); ctx.fill(); }
    ctx.globalAlpha = al * (0.5 + 0.5 * Math.max(q, m.hat)); ctx.fillStyle = m.hat > 0.05 ? K.c[2] : '#54697a'; ctx.beginPath(); ctx.rect(-214 - 16 * m.hat, -56, 22 + 16 * m.hat, 54); ctx.fill();
    ctx.globalAlpha = al * (0.45 + 0.55 * q); ctx.fillStyle = '#e88a3a'; ctx.beginPath(); ctx.rect(-98, 60, 66, 30); ctx.fill(); ctx.strokeStyle = '#fff3dc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-66 - Math.cos(t * 1.6) * 19, 75 - Math.sin(t * 1.6) * 19); ctx.lineTo(-66 + Math.cos(t * 1.6) * 19, 75 + Math.sin(t * 1.6) * 19); ctx.stroke();
    for (i = 0; i < 4; i++) {
      C = K.c[i]; var on = m.rs[i], dead = m.ef[i] <= 0, x = EX[i], y = EY[i];
      ctx.globalAlpha = al * (0.3 + 0.2 * on); ctx.fillStyle = dead ? '#1a1a1c' : '#20303c'; ctx.beginPath(); ctx.arc(x, y, 52, 0, TAU); ctx.fill();
      ctx.globalAlpha = al * 0.9; ctx.strokeStyle = dead ? '#5a5f63' : '#e6f1f6'; ctx.lineWidth = 4; ctx.beginPath();
      for (j = 0; j < 5; j++) { a = m.ro[i] + j / 5 * TAU; ctx.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.lineTo(x + Math.cos(a + 0.3) * 44, y + Math.sin(a + 0.3) * 44); } ctx.stroke();
      ctx.globalAlpha = al; ctx.strokeStyle = dead ? '#3c4246' : C; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 54, 0, TAU); ctx.stroke();
      if (m.fl[i] > 0) { ctx.globalAlpha = al * Math.min(1, m.fl[i]) * 0.7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 50, 0, TAU); ctx.fill(); }
      if (m.E[i]) { ctx.globalAlpha = al; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 67, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 67, -HALF - m.a, -HALF - m.a + TAU * m.ef[i]); ctx.stroke(); }
    }
    if (m.sh > 0.05 || m.shB > 0) { ctx.globalAlpha = al * Math.max(m.sh * (0.55 + 0.45 * (m.shF || 0)), m.shB); ctx.strokeStyle = K.c[3]; ctx.lineWidth = 4; ctx.setLineDash([26, 14]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); poly(ctx, PL, 1.09 + (m.shB > 0 ? (1 - m.shB) * 0.25 : 0)); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  function drone2(ctx, x, y, a, c, r) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; ctx.strokeStyle = '#1b2a36'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r * 0.8, -r * 0.9); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(-r * 0.8, r * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function draw(ctx) {
    var m = A || W, i, j, o, k, q, x, y;
    ctx.save();
    if (m) {
      q = 1 - U.clamp((m.z - 10) / 70, 0, 1);
      if (m.w || q < 1) ship2(ctx, m, q);
      if (m.esc > 0.05) for (i = 0; i < 6; i++) { k = Game.time * 0.55 + i / 6 * TAU; x = m.x + Math.cos(k) * 330 * m.esc; y = m.y + Math.sin(k) * 290 * m.esc; ctx.globalAlpha = 0.55 * m.esc; drone2(ctx, x, y, k + HALF, '#dfeaf0', 13); }
      for (i = 0; i < m.L.length; i++) { o = m.L[i]; if (o.t < 0.42) for (j = 0; j < 6; j++) { k = 1 - o.t / 0.42; q = o.s[j]; ctx.globalAlpha = 0.9; ctx.fillStyle = '#2a2022'; ctx.beginPath(); ctx.arc(U.lerp(q.x0, q.x, k), U.lerp(q.y0, q.y, k), 11 - 5 * k, 0, TAU); ctx.fill(); ctx.fillStyle = K.c[0]; ctx.beginPath(); ctx.arc(U.lerp(q.x0, q.x, k), U.lerp(q.y0, q.y, k), 5 - 2 * k, 0, TAU); ctx.fill(); } }
      for (i = 0; i < m.R.length; i++) { o = m.R[i]; k = 1 - o.t / o.T; j = Math.max(0, k - 0.12); ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 7 - 3 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(U.lerp(o.x0, o.x, j), U.lerp(o.y0, o.y, j) - Math.sin(j * Math.PI) * 90); ctx.lineTo(U.lerp(o.x0, o.x, k), U.lerp(o.y0, o.y, k) - Math.sin(k * Math.PI) * 90); ctx.stroke(); }
      for (i = 0; i < m.P.length; i++) { o = m.P[i]; k = 1 - o.t / o.T; ctx.globalAlpha = 0.95; ctx.fillStyle = '#3d5a48'; ctx.strokeStyle = K.c[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(U.lerp(o.x0, o.x, k), U.lerp(o.y0, o.y, k), 20 - 6 * k, 0, TAU); ctx.fill(); ctx.stroke(); }
      for (i = 0; i < m.pf.length; i++) { o = m.pf[i]; k = o.t / o.T; ctx.globalAlpha = (o.k === 1 ? 0.8 : 0.4) * (1 - k); ctx.fillStyle = ['#2b2a2c', '#ff9a3c', '#d8c39a', '#eef6fa'][o.k]; ctx.beginPath(); ctx.arc(o.x, o.y - o.h * 0.25, o.r * (0.6 + 0.8 * k), 0, TAU); ctx.fill(); }
    }
    for (i = 0; i < ZP.length; i++) { o = ZP[i]; o.r += 0.5; ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(o.x + 7, o.y + 11, 12, 8, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; drone2(ctx, o.x, o.y, o.a, '#3fe0c8', 13); ctx.strokeStyle = '#eafffb'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(o.x, o.y, 17, o.r, o.r + 2.2); ctx.moveTo(o.x - Math.cos(o.r) * 17, o.y - Math.sin(o.r) * 17); ctx.arc(o.x, o.y, 17, o.r + Math.PI, o.r + Math.PI + 2.2); ctx.stroke(); }
    ctx.lineCap = 'round';
    for (i = 0; i < T.length; i++) { o = T[i]; ctx.globalAlpha = o.t / 0.13; ctx.strokeStyle = '#3fe0c8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x1, o.y1); ctx.stroke(); ctx.strokeStyle = '#f2fffc'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  var M0 = null;
  function drawE(ctx, e) {
    var m = A && A.e === e ? A : null, q;
    if (!m) { if (!M0 || M0.e !== e) M0 = fresh(e); m = M0; m.x = e.x; m.y = e.y; }
    q = 1 - U.clamp((m.z - 10) / 70, 0, 1);
    ctx.save(); ctx.globalAlpha = 1; if (q > 0.98) ship2(ctx, m, 1);
    for (var i = 0; i < m.tr2.length; i++) { ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(m.tr2[i].x, m.tr2[i].y, 5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  var P = null, MH = new THREE.Matrix4(), ML = new THREE.Matrix4(), MA = new THREE.Matrix4(), E1 = new THREE.Euler(), Q1 = new THREE.Quaternion(), P1 = new THREE.Vector3(), S1 = new THREE.Vector3(), CC = null, OV = {};
  var SU = { p: { value: new THREE.Vector3(1e6, 0, 0) }, f: { value: 0 }, g: { value: 0 } };
  var SL = { bg: '#46596a', bd: '#6b8294', dk: '#c6d2d8', rw: '#364350', cr: '#f0e6cf', or: '#ff8a2a', mt: '#93a2ad', bk: '#232b33' };
  function mat(M, x, y, z, rx, ry, rz, sx, sy, sz) { E1.set(rx || 0, ry || 0, rz || 0, 'YXZ'); Q1.setFromEuler(E1); P1.set(x, y, z); S1.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz); return M.compose(P1, Q1, S1); }
  function kid(b, x, y, z, rx, ry, rz, sx, sy, sz) { return b.putM(MA.multiplyMatrices(MH, mat(ML, x, y, z, rx, ry, rz, sx, sy, sz))); }
  function sieve(lo, hi, r0, r1) {
    var m = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), f = function (v) { return v.toFixed(3); };
    m.onBeforeCompile = function (s) {
      s.uniforms.cvP = SU.p; s.uniforms.cvF = SU.f; s.uniforms.cvG = SU.g;
      s.vertexShader = 'varying vec3 vCv;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 cvW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n cvW = instanceMatrix * cvW;\n#endif\n vCv = (modelMatrix * cvW).xyz;\n');
      s.fragmentShader = 'uniform vec3 cvP;\nuniform float cvF, cvG;\nvarying vec3 vCv;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' +
        ' vec2 cg = cameraPosition.xz + (vCv.xz - cameraPosition.xz) * cameraPosition.y / max(80.0, cameraPosition.y - vCv.y);\n float cd = length((cg - cvP.xz) * vec2(1.0, 1.12));\n' +
        ' float cgn = vCv.z > cvP.z + 6.0 && vCv.y > 14.0 ? mix(0.1, 1.0, smoothstep(58.0, 118.0, cd)) : 1.0;\n' +
        ' float ca = mix(cgn, mix(' + f(lo) + ', ' + f(hi) + ', smoothstep(' + f(r0) + ', ' + f(r1) + ', cd)), cvG) * (1.0 - cvF);\n' +
        ' vec2 cq = floor(gl_FragCoord.xy); float cb = fract(dot(floor(cq * 0.5), vec2(0.5, floor(cq.y * 0.5) * 0.75)));\n if (ca < 0.999 && ca <= cb * 0.25 + fract(dot(cq, vec2(0.5, cq.y * 0.75)))) discard;\n');
    };
    m.customProgramCacheKey = function () { return 'cv' + [lo, hi, r0, r1].join('_'); };
    return m;
  }
  var PF = [[-20, -103.6], [36, -114], [118, -98], [178, -62], [222, -36], [222, 34], [180, 62], [92, 88], [-20, 96.8]], PB = [[-222, -66], [-196, -94], [-50, -98], [-20, -103.6], [-20, 96.8], [-60, 100], [-196, 92], [-222, 62]];
  function sh(P0, k, kz) { return P0.map(function (q) { return [Math.abs(q[0] + 20) < 1 ? -20 : q[0] * k, q[1] * (kz || k)]; }); }
  var BAY = [40, -66], SX = [104, 130, 156, 104, 130, 156], SZ = [34, 34, 34, 52, 52, 52];
  function hullM(front) {
    return Models.build(function (raw) {
      var a = X.kit(raw), PP = front ? PF : PB, i, x, z, s, q, l, M = Models;
      a.s(sh(PP, 0.74, 0.62), sh(PP, 0.97), 20, SL.bg, 0, 12, 0);
      a.s(sh(PP, 0.97), sh(PP, 1), 11, SL.bd, 0, 27.5, 0);
      a.s(sh(PP, 1.012), sh(PP, 1.012), 2.4, SL.or, 0, 33.6, 0);
      a.s(sh(PP, 0.985), sh(PP, 0.965), 5, SL.dk, 0, 37.2, 0);
      var A0 = Math.atan2(-94, 375), ca = Math.cos(A0), sa = Math.sin(A0), L0 = front ? 190 : 186, cx = front ? 77 : -112, cz = 10 - (cx + 205) * 94 / 375;
      a.q(L0, 40, SL.rw, cx, 40, cz, -A0);
      for (i = -3; i < 4; i++) { x = cx + i * 27 * ca; z = cz + i * 27 * sa; a.q(15, 3.4, SL.cr, x, 40.4, z, -A0); if (i % 2) for (s = -1; s <= 1; s += 2) a(M.B(5, 3, 5), s > 0 ? '#ffe9a8' : '#8fe6ff', x - sa * s * 23, 41, z + ca * s * 23, 0, 0, 0, 1, 1, 1, 'glow'); }
      x = front ? BAY[0] : BAY[1];
      a.q(92, 54, SL.or, x, 39.9, 28, 0); a.q(84, 46, SL.bk, x, 40.3, 28, 0);
      for (i = 0; i < 6; i++) a.q(6, 54, SL.bk, x - 42 + i * 17, 40.05, 28, 0.5);
      if (front) {
        for (i = 0; i < 6; i++) { a.cy(8, 12, 12, 5, SL.bd, SX[i], 41, SZ[i], 1); a.cy(8, 8.5, 8.5, 1, SL.bk, SX[i], 43.6, SZ[i], 1); }
        for (s = -1; s <= 1; s += 2) a.q(58, 8, SL.or, 192, 40.2, s * 17, s * 0.62);
        a.s(X.oct(56, 24, 7), X.oct(44, 16, 5), 13, SL.bd, 66, 44, 78, 1); a.cx(6, 3, 2.4, 30, SL.mt, 96, 47, 78, 0);
        a.s(X.oct(34, 26, 7), X.oct(26, 18, 5), 10, SL.mt, 132, 42, -70, 1); for (s = -1; s <= 1; s += 2) a.cx(6, 2.4, 2, 34, SL.bk, 154, 46, -70 + s * 5, 0);
      } else {
        a.s(X.oct(74, 34, 9), X.oct(66, 28, 8), 24, SL.cr, -66, 51, 76, 1); a.s(X.oct(58, 34, 8), X.oct(50, 26, 7), 9, '#ffd23a', -62, 67, 76, 3, 'glow'); a.s(X.oct(64, 38, 9), X.oct(56, 30, 8), 5, SL.bg, -62, 73.5, 76, 1);
        a.s(X.oct(34, 18, 6), X.oct(26, 12, 4), 14, SL.cr, -70, 82, 76, 1); a.seg(3, 1.6, 5, SL.mt, -84, 74, 76, -92, 112, 76); a(M.B(4, 4, 4), '#ff4a32', -92, 113, 76, 0, 0, 0, 1, 1, 1, 'glow'); a.q(74, 5, SL.or, -66, 44, 58, 0, 0);
        a.q(30, 56, SL.bk, -204, 40.3, -34, 0); a.q(6, 60, K.c[2], -186, 40.4, -34, 0, 0, 'glow');
        for (i = 0; i < 4; i++) a.q(18, 5, SL.bk, -176 + i * 7, 40.4, 56 - i * 0, 0.8);
        for (s = -1; s <= 1; s += 2) { a.s(X.nose(46, 6, 26, 0.5), X.nose(26, 3, 14, 0.5, -8), 30, s > 0 ? SL.or : SL.cr, -198, 54, s * 76, 1); }
        a.s(X.oct(40, 26, 6), X.oct(34, 20, 5), 12, SL.bd, -140, 45, 72, 1);
      }
      for (i = 0; i < 3; i++) { q = front ? 10 + i * 46 : -178 + i * 48; l = front ? -100 + i * 14 : -92 - i * 2; a.s(X.oct(34, 14, 4), 0, 10, i % 2 ? SL.mt : SL.bg, q, 26, l, 0); a.s(X.oct(34, 14, 4), 0, 10, i % 2 ? SL.bg : SL.mt, q, 26, front ? 92 - i * 12 : 92 + i, 0); }
    });
  }
  function nacM() {
    return Models.build(function (raw) {
      var a = X.kit(raw), i, s, r = X.ngon(18, 57), r1 = X.ngon(18, 51), t;
      a.s(r1, r, 14, SL.bg, 0, -3, 0, 3); a.s(r, X.ngon(18, 54), 9, SL.dk, 0, 8.5, 0, 3); a.s(X.ngon(18, 47), X.ngon(18, 48), 23, '#2e3a45', 0, 1.5, 0, 3 | 16);
      a.s(X.ngon(18, 54), X.ngon(18, 48), 3, SL.cr, 0, 14, 0, 3);
      for (i = 0; i < 3; i++) a(Models.B(96, 4, 6), SL.mt, 0, -4, 0, 0, i * Math.PI / 3, 0);
      a.cy(8, 9, 13, 14, SL.bd, 0, 3, 0, 1); a.cy(8, 8, 4, 6, SL.or, 0, 13, 0, 1);
      for (s = -1; s <= 1; s += 2) { a.seg(5, 5, 5, SL.mt, -50, 0, s * 12, -134, 6, s * 17); a.seg(3.4, 3.4, 5, SL.mt, -50, -12, s * 6, -134, -8, s * 9); }
      for (i = 0; i < 5; i++) { t = -56 - i * 16; a.seg(2.4, 2.4, 4, SL.dk, t, 0, (i % 2 ? 1 : -1) * 13, t - 16, 3, (i % 2 ? -1 : 1) * 14); }
      for (i = 0; i < 4; i++) { t = (i + 0.5) / 4 * TAU; a(Models.B(22, 12, 5), i % 2 ? SL.or : SL.cr, Math.cos(t) * 57, 5, Math.sin(t) * 57, 0, -t + HALF, 0); }
      a.s(X.nose(34, 5, 20, 0.4), X.nose(18, 3, 10, 0.4, -6), 26, SL.or, 58, 18, 0, 1); a.g(Models.B(4, 4, 6), '#ffffff', 66, 33, 0);
    });
  }
  function rotG() { return Models.build(function (raw) { var a = X.kit(raw), i, t; for (i = 0; i < 5; i++) { t = i / 5 * TAU; a(Models.B(36, 1.6, 11), i ? '#e4ecef' : '#ffcf6a', Math.cos(t) * 27, 0, Math.sin(t) * 27, 0.42, -t, 0); } }).geo; }
  function wingM() {
    return Models.build(function (raw) {
      var a = X.kit(raw); a.s([[-0.9, -1.15], [-0.25, -0.9], [1.2, -0.08], [1.2, 0.08], [-0.25, 0.9], [-0.9, 1.15], [-0.5, 0]], [[-0.8, -0.95], [-0.3, -0.7], [0.8, -0.05], [0.8, 0.05], [-0.3, 0.7], [-0.8, 0.95], [-0.5, 0]], 0.18, SL.dk, 0, 0, 0);
      a.s(X.nose(1.2, 0.36, 0.5, 0.3), X.nose(0.7, 0.2, 0.3, 0.3), 0.22, SL.bg, 0, 0.18, 0, 1); a.q(0.34, 0.5, SL.or, -0.62, 0.11, 0.72); a.q(0.34, 0.5, SL.or, -0.62, 0.11, -0.72); a.g(Models.B(0.2, 0.16, 0.5), '#8fe6ff', -0.62, 0.06, 0);
    });
  }
  function bombM() { return Models.build(function (raw) { var a = X.kit(raw), i; a.cy(7, 5, 5, 14, SL.bg, 0, 2, 0, 1); a.cy(7, 1, 5, 6, SL.or, 0, -8, 0, 0); for (i = 0; i < 2; i++) a(Models.B(13, 8, 1.4), SL.cr, 0, 11, 0, 0, i * HALF + 0.4, 0); a.g(Models.B(4, 3, 4), '#ff4a32', 0, 15, 0); }); }
  function rockM() { return Models.build(function (raw) { var a = X.kit(raw), i; a.cx(7, 4, 4, 24, SL.cr, 0, 0, 0, 1); a.cx(7, 4, 0.6, 9, SL.or, 16, 0, 0, 1); for (i = 0; i < 2; i++) a(Models.B(8, 15, 1.3), SL.or, -10, 0, 0, i * HALF, 0, 0); a.g(Models.B(5, 5, 5), '#ffe08a', -14, 0, 0); }); }
  function podM() { return Models.build(function (raw) { var a = X.kit(raw), i, t; a.cy(8, 15, 17, 24, SL.bd, 0, 0, 0, 1); a.cy(8, 17, 9, 9, SL.cr, 0, 16, 0, 1); a.cy(8, 17.6, 17.6, 4, SL.or, 0, 6, 0, 3); for (i = 0; i < 4; i++) { t = i / 4 * TAU; a.g(Models.B(5, 5, 5), '#7dff8a', Math.cos(t) * 13, -13, Math.sin(t) * 13); } }); }
  function shadeTex() {
    var c = document.createElement('canvas'), g; c.width = c.height = 512; g = c.getContext('2d');
    g.translate(256 - 1000, 256); g.shadowColor = '#fff'; g.shadowBlur = 16; g.shadowOffsetX = 1000; g.fillStyle = '#fff'; g.beginPath(); shape(g, 0.8); g.fill(); g.fill();
    return new THREE.CanvasTexture(c);
  }
  function shieldMat() {
    return new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, k: { value: 0 }, f: { value: 0 }, p: SU.p }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec3 vW;\nvoid main() { vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * (normal / vec3(1.0, 0.18, 0.36))); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float t, k, f; uniform vec3 p; varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec3 vW;\nvoid main() {\n float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);\n vec2 q = vL.xz * vec2(15.0, 7.0); q.x += mod(floor(q.y), 2.0) * 0.5; vec2 c = abs(fract(q) - 0.5); float ln = smoothstep(0.40, 0.49, max(c.x, c.y));\n float w = 0.5 + 0.5 * sin(vL.x * 9.0 - t * 3.0);\n vec2 g = cameraPosition.xz + (vW.xz - cameraPosition.xz) * cameraPosition.y / max(80.0, cameraPosition.y - vW.y); float d = smoothstep(70.0, 260.0, length(g - p.xz));\n float a = (0.10 * fr + 0.30 * fr * fr * fr + ln * (0.015 + 0.05 * w) + f * (0.03 + 0.16 * ln)) * k * mix(0.2, 1.0, d);\n gl_FragColor = vec4(vec3(0.25, 0.85, 1.0) * a, 1.0);\n #include <colorspace_fragment>\n}'
    });
  }
  function batches(V, add) {
    var mk = function (geo, mt, n, sd) { var b = add(new View3D.Batch(geo, mt, n, true)); b.mesh.castShadow = !!sd; b.mesh.renderOrder = 2; return b; };
    var gl = function (geo, n, w) { var b = add(new View3D.Batch(geo, V.matGlow, n, true, w)); b.mesh.renderOrder = 2; return b; };
    var own = function (o, mesh) { mesh.visible = false; o.n = 0; o.mesh = mesh; o.begin = function () { o.n = 0; }; o.end = function () { mesh.visible = o.n > 0; }; return add(o); };
    var core = sieve(0.06, 0.9, 88, 290), rim = sieve(0.42, 1, 60, 170), h0 = hullM(true), h1 = hullM(false), nc = nacM(), wg = wingM(), bo = bombM(), ro = rockM(), po = podM(), i, g, L = [], M = Models, q, w;
    P = {};
    P.h = [mk(h0.geo, core, 1, 1), mk(h1.geo, core, 1, 1)]; P.hg = [gl(h0.glow, 1, P.h[0]), gl(h1.glow, 1, P.h[1])];
    P.nac = mk(nc.geo, rim, 4, 1); P.nacG = gl(nc.glow, 4);
    P.ring = gl(M.build(function (raw) { raw(M.T(58, 2.6, 4, 28), '#ffffff', 0, 13, 0, HALF, 0, 0); raw(M.T(50, 1.6, 4, 24), '#ffffff', 0, -9, 0, HALF, 0, 0); }).geo, 4);
    P.rot = mk(rotG(), rim, 4, 0);
    for (i = 0; i < PL.length; i++) { q = PL[i]; w = PL[(i + 1) % PL.length]; g = new THREE.BoxGeometry(Math.sqrt(Math.pow(w[0] - q[0], 2) + Math.pow(w[1] - q[1], 2)) + 1.5, 2.4, 2.4); g = g.toNonIndexed ? g.toNonIndexed() : g; g.applyMatrix4(mat(new THREE.Matrix4(), (q[0] + w[0]) / 2 * 1.012, 38, (q[1] + w[1]) / 2 * 1.012, 0, -Math.atan2(w[1] - q[1], w[0] - q[0]), 0)); L.push(g); }
    g = THREE.mergeGeometries(L); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); P.edge = gl(g, 2);
    P.door = mk(M.build(function (raw) { raw(M.B(84, 2.4, 23), SL.bd, 0, 0, 11.5); raw(M.B(84, 0.6, 5), SL.or, 0, 1.5, 19); raw(M.B(70, 1, 4), SL.dk, 0, 1.5, 8); }).geo, core, 4, 0);
    P.pit = gl(M.build(function (raw) { raw(M.B(1, 0.4, 1), '#ffffff', 0, 0, 0); }).geo, 10);
    P.lid = mk(M.build(function (raw) { raw(M.C(10.5, 10.5, 3, 8), SL.cr, 10, 0, 0); raw(M.B(9, 1, 3), SL.or, 10, 2, 0); }).geo, core, 6, 0);
    P.ramp = mk(M.build(function (raw) { raw(M.B(46, 3, 54), SL.bd, -23, 0, 0); raw(M.B(40, 1, 5), SL.or, -23, 2, 20); raw(M.B(40, 1, 5), SL.or, -23, 2, -20); }).geo, core, 1, 0);
    P.dish = mk(M.build(function (raw) { var a = X.kit(raw); a.seg(2, 2, 5, SL.mt, 0, 0, 0, 0, 10, 0); a.s(X.oct(6, 36, 3), X.oct(5, 30, 2), 9, SL.or, 3, 14, 0); a(M.B(12, 2, 2), SL.mt, 9, 11, 0); }).geo, core, 1, 0);
    P.wing = mk(wg.geo, V.matLit, 6, 1); P.wingG = gl(wg.glow, 6, P.wing);
    P.bomb = mk(bo.geo, V.matLit, 36, 1); P.bombG = gl(bo.glow, 36, P.bomb); P.rock = mk(ro.geo, V.matLit, 8, 1); P.rockG = gl(ro.glow, 8, P.rock); P.pod = mk(po.geo, V.matLit, 4, 1); P.podG = gl(po.glow, 4, P.pod);
    g = M.build(function (raw) { raw(new THREE.IcosahedronGeometry(1, 1), '#ffffff', 0, 0, 0); }).geo; P.smoke = mk(g, V.matLit, 120, 0); P.fire = gl(M.build(function (raw) { raw(new THREE.IcosahedronGeometry(1, 0), '#ffffff', 0, 0, 0); }).geo, 90); P.fc = [V.markCol('#fff3c4'), V.markCol('#ffb43a'), V.markCol('#ff6a2a'), V.markCol('#7a2e1c')]; P.shade = own({}, new THREE.Mesh(new THREE.PlaneGeometry(640, 640).rotateX(-HALF), new THREE.MeshBasicMaterial({ map: shadeTex(), color: 0x0a1822, transparent: true, depthWrite: false }))); P.shade.mesh.renderOrder = 2;
    P.shield = own({}, new THREE.Mesh(new THREE.SphereGeometry(1, 36, 16), shieldMat())); P.shield.mesh.renderOrder = 7;
    q = X.probe({ body: '#2fcdb6', trim: '#ffd27d' }); P.zp = mk(q.geo, V.matLit, 2, 1); if (q.glow) P.zpG = gl(q.glow, 2, P.zp);
    CC = K.c.map(function (c) { return V.markCol(c); }); P.W = V.markCol('#ffffff'); P.dk = V.markCol('#1c242b'); P.cy = V.markCol('#8fe6ff'); P.rd = V.markCol('#ff5a3a'); P.gd = V.markCol('#ffd27d'); P.tq = V.markCol('#3fe0c8');
    P.pc = [V.markCol('#55565c'), V.markCol('#ffa540'), V.markCol('#cdb890'), V.markCol('#eef6fa')];
  }
  var oldB = X.batches; X.batches = function (V, add) { oldB.call(this, V, add); batches(V, add); };

  function sync(V) {
    if (!P) return;
    var m = A || W, t = Game.time, i, j, o, k, q, h, a, x, y, low = Save.data.set.low, pl = Game.player, dead, on, c, R;
    for (i = 0; i < ZP.length; i++) {
      o = ZP[i]; h = 50 + Math.sin(t * 2.4 + i * 2) * 3;
      mat(MA, o.x, h, o.y, 0, -o.a, o.tg ? -0.16 : 0, 20 - o.k * 2, 20, 20); P.zp.putM(MA); if (P.zpG) P.zpG.n = P.zp.n;
      q = V.shadows.put(o.x + 5, 1.4, o.y + 9, 0, 19, 1, 14); V.shadows.disc(q, null, 0, 0.7, 1, 0.34); q = V.rings.put(o.x, 1.7, o.y, 0, 17, 1, 17); V.rings.disc(q, P.tq, 0.14, 0.3, 0, 0.55); V.halo(o.x, h, o.y, 24, P.tq, 0.22);
      if (o.k > 0.4) V.halo(o.x + Math.cos(o.a) * 16, h - 3, o.y + Math.sin(o.a) * 16, 15 * o.k, P.tq, 0.8);
    }
    for (i = 0; i < T.length; i++) { o = T[i]; k = o.t / 0.13; q = V.strips.putSeg(o.x, 47, o.y, o.x1, o.h1, o.y1, 8 * k + 1, 0); V.strips.strip(q, P.tq, 1, 0, 2, 0.95 * k); q = V.strips.putSeg(o.x, 47, o.y, o.x1, o.h1, o.y1, 3, 0); V.strips.strip(q, P.W, 1, 0, 2, k); V.halo(o.x1, o.h1, o.y1, 13 * k, P.tq, 0.7 * k); }
    if (!m || (pl && U.dist2(m.x, m.y, pl.x, pl.y) > 4e6)) return;
    dead = !!m.w; var z = m.z, br = m.br || 0, air = U.clamp((z - 20) / 60, 0, 1), sq = m.hit > 0 ? Math.sin(m.hit * 16) * 3 * m.hit : 0, jt = m.st === 'fall' ? (Math.random() - 0.5) * 5 : 0;
    if (pl) SU.p.value.set(pl.x, 0, pl.y); SU.f.value = m.fade || 0; SU.g.value = air;
    P.h[0].mesh.castShadow = P.h[1].mesh.castShadow = P.nac.mesh.castShadow = air < 0.3 && !dead;
    var by = z - 3 + sq;
    mat(MH, m.x + jt, by, m.y, m.tr, -m.a, m.tp);
    P.shade.n = 1; o = P.shade.mesh; o.position.set(m.x + z * 0.05, 1.5, m.y + z * 0.09); o.rotation.y = -m.a; o.scale.setScalar(1 + z * 0.0009); o.material.opacity = (0.56 - z * 0.0016) * (1 - (m.fade || 0)); 
    for (i = 0; i < 2; i++) { if (br > 0) MA.multiplyMatrices(MH, mat(ML, (i ? -16 : 22) * br, (i ? 0 : -6) * br, (i ? 10 : -8) * br, (i ? 0.05 : -0.07) * br, (i ? 0.1 : -0.13) * br, (i ? 0.07 : -0.05) * br)); else MA.copy(MH); P.h[i].putM(MA); P.hg[i].n = m.st === 'nest' && m.rs[0] < 0.1 || dead && m.bm > 4 ? 0 : 1; }
    a = m.st === 'fall' || m.st === 'land';
    k = dead ? 0 : m.st === 'nest' ? 0.12 + 0.5 * m.rs[0] : m.st === 'down' || m.st === 'sit' ? 0.7 + 0.3 * Math.sin(t * 6) : a ? 1 + 0.5 * Math.sin(t * 16) : m.ph ? 0.75 + 0.25 * Math.sin(t * 5) : 0.85;
    if (k > 0) { q = P.edge.putM(MH); P.edge.tint(q, m.st === 'down' || m.st === 'sit' ? P.gd : a ? (m.st === 'fall' ? P.rd : CC[1]) : m.ph ? P.rd : P.cy, k); }
    for (i = 0; i < 2; i++) {
      if (m.bay > 0.04) { q = kid(P.pit, BAY[i], 41.2, 28, 0, 0, 0, 82, 1, 44 * m.bay); P.pit.tint(q, P.rd, 0.7 + 0.3 * Math.sin(t * 20)); at(m, BAY[i], 28); V.halo(O.x, z + 40, O.y, 62 * m.bay, P.rd, 0.42 * m.bay); }
    }
    for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) kid(P.door, BAY[i], 42.4, j ? 51 : 5, (j ? 1 : -1) * 1.75 * m.bay, j ? Math.PI : 0, 0);
    if (!br) {
      for (i = 0; i < 6; i++) { k = Math.min(1, m.lid[i] * 3); kid(P.lid, SX[i] - 10, 45, SZ[i], 0, 0, 1.9 * k); if (k > 0.05) { q = kid(P.pit, SX[i], 44.4, SZ[i], 0, 0, 0, 15, 1, 15); P.pit.tint(q, P.gd, k); } }
      kid(P.ramp, -199, 41, -34, 0, 0, 0.62 * m.hat); if (m.hat > 0.05) { q = kid(P.pit, -208, 41, -34, 0, 0, 0, 30, 1, 50 * m.hat); P.pit.tint(q, CC[2], 0.9); at(m, -210, -34); V.halo(O.x, z + 38, O.y, 60 * m.hat, CC[2], 0.4 * m.hat); }
      kid(P.dish, -70, 89, 76, 0, m.st === 'nest' ? 0.4 : t * 1.5, 0);
    }
    for (i = 0; i < 4; i++) {
      on = m.rs[i]; c = CC[i]; a = Math.atan2(EY[i] - AR[i][1], EX[i] - AR[i][0]); k = br && m.bm > i ? Math.min(1, (m.t - 0.15 - i * 0.24) * 2) : 0;
      var ex = EX[i] + (k > 0 ? Math.cos(a) * 34 * k : 0), ey = EY[i] + (k > 0 ? Math.sin(a) * 34 * k : 0), dip = m.ef[i] <= 0 && !br ? 0.12 : 0;
      kid(P.nac, ex, 24 - 8 * k, ey, (EY[i] > 0 ? 1 : -1) * dip + 0.3 * k, -a, (i % 2 ? 0.2 : -0.24) * k); P.nacG.n = 0;
      MA.multiplyMatrices(MA, mat(ML, 0, 8, 0, 0, m.ro[i], 0)); P.rot.putM(MA);
      at(m, ex, ey); x = O.x; y = O.y; h = hat(m, ex, ey) + 34;
      q = kid(P.ring, ex, 24 - 8 * k, ey, (EY[i] > 0 ? 1 : -1) * dip + 0.3 * k, -a, (i % 2 ? 0.2 : -0.24) * k); P.ring.tint(q, m.ef[i] <= 0 ? P.dk : c, m.ef[i] <= 0 ? 0.6 : 0.3 + 0.7 * on + 0.8 * Math.min(1, m.fl[i]));
      if (on > 0.25 && m.ef[i] > 0) {
        q = V.rings.put(x, h - 1, y, 0, 47, 1, 47); V.rings.disc(q, c, 0.5, 0.6, 1, 0.16 * on);
        V.halo(x, h, y, 72 + 10 * Math.sin(t * 9 + i), c, 0.2 * on + 0.3 * Math.min(1, m.fl[i]));
        if (air > 0) { q = V.glows.put(x, 1.9, y, 0, 78, 1, 78); V.glows.disc(q, c, 0, 1.6, 1, 0.3 * on * air); q = V.rings.put(x, 2, y, 0, 54, 1, 54); V.rings.disc(q, c, 0.07, 0.25, 0, 0.7 * on * air); if (!low) { q = V.strips.putSeg(x, h - 16, y, x, 3, y, 46, 0); V.strips.strip(q, c, 1, 0, -1, 0.13 * on * air); } }
      }
      if (m.fl[i] > 0.02) V.halo(x, h, y, 110 * Math.min(1, m.fl[i]), P.W, 0.7 * Math.min(1, m.fl[i]));
    }
    if (m.shB > 0 || m.sh > 0.02) { o = P.shield; o.n = 1; k = m.shB > 0 ? 1 + (1 - m.shB) * 0.3 : 1; o.mesh.position.set(m.x, z + 24, m.y); o.mesh.rotation.set(m.tr, -m.a, m.tp, 'YXZ'); o.mesh.scale.set(262 * k, 66 * k, 146 * k); o.mesh.material.uniforms.t.value = t; o.mesh.material.uniforms.k.value = (m.shB > 0 ? m.shB * 1.6 : m.sh) * (1 - 0.55 * Math.max(X.wC.winter, 0.8 * X.wC.summer, 0.3 * X.wC.spring) * (1 - (V.dark || 0)));
       o.mesh.material.uniforms.f.value = m.shB > 0 ? 1 : m.shF || 0; }
    k = dead ? 1 : ease(m.esc); R = dead ? 1 + Math.pow(m.wt || 0, 2) * 2.2 : 1;
    if (!dead || (m.es0 > 0.3 && m.wt < 1.6)) for (i = 0; i < 6; i++) {
      a = t * 0.55 + i / 6 * TAU + (i % 2) * 0.12; at(m, -186 + i * 58, 5.2 - i * 14.6); x = O.x; y = O.y; x = U.lerp(x, m.x + Math.cos(a) * 335 * R, k); y = U.lerp(y, m.y + Math.sin(a) * 285 * R, k); h = U.lerp(z + 45, (dead ? K.z[1] : z) + 26 + Math.sin(t * 1.7 + i * 2) * 9 + (R - 1) * 40, k);
      mat(MA, x, h, y, 0.34 * k, U.lerp(-m.a + 0.25, -(a + HALF), k), 0.06 * k, 21); P.wing.putM(MA);
      if (k > 0.6) { q = V.shadows.put(x + 6, 1.4, y + 10, 0, 16, 1, 13); V.shadows.disc(q, null, 0, 0.8, 1, 0.22); if (!low) { q = V.strips.putSeg(x, h, y, x + Math.sin(a) * 54, h, y - Math.cos(a) * 54, 5, 0); V.strips.strip(q, P.cy, 1, 0, 2, 0.4 * k); } }
    }
    P.wingG.n = P.wing.n;
    for (i = 0; i < m.L.length; i++) { o = m.L[i]; if (o.t < 0.42) for (j = 0; j < 6; j++) { q = o.s[j]; k = U.clamp((1 - o.t / 0.42) - q.k, 0, 1); mat(MA, U.lerp(q.x0, q.x, k), Math.max(8, (z + 34) * (1 - k * k)), U.lerp(q.y0, q.y, k), 0, j, 0.5 * (1 - k), 1.5); P.bomb.putM(MA); } }
    P.bombG.n = P.bomb.n;
    for (i = 0; i < m.R.length; i++) {
      o = m.R[i]; k = 1 - o.t / o.T; a = [0, 0, 0, 0, 0, 0];
      for (j = 0; j < 2; j++) { q = Math.max(0, k - j * 0.04); h = U.clamp((q - 0.12) / 0.88, 0, 1); a[j * 3] = U.lerp(o.x0, o.x, h * h * (3 - 2 * h)); a[j * 3 + 1] = o.h0 * (1 - Math.pow(q, 3)) + Math.sin(Math.min(1, q * 1.02) * Math.PI) * 120 + 6; a[j * 3 + 2] = U.lerp(o.y0, o.y, h * h * (3 - 2 * h)); }
      x = a[0] - a[3]; h = a[1] - a[4]; y = a[2] - a[5]; mat(MA, a[0], a[1], a[2], 0, -Math.atan2(y, x), Math.atan2(h, Math.sqrt(x * x + y * y)), 1.35); P.rock.putM(MA);
      q = V.strips.putSeg(a[0], a[1], a[2], a[0] - x * 2.6, a[1] - h * 2.6, a[2] - y * 2.6, 13, 0); V.strips.strip(q, P.gd, 1, 0, 2, 0.85); V.halo(a[3], a[4], a[5], 20, CC[1], 0.7);
    }
    P.rockG.n = P.rock.n;
    for (i = 0; i < m.P.length; i++) { o = m.P[i]; k = 1 - o.t / o.T; h = 16 + (o.h0 + 20) * (1 - ease(k)) + Math.sin(k * Math.PI) * 24; x = U.lerp(o.x0, o.x, ease(k * 1.2)); y = U.lerp(o.y0, o.y, ease(k * 1.2)); mat(MA, x, h, y, 0, k * 2, Math.sin(k * 9) * 0.12, 1.1); P.pod.putM(MA); V.halo(x, h - 16, y, 34, CC[2], 0.5); q = V.strips.putSeg(x, h - 14, y, x, Math.max(2, h - 70), y, 22, 0); V.strips.strip(q, CC[2], 1, 0, 2, 0.4); }
    P.podG.n = P.pod.n;
    for (i = 0; i < m.tr2.length; i++) { o = m.tr2[i]; q = V.strips.putSeg(o.x, 14, o.y, o.x, z + 4, o.y, 5, 0); V.strips.strip(q, P.gd, 1, 0, 2, 0.9 * o.t / 0.16); V.halo(o.x, z + 2, o.y, 22, P.gd, 0.7 * o.t / 0.16); }
    for (i = 0; i < m.pf.length; i++) { o = m.pf[i]; k = o.t / o.T; h = o.r * (0.45 + 0.75 * k) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1); if (o.k === 1) {
        V.halo(o.x, o.h, o.y, o.r * 2, P.pc[1], 0.6 * (1 - k)); h = o.r * 0.62 * (1 - k * k);
        for (j = 0; j < 3; j++) { a = o.a + j * 2.1; q = P.fire.putR(o.x + Math.cos(a) * o.r * 0.7 * k, o.h + (j - 1) * o.r * 0.3 + o.r * k * 0.5, o.y + Math.sin(a) * o.r * 0.7 * k, a, a * 2, k * 3, h * (j ? 0.7 : 1)); P.fire.tint(q, P.fc[Math.min(3, Math.floor(k * 4 + (j ? 0.6 : 0)))], 1); }
      } else if (h > 0.4) { q = P.smoke.putR(o.x, o.h, o.y, o.a, o.a * 2, 0, h); P.smoke.tint(q, P.pc[o.k], o.k ? 0.95 + 0.12 * Math.sin(o.a) : 0.45 + 1.1 * k + 0.12 * Math.sin(o.a)); } }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.View3D || !View3D.drawOverlay) return;
    var ov = View3D.drawOverlay;
    View3D.drawOverlay = function (ctx) {
      var i, L = A && A.E, r, w, H = [];
      if (!L) return ov.apply(this, arguments);
      for (i = 0; i < 4; i++) if (L[i]) { H[i] = L[i].hp; L[i].hp = L[i].maxHp; L[i].inv = true; }
      r = ov.apply(this, arguments);
      for (i = 0; i < 4; i++) {
        if (!L[i]) continue; L[i].inv = false; L[i].hp = H[i]; at(A, EX[i], EY[i]); this.toScreen(O.x, O.y, hat(A, EX[i], EY[i]) + 84, OV); w = Math.max(34, 84 * this.ppu);
        ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(OV.x - w / 2 - 1, OV.y - 4, w + 2, 8); ctx.fillStyle = K.c[i]; ctx.fillRect(OV.x - w / 2, OV.y - 3, w * A.ef[i], 6);
      }
      return r;
    };
  });
  function main() {
    var L = [], G = [], I = new THREE.Matrix4(), k = 1 / 195, i, a, put = function (g, arr, M) { if (!g) return; g = g.clone(); g.applyMatrix4(M); arr.push(g); }, h = [hullM(true), hullM(false)], n = nacM(), r = rotG(), wg = wingM();
    var join = function (l) { var q = l.map(function (g) { g = g.index ? g.toNonIndexed() : g; for (var c in g.attributes) if (c !== 'position' && c !== 'normal' && c !== 'color') g.deleteAttribute(c); return g; }); return THREE.mergeGeometries(q); };
    for (i = 0; i < 2; i++) { put(h[i].geo, L, I); put(h[i].glow, G, I); }
    for (i = 0; i < 4; i++) { a = Math.atan2(EY[i] - AR[i][1], EX[i] - AR[i][0]); mat(ML, EX[i], 24, EY[i], 0, -a, 0); put(n.geo, L, ML); put(n.glow, G, ML); mat(ML, EX[i], 32, EY[i], 0, i, 0); put(r, L, ML); put(Models.build(function (raw) { raw(Models.T(58, 2.6, 4, 28), K.c[i], EX[i], 37, EY[i], HALF, 0, 0, 1, 1, 1, 'glow'); }).glow, G, I); }
    for (i = 0; i < 3; i++) { mat(ML, -150 + i * 90, 46, -4 - i * 22, 0, 0.25, 0, 17); put(wg.geo, L, ML); put(wg.glow, G, ML); }
    ML.makeScale(k, k, k); L = join(L); L.applyMatrix4(ML); G = join(G); G.applyMatrix4(ML);
    return { main: { geo: L, glow: G }, fit: 1.7, thumb: null };
  }

  F.reg('carrier', {
    slot: 8, floor: 110, K: K,
    def: {
      shape: 6, hpMul: 0.6, dmgMul: 1.4, speed: 0, r: 84, tier: 1, body: '#5b7083', trim: '#3fd8ff', fem: true, phases: [0.5],
      ru: { n: 'ЦИТАДЕЛЬ', d: 'Летающая база: бой идёт под её брюхом. Четыре двигателя по углам гасит вторая пушка, у каждого свой приём: бомбы, ракеты, десант, щит. Погасишь - приёма нет. Без двигателей она падает и лежит: бей корпус' },
      en: { n: 'CITADEL', d: 'A flying base, and you fight under its belly. Your second gun kills the four corner engines, each with its own job: bombs, rockets, drop team, shield. Engine out, attack gone. With no engines it falls and lies still: hit the hull' },
      tr: { n: 'GÖK KALESİ', d: 'Uçan bir üs, savaş karnının altında geçer. Köşelerdeki dört motoru ikinci top söndürür, her birinin işi ayrı: bombalar, roketler, indirme, kalkan. Motor sönerse saldırısı da biter. Motorsuz kalınca düşer ve yatar: gövdeye vur' },
      de: { n: 'ZITADELLE', d: 'Eine fliegende Basis, gekämpft wird unter ihrem Bauch. Die vier Triebwerke an den Ecken schaltet die zweite Kanone aus, jedes hat seine Aufgabe: Bomben, Raketen, Abwurf, Schild. Triebwerk aus, Angriff weg. Ohne Triebwerke stürzt sie und liegt still: auf den Rumpf schießen' },
      es: { n: 'CIUDADELA', d: 'Una base voladora: se lucha bajo su panza. El segundo cañón apaga los cuatro motores de las esquinas, cada uno con lo suyo: bombas, cohetes, desembarco, escudo. Motor apagado, ataque fuera. Sin motores cae y se queda quieta: dale al casco' },
      pt: { n: 'CIDADELA', d: 'Uma base voadora: a luta é debaixo da barriga dela. O segundo canhão apaga os quatro motores dos cantos, cada um com sua função: bombas, foguetes, desembarque, escudo. Motor apagado, ataque a menos. Sem motores ela cai e fica parada: bata no casco' },
      moves: {
        bomb: { ru: 'БОМБЫ', en: 'BOMBS', tr: 'BOMBALAR', de: 'BOMBEN', es: 'BOMBAS', pt: 'BOMBAS' },
        rk: { ru: 'РАКЕТЫ', en: 'ROCKETS', tr: 'ROKETLER', de: 'RAKETEN', es: 'COHETES', pt: 'FOGUETES' },
        hat: { ru: 'ДЕСАНТ', en: 'DROP TEAM', tr: 'İNDİRME', de: 'ABWURF', es: 'DESEMBARCO', pt: 'DESEMBARQUE' }
      },
      ai: ai, onPhase: phase, onReset: reset
    },
    foes: { cveng: { hp: 100, speed: 0, dmg: 0, r: K.er, coins: 0, xp: 4, body: '#5b7083', trim: '#3fd8ff', from: 1e9, w: 0, pylon: true, heavy: true, hyl: true, ru: 'Двигатель', en: 'Engine' } },
    tr: {
      ic: '➶', N: { escort: { n: 2, R: 62, range: 330, cd: 0.5, dmg: 26 } }, step: escort,
      st: function (N) { N = N.escort; return [['n', N.n, 'probes'], ['dmg', N.dmg], ['rng', N.range], ['cd', N.cd]]; },
      ru: { n: 'ЭСКОРТ', d: 'Рядом с машиной летят зонды и бьют ближних врагов' },
      en: { n: 'ESCORT', d: 'Probes fly next to the car and shoot the nearest enemies' },
      tr: { n: 'REFAKAT', d: 'Makinenin yanında sondalar uçar ve en yakın düşmanları vurur' },
      de: { n: 'ESKORTE', d: 'Neben der Maschine fliegen Sonden und treffen die nächsten Gegner' },
      es: { n: 'ESCOLTA', d: 'Junto a la máquina vuelan sondas que disparan a los enemigos cercanos' },
      pt: { n: 'ESCOLTA', d: 'Ao lado da máquina voam sondas que atiram nos inimigos próximos' }
    },
    clean: clean, tick: tick, lair: lair, hit: hit, draw: draw, drawE: drawE, main: main, sync: sync,
    fx: function (V, e, c, g) { g.visible = false; }
  });
  F.cv = function () { return A || W; };
})();
