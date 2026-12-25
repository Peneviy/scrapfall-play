
(function () {
  var TAU = Math.PI * 2, HALF = Math.PI / 2, OFF = [0, 0.5, -0.5, 1, -1, 1.5, -1.5];

  var K = {
    c: '#ff5a36', hot: '#ff4a32', jc: '#a17cff', lc: '#fff0cc', gold: '#ffd27d',
    cap: 0.42, dk: 0.4, size: 1.32,
    dark: { on: 1.5, off: 0.9 },
    lamp: { hw: Math.PI / 6, len: 420 },
    stalk: { R: 330, run: 1.4, esc: 1.9, lit: 1.5, turn: 5 },
    wait: [1.2, 1.8], wait2: [0.9, 1.4],
    leap: { tell: 1.05, tell2: 0.8, lock: 0.55, max: 500, over: 230, sp: 1250, w: 78, hw: 30, k: 1.05, knock: 330, rest: 0.95, gap: 0.3 },
    blind: { need: 0.2, t: 3.5, k: 1.6, skid: 340 },
    jam: { tell: 0.9, t: 1.2, r: 380, band: 30, off: 2.5, k: 0.35, cd: 7 },
    eyes: { n: [2, 4], r: 340, fly: 0.55, t: 8, need: 0.3, kids: 2, cap: 6, blink: 1.9 },
    flare: { first: 6, cd: [12, 14], r: 260, fall: 1.7, t: 8, out: 0.9, at: [210, 330] },
    glade: 300, crowd: 0.5,
    air: { hemi: 0.78, sun: 0.48, fog: 0.72, ground: 0.88, head: 1500, lamp: 150, flare: 620, vig: 0.56, ph: 1.2 },
    wave: { sp: 900, T: 2.2 }
  };

  var B = Forest.bo = { K: K, e: null, dk: 0, jam: 0, pods: [], fl: null, flT: 0, w: null, end: null, nat: 0, aim: false, hint: 0, gi: -1 };
  B.clean = function () { this.e = null; this.dk = 0; this.jam = 0; this.pods.length = 0; this.fl = null; this.flT = 0; this.w = null; this.end = null; this.aim = false; this.hint = 0; };

  var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  var cos = Math.cos, sin = Math.sin;
  var eye = function (a, R) {
    var ux = Math.abs(cos(a)), uy = sin(a), w = 0.31 * Game.w / Game.scale, h = (uy < 0 ? 0.46 : 0.31) * Game.h / Game.scale;
    return Math.max(180, Math.min(R, w / Math.max(0.01, ux), h / Math.max(0.01, Math.abs(uy))));
  };
  B.wedge = function (x, y, r, len, hw) {
    var p = Game.player, dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > len + r) return false;
    return d < p.r + r || Math.abs(wrap(Math.atan2(dy, dx) - Forest.hd)) < hw + Math.atan2(r * 0.6, d);
  };
  B.lit = function (x, y, r) {
    var f = this.fl, R = K.flare.r + r * 0.4;
    if (f && f.on && U.dist2(x, y, f.x, f.y) < R * R) return 2;
    return this.jam <= 0 && Game.player.alive && this.wedge(x, y, r, K.lamp.len, K.lamp.hw) ? 1 : 0;
  };
  var hurt = function (e, k) {
    var p = Game.player;
    if (!p.alive || p.dashT > 0 || p.inv > 0) return false;
    p.hurt(Math.min(e.dmg * k, K.cap * p.st.maxHp / (Game.easeK() * (1 - p.st.armor))));
    return true;
  };

  var reset = function (e) {
    var S = e.bo;
    if (e.dead) {
      if (B.e === e) { B.end = { x: e.x, y: e.y, t: 0, e: { x: e.x, y: e.y, r: e.r, dead: true, state: 'dead', openT: 0, bo: S } }; B.e = null; B.jam = 0; B.w = null; podsOut(); if (B.fl) B.fl.t = Math.max(B.fl.t, K.flare.fall + K.flare.t); }
      return;
    }
    if (!S) S = e.bo = { fa: e.ang || 0, sd: 1, rl: 1, vx: 0, vy: 0, wt: 0, wa: 0, lit: 0, lk: 0 };
    B.e = e;
    S.act = 'stalk'; S.t = 0.6; S.T = 1; S.q = []; S.lt = 0; S.jcd = 3; S.ex = 0; S.z = 0; S.sk = null; S.mk = null; S.sec = S.again = 0; S.hush = 0; S.fl = 0;
    B.w = null; podsOut();
  };
  var podsOut = function () { for (var i = 0; i < B.pods.length; i++) if (!(B.pods[i].out > 0)) B.pods[i].out = 0.35; };

  var walk = function (e, S, dt, vx, vy) {
    var v = Math.sqrt(vx * vx + vy * vy), a = Math.atan2(vy, vx), i, k = Math.min(1, dt * 7), r = e.r;
    if ((S.wt -= dt) <= 0) {
      S.wt = 0.12; S.wa = 0;
      if (v > 20) for (i = 0; i < 7; i++) { var q = a + OFF[i] * S.sd; if (World.freeAt(e.x + cos(q) * 66, e.y + sin(q) * 66, 24)) { S.wa = OFF[i] * S.sd; break; } }
    }
    a += S.wa;
    S.vx += (cos(a) * v - S.vx) * k; S.vy += (sin(a) * v - S.vy) * k;
    e.vx = S.vx; e.vy = S.vy;
    e.r = 24; World.resolve(e); e.r = r;
  };

  var prowl = function (e, S, dt, d, p) {
    var T = K.stalk, lit = S.lit === 1, out = Math.atan2(e.y - p.y, e.x - p.x), rel = wrap(out - Forest.hd), R = eye(out, S.q[0] === 'jam' ? 250 : T.R), f = B.fl, sp = e.speed;
    if (lit) S.sd = rel >= 0 ? 1 : -1;
    else if (B.jam <= 0 && Math.abs(rel) < 1.1 && rel * S.sd < 0) S.sd = -S.sd;
    var run = U.clamp((d - R - 60) / 220, 0, 1), vt = S.sd * sp * (lit ? T.esc : 0.62 + 0.3 * sin(Game.time * 1.7 + e.phase)), vr = U.clamp((R - d) / 60, -1, 1) * sp * (1 + T.run * run) + (lit ? sp * 0.5 : 0);
    var vx = cos(out) * vr - sin(out) * vt, vy = sin(out) * vr + cos(out) * vt;
    if (f && f.on) {
      var fx = e.x - f.x, fy = e.y - f.y, q = Math.sqrt(fx * fx + fy * fy) || 1, m = K.flare.r + 60, k = U.clamp((m - q) / 90, 0, 1);
      vx += fx / q * sp * 1.7 * k; vy += fy / q * sp * 1.7 * k;
    }
    walk(e, S, dt, vx, vy);
    S.fa = U.turn(S.fa, e.vx * e.vx + e.vy * e.vy > 1600 ? Math.atan2(e.vy, e.vx) : out + Math.PI, T.turn * dt);
  };

  var eyesOn = function (e, S) {
    var N = K.eyes, n = N.n[e.ph > 0 ? 1 : 0], p = Game.player, a0 = Math.atan2(e.y - p.y, e.x - p.x), cx = p.x + Forest.vx * 0.5, cy = p.y + Forest.vy * 0.5, i, j, a, R, x, y;
    podsOut();
    for (i = 1; i <= n; i++) {
      for (j = 0; j < 6; j++) {
        a = a0 + i / (n + 1) * TAU + U.rand(-0.2, 0.2) * (1 + j * 0.4); R = eye(a, N.r) * U.rand(0.9, 1.04);
        x = cx + cos(a) * R; y = cy + sin(a) * R;
        if (World.freeAt(x, y, 18) && (j > 3 || Math.abs(wrap(a - Forest.hd)) > 0.75)) break;
      }
      B.pods.push({ x0: e.x, y0: e.y, x: x, y: y, t: 0, lit: 0, out: 0, a: a });
    }
    S.hush = N.fly;
    Forest.moveTag(e, 'eyes', { x: B.pods[0].x, y: B.pods[0].y, r: 16 });
    Snd.play('decoy');
    if (!B.hint) { B.hint = 1; UI.toast(I18N.t('boHint')); }
  };

  var aim = function (e, S, second) {
    var L = K.leap, p = Forest.see();
    S.act = 'aim'; S.T = S.t = second ? L.tell2 : L.tell; S.ex = 0; S.sec = second ? 1 : 0; S.again = 0;
    S.la = U.angleTo(e.x, e.y, p.x, p.y); S.L = U.clamp(U.dist(e.x, e.y, p.x, p.y) + L.over, 380, 720);
    S.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: S.la, len: S.L, w: L.w, t: S.t, c: K.hot, o: e, fade: true });
    e.vx = e.vy = S.vx = S.vy = 0;
    S.fl = 0.3; S.hush = 0; Forest.moveTag(e, 'leap');
    Snd.play('leapTell');
  };
  var openAt = function (x, y, pad) {
    var b = World.block, i, j, k, W, w;
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) {
      W = World.chunk(Math.floor(x / b) + i, Math.floor(y / b) + j).walls;
      for (k = 0; k < W.length; k++) { w = W[k]; if (w.kind !== 'trunk' && !(w.low && !w.bs && !w.fell) && x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + pad) return false; }
    }
    return !(World.arenas.length && World.arenaWall(x, y, pad));
  };
  var fly = function (e, S) {
    var i, q;
    for (i = 0; i < 9; i++) { q = S.L + (i & 1 ? -1 : 1) * ((i + 1) >> 1) * 45; if (openAt(e.x + cos(S.la) * q, e.y + sin(S.la) * q, 34)) { S.L = q; break; } }
    S.act = 'fly'; S.u = 0; S.T = S.L / K.leap.sp; S.x0 = e.x; S.y0 = e.y; S.hit = 0; S.cl = 0; S.mk = null; S.fa = S.la; e.aim = 0; S.tr = [];
    FX.burst(e.x, e.y, 12, '#5a6478', 200, 0.45, 4); FX.shake(3);
    Snd.play('leap');
  };
  var land = function (e, S) {
    var L = K.leap, two = e.ph > 0 && !S.sec;
    S.act = 'rest'; S.z = 0; S.again = two ? 1 : 0; S.T = S.t = two ? L.gap : L.rest; S.sec = 0;
    FX.ring(e.x, e.y, 12, 96, '#7d889c', 0.35, 4); FX.burst(e.x, e.y, 14, '#5a6478', 210, 0.45, 4); FX.shake(5);
    Snd.play('rockLand');
  };
  var blind = function (e, S) {
    var a = S.la + S.sd * 2.1;
    if (S.mk) { S.mk.t = 0; S.mk = null; }
    S.act = 'stalk'; S.t = 1.1; S.ex = 0; S.lt = 0; S.rl = S.sd; S.bt = 0;
    S.sk = { x: cos(a) * K.blind.skid, y: sin(a) * K.blind.skid, d: 0 };
    podsOut();
    Bosses.open(e, K.blind.t, K.blind.k, 'blind');
    FX.text(e.x, e.y - e.r - 34, I18N.t('boBlind'), K.gold, 22);
    FX.burst(e.x + cos(S.fa) * 60, e.y + sin(S.fa) * 60, 18, '#fff6dc', 270, 0.5, 4); FX.shake(6);
    Snd.play('decoyPop');
  };
  var jamAim = function (e, S) {
    var J = K.jam;
    S.act = 'jamT'; S.T = S.t = J.tell; S.jcd = J.cd; S.lt = 0;
    e.vx = e.vy = S.vx = S.vy = 0;
    B.w = { x: e.x, y: e.y, pre: J.tell, t: 0, r: 0, hit: false, o: e }; Forest.moveTag(e, 'jam');
    Snd.play('muteTell');
  };

  var step = function (e, dt, d) {
    var S = e.bo, L = K.leap, p = Forest.see(), P = Game.player, a = U.angleTo(e.x, e.y, p.x, p.y), w, W, q, s, px, py;
    if (!S) return;
    S.t -= dt; S.jcd -= dt;
    if (S.act === 'stalk') {
      prowl(e, S, dt, d, p);
      e.ang = S.fa;
      if (S.lt > K.stalk.lit && S.jcd <= 0 && d < K.jam.r - 40) { jamAim(e, S); return; }
      if (S.t > 0) return;
      if (!S.q.length) S.q = ['eyes', 'leap', 'jam', 'leap'];
      w = S.q[0]; W = e.ph > 0 ? K.wait2 : K.wait;
      if (w === 'eyes') { S.q.shift(); eyesOn(e, S); S.t = K.eyes.fly + U.rand(W[0], W[1]); }
      else if (w === 'jam') {
        if (S.jcd > 2.5) { S.q.shift(); S.t = 0.3; }
        else if (d < K.jam.r - 70 || S.t < -1.2) { S.q.shift(); jamAim(e, S); }
      } else if (d < L.max && (S.lit !== 1 || S.t < -1.3)) { S.q.shift(); aim(e, S, false); }
      return;
    }
    if (S.act === 'aim') {
      e.vx = e.vy = 0;
      if (S.t > S.T * L.lock) S.la = U.turn(S.la, a, 2.4 * dt);
      S.mk.x = e.x; S.mk.y = e.y; S.mk.a = S.la;
      S.fa = U.turn(S.fa, S.la, 12 * dt); e.ang = S.fa;
      e.aim = Math.max(0.01, S.t);
      S.ex = S.lit === 1 ? S.ex + dt : Math.max(0, S.ex - dt);
      if (S.ex >= K.blind.need) blind(e, S);
      else if (S.t <= 0) fly(e, S);
      return;
    }
    if (S.act === 'fly') {
      px = e.x; py = e.y;
      S.u = Math.min(1, S.u + dt / S.T); s = 1 - Math.pow(1 - S.u, 1.25);
      e.x = S.x0 + cos(S.la) * S.L * s; e.y = S.y0 + sin(S.la) * S.L * s; e.vx = e.vy = 0; e.ang = S.fa;
      S.z = sin(S.u * Math.PI) * 44;
      if ((S.cl -= dt) <= 0) { S.cl = 0.05; Forest.moClear(e.x + cos(S.la) * 34, e.y + sin(S.la) * 34, 34, 0); }
      if (!S.hit) {
        q = U.clamp(((P.x - px) * cos(S.la) + (P.y - py) * sin(S.la)), 0, U.dist(px, py, e.x, e.y));
        if (U.dist(P.x, P.y, px + cos(S.la) * q, py + sin(S.la) * q) < L.hw + P.r && hurt(e, L.k)) {
          S.hit = 1; s = -(P.x - px) * sin(S.la) + (P.y - py) * cos(S.la) >= 0 ? 1 : -1;
          Enemies.shove(S.la + s * 1.1, L.knock, 0.28); FX.shake(9); FX.burst(P.x, P.y, 12, K.hot, 240, 0.4, 4);
          Snd.play('slash');
        }
      }
      if (S.u >= 1) land(e, S);
      return;
    }
    e.vx = e.vy = S.vx = S.vy = 0;
    if (S.act === 'rest') {
      S.fa = U.turn(S.fa, a, 7 * dt); e.ang = S.fa;
      if (S.t > 0) return;
      if (S.again) aim(e, S, true);
      else { S.act = 'stalk'; W = e.ph > 0 ? K.wait2 : K.wait; S.t = U.rand(W[0], W[1]); S.sd = U.chance(0.5) ? 1 : -1; }
      return;
    }
    S.fa = U.turn(S.fa, a, 6 * dt); e.ang = S.fa;
    if (S.t <= 0) { S.act = 'stalk'; S.t = U.rand(0.8, 1.2); if (B.w) B.w.pre = 0; Snd.play('sonar'); }
  };

  var podPop = function (o) {
    FX.burst(o.x, o.y, 10, '#2b303a', 190, 0.45, 4); FX.burst(o.x, o.y, 6, K.c, 150, 0.35, 3); FX.ring(o.x, o.y, 6, 46, K.lc, 0.3, 3);
    Snd.play('decoyPop');
    for (var j = 0; j < K.eyes.kids && Forest.airN() < K.eyes.cap; j++) { Forest.pairing = true; Enemies.spawn('probe', o.x + (j ? 14 : -14), o.y, false, true); Forest.pairing = false; }
  };
  var podTick = function (dt) {
    var N = K.eyes, p = Game.player, i, o;
    for (i = B.pods.length - 1; i >= 0; i--) {
      o = B.pods[i]; o.t += dt;
      if (o.out > 0) { if ((o.out -= dt) <= 0) B.pods.splice(i, 1); continue; }
      if (o.t < N.fly) continue;
      if (o.t > N.t) { o.out = 0.35; continue; }
      o.lit = B.lit(o.x, o.y, 14) || U.dist2(o.x, o.y, p.x, p.y) < 900 ? o.lit + dt : 0;
      if (o.lit > N.need) { podPop(o); B.pods.splice(i, 1); }
    }
  };
  var flareUp = function (e) {
    var N = K.flare, p = Game.player, i, a, R, x, y;
    for (i = 0; i < 12; i++) {
      a = U.rand(0, TAU); R = eye(a, U.rand(N.at[0], N.at[1])); x = p.x + cos(a) * R; y = p.y + sin(a) * R;
      if (World.freeAt(x, y, 30) && !World.wet(x, y, 0) && (i > 7 || U.dist2(x, y, e.x, e.y) > 240 * 240)) break;
    }
    B.fl = { x: x, y: y, t: 0, on: false, ph: U.rand(0, TAU) };
    Snd.play('flare');
  };
  var flTick = function (dt) {
    var f = B.fl, N = K.flare, on = f.on;
    f.t += dt;
    f.on = f.t > N.fall * 0.8 && f.t < N.fall + N.t;
    if (f.on && !on) { FX.ring(f.x, f.y, 30, N.r, K.lc, 0.5, 5, true); Snd.play('ignite'); }
    if (f.t > N.fall + N.t + N.out) { B.fl = null; B.flT = Math.max(1, U.rand(N.cd[0], N.cd[1]) - N.fall - N.t - N.out); }
  };
  var jamTick = function (dt) {
    var w = B.w, J = K.jam, p = Game.player, e = w.o, d;
    if (w.pre > 0) { w.pre -= dt; w.x = e.x; w.y = e.y; if (w.pre <= 0) w.pre = 0.001; return; }
    w.t += dt; w.r = J.r * Math.min(1, w.t / J.t);
    if (w.t > J.t + 0.25) { B.w = null; return; }
    d = U.dist(p.x, p.y, w.x, w.y);
    if (w.hit || w.t > J.t || Math.abs(d - w.r) > J.band / 2 + p.r || p.dashT > 0 || !p.alive) return;
    w.hit = true;
    if (p.inv > 0) return;
    hurt(e, J.k);
    B.jam = J.off;
    FX.text(p.x, p.y - 44, I18N.t('boJam'), K.jc, 18); FX.burst(p.x, p.y, 14, K.jc, 210, 0.4, 3); FX.shake(4);
    Snd.play('overload');
  };
  var tick = function (dt) {
    var e = B.e, S, on, k, sk, r;
    if (e && (e.dead || Game.enemies.indexOf(e) < 0)) B.e = e = null;
    if (!e && B.dk <= 0 && !B.end && !B.fl && !B.pods.length) return;
    S = e && e.bo;
    on = !!(e && e.state !== 'sleep' && Game.player.alive);
    if (e && e.state === 'sleep') { if (!(S.clT > Game.time)) { S.clT = Game.time + 0.5; if (S.left !== 0) S.left = Forest.moClear(e.x, e.y, K.glade, 760); } }
    if (on) B.dk = Math.min(1, B.dk + dt / K.dark.on);
    else B.dk = Math.max(0, B.dk - dt / (B.end ? K.wave.T * 0.8 : K.dark.off));
    if (on) Game.spawnT += dt * (1 - K.crowd);
    if (B.jam > 0 && (B.jam -= dt) <= 0) { B.jam = 0; Snd.play('lockClick'); }
    if (B.end && (B.end.t += dt) > 6) B.end = null;
    if (B.pods.length) podTick(dt);
    if (B.fl) flTick(dt);
    else if (on && e.state === 'fight' && !e.chase && (B.flT -= dt) <= 0) flareUp(e);
    if (B.w) jamTick(dt);
    if (!e) return;
    e.atkCd = 1;
    S.lit = on ? B.lit(e.x, e.y, e.r) : 0;
    S.lt = S.lit === 1 && !(e.openT > 0) ? S.lt + dt : Math.max(0, S.lt - dt * 1.5);
    k = S.lit || e.openT > 0 && e.openW === 'blind' ? 1 : 0;
    S.lk += (k - S.lk) * Math.min(1, dt * 9);
    if (S.hush > 0) S.hush -= dt;
    if (S.fl > 0) S.fl -= dt;
    sk = S.sk;
    if (sk) {
      if (!(e.openT > 0)) { S.sk = null; return; }
      S.bt += dt;
      e.x += sk.x * dt; e.y += sk.y * dt; sk.d += Math.sqrt(sk.x * sk.x + sk.y * sk.y) * dt;
      k = Math.exp(-3.1 * dt); sk.x *= k; sk.y *= k;
      r = e.r; e.r = 26; World.resolve(e); e.r = r;
      if (S.bt < 0.7 && (S.spk = (S.spk || 0) - dt) <= 0) { S.spk = 0.06; FX.spray(e.x, e.y, Math.atan2(-sk.y, -sk.x), 2, '#ffd9a0', 200); }
    }
  };

  var hit = function (e, amount, x, y) {
    var S = e.bo;
    if (!S || S.lit || e.openT > 0 && e.openK > 1) return amount;
    if (!(S.sp > Game.time)) { S.sp = Game.time + 0.1; FX.spray(e.x, e.y, U.angleTo(e.x, e.y, x, y), 1, '#5a6684', 130); }
    return amount * K.dk;
  };

  var T_ = { k: 0.25, len: 360, hw: Math.PI / 6 };
  var sight = function (e) { return B.aim && !e.dead && B.wedge(e.x, e.y, e.r, T_.len, T_.hw); };

  document.addEventListener('DOMContentLoaded', function () {
    var hid = function () { var e = B.e, S = e && e.bo; return S && !e.sub && !S.lit && B.pods.length && S.act === 'stalk' && !(e.openT > 0) ? e : null; };
    if (window.Enemies && Enemies.damage) {
      var dmg = Enemies.damage, bar = Enemies.drawHpBar;
      Enemies.damage = function (e, amount, crit, x, y, knock, soft) { return dmg.call(this, e, B.aim && World.forest && sight(e) ? amount * (1 + T_.k) : amount, crit, x, y, knock, soft); };
      Enemies.drawHpBar = function (ctx, e) { if (B.e !== e || hid() !== e) bar.call(this, ctx, e); };
    }
    if (window.Game && Game.focusBoss) {
      var foc = Game.focusBoss;
      Game.focusBoss = function (rg) { var e = B.e, S = e && e.bo, p = this.player; return S && S.lit === 1 && !e.dead && e.state === 'fight' && U.dist2(p.x, p.y, e.x, e.y) < rg * rg ? e : foc.call(this, rg); };
    }
    if (window.View3D && View3D.drawOverlay) {
      var over = View3D.drawOverlay;
      View3D.drawOverlay = function (ctx) { var e = hid(); if (e) e.sub = 1; over.call(this, ctx); if (e) e.sub = 0; };
    }
  });

  var PO = {
    sleep: [0.3, 0.32, 0, 0.18, 0.9], rise: [0.92, 0.78, 1, 1.05, 1], stalk: [0.52, 0.64, 0.05, 0.42, 1], aim: [0.34, 0.8, 0.35, 0.26, 1.14],
    fly: [0.7, 0.72, 0, 0.72, 1], rest: [0.4, 0.62, 0, 0.36, 1.12], jamT: [1.02, 0.86, 1, 1.24, 0.88], phase: [0.5, 0.6, 1, 0.6, 1.1],
    blind: [0.36, 0.34, 0.45, 0.3, 1], dead: [0.24, 0.22, 0.1, 0.16, 1]
  };
  var LEG = [[1, -1], [1, 1], [0, 1], [0, -1]];
  var modeOf = function (e, S) {
    if (e.dead) return 'dead';
    if (e.state === 'sleep' || e.state === 'rise') return e.state;
    return e.openT > 0 ? (e.openW === 'blind' ? 'blind' : 'phase') : (S.act === 'jamT' || S.act === 'aim' || S.act === 'fly' || S.act === 'rest' ? S.act : 'stalk');
  };
  var TL = { x: 0, h: 0, y: 0 };
  var loc = function (q, m, x, h, z) {
    var cp = cos(q.p), sp = sin(q.p), cr = cos(q.r), sr = sin(q.r), ca = cos(q.a), sa = sin(q.a), x1 = x * cp - h * sp, h1 = x * sp + h * cp, h2 = h1 * cr - z * sr, z2 = h1 * sr + z * cr;
    TL.x = q.x + (x1 * ca - z2 * sa) * m; TL.y = q.y + (x1 * sa + z2 * ca) * m; TL.h = q.h + h2 * m;
    return TL;
  };
  var newPose = function (e, S) {
    var W = { md: 'sleep', hf: 0.3, hr: 0.32, cr: 0, hh: 0.18, sp: 1, air: 0, roll: 0, ra: S.fa, ha: S.fa, f: [], ta: [], eo: 0, ef: 0, tm: Game.time, C: { r: 0 }, R: { r: 0 }, H: { r: 0 }, K: [] }, i;
    for (i = 0; i < 4; i++) { W.f.push({ x: 0, y: 0, h: 0, x0: 0, y0: 0, x1: 0, y1: 0, t: 1, on: 0 }); W.K.push({ hip: [0, 0, 0], kn: [0, 0, 0], an: [0, 0, 0] }); }
    for (i = 0; i < 5; i++) W.ta.push(S.fa + Math.PI);
    return W;
  };
  var pose = function (e, S) {
    var W = S.v || (S.v = newPose(e, S)), n, i, d = Math.min(0.2, Math.max(0, Game.time - W.tm));
    W.tm = Game.time;
    n = Math.max(1, Math.ceil(d * 60 - 0.01));
    for (i = 0; i < n; i++) poseStep(e, S, W, d / n);
    return W;
  };
  var poseStep = function (e, S, W, dt) {
    var m = e.r * K.size, t = Game.time, md = W.md = modeOf(e, S), T = PO[md], P = Game.player, C = W.C, R = W.R, H = W.H, fa = S.fa, i, j, f, q, g, x, y, a, L;
    var fast = md === 'fly' || md === 'aim' || md === 'blind', k = 1 - Math.exp(-dt * (fast ? 13 : 7)), up = md === 'rise' ? 1 - e.riseT / CFG.boss.lair.rise : 1;
    var v = md === 'fly' || md === 'dead' || md === 'blind' ? 0 : Math.sqrt((e.vx || 0) * (e.vx || 0) + (e.vy || 0) * (e.vy || 0));
    if (md === 'rise') { T = up < 0.72 ? T : PO.stalk; }
    W.hf += (T[0] - W.hf) * k; W.hr += (T[1] - W.hr) * k; W.cr += (T[2] - W.cr) * (1 - Math.exp(-dt * (md === 'jamT' ? 5 : 6))); W.hh += (T[3] - W.hh) * k; W.sp += (T[4] - W.sp) * k;
    W.air += ((md === 'fly' || md === 'blind' || md === 'dead' ? 1 : 0) - W.air) * (1 - Math.exp(-dt * 16));
    var rl = md === 'blind' ? (e.openT < 0.45 ? 0 : 1.42) * (S.rl || 1) : (md === 'dead' ? 1.5 * (S.rl || 1) : 0);
    W.roll += (rl - W.roll) * (1 - Math.exp(-dt * 9));
    var bob = v > 12 ? sin(t * (5 + v * 0.045)) * 0.022 : sin(t * 1.9) * 0.012, wg = md === 'aim' ? sin(t * 24) * 0.13 * U.clamp(1.2 - S.t / S.T, 0, 1) : 0, zz = md === 'fly' ? S.z || 0 : 0;
    W.ra = U.turn(W.ra, fa + wg, (md === 'fly' ? 16 : 2.6 + v * 0.018) * dt);
    a = md === 'fly' || md === 'dead' || md === 'sleep' ? 0 : (md === 'blind' ? sin(t * 17) * 0.5 : U.clamp(wrap(U.angleTo(e.x, e.y, P.x, P.y) - fa), -1.25, 1.25));
    W.ha = U.turn(W.ha, fa + a, 8 * dt);
    C.a = fa; C.r = W.roll + sin(t * 4.1) * 0.015; C.p = U.clamp((W.hf - W.hr) * 0.55, -0.5, 0.4) + (md === 'fly' ? 0.35 - 0.7 * S.u : 0);
    C.x = e.x + cos(fa) * 0.5 * m; C.y = e.y + sin(fa) * 0.5 * m; C.h = (W.hf + bob) * m + zz;
    R.a = W.ra; R.r = W.roll * 0.94 - sin(t * 4.1) * 0.015; R.p = C.p * 0.8;
    R.x = e.x - cos(W.ra) * 0.6 * m; R.y = e.y - sin(W.ra) * 0.6 * m; R.h = (W.hr - bob) * m + zz * 0.92;
    q = loc(C, m, 0.6, 0.06, 0); a = fa + wrap(W.ha - fa) * 0.5;
    H.x = q.x + (cos(a) * 0.24 + cos(W.ha) * 0.22) * m; H.y = q.y + (sin(a) * 0.24 + sin(W.ha) * 0.22) * m; H.h = W.roll * W.roll > 0.2 ? q.h * 0.85 : (W.hh + bob) * m + zz; H.a = W.ha; H.r = W.roll * 0.8; H.p = md === 'aim' ? 0.12 : (md === 'jamT' || md === 'rise' ? 0.3 : (md === 'fly' ? C.p : -0.04));
    a = W.ra + Math.PI; g = md === 'fly' || md === 'dead' ? 0.1 : (md === 'aim' ? 0.55 : 0.32);
    for (i = 0; i < 5; i++) { a += sin(t * (md === 'aim' ? 9 : 2.1) - i * 0.9) * g * (0.3 + i * 0.16); W.ta[i] = U.turn(W.ta[i], a, (9 - i * 1.1) * dt); a = W.ta[i]; }
    var lead = 0.24, busy = [0, 0], dur = U.clamp(0.27 - v / 1900, 0.12, 0.27);
    for (i = 0; i < 4; i++) if (W.f[i].t < 1) busy[i & 1]++;
    for (i = 0; i < 4; i++) {
      L = LEG[i]; f = W.f[i]; q = L[0] ? C : R; j = L[1];
      x = L[0] ? 0.4 : -0.26; y = j * (L[0] ? 0.8 : 0.76) * W.sp;
      var wx = q.x + (cos(q.a) * x - sin(q.a) * y) * m, wy = q.y + (sin(q.a) * x + cos(q.a) * y) * m, dd = f.on ? U.dist(f.x, f.y, wx, wy) / m : 9;
      if (dd > 5) { f.on = 1; f.t = 1; f.x = wx; f.y = wy; f.h = 0; dd = 0; }
      if (f.t >= 1 && W.air < 0.3 && (dd > 1.25 || !busy[1 - (i & 1)] && dd > (v > 12 ? 0.42 : 0.16))) { f.t = 0; f.x0 = f.x; f.y0 = f.y; busy[i & 1]++; }
      if (f.t < 1) {
        if (f.t < 0.6) { f.x1 = wx + (e.vx || 0) * lead * (v > 12 ? 1 : 0); f.y1 = wy + (e.vy || 0) * lead * (v > 12 ? 1 : 0); }
        f.t = Math.min(1, f.t + dt / dur); g = f.t * f.t * (3 - 2 * f.t);
        f.x = U.lerp(f.x0, f.x1, g); f.y = U.lerp(f.y0, f.y1, g); f.h = sin(f.t * Math.PI) * 0.26 * m;
      } else f.h = 0;
      if (W.air > 0.02) {
        if (md === 'fly') { a = L[0] ? 1.15 - 0.5 * S.u : -0.35 - 0.8 * (1 - S.u); g = loc(q, m, a, L[0] ? -0.2 - 0.35 * S.u : -0.25, j * 0.4); }
        else { a = md === 'dead' ? 0 : sin(t * 15 + i * 2.1) * 0.3; g = loc(q, m, (L[0] ? 0.42 : -0.35) + a, -0.62 + Math.abs(a) * 0.4, j * 0.34); }
        f.x = U.lerp(f.x, g.x, W.air); f.y = U.lerp(f.y, g.y, W.air); f.h = U.lerp(f.h, Math.max(2, g.h), W.air);
        if (W.air > 0.9) f.t = 1;
      }
      knee(q, W.K[i], f, m, L[0], j, W.air);
    }
    var O = md === 'sleep' || md === 'dead' || S.hush > 0 ? 0 : (md === 'blind' ? (sin(t * 31) > 0.3 ? 0.5 : 0) : (md === 'rise' ? U.clamp(up * 3 - 1.2, 0, 1) : (((t + 0.7) % 3.7) < 0.11 && md === 'stalk' ? 0 : 1)));
    W.eo += (O - W.eo) * Math.min(1, dt * 26);
    W.ef += ((md === 'aim' ? 0.75 + 0.25 * sin(t * 30) : (md === 'fly' ? 0.6 : 0)) - W.ef) * Math.min(1, dt * 14);
  };
  var knee = function (q, G, f, m, front, s, air) {
    var h = loc(q, m, front ? 0.1 : -0.04, 0.04, s * 0.32), hx = h.x, hh = h.h, hy = h.y, ca = cos(q.a), sa = sin(q.a), l1 = 0.62 * m, l2 = (front ? 0.64 : 0.72) * m;
    var bk = (front ? 0.1 : 0.36) * m * (1 - air * 0.7), ax = f.x - ca * bk, ay = f.y - sa * bk, ah = f.h + (front ? 0.26 : 0.34) * m * (1 - air * 0.6);
    var dx = ax - hx, dh = ah - hh, dy = ay - hy, D = Math.sqrt(dx * dx + dh * dh + dy * dy) || 1, M = (l1 + l2) * 0.98;
    dx /= D; dh /= D; dy /= D; if (D > M) D = M;
    var cs = U.clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), sn = Math.sqrt(1 - cs * cs);
    var cr = cos(q.r), sr = sin(q.r), kf = front ? -0.5 : 0.55, ks = s * 0.5, px = ca * kf - sa * (ks * cr + sr), ph = cr - ks * sr, py = sa * kf + ca * (ks * cr + sr);
    var dt0 = px * dx + ph * dh + py * dy; px -= dx * dt0; ph -= dh * dt0; py -= dy * dt0;
    var pl = Math.sqrt(px * px + ph * ph + py * py) || 1;
    G.hip[0] = hx; G.hip[1] = hh; G.hip[2] = hy;
    G.kn[0] = hx + (dx * cs + px / pl * sn) * l1; G.kn[1] = Math.max(3, hh + (dh * cs + ph / pl * sn) * l1); G.kn[2] = hy + (dy * cs + py / pl * sn) * l1;
    G.an[0] = ax; G.an[1] = ah; G.an[2] = ay;
  };

  var C0 = { bk: '#141210', pl: '#201d1b', p2: '#2c2825', ed: '#57585a', mt: '#403f40' };
  var PART = {
    chest: function (a, F, B1) {
      a.s(F.nose(0.98, 0.4, 0.4, 0.5, 0.04), F.nose(1.16, 0.66, 0.46, 0.46, 0.02), 0.2, C0.bk, 0, -0.14, 0, 2);
      a.s(F.nose(1.16, 0.66, 0.46, 0.46, 0.02), F.nose(0.82, 0.38, 0.36, 0.46, -0.06), 0.2, C0.pl, 0, 0.06, 0, 1);
      a.s(F.nose(0.82, 0.16, 0.3, 0.3, -0.06), F.nose(0.6, 0.04, 0.24, 0.5, -0.1), 0.09, C0.p2, 0, 0.2, 0, 1);
      for (var s = -1; s <= 1; s += 2) {
        a.s([[0.44, s * 0.06], [0.34, s * 0.3], [-0.06, s * 0.42], [-0.44, s * 0.3], [-0.34, s * 0.06]], [[0.36, s * 0.08], [0.28, s * 0.26], [-0.06, s * 0.35], [-0.38, s * 0.26], [-0.3, s * 0.08]], 0.07, C0.p2, 0.06, 0.18, 0, 1, 0, s * 0.42);
        a(B1(0.46, 0.018, 0.022), C0.ed, 0.14, 0.085, s * 0.35, 0, s * 0.3, 0);
        a(B1(0.3, 0.05, 0.05), C0.mt, 0.1, 0.02, s * 0.32);
      }
    },
    rump: function (a, F, B1) {
      a.s(F.nose(0.9, 0.34, 0.4, 0.5, 0), F.nose(1.0, 0.54, 0.4, 0.56, 0), 0.2, C0.bk, 0, -0.12, 0, 2);
      a.s(F.nose(1.0, 0.54, 0.4, 0.56, 0), F.nose(0.7, 0.28, 0.3, 0.5, 0.04), 0.2, C0.pl, 0, 0.08, 0, 1);
      for (var s = -1; s <= 1; s += 2) {
        a.s([[0.26, s * 0.06], [0.18, s * 0.32], [-0.2, s * 0.36], [-0.5, s * 0.2], [-0.4, s * 0.06]], [[0.2, s * 0.08], [0.14, s * 0.26], [-0.18, s * 0.29], [-0.42, s * 0.17], [-0.34, s * 0.08]], 0.07, C0.p2, 0, 0.17, 0, 1, 0, s * 0.4);
        a(B1(0.4, 0.018, 0.022), C0.ed, -0.12, 0.09, s * 0.3, 0, s * -0.22, 0);
      }
    },
    vert: function (a, F, B1) { a.s(F.oct(0.84, 0.86, 0.2), F.oct(0.6, 0.5, 0.14), 0.8, C0.bk, 0, 0, 0); a(B1(0.5, 0.2, 0.3), C0.mt, 0, 0.42, 0); },
    head: function (a, F, B1) {
      a.s(F.nose(0.86, 0.48, 0.56, 0.3, 0.06), F.nose(0.96, 0.64, 0.64, 0.24, 0.08), 0.1, C0.bk, 0, -0.07, 0, 2);
      a.s(F.nose(0.96, 0.64, 0.64, 0.24, 0.08), F.nose(0.5, 0.26, 0.24, 0.6, -0.1), 0.17, C0.pl, 0, 0.065, 0, 1);
      a.s(F.nose(0.62, 0.09, 0.3, 0.3, 0.02), F.nose(0.4, 0.02, 0.2, 0.5, -0.06), 0.06, C0.p2, 0, 0.165, 0, 1);
      for (var s = -1; s <= 1; s += 2) {
        a.s([[-0.04, s * 0.12], [-0.16, s * 0.32], [-0.72, s * 0.42], [-0.36, s * 0.14]], 0, 0.035, C0.p2, 0, 0.14, 0, 0, 0, s * -0.32);
        a(B1(0.5, 0.02, 0.022), C0.ed, 0.26, 0.012, s * 0.225, 0, s * 0.33, 0);
        a.g(B1(0.26, 0.045, 0.05), K.c, 0.18, 0.1, s * 0.17, s * 0.45, s * 0.42, -0.12);
      }
    },
    fin: function (a, F) {
      a.s([[0.02, -0.05], [0.02, 0.05], [-0.62, 0.035], [-0.86, 0], [-0.62, -0.035]], [[-0.1, -0.02], [-0.1, 0.02], [-0.55, 0.015], [-0.8, 0], [-0.55, -0.015]], 0.07, C0.pl, 0, 0.02, 0);
      a.g(F.slab([[-0.2, -0.012], [-0.2, 0.012], [-0.8, 0.008], [-0.8, -0.008]], [[-0.2, -0.012], [-0.2, 0.012], [-0.8, 0.008], [-0.8, -0.008]], 0.02, 0), '#ffffff', 0, 0.066, 0);
    },
    tail: function (a, F, B1) { a.s(F.nose(1.0, 0.9, 0.5, 0.5, 0), F.nose(0.8, 0.4, 0.4, 0.5, -0.05), 0.9, C0.pl, 0, 0, 0); a(B1(0.16, 0.7, 0.7), C0.mt, -0.46, 0, 0); },
    thigh: function (a, F, B1) {
      a.s(F.oct(0.92, 0.9, 0.24), F.oct(0.7, 0.44, 0.16), 0.9, C0.pl, 0, 0.05, 0);
      a.s(F.oct(0.74, 0.7, 0.2), 0, 0.12, C0.p2, 0.02, 0.52, 0);
      a(B1(0.14, 1.05, 1.1), C0.mt, 0.46, 0, 0);
    },
    shin: function (a, F, B1) { a.s(F.nose(1.0, 0.86, 0.6, 0.5, 0), F.nose(0.9, 0.4, 0.5, 0.5, -0.02), 0.86, C0.bk, 0, 0, 0); a(B1(0.5, 0.16, 0.4), C0.ed, -0.14, 0.46, 0); },
    foot: function (a, F, B1) {
      a.s(F.nose(0.86, 0.7, 0.3, 0.7, -0.08), F.nose(0.7, 0.4, 0.3, 0.6, -0.12), 0.6, C0.p2, 0, 0, 0);
      for (var s = -1; s <= 1; s++) a.s([[0.2, s * 0.34 - 0.13], [0.2, s * 0.34 + 0.13], [0.78, s * 0.46]], [[0.2, s * 0.34 - 0.07], [0.2, s * 0.34 + 0.07], [0.7, s * 0.46]], 0.4, C0.mt, 0, -0.1, 0);
    },
    pod: function (a, F) {
      a.s(F.ngon(6, 0.62), F.ngon(6, 0.4), 0.5, C0.pl, 0, 0.5, 0);
      a.s(F.ngon(6, 0.4), F.ngon(6, 0.14), 0.18, C0.p2, 0, 0.84, 0, 1);
      for (var i = 0; i < 3; i++) { var q = i * TAU / 3; a.seg(0.1, 0.07, 4, C0.mt, cos(q) * 0.45, 0.45, sin(q) * 0.45, cos(q) * 1.0, 0.02, sin(q) * 1.0); }
    }
  };
  var NUM = { chest: 1, rump: 1, vert: 3, head: 1, fin: 6, tail: 5, thigh: 4, shin: 4, foot: 4 };
  var geos = null;
  var geoOf = function () {
    if (geos) return geos;
    geos = {};
    for (var k in PART) (function (k) { geos[k] = Models.build(function (raw) { PART[k](Forest.V.kit(raw), Forest.V, Models.B); }); })(k);
    return geos;
  };
  var putBody = function (P, e, S, W) {
    var m = e.r * K.size, C = W.C, R = W.R, H = W.H, i, j, q, x, y, h, G, f, a, c, s;
    P.chest.putR(C.x, C.h, C.y, C.r, -C.a, C.p, m); P.rump.putR(R.x, R.h, R.y, R.r, -R.a, R.p, m); P.head.putR(H.x, H.h, H.y, H.r, -H.a, H.p, m);
    q = loc(C, m, -0.44, 0.02, 0); var x0 = q.x, h0 = q.h, y0 = q.y; q = loc(R, m, 0.44, 0.02, 0); var x3 = q.x, h3 = q.h, y3 = q.y, mx = e.x, my = e.y, mh = (h0 + h3) / 2 + 0.05 * m;
    for (i = 0, x = x0, h = h0, y = y0; i < 3; i++) { s = (i + 1) / 3; a = (1 - s) * (1 - s); c = 2 * s * (1 - s); j = s * s; var nx = x0 * a + mx * c + x3 * j, nh = h0 * a + mh * c + h3 * j, ny = y0 * a + my * c + y3 * j; P.vert.putSeg(x, h, y, nx, nh, ny, (0.36 - 0.04 * i) * m, 0.26 * m); x = nx; h = nh; y = ny; }
    q = loc(R, m, -0.46, 0.05, 0); x = q.x; h = q.h; y = q.y;
    for (i = 0; i < 5; i++) { a = 0.3 - i * 0.012; s = W.md === 'dead' || W.md === 'blind' ? 0.12 : 0.34 + 0.1 * sin(i * 1.4 + 0.6) - 0.03 * i; f = x + cos(W.ta[i]) * a * m; c = y + sin(W.ta[i]) * a * m; j = U.lerp(h, s * m + (W.md === 'fly' ? S.z || 0 : 0), 0.6); P.tail.putSeg(x, h, y, f, j, c, (0.17 - i * 0.024) * m, (0.15 - i * 0.02) * m); x = f; h = j; y = c; }
    W.tx = x; W.th = h; W.ty = y;
    for (i = 0; i < 6; i++) {
      j = i >> 1; s = i & 1 ? 1 : -1; c = U.clamp(W.cr * 1.9 - j * 0.45, 0, 1); c = c * c * (3 - 2 * c); q = j < 2 ? C : R;
      h = loc(q, m, j === 0 ? 0.24 : (j === 1 ? -0.2 : 0.12), 0.22, s * 0.1);
      a = P.fin.putR(h.x, h.h, h.y, q.r + s * (0.12 + 0.62 * c), -q.a, q.p - 0.1 - 1.15 * c, m * (j === 1 ? 1.12 : 0.92));
      if (P.finG) P.finG.tint(a, P.vio, W.cr > 0.12 ? c * (0.85 + 0.35 * sin(Game.time * 22 - j * 1.4)) : 0);
    }
    for (i = 0; i < 4; i++) {
      G = W.K[i]; f = W.f[i];
      P.thigh.putSeg(G.hip[0], G.hip[1], G.hip[2], G.kn[0], G.kn[1], G.kn[2], 0.25 * m, 0.27 * m);
      P.shin.putSeg(G.kn[0], G.kn[1], G.kn[2], G.an[0], G.an[1], G.an[2], 0.165 * m, 0.185 * m);
      P.foot.putSeg(G.an[0], G.an[1], G.an[2], f.x, f.h + 0.05 * m, f.y, 0.2 * m, 0.15 * m);
    }
  };
  var main = function () {
    var e = { x: 0, y: 0, r: 1, vx: 0, vy: 0, state: 'fight', openT: 0, bd: {} }, S = { fa: 0.95, act: 'stalk', t: 1, T: 1 }, W = newPose(e, S), P = {}, g = geoOf(), k, i, M4 = new THREE.Matrix4(), out = [], gl = [], p0 = Game.player, tm = Game.time;
    for (k in NUM) { P[k] = Object.create(View3D.Batch.prototype); P[k].m = new Float32Array(16 * NUM[k]); P[k].n = 0; P[k].max = NUM[k]; P[k].c = null; }
    Game.player = { x: 9, y: 4 }; Game.time = 1.1;
    for (i = 0; i < 90; i++) poseStep(e, S, W, 1 / 60);
    W.cr = 0.55; W.f[1].h = 0.2; W.f[1].x += 0.12;
    putBody(P, e, S, W);
    Game.player = p0; Game.time = tm;
    for (k in NUM) for (i = 0; i < P[k].n; i++) { M4.fromArray(P[k].m, i * 16); out.push(g[k].geo.clone().applyMatrix4(M4)); if (g[k].glow && k !== 'fin') gl.push(g[k].glow.clone().applyMatrix4(M4)); }
    return { main: { geo: THREE.mergeGeometries(out), glow: THREE.mergeGeometries(gl) }, fit: 2.7, thumb: null };
  };

  var FV = Forest.V, G3 = null;
  var flat = function (frag, un, blend) {
    var m = new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: frag });
    m.blending = THREE.CustomBlending; m.blendSrc = blend[0]; m.blendDst = blend[1];
    return m;
  };
  var make3 = function (V) {
    var g = geoOf(), G = { V: V, sc: V.scene, un: { uRim: { value: new THREE.Color(0, 0, 0) } } }, k, add = function (b) { V.batches.push(b); V.scene.add(b.mesh); return b; };
    G.mat = V.matLit.clone(); G.mat.emissive = new THREE.Color(0, 0, 0);
    G.mat.onBeforeCompile = function (s) {
      s.uniforms.uRim = G.un.uRim;
      s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { float rm = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += uRim * rm * rm * rm; }');
    };
    G.P = { vio: Models.color(K.jc) };
    for (k in NUM) { G.P[k] = add(new View3D.Batch(g[k].geo, G.mat, NUM[k], true)); G.P[k].mesh.castShadow = true; G.P[k].mesh.renderOrder = 2; }
    G.P.finG = add(new View3D.Batch(g.fin.glow, V.matGlow, 6, true, G.P.fin));
    G.P.headG = add(new View3D.Batch(g.head.glow, V.matGlow, 1, true, G.P.head));
    G.pod = add(new View3D.Batch(g.pod.geo, V.matLit, 12, true)); G.pod.mesh.castShadow = true;
    var pl = new THREE.PlaneGeometry(2, 2); pl.rotateX(-HALF);
    var ae = new THREE.InstancedBufferAttribute(new Float32Array(32 * 4), 4); ae.setUsage(THREE.DynamicDrawUsage); pl.setAttribute('aEye', ae);
    G.eye = new View3D.Batch(pl, new THREE.ShaderMaterial({ uniforms: { uC: { value: Models.color(K.c) } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aEye; varying vec4 vE; varying vec2 vP; void main() { vE = aEye; vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform vec3 uC; varying vec4 vE; varying vec2 vP;', 'void main() {',
        ' float q = vP.x / 0.5, h = (0.2 + 0.08 * vE.y) * (1.0 - q * q) * (vE.x + 0.02), c = abs(q) < 1.0 ? 1.0 - smoothstep(0.6, 1.0, abs(vP.y) / h) : 0.0;',
        ' float g = pow(max(0.0, 1.0 - length(vP * vec2(0.95, 1.25))), 2.2);',
        ' vec3 col = mix(uC, vec3(1.0, 0.86, 0.6), clamp(c * c * (0.15 + 0.8 * vE.y), 0.0, 1.0));',
        ' gl_FragColor = vec4(col, clamp((c + g * (0.6 + 0.6 * vE.y) * vE.x) * vE.z, 0.0, 1.0));', ' #include <colorspace_fragment>', '}'].join('\n') }), 32, false);
    G.eye.mesh.renderOrder = 9; G.eye.extra = [ae]; G.eye.a = ae.array; add(G.eye);
    G.wedU = { uK: { value: 0 }, uC: { value: Models.color(K.lc).clone() }, uH: { value: K.lamp.hw }, uA: { value: 0 }, uT: { value: 0 }, uR: { value: 0 } };
    var wg = new THREE.PlaneGeometry(2, 2); wg.rotateX(-HALF); wg.translate(0, 0, 0);
    G.wed = new THREE.Mesh(wg, flat(['uniform float uK, uH, uA, uT, uR; uniform vec3 uC; varying vec2 vP;',
      'float n2(vec2 p) { return 0.5 + 0.25 * sin(p.x * 3.1 + uT * 0.7 + 2.0 * sin(p.y * 1.7 - uT * 0.4)) + 0.25 * sin(p.y * 4.3 - uT * 0.5 + 1.6 * sin(p.x * 2.3 + uT * 0.3)); }',
      'void main() {', ' vec2 p = vec2(vP.x, -vP.y); float r = length(p), a = abs(atan(p.y, p.x)); if (r > 1.0 || p.x < 0.0) discard;',
      ' float e = 1.0 - smoothstep(uH - 0.09, uH + 0.03, a), l = smoothstep(uH - 0.09, uH - 0.02, a) * (1.0 - smoothstep(uH - 0.02, uH + 0.03, a));',
      ' float f = smoothstep(0.05, 0.13, r) * (1.0 - smoothstep(0.62, 1.0, r));',
      ' float k = (e * (0.62 - 0.34 * r) * (0.82 + 0.36 * n2(p * 5.0)) + l * (0.3 + 0.35 * uR)) * f;',
      ' float ar = uR * e * (smoothstep(0.86, 0.88, r) - smoothstep(0.895, 0.915, r));',
      ' float o = clamp((k + ar) * uK, 0.0, 1.0); gl_FragColor = vec4(uC, 1.0);', ' #include <colorspace_fragment>', ' gl_FragColor = vec4(gl_FragColor.rgb * o, o * uA);', '}'].join('\n'), G.wedU, [THREE.OneFactor, THREE.OneMinusSrcAlphaFactor]));
    G.wed.renderOrder = 1; G.wed.frustumCulled = false; G.wed.visible = false; V.scene.add(G.wed);
    G.mskU = { uR: { value: 0 }, uC: { value: new THREE.Color(0.2, 0.26, 0.42) }, uK: { value: 0 } };
    var mg = new THREE.PlaneGeometry(2, 2); mg.rotateX(-HALF);
    G.msk = new THREE.Mesh(mg, flat(['uniform float uR, uK; uniform vec3 uC; varying vec2 vP;', 'void main() {', ' float d = length(vP); gl_FragColor = vec4(mix(vec3(1.0), uC, uK * smoothstep(uR - 0.02, uR + 0.05, d)), 1.0);', '}'].join('\n'), G.mskU, [THREE.ZeroFactor, THREE.SrcColorFactor]));
    G.msk.material.depthTest = false; G.msk.renderOrder = 40; G.msk.frustumCulled = false; G.msk.visible = false; V.scene.add(G.msk);
    var ch = Models.build(function (raw) {
      var a = FV.kit(raw), i, W = ['#f2ede0', '#ff8a4a'];
      for (i = 0; i < 8; i++) { var q0 = i / 8 * TAU, q1 = (i + 1) / 8 * TAU, tri = [[0, 0], [cos(q0), sin(q0)], [cos(q1), sin(q1)]]; a.s([[cos(q0) * 0.42, sin(q0) * 0.42], [cos(q0), sin(q0)], [cos(q1), sin(q1)], [cos(q1) * 0.42, sin(q1) * 0.42]], [[cos(q0) * 0.4, sin(q0) * 0.4], [cos(q0) * 0.8, sin(q0) * 0.8], [cos(q1) * 0.8, sin(q1) * 0.8], [cos(q1) * 0.4, sin(q1) * 0.4]], 0.34, W[i & 1], 0, 1.5, 0); a.s([tri[0], [cos(q0) * 0.8, sin(q0) * 0.8], [cos(q1) * 0.8, sin(q1) * 0.8]], [tri[0], [cos(q0) * 0.4, sin(q0) * 0.4], [cos(q1) * 0.4, sin(q1) * 0.4]], 0.16, W[i & 1], 0, 1.75, 0); if (!(i & 1)) a.seg(0.012, 0.012, 3, '#c9c2b4', cos(q0) * 0.96, 1.36, sin(q0) * 0.96, 0, 0.1, 0); }
      a.cy(6, 0.1, 0.1, 0.3, '#5d6a78', 0, 0.08, 0); a.g(Models.B(0.16, 0.14, 0.16), '#fff6dc', 0, -0.12, 0);
    });
    G.ch = new THREE.Group(); G.ch.add(new THREE.Mesh(ch.geo, V.matLit)); G.ch.add(new THREE.Mesh(ch.glow, V.matGlow)); G.ch.visible = false; V.scene.add(G.ch);
    return G;
  };
  var hide3 = function () { if (G3) { G3.wed.visible = G3.msk.visible = G3.ch.visible = false; } };
  var eyes = function (V, G, x, h, y, a, w, open, flash, k) {
    for (var s = -1; s <= 1; s += 2) {
      var ex = x - sin(a) * w * 0.62 * s, ey = y + cos(a) * w * 0.62 * s, i = G.eye.put(ex, h, ey, a - s * 0.95, w, 1, w);
      if (i < 0) return;
      i *= 4; G.eye.a[i] = open; G.eye.a[i + 1] = flash; G.eye.a[i + 2] = k;
      V.halo(ex, h, ey, w * (1.25 + 1.1 * flash), V.markCol(K.c), 0.62 * k * open * (1 + 0.6 * flash));
    }
    if (k * open > 0.05) { i = V.glows.put(x + cos(a) * w * 0.8, 1.3, y + sin(a) * w * 0.8, 0, w * 3.4, 1, w * 3.4); V.glows.disc(i, V.markCol(K.c), 0, 0.9, 1, 0.34 * k * open); }
  };

  var body3 = function (V, G, e, S, fade) {
    var W = pose(e, S), m = e.r * K.size, lk = S.lk, day = 1 - Math.max(B.dk, B.nat), i, q, x, y, C = G.P, k = U.lerp(0.75, 3.6, lk) + day * 1.2, fl = e.flash > 0 ? 0.006 + 0.022 * Math.max(lk, day) : 0;
    G.mat.color.setScalar(k * fade);
    G.mat.emissive.setRGB(fl * 1.3, fl, fl * 0.8);
    G.un.uRim.value.setRGB((0.07 + 0.55 * lk) * fade, (0.1 + 0.5 * lk) * fade, (0.17 + 0.4 * lk) * fade);
    if (W.md === 'rise' || W.md === 'jamT') G.un.uRim.value.add(TC.setRGB(0.2, 0.14, 0.5).multiplyScalar(W.cr));
    putBody(C, e, S, W);
    C.headG.tint(0, TC.setRGB(1, 1, 1), 0.25 * W.eo);
    for (i = -1; i <= 1; i++) { x = e.x + cos(i > 0 ? W.C.a : W.R.a) * i * 0.8 * m; y = e.y + sin(i > 0 ? W.C.a : W.R.a) * i * 0.8 * m; q = V.shadows.put(x, 0.8, y, 0, m * 1.15, 1, m * 1.15); V.shadows.disc(q, null, 0, 1.1, 1, (0.34 + 0.1 * (1 - lk)) * fade); }
    if (e.dead) return W;
    var o = loc(W.H, m, 0.2, 0.13, 0), hx = o.x, hy = o.y, hh = o.h, dk = Math.max(B.dk, B.nat), j;
    eyes(V, G, hx, hh, hy, W.ha, (15 + 7 * dk) * (1 + 0.45 * W.ef), W.eo, W.ef, W.eo > 0.02 ? 0.6 + 0.4 * dk : 0);
    if (W.md === 'jamT' || W.md === 'rise') for (i = 0; i < 3; i++) { k = U.clamp(W.cr * 1.9 - i * 0.45, 0, 1); q = i < 2 ? W.C : W.R; o = loc(q, m, i === 0 ? 0.1 : (i === 1 ? -0.36 : 0), 0.85, 0); V.halo(o.x, o.h, o.y, m * (0.35 + 0.3 * k), C.vio, 0.5 * k * (0.7 + 0.3 * sin(Game.time * 26 + i))); }
    if (S.act === 'fly' || S.tr && S.tr.length) {
      if (S.act === 'fly') S.tr.push([hx, hh, hy, Game.time]);
      while (S.tr.length && Game.time - S.tr[0][3] > 0.35) S.tr.shift();
      for (i = 1; i < S.tr.length; i++) { var A = S.tr[i - 1], Z = S.tr[i]; k = 1 - (Game.time - Z[3]) / 0.35; for (j = -1; j <= 1; j += 2) { x = -sin(S.la) * 8 * j; y = cos(S.la) * 8 * j; q = V.strips.putSeg(A[0] + x, A[1], A[2] + y, Z[0] + x, Z[1], Z[2] + y, 9 * k + 1); V.strips.strip(q, V.markCol(K.c), U.dist(A[0], A[2], Z[0], Z[2]), 0, 1, 0.9 * k); } }
    }
    return W;
  };
  var TC = null;

  var jam3 = function (V, w) {
    var J = K.jam, c = V.markCol(K.jc), t = Game.time, k, q, i, a, S = w.o.bo;
    if (w.pre > 0) {
      k = 1 - w.pre / J.tell;
      q = V.rings.put(w.x, 1.6, w.y, 0, J.r, 1, J.r); V.rings.disc(q, c, 7 / J.r, 0, 0, 0.75 * k);
      q = V.glows.put(w.x, 1.2, w.y, 0, J.r, 1, J.r); V.glows.disc(q, c, 0, 0.5, 1, 0.1 * k);
      for (i = 0; i < 3; i++) { a = 1 - (t * 0.9 + i / 3) % 1; q = V.rings.put(w.x, 1.5, w.y, 0, J.r * a, 1, J.r * a); V.rings.disc(q, c, 3 / (J.r * a + 1), 0, 0, 0.3 * k * (1 - a)); }
      return;
    }
    k = w.t < J.t ? 1 : 1 - (w.t - J.t) / 0.25;
    q = V.shockwalls.put(w.x, 0, w.y, 0, w.r, 34, w.r); V.shockwalls.wall(q, c, 0.6 * k);
    q = V.rings.put(w.x, 1.8, w.y, 0, w.r + J.band / 2, 1, w.r + J.band / 2); V.rings.disc(q, c, J.band / (w.r + J.band / 2), 0, 0, 0.5 * k);
    q = V.rings.put(w.x, 2, w.y, 0, w.r + J.band / 2, 1, w.r + J.band / 2); V.rings.disc(q, V.markCol('#efe8ff'), 4 / (w.r + 1), 0, 0, 0.95 * k);
    q = V.rings.put(w.x, 1.4, w.y, 0, J.r + 4, 1, J.r + 4); V.rings.disc(q, c, 5 / J.r, 0, 0, 0.5 * k);
    q = V.decals.put(w.x, 1.1, w.y, 0, w.r, 1, w.r); V.decals.disc(q, null, Math.min(1.6, 120 / (w.r + 1)), 0, 0, 0.22 * k);
  };
  var flare3 = function (V, G, f) {
    var N = K.flare, t = f.t, tm = Game.time, fall = Math.min(1, t / N.fall), end = U.clamp((t - N.fall - N.t) / N.out, 0, 1), sw = sin(tm * 1.1 + f.ph), x = f.x + sw * 10, y = f.y + cos(tm * 0.9 + f.ph) * 8, h, q, c = V.markCol(K.lc), or = V.markCol('#ffb466'), k, i, fk = 0.93 + 0.07 * sin(tm * 23) * sin(tm * 37);
    h = fall < 1 ? U.lerp(560, 150, 1 - (1 - fall) * (1 - fall)) : U.lerp(150, 74, Math.min(1, (t - N.fall) / N.t));
    k = f.on ? 1 : (end > 0 ? 1 - end : fall * fall * 0.25);
    q = V.glows.put(f.x, 1.1, f.y, 0, N.r * 1.12, 1, N.r * 1.12); V.glows.disc(q, or, 0, 0.75, 1, 0.42 * k * fk);
    q = V.glows.put(f.x, 1.2, f.y, 0, N.r * 0.55, 1, N.r * 0.55); V.glows.disc(q, c, 0, 1.3, 1, 0.5 * k * fk);
    var R = f.on || end > 0 ? N.r : N.r * (0.3 + 0.7 * fall);
    q = V.rings.put(f.x, 1.7, f.y, 0, R, 1, R); V.rings.disc(q, c, 5 / R, 0, 0, (f.on ? 0.55 : 0.4 * (1 - end)) * (end > 0 ? 1 - end : 1));
    G.ch.visible = end < 1; G.ch.position.set(x, h, y); G.ch.rotation.set(sw * 0.12, tm * 0.4, cos(tm * 1.3) * 0.1); i = 30 * (fall < 1 ? 0.35 + 0.65 * fall : 1) * (1 - end * 0.7); G.ch.scale.set(i, i, i);
    V.halo(x, h - 4, y, 60 * (0.3 + 0.7 * Math.max(k, 0.4)) * fk, c, 0.95 * (1 - end)); V.halo(x, h - 4, y, 150 * k * fk, or, 0.4 * k);
    if (fall < 1) { q = V.strips.putSeg(x, h, y, x - 40, h + 170, y - 60, 16); V.strips.strip(q, or, 190, -120, 1, 0.8 * (1 - fall * 0.7)); }
    if (f.on && !Save.data.set.low) for (i = 0; i < 5; i++) { var u = (tm * 0.9 + i / 5) % 1; q = V.motes.put(x + sin(i * 2.4 + tm) * 26 * u, h - 8 - u * h * 0.8, y + cos(i * 3.1) * 26 * u, 0, 2.4, 2.4, 2.4); V.motes.tint(q, or, 1.6 * (1 - u)); }
  };
  var pods3 = function (V, G) {
    var L = B.pods, N = K.eyes, t = Game.time, i, o, q, k, x, y, h, bl = (t % N.blink) < 0.14 ? 0 : 1;
    TC = TC || new THREE.Color();
    for (i = 0; i < L.length; i++) {
      o = L[i]; k = Math.min(1, o.t / N.fly); x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k); h = sin(k * Math.PI) * 70;
      var gone = o.out > 0 ? o.out / 0.35 : 1;
      q = G.pod.put(x, h, y, o.a + k * 5, 13 * gone, 13 * gone, 13 * gone); G.pod.tint(q, TC.setRGB(1, 1, 1), 1.2);
      q = V.shadows.put(x, 0.7, y, 0, 18, 1, 18); V.shadows.disc(q, null, 0, 1.2, 1, 0.5 * gone);
      if (k >= 1) eyes(V, G, x, h + 24, y, U.angleTo(x, y, Game.player.x, Game.player.y), 23, U.clamp((o.t - N.fly) * 6, 0, 1) * bl * gone, o.lit > 0 ? 0.9 : 0, 1);
    }
  };
  var wave3 = function (V, G, w, dt) {
    var Wv = K.wave, R = w.t * Wv.sp, i, d, q, o, u, L, c = V.markCol(K.lc), on = w.t < Wv.T;
    G.msk.visible = on;
    if (!on) return;
    G.msk.position.set(w.x, 2, w.y); G.msk.scale.set(2600, 1, 2600); G.mskU.uR.value = R / 2600;
    G.mskU.uK.value = U.clamp((Wv.T - w.t) * 3, 0, 1) * (1 - 0.55 * B.nat);
    q = V.shockwalls.put(w.x, 0, w.y, 0, R + 8, 46, R + 8); V.shockwalls.wall(q, c, 0.5 * U.clamp(1.4 - w.t / 1.3, 0, 1));
    q = V.glows.put(w.x, 1.5, w.y, 0, R * 1.05 + 10, 1, R * 1.05 + 10); V.glows.disc(q, c, Math.min(1.6, 130 / (R + 10)), 0, 0, 0.35 * U.clamp(1.5 - w.t, 0, 1));
    q = V.glows.put(w.x, 1.4, w.y, 0, R + 10, 1, R + 10); V.glows.disc(q, V.markCol('#ffe2b0'), 0, 0.35, 1, 0.42 * U.clamp(1.25 - w.t * 0.8, 0, 1));
    var pop = function (x, y, h, r, col, a) { d = R - U.dist(x, y, w.x, w.y); if (d < 0 || d > 420) return; u = 1 - d / 420; V.halo(x, h, y, r * (0.7 + 0.8 * u), col, a * u); };
    L = FV.nCn || []; for (i = 0; i < L.length && i < 160; i++) { o = L[i]; pop(o.x, o.y, 8, o.s * 8, o.cn, 1); }
    L = FV.nGl || []; for (i = 0; i < L.length && i < 160; i++) { o = L[i]; pop(o.x, o.y, 14, 34, c, 0.55); }
    for (i = 0; i < World.near.length; i++) { o = World.near[i]; if (o.kind === 'trunk') pop(o.tx, o.ty, 60, 130, c, 0.8); }
  };

  var sync = function (V) {
    var e = B.e, S = e && e.bo, w = B.end, p = Game.player, G = G3, t = Game.time, k, h = Forest.hd, u;
    if (!Game.running || Game.fit) return;
    if (!e && !w && !B.fl && !B.pods.length && B.dk <= 0 && !B.aim) return;
    if (!G || G.V !== V || G.sc !== V.scene || V.batches.indexOf(G.eye) < 0) G = G3 = make3(V);
    TC = TC || new THREE.Color();
    if (e && !e.dead) body3(V, G, e, S, 1);
    else if (w && w.e && w.t < 5) body3(V, G, w.e, w.e.bo, U.clamp((5 - w.t) * 1.4, 0, 1));
    if (B.pods.length) pods3(V, G);
    if (B.fl) flare3(V, G, B.fl);
    if (B.w) jam3(V, B.w);
    if (w) wave3(V, G, w);
    k = lampK(); u = G.wedU;
    var tr = B.aim && p.alive ? 1 : 0, bo = B.dk * k;
    if (bo > 0.01 || tr) {
      G.wed.visible = true; G.wed.position.set(p.x, 2.2, p.y); G.wed.rotation.y = -h;
      var len = U.lerp(T_.len, K.lamp.len, B.dk) * 1.06;
      G.wed.scale.set(len, 1, len);
      u.uK.value = Math.max(bo * 0.62, tr * (0.47 - 0.13 * B.nat) * (B.dk > 0 ? k : 1)); u.uA.value = 0.55 * (1 - Math.max(B.dk, B.nat)); u.uT.value = t; u.uR.value = tr * 1.2;
      u.uC.value.copy(V.markCol(tr && bo <= 0.01 ? K.gold : K.lc));
    }
  };
  var lampK = function () { return !Game.player.alive ? 0 : (B.jam > 0 ? (B.jam < 0.4 && sin(Game.time * 60) > 0.2 ? 0.55 : 0) : 1); };

  var D0 = null, alAir = FV.alAir, mount = FV.mount, alNear = FV.alNear, clr = FV.clear;
  FV.alAir = function (V, dark) {
    var r = alAir.call(this, V, dark), k = Game.running && !Game.fit ? B.dk : 0, N, D;
    B.nat = dark;
    if (k <= 0) { if (B.hot) lampBack(V); return r; }
    k = k * k * (3 - 2 * k);
    D = D0 || (D0 = { sky: new THREE.Color(), bounce: new THREE.Color(), sun: new THREE.Color(), fog: new THREE.Color(), ground: new THREE.Color(), dir: new THREE.Vector3(), hi: 0, si: 0 });
    N = V.atmosSets.forest[3];
    D.sky.copy(V.hemi.color); D.bounce.copy(V.hemi.groundColor); D.sun.copy(V.sun.color); D.fog.copy(V._fog); D.ground.copy(V.ground.material.color); D.dir.copy(V.sunDir); D.hi = V.hemi.intensity; D.si = V.sun.intensity;
    V.hemi.color.copy(N.sky); V.hemi.groundColor.copy(N.bounce); V.sun.color.copy(N.sun); V._fog.copy(N.fog); V.ground.material.color.copy(N.ground); V.hemi.intensity = N.hemi; V.sun.intensity = N.sunI;
    this.air(V, 0.7);
    V.sunDir.copy(D.dir);
    var L = K.air, ph = Input.touch ? L.ph : 1;
    V.hemi.color.lerp(D.sky, 1 - k); V.hemi.groundColor.lerp(D.bounce, 1 - k); V.sun.color.lerp(D.sun, 1 - k);
    V._fog.multiplyScalar(Math.min(1, L.fog * ph)).lerp(D.fog, 1 - k); V.ground.material.color.multiplyScalar(Math.min(1, L.ground * ph)).lerp(D.ground, 1 - k);
    V.hemi.intensity = U.lerp(D.hi, V.hemi.intensity * L.hemi * ph, k); V.sun.intensity = U.lerp(D.si, V.sun.intensity * L.sun * ph, k);
    V.scene.fog.color.copy(V._fog); V.renderer.setClearColor(V._fog, 1);
    V.dark = Math.max(dark, k);
    return Math.max(r, k);
  };
  var lampBack = function (V) { B.hot = false; V.head.angle = 0.42; V.head.penumbra = 0.55; V.head.distance = 650; V.lamp.distance = 460; V.lamp.color.copy(V.markCol('#ffd9a0')); };
  FV.mount = function (V, v, p) {
    mount.call(this, V, v, p);
    var k = Game.running && !Game.fit ? B.dk : 0, f = B.fl, h = Forest.hd, L = K.air, q;
    if (k <= 0) return;
    B.hot = true;
    V.dark = B.nat;
    if (B.gi >= 0 && V.glows.n > B.gi) V.glows.d[B.gi * 4 + 3] *= 1 - 0.75 * k;
    B.gi = -1;
    q = lampK();
    V.head.angle = U.lerp(0.42, 0.56, k); V.head.penumbra = U.lerp(0.55, 0.35, k); V.head.distance = U.lerp(650, 600, k);
    V.head.position.set(p.x - cos(h) * 6, 24 + 46 * k, p.y - sin(h) * 6); V.head.target.position.set(p.x + cos(h) * 300, 0, p.y + sin(h) * 300); V.head.target.updateMatrixWorld();
    V.head.intensity = U.lerp(V.head.intensity, L.head * q, k);
    if (f && f.on) { V.lamp.position.set(f.x, 130, f.y); V.lamp.distance = 420; V.lamp.color.copy(V.markCol('#ffd29a')); V.lamp.intensity = L.flare * (0.93 + 0.07 * sin(Game.time * 31)); }
    else { V.lamp.position.set(p.x, 120, p.y); V.lamp.distance = 300; V.lamp.color.copy(V.markCol('#ffd9a0')); V.lamp.intensity = L.lamp * k * (q > 0 ? 1 : 0.55); }
    V.vig.k = U.lerp(V.vig.k, L.vig, k); if (k > 0.5) V.vig.rgb = '3,5,12';
  };
  FV.alNear = function (V) { hide3(); return alNear.call(this, V); };
  FV.clear = function () { hide3(); if (B.hot && window.View3D && View3D.head) lampBack(View3D); return clr.apply(this, arguments); };

  var cv2 = null;
  var sector = function (x, px, py, a, hw, len, al) {
    var g = x.createRadialGradient(px, py, 8, px, py, len);
    g.addColorStop(0, 'rgba(255,240,204,' + al + ')'); g.addColorStop(0.55, 'rgba(255,240,204,' + al * 0.72 + ')'); g.addColorStop(1, 'rgba(255,240,204,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(px, py); x.arc(px, py, len, a - hw, a + hw); x.closePath(); x.fill();
  };
  var disc2 = function (x, px, py, R, col, al, mid) {
    var g = x.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, 'rgba(' + col + ',' + al + ')'); g.addColorStop(mid || 0.6, 'rgba(' + col + ',' + al * 0.7 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, TAU); x.fill();
  };
  var ring2 = function (ctx, x, y, R, w, col, al) { if (R <= 0 || al <= 0) return; ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; };
  var night2 = function (ctx, lk) {
    var c = Game.canvas, W = c.width >> 1, H = c.height >> 1, L = cv2 || (cv2 = document.createElement('canvas')), m = ctx.getTransform(), p = Game.player, h = Forest.hd, f = B.fl, w = B.end, x, i, o, k = B.dk;
    if (w && w.t < K.wave.T) k = Math.max(k, U.clamp((K.wave.T - w.t) * 2, 0, 1));
    if (k <= 0.01 || !W) return;
    if (L.width !== W || L.height !== H) { L.width = W; L.height = H; }
    x = L.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.fillStyle = 'rgba(6,11,28,' + 0.64 * k + ')'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2);
    i = lampK();
    if (i > 0) { sector(x, p.x, p.y, h, K.lamp.hw + 0.05, K.lamp.len * 1.08, 0.55 * i); sector(x, p.x, p.y, h, K.lamp.hw - 0.04, K.lamp.len * 1.08, 0.75 * i); }
    disc2(x, p.x, p.y, 130, '0,0,0', 0.55);
    if (f) { i = f.on ? 1 : (f.t > K.flare.fall ? U.clamp(1 - (f.t - K.flare.fall - K.flare.t) / K.flare.out, 0, 1) : 0); if (i > 0) disc2(x, f.x, f.y, K.flare.r * 1.05, '0,0,0', 0.95 * i, 0.82); }
    if (w && w.t < K.wave.T) { x.fillStyle = '#000'; x.beginPath(); x.arc(w.x, w.y, w.t * K.wave.sp, 0, TAU); x.fill(); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0, c.width, c.height); ctx.restore();
    ctx.fillStyle = '#6fe3c3'; ctx.globalAlpha = 0.85 * k;
    for (i = 0; i < Game.gems.length; i++) { o = Game.gems[i]; ctx.fillRect(o.x - 3, o.y - 3, 6, 6); }
    ctx.globalAlpha = 1;
  };
  var eyes2 = function (ctx, x, y, a, w, open, flash, al) {
    if (al * open <= 0.02) return;
    for (var s = -1; s <= 1; s += 2) {
      ctx.save(); ctx.translate(x - sin(a) * w * 0.62 * s, y + cos(a) * w * 0.62 * s);
      ctx.globalAlpha = 1; disc2(ctx, 0, 0, w * (1.1 + 0.9 * flash), '255,90,54', 0.5 * al, 0.3);
      ctx.rotate(a - s * 0.95); ctx.fillStyle = flash > 0.3 ? '#ffe6c0' : '#ff7a4a'; ctx.globalAlpha = al; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.5, Math.max(0.6, w * (0.17 + 0.08 * flash) * open), 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  };
  var PL2 = {
    chest: [[0.62, 0.12], [0.5, 0.3], [0, 0.36], [-0.5, 0.24], [-0.56, 0.1]], rump: [[0.5, 0.12], [0.34, 0.27], [-0.1, 0.3], [-0.52, 0.14]],
    head: [[0.56, 0.05], [0.1, 0.29], [-0.16, 0.3], [-0.66, 0.42], [-0.32, 0.12]], top: [[0.4, 0.05], [0.1, 0.13], [-0.4, 0.09]]
  };
  var poly2 = function (ctx, q, m, P, kz) {
    var i, n = P.length; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.beginPath();
    for (i = 0; i < n; i++) ctx.lineTo(P[i][0] * m, P[i][1] * m * kz);
    for (i = n - 1; i >= 0; i--) ctx.lineTo(P[i][0] * m, -P[i][1] * m * kz);
    ctx.closePath(); ctx.restore(); ctx.fill(); ctx.stroke();
  };
  var body2 = function (ctx, e, S, fade) {
    var W = pose(e, S), m = e.r * K.size, lk = S.lk, nt = B.dk, i, j, q, x, y, a, l, G, f, c, on = U.lerp(1, lk, nt), kz = 1 - 0.35 * Math.abs(sin(W.roll)), z = W.md === 'fly' ? S.z || 0 : 0;
    ctx.save();
    ctx.globalAlpha = 0.45 * fade; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(e.x + z * 0.3, e.y + z * 0.5, m * 1.35, m * 0.5, S.fa, 0, TAU); ctx.fill();
    ctx.globalAlpha = fade * (0.8 + 0.2 * on); ctx.lineJoin = ctx.lineCap = 'round';
    var fill = e.flash > 0 ? '#4d525c' : (on > 0.5 ? '#2b3038' : '#0e1117'), edge = 'rgba(150,168,205,' + (0.16 + 0.6 * on) + ')', dark = on > 0.5 ? '#171a20' : '#08090d';
    for (i = 0; i < 4; i++) {
      G = W.K[i]; f = W.f[i];
      for (j = 0; j < 2; j++) {
        ctx.strokeStyle = j ? dark : edge; ctx.lineWidth = (j ? 0.15 : 0.2) * m; ctx.beginPath(); ctx.moveTo(G.hip[0], G.hip[2]); ctx.lineTo(G.kn[0], G.kn[2]); ctx.lineTo(G.an[0], G.an[2]); ctx.stroke();
        ctx.lineWidth = (j ? 0.2 : 0.25) * m; ctx.beginPath(); ctx.moveTo(G.an[0], G.an[2]); ctx.lineTo(f.x, f.y); ctx.stroke();
      }
    }
    q = loc(W.R, m, -0.46, 0, 0); x = q.x; y = q.y;
    for (i = 0; i < 5; i++) { a = x + cos(W.ta[i]) * 0.28 * m; l = y + sin(W.ta[i]) * 0.28 * m; for (j = 0; j < 2; j++) { ctx.strokeStyle = j ? dark : edge; ctx.lineWidth = ((j ? 0.15 : 0.2) - i * 0.024) * m; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, l); ctx.stroke(); } x = a; y = l; }
    ctx.strokeStyle = dark; ctx.lineWidth = 0.34 * m; ctx.beginPath(); ctx.moveTo(W.R.x, W.R.y); ctx.lineTo(W.C.x, W.C.y); ctx.lineTo(W.H.x, W.H.y); ctx.stroke();
    ctx.fillStyle = fill; ctx.strokeStyle = edge; ctx.lineWidth = 1.6;
    poly2(ctx, W.R, m, PL2.rump, kz); poly2(ctx, W.C, m, PL2.chest, kz); poly2(ctx, W.H, m, PL2.head, 1);
    ctx.fillStyle = dark; poly2(ctx, W.R, m, PL2.top, kz); poly2(ctx, W.C, m, PL2.top, kz);
    if (W.cr > 0.12) for (i = 0; i < 6; i++) { j = i >> 1; c = U.clamp(W.cr * 1.9 - j * 0.45, 0, 1); q = j < 2 ? W.C : W.R; f = loc(q, m, j === 0 ? 0.24 : (j === 1 ? -0.2 : 0.12), 0, 0); x = f.x; y = f.y; a = q.a + Math.PI + (i & 1 ? 1 : -1) * (0.1 + 1.0 * c); ctx.strokeStyle = K.jc; ctx.globalAlpha = fade * c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cos(a) * m * 0.8, y + sin(a) * m * 0.8); ctx.stroke(); }
    ctx.restore();
    if (e.dead) return;
    q = loc(W.H, m, 0.12, 0, 0); eyes2(ctx, q.x, q.y, W.ha, 18 * (1 + 0.5 * W.ef), W.eo, W.ef, 1);
  };
  var draw2 = function (ctx) {
    var p = Game.player, f = B.fl, w = B.w, e = B.end, t = Game.time, i, j, o, k, x, y, N = K.eyes;
    ctx.save();
    night2(ctx);
    k = lampK() * B.dk;
    if (k > 0) sector(ctx, p.x, p.y, Forest.hd, K.lamp.hw, K.lamp.len, 0.2 * k);
    else if (B.aim && p.alive && B.dk <= 0) sector(ctx, p.x, p.y, Forest.hd, T_.hw, T_.len, 0.13);
    if (f) {
      i = f.t < K.flare.fall ? f.t / K.flare.fall : 1; k = f.on ? 1 : (f.t > K.flare.fall ? U.clamp(1 - (f.t - K.flare.fall - K.flare.t) / K.flare.out, 0, 1) : 0.3);
      disc2(ctx, f.x, f.y, K.flare.r, '255,190,110', 0.24 * k); ring2(ctx, f.x, f.y, K.flare.r * (0.3 + 0.7 * i), 4, K.lc, 0.7 * Math.max(k, 0.4 * i));
      x = f.x + sin(t * 1.1 + f.ph) * 8; y = f.y - 18 - 140 * (1 - i) * (1 - i); disc2(ctx, x, y, 46, '255,240,204', 0.9 * k, 0.3);
      for (j = 0; j < 8; j++) { ctx.globalAlpha = Math.max(k, 0.7 * i); ctx.fillStyle = j & 1 ? '#ff8a4a' : '#f2ede0'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 20, j / 8 * TAU + t * 0.3, (j + 1) / 8 * TAU + t * 0.3); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (w) {
      if (w.pre > 0) { k = 1 - w.pre / K.jam.tell; ring2(ctx, w.x, w.y, K.jam.r, 6, K.jc, 0.8 * k); for (i = 0; i < 3; i++) { j = 1 - (t * 0.9 + i / 3) % 1; ring2(ctx, w.x, w.y, K.jam.r * j, 2.5, K.jc, 0.4 * k * (1 - j)); } }
      else { k = w.t < K.jam.t ? 1 : 1 - (w.t - K.jam.t) / 0.25; ring2(ctx, w.x, w.y, K.jam.r, 4, K.jc, 0.45 * k); ring2(ctx, w.x, w.y, w.r, K.jam.band, K.jc, 0.55 * k); ring2(ctx, w.x, w.y, w.r + K.jam.band / 2, 3, '#efe8ff', 0.95 * k); }
    }
    for (i = 0; i < B.pods.length; i++) {
      o = B.pods[i]; k = Math.min(1, o.t / N.fly); x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k) - sin(k * Math.PI) * 40; j = o.out > 0 ? o.out / 0.35 : 1;
      ctx.fillStyle = '#15181e'; ctx.strokeStyle = '#48525f'; ctx.lineWidth = 2; ctx.globalAlpha = j; ctx.beginPath(); for (var n = 0; n < 6; n++) ctx.lineTo(x + cos(n / 6 * TAU) * 12, y + sin(n / 6 * TAU) * 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
      if (k >= 1) eyes2(ctx, x, y - 6, U.angleTo(x, y, p.x, p.y), 20, (t % N.blink) < 0.14 ? 0 : 1, o.lit > 0 ? 0.9 : 0, j);
    }
    if (e) {
      if (e.t < 5) body2(ctx, e.e, e.e.bo, U.clamp((5 - e.t) * 1.4, 0, 1));
      if (e.t < K.wave.T) { ring2(ctx, e.x, e.y, e.t * K.wave.sp, 18, '#ffe9c0', 0.5 * U.clamp(1.5 - e.t, 0, 1)); disc2(ctx, e.x, e.y, e.t * K.wave.sp + 10, '255,226,176', 0.3 * U.clamp(1.2 - e.t, 0, 1), 0.9); }
    }
    ctx.restore();
  };

  Forest.reg('blackout', {
    slot: 6, floor: 72, K: K,
    def: {
      shape: 4, hpMul: 0.4, dmgMul: 1.4, speed: 150, r: 40, mdl: 1, tier: 1, body: '#1d2127', trim: K.c, phases: [0.5],
      ai: step, onReset: reset, onPhase: function (e) { B.flT = Math.min(B.flT, 3); },
      ru: { n: 'ЗАТЕМНЕНИЕ', d: 'Ночной охотник: гасит весь свет и держится в стороне от фары. Без света урон по нему x0.4. Рядом загораются ложные глаза: осветишь - лопнут, вылетят зонды. Перед прыжком глаза вспыхивают: повернись к нему фарой, и он ослепнет (урон x1.6)' },
      en: { n: 'BLACKOUT', d: 'A night hunter: it kills every light and keeps out of your headlight. Unlit, it takes x0.4 damage. Fake pairs of eyes light up around it: shine on them and they burst into probes. Its eyes flash before a leap: turn your headlight on it and it goes blind (damage x1.6)' },
      tr: { n: 'KARARTMA', d: 'Gece avcısı: tüm ışıkları söndürür ve farından uzak durur. Karanlıkta hasarı x0.4 alır. Çevresinde sahte gözler parlar: aydınlatırsan patlar, içlerinden sondalar çıkar. Sıçramadan önce gözleri parlar: farını ona çevir, kör olur (hasar x1.6)' },
      de: { n: 'VERDUNKLUNG', d: 'Ein Nachtjäger: Er löscht alles Licht und meidet deinen Scheinwerfer. Im Dunkeln nimmt er nur x0.4 Schaden. Ringsum leuchten falsche Augenpaare auf: Im Licht platzen sie und entlassen Sonden. Vor dem Sprung blitzen seine Augen auf: Leuchte ihn an, und er ist geblendet (Schaden x1.6)' },
      es: { n: 'APAGÓN', d: 'Un cazador nocturno: apaga todas las luces y evita tu faro. A oscuras recibe x0.4 de daño. A su alrededor brillan ojos falsos: si los alumbras, revientan y sueltan sondas. Antes de saltar le brillan los ojos: gira el faro hacia él y quedará cegado (daño x1.6)' },
      pt: { n: 'APAGÃO', d: 'Um caçador noturno: apaga todas as luzes e foge do seu farol. No escuro recebe x0.4 de dano. Em volta dele brilham olhos falsos: ilumine-os e eles estouram, soltando sondas. Antes do salto os olhos brilham: vire o farol para ele e ele ficará cego (dano x1.6)' },
      moves: {
        leap: { ru: 'ПРЫЖОК', en: 'LEAP', tr: 'SIÇRAYIŞ', de: 'SPRUNG', es: 'SALTO', pt: 'SALTO' },
        jam: { ru: 'ГЛУШИТ ФАРУ', en: 'JAMS HEADLIGHT', tr: 'FARI SÖNDÜRÜYOR', de: 'STÖRT DAS LICHT', es: 'ANULA EL FARO', pt: 'APAGA O FAROL' },
        eyes: { ru: 'ЛОЖНЫЕ ГЛАЗА', en: 'FAKE EYES', tr: 'SAHTE GÖZLER', de: 'FALSCHE AUGEN', es: 'OJOS FALSOS', pt: 'OLHOS FALSOS' }
      }
    },
    tr: {
      ic: '⌖', N: { sight: T_ },
      st: function (N) { N = N.sight; return [['dmgP', N.k * 100, 'lit'], ['len', N.len]]; },
      step: function () { B.aim = true; },
      ru: { n: 'ПРИЦЕЛ', d: 'Фара светит перед машиной. Враги в её свете получают больше урона' },
      en: { n: 'CROSSHAIR', d: 'A headlight shines ahead of the car. Enemies in its light take more damage' },
      tr: { n: 'NİŞANGÂH', d: 'Makinenin önünde bir far yanar. Işığındaki düşmanlar daha çok hasar alır' },
      de: { n: 'FADENKREUZ', d: 'Vor der Maschine leuchtet ein Scheinwerfer. Gegner in seinem Licht nehmen mehr Schaden' },
      es: { n: 'MIRA', d: 'Un faro alumbra delante de la máquina. Los enemigos bajo su luz reciben más daño' },
      pt: { n: 'MIRA', d: 'Um farol ilumina a frente da máquina. Inimigos na sua luz levam mais dano' }
    },
    clean: function () { B.clean(); },
    draw: function (ctx) { if (Game.running && !Game.fit && (B.e || B.end || B.dk > 0 || B.fl || B.pods.length || B.aim)) draw2(ctx); },
    drawE: function (ctx, e) { if (e.bo) body2(ctx, e, e.bo, 1); },
    tick: tick, hit: hit, sync: sync,
    main: main, fx: function (V, e, c, g) { g.visible = false; B.gi = V.glows.n; },
    lair: function (pos, p) { return Forest.tpLair(pos, p); }
  });

  var W6 = {
    ru: { boHint: 'Свети ему в глаза: повернись к нему фарой', boBlind: 'ОСЛЕП', boJam: 'ФАРА ПОГАСЛА' },
    en: { boHint: 'Shine in its eyes: turn your headlight on it', boBlind: 'BLINDED', boJam: 'HEADLIGHT OUT' },
    tr: { boHint: 'Gözlerine ışık tut: farını ona çevir', boBlind: 'KÖR OLDU', boJam: 'FAR SÖNDÜ' },
    de: { boHint: 'Leuchte ihm in die Augen: Dreh dich zu ihm', boBlind: 'GEBLENDET', boJam: 'LICHT AUS' },
    es: { boHint: 'Alúmbrale los ojos: gira el faro hacia él', boBlind: 'CEGADO', boJam: 'FARO APAGADO' },
    pt: { boHint: 'Ilumine os olhos dele: vire o farol para ele', boBlind: 'CEGO', boJam: 'FAROL APAGADO' }
  };
  for (var l in W6) if (I18N[l]) for (var k6 in W6[l]) if (I18N[l][k6] === undefined) I18N[l][k6] = W6[l][k6];
})();
