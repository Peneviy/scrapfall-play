(function () {
  var B = Bosses, K = B.K.kraken, N, k;
  var NEW = { seg: 20, hold: 0.3, bow: [40, 105], bend: 2.05, reachL: 470, skirt: 66, hitT: 0.28, pack: 0.92, back: 2.1, rear: 0.7, arch: 20,
    over: 56, loopR: [40, 30, 23], loopN: 1.2, near: 90, xWide: [0.55, 1.6], turnB: 2, faceIn: 0.5, inPad: 100 };
  for (k in NEW) K[k] = NEW[k];
  N = K.seg;

  var M = 64, PX = new Float64Array(M), PY = new Float64Array(M), PS = new Float64Array(M), n = 0;
  var GX = new Float64Array(N + 1), GY = new Float64Array(N + 1), GH = new Float64Array(N + 1);
  var wT = new Float64Array(N), wP = new Float64Array(N), wL = new Float64Array(N);
  var A = { q: 0, qx: 0, qy: 0, a: 0, d: 0, turn: 0, len: 0, cost: 0 };
  var PI2 = Math.PI * 2;

  function diff(a, b) { var d = (a - b) % PI2; return d > Math.PI ? d - PI2 : (d < -Math.PI ? d + PI2 : d); }
  function smooth(f) { f = f < 0 ? 0 : (f > 1 ? 1 : f); return f * f * (3 - 2 * f); }
  function put(x, y) {
    if (n >= M) return;
    PX[n] = x; PY[n] = y;
    if (n) { var dx = x - PX[n - 1], dy = y - PY[n - 1]; PS[n] = PS[n - 1] + Math.sqrt(dx * dx + dy * dy); } else PS[0] = 0;
    n++;
  }

  B.krBody = function (e, t) {
    var R = this.krRoot(e, t.slot, this.krTmp), i;
    t.th = new Float32Array(N); t.ps = new Float32Array(N); t.le = new Float32Array(N);
    t.X = new Float32Array(N + 1); t.Y = new Float32Array(N + 1); t.H = new Float32Array(N + 1);
    for (i = 0; i < N; i++) t.th[i] = R.a;
    for (i = 0; i <= N; i++) { t.X[i] = R.x; t.Y[i] = R.y; }
    t.cu = t.slot < 4 ? -1 : 1;
    t.q = K.bow[0]; t.ex = R.x; t.ey = R.y; t.lg = K.bow[0]; t.sa = R.a; t.tl = 0; t.loop = 0; t.ax = R.x; t.ay = R.y;
    t.lx = R.x; t.ly = R.y; t.ll = 0;
    t.wd = 1; t.bs = 1; t.lr = K.loopR[0];
  };

  B.krAim = function (e, t, px, py, wide) {
    var R = this.krRoot(e, t.slot, this.krTmp), ca = Math.cos(R.a), sa = Math.sin(R.a), dx = px - R.x, dy = py - R.y;
    var D = Math.sqrt(dx * dx + dy * dy) || 1, al = dx * ca + dy * sa, lat = Math.abs(-dx * sa + dy * ca);
    var close = D < K.near && al > 0 && lat < al + 34;
    A.q = close ? Math.max(12, al * 0.4) : U.clamp(al * 0.55 * (wide || 1), K.bow[0], Math.min(K.bow[1], (D + K.slamOver) * K.hold) * (wide || 1));
    A.qx = R.x + ca * A.q; A.qy = R.y + sa * A.q;
    dx = px - A.qx; dy = py - A.qy;
    A.d = Math.sqrt(dx * dx + dy * dy);
    A.turn = A.d > 6 ? diff(Math.atan2(dy, dx), R.a) : 0;
    if (close) A.turn = U.clamp(A.turn, -0.6, 0.6);
    A.a = R.a + A.turn; A.len = A.q + A.d; A.close = close;
    var mx = e.x - A.qx, my = e.y - A.qy, ms = U.clamp((mx * dx + my * dy) / (A.d * A.d || 1), 0, 1);
    mx -= dx * ms; my -= dy * ms;
    var bad = close ? lat > K.slamW * 0.55 : (D < K.near || Math.abs(A.turn) > K.bend || mx * mx + my * my < K.skirt * K.skirt);
    A.cost = bad || D > K.reach || A.len > K.reachL - 20 ? -1 : A.len + 130 * Math.abs(A.turn);
    return A;
  };

  B.krLane = function (e, t, px, py, wide) {
    var o = this.krAim(e, t, px, py, wide), c = Math.cos(o.a), s = Math.sin(o.a), j, x, y;
    t.loop = 0; t.bs = 1;
    t.q = o.q; t.sa = o.a; t.back = Math.abs(o.turn) > 0.12 ? (o.turn > 0 ? 1 : -1) : -t.cu;
    t.lg = Math.min(o.d * 0.6, Math.max(26, o.q * 0.95));
    t.ex = o.qx + c * t.lg; t.ey = o.qy + s * t.lg;
    var to = Math.max(K.slamLen[0], Math.min(K.reachL, o.len + K.slamOver));
    t.tl = Math.max(30, to - o.q - t.lg);
    lay(this.krRoot(e, t.slot, this.krTmp), t); rest(t, 0);
    for (j = N; j > 0; j--) {
      x = GX[j - 1] - t.ex; y = GY[j - 1] - t.ey;
      if (Math.abs(-x * s + y * c) > 9 || GH[j - 1] > 10) break;
    }
    x = (GX[j] - t.ex) * c + (GY[j] - t.ey) * s;
    t.lx = t.ex + c * x; t.ly = t.ey + s * x; t.ll = t.tl - x;
  };
  B.krCross = function (e, a, b, px, py) {
    var ta = this.krAim(e, a, px, py).turn, tb = this.krAim(e, b, px, py).turn, W = K.xWide;
    if (ta * tb < 0) { a.wd = b.wd = W[1]; return; }
    a.wd = Math.abs(ta) > Math.abs(tb) ? W[1] : W[0]; b.wd = a.wd === W[1] ? W[0] : W[1];
  };
  B.krLoop = function (e, t, px, py) {
    var o = this.krAim(e, t, px, py);
    t.q = o.q; t.ax = px; t.ay = py; t.loop = o.turn > 0 ? 1 : -1; t.lr = K.loopR[0];
  };

  B.krFace = function (e, p) {
    var T = e.m.ts, best = 9, off = 0;
    for (var i = 0; i < T.length; i++) {
      if (!this.krIdle(T[i])) continue;
      var g = diff((T[i].slot + 0.5) * Math.PI / 4, 0), ag = Math.abs(g);
      if (ag < best) { best = ag; off = ag > 1.2 ? (g > 0 ? 1.2 - ag : ag - 1.2) : 0; }
    }
    return U.angleTo(e.x, e.y, p.x, p.y) + off;
  };
  B.krFaced = function (e, p) { return Math.abs(diff(U.angleTo(e.x, e.y, p.x, p.y), e.ang)) < K.faceIn; };
  B.krTurn = function (e, p, dt, busy) {
    var m = e.m, g = p.krGrab, a, d;
    if (g && g.kr === e) {
      a = U.angleTo(e.x, e.y, p.x, p.y); d = diff((g.slot + 0.5) * Math.PI / 4, 0);
      e.ang = U.turn(e.ang, a + U.clamp(d, -1.9, 1.9) - d, K.turnB * dt);
    } else if (!busy) {
      var inh = !m.sub && m.ic <= 0 && m.ac <= 0;
      e.ang = U.turn(e.ang, inh ? U.angleTo(e.x, e.y, p.x, p.y) : this.krFace(e, p), (inh ? K.turnB : K.turn) * dt);
    }
  };

  function lay(R, t) {
    var ca = Math.cos(R.a), sa = Math.sin(R.a), q0 = t.q * 0.3, x0 = R.x + ca * q0, y0 = R.y + sa * q0, i, f, g;
    var ex = t.ex, ey = t.ey, a = t.sa, lg = t.lg, cr = 0, rd = 1;
    n = 0; put(R.x, R.y);
    if (t.loop) {
      var qx = R.x + ca * t.q, qy = R.y + sa * t.q, dx = t.ax - qx, dy = t.ay - qy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      cr = t.lr; d = Math.max(d, cr * 1.15);
      a = Math.atan2(dy, dx) + t.loop * Math.asin(cr / d);
      rd = Math.sqrt(d * d - cr * cr);
      ex = t.ax + Math.cos(a + t.loop * Math.PI / 2) * cr; ey = t.ay + Math.sin(a + t.loop * Math.PI / 2) * cr;
      lg = rd * 0.6;
    }
    var c = Math.cos(a), s = Math.sin(a), dd = U.dist(x0, y0, ex, ey);
    var c1 = Math.min((t.q - q0) * 0.7 + 4, dd * 0.45), c2 = Math.min(lg * 0.7, dd * 0.45);
    var x1 = x0 + ca * c1, y1 = y0 + sa * c1, x2 = ex - c * c2, y2 = ey - s * c2;
    for (i = 0; i <= 14; i++) {
      f = i / 14; g = 1 - f;
      put(g * g * g * x0 + 3 * g * g * f * x1 + 3 * g * f * f * x2 + f * f * f * ex, g * g * g * y0 + 3 * g * g * f * y1 + 3 * g * f * f * y2 + f * f * f * ey);
    }
    if (!t.loop) { put(ex + c * t.tl, ey + s * t.tl); t.bs = 1; } else {
      var body = PS[n - 1], a0 = a + t.loop * Math.PI / 2, m = 26;
      for (i = 1; i <= m; i++) {
        f = i / m; g = a0 - t.loop * f * K.loopN * PI2; var r = cr * (1 - 0.22 * f);
        put(t.ax + Math.cos(g) * r, t.ay + Math.sin(g) * r);
      }
      t.bs = body / PS[n - 1];
    }
    var S = PS[n - 1], j = 1;
    GX[0] = PX[0]; GY[0] = PY[0];
    for (i = 1; i <= N; i++) {
      var w = i === N ? S : S * i / N;
      while (j < n - 1 && PS[j] < w) j++;
      f = (w - PS[j - 1]) / ((PS[j] - PS[j - 1]) || 1);
      GX[i] = PX[j - 1] + (PX[j] - PX[j - 1]) * f; GY[i] = PY[j - 1] + (PY[j] - PY[j - 1]) * f;
    }
  }
  function rest(t, up) {
    var S = PS[n - 1], sh = U.clamp(S * 0.27, 26, 96), i;
    if (!t.loop && t.q < K.bow[0]) sh = Math.min(sh, 26 + t.q);
    for (i = 0; i <= N; i++) {
      var f = i / N, s = f * S, v = s < sh ? Math.sin(Math.PI * s / sh) : 0;
      GH[i] = K.arch * v * v;
      if (t.loop) {
        var b = t.bs;
        if (f > b) GH[i] += (1 - up) * 15 * (f - b) / (1 - b);
        if (up > 0) GH[i] += up * (f < b ? K.over * smooth(f / b) + 46 * Math.sin(Math.PI * f / b) : K.over);
      }
    }
  }
  function links() {
    for (var i = 0; i < N; i++) {
      var dx = GX[i + 1] - GX[i], dy = GY[i + 1] - GY[i], dh = GH[i + 1] - GH[i], c = Math.sqrt(dx * dx + dy * dy);
      wT[i] = Math.atan2(dy, dx); wP[i] = Math.atan2(dh, c || 0.01); wL[i] = Math.sqrt(c * c + dh * dh);
    }
  }
  function idle(R, t, len, lift) {
    var tm = Game.time, i, l = len / N, h0 = 0;
    for (i = 0; i < N; i++) {
      var f = (i + 0.5) / N, g = smooth((f - 0.1) / 0.55), f1 = (i + 1) / N, s = f1 * len;
      wT[i] = R.a + g * (0.3 * Math.sin(tm * 0.75 + t.wv) + 0.5 * f * Math.sin(tm * 1.2 + t.wv * 1.7 - f * 3.6)
        + t.cu * 1.15 * smooth((f - 0.3) / 0.7) * (1 + 0.3 * Math.sin(tm * 0.43 + t.wv)));
      var sh = Math.min(96, len * 0.27) || 1, v = s < sh ? Math.sin(Math.PI * s / sh) : 0;
      var h1 = K.arch * v * v + (s < sh ? 0 : 5 * Math.sin(s * 0.045 - tm * 1.7 + t.wv) + 3) + 12 * smooth((f1 - 0.78) / 0.22) + lift * 70 * Math.sin(f1 * Math.PI * 0.62);
      var dh = U.clamp(h1 - h0, -l * 0.95, l * 0.95); h0 += dh;
      wP[i] = Math.asin(l > 0.5 ? dh / l : 0); wL[i] = l;
    }
  }

  B.krPose = function (e, t, dt) {
    var R = this.krRoot(e, t.slot, this.krTmp), p = Game.player, km = t.km, i, f, r, kr = 14, kt = 2.6, w;
    if (km === 1 || (km === 3 && !t.loop)) {
      lay(R, t); rest(t, 0); links();
      if (km === 1) {
        var tau = 1 - t.kt / K.hitT;
        for (i = 0; i < N; i++) {
          f = (i + 0.5) / N;
          w = tau > 0 ? U.clamp(tau * 2 - f, 0, 1) : 0;
          wT[i] -= t.back * K.back * (0.75 * smooth((f - 0.1) / 0.5) + 0.35 * smooth((f - 0.5) / 0.5)) * (1 - w) * (1 - w);
          w *= w;
          var up = K.rear * (smooth((f - 0.08) / 0.3) - 0.35 * smooth((f - 0.65) / 0.35)) + 0.1 + 0.04 * Math.sin(Game.time * 21 + f * 5);
          wP[i] = up + (wP[i] - up) * w;
          wL[i] *= K.pack + (1 - K.pack) * w;
        }
        kr = tau > 0 ? 60 : 12; kt = tau > 0 ? 45 : 5;
        if (t.kt <= dt) kr = kt = 1e3;
      } else {
        var lt = K.lie - t.kt;
        if (lt < 0.24) for (i = N >> 1; i < N; i++) { f = (i + 0.5) / N; wP[i] += 0.5 * (f - 0.45) * Math.cos(Math.PI * (f - 0.5) * 2) * Math.sin(Math.PI * lt / 0.24); }
        kr = kt = 60;
      }
    } else if (km === 4 || km === 5 || km === 3) {
      if (km === 5) { t.ax = p.x; t.ay = p.y; }
      w = km === 4 ? 1 - U.clamp(t.kt / K.hitT, 0, 1) : 1; w *= w;
      t.lr = km === 4 ? K.loopR[0] + (K.loopR[1] - K.loopR[0]) * w : (km === 3 ? K.loopR[1] : t.lr + (K.loopR[2] - t.lr) * Math.min(1, dt * 9));
      lay(R, t); rest(t, 1 - w); links();
      kr = km === 4 ? (w > 0 ? 40 : 12) : 45; kt = km === 4 ? (w > 0 ? 40 : 7) : 32;
    } else {
      idle(R, t, km === 7 ? K.len * U.clamp(1 - t.kt / K.bub, 0, 1) : K.len, km === 6 ? 0.45 : 0);
      if (km === 6) { kr = 12; kt = 5; }
    }
    var x = R.x, y = R.y, h = 0;
    t.X[0] = x; t.Y[0] = y; t.H[0] = 0;
    for (i = 0; i < N; i++) {
      f = i / N;
      r = 1 - Math.exp(-dt * (i < 2 && km !== 5 ? Math.max(kr, 40) : kr + (kt - kr) * Math.sqrt(f)));
      t.th[i] += diff(wT[i], t.th[i]) * r;
      t.ps[i] += (wP[i] - t.ps[i]) * r;
      t.le[i] += (wL[i] - t.le[i]) * (km === 7 ? 1 : Math.max(r, 1 - Math.exp(-dt * 6)));
      var c = Math.cos(t.ps[i]) * t.le[i];
      x += Math.cos(t.th[i]) * c; y += Math.sin(t.th[i]) * c; h += Math.sin(t.ps[i]) * t.le[i];
      if (h < -2) h = -2;
      t.X[i + 1] = x; t.Y[i + 1] = y; t.H[i + 1] = h;
    }
    i = Math.max(1, Math.round(N * (km === 3 && !t.loop ? 0.62 : 0.55 * (km >= 3 && km <= 5 ? t.bs : 1))));
    t.x = t.X[i]; t.y = t.Y[i];
  };
  B.krHush = function (type) {
    var e = this.krE;
    return !!e && !e.dead && type !== 'ktent' && type !== 'boss';
  };
  B.krIn = function (pt) {
    var a = this.krE.arena, p = Game.player, R = K.ring + K.inPad, d, g;
    if (!a || U.dist2(pt.x, pt.y, a.x, a.y) <= R * R) return pt;
    d = U.dist(pt.x, pt.y, p.x, p.y);
    g = Math.atan2(a.y - p.y, a.x - p.x) + 0.35 * Math.sin(pt.x + pt.y);
    pt.x = p.x + Math.cos(g) * d; pt.y = p.y + Math.sin(g) * d;
    d = U.dist(pt.x, pt.y, a.x, a.y);
    if (d > R) { pt.x = a.x + (pt.x - a.x) / d * R; pt.y = a.y + (pt.y - a.y) / d * R; }
    return pt;
  };

  var SEA = { flow: [700, 1050], flowV: 900, flowE: 260, off: 400, sweep: 2400, swim: 600, whirl: 950, hintV: 25, V0: 60, lane: [96, 1.1], gone: 1900 };
  for (k in SEA) K[k] = SEA[k];
  B.krPull = function (r) {
    var x = (r - K.flow[0]) / (K.flow[1] - K.flow[0]);
    return x <= 0 ? 0 : K.flowV * Math.min(1, x * x);
  };
  var FW = K.flow[1] - K.flow[0], FQ = Math.sqrt(K.flowV / K.V0), FC = FW / Math.sqrt(K.flowV * K.V0), FT = FC * Math.atan(FQ), FV = K.V0 + K.flowV;
  B.krT = function (r) { var x = (r - K.flow[0]) / FW; return x <= 0 ? x * FW / K.V0 : (x < 1 ? FC * Math.atan(x * FQ) : FT + (x - 1) * FW / FV); };
  B.krR = function (T) { return K.flow[0] + (T <= 0 ? T * K.V0 : (T < FT ? FW * Math.tan(T / FC) / FQ : FW + (T - FT) * FV)); };
  var LS = [];
  B.krFlow = function (e, dt) {
    var a = e.arena, p = Game.player, m = e.m, F0 = K.flow[0], SK = World.sunk, i, j, o, dx, dy, d, v;
    if (!a || !a.open) return pace(m, p, dt);
    for (i = SK.length - 1; i >= 0; i--) if (Game.time - SK[i].t0 > World.sinkT) SK.splice(i, 1);
    dx = a.x - p.x; dy = a.y - p.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
    m.fv = v = p.alive && !p.krGrab ? this.krPull(d) : 0;
    if (v > 0) {
      var s = Math.max(0, v - (m.pl || 0)) * dt;
      if (d - s > K.flow[1]) s = d - K.flow[1];
      p.x += dx / d * s; p.y += dy / d * s;
      if (v > K.hintV && !m.fh) { m.fh = 1; UI.toast(I18N.t('krFlow')); Snd.play('krWhirl'); }
      if (v > 70 && (m.fs = (m.fs || 0) - dt) <= 0) {
        m.fs = 0.07;
        FX.spray(p.x - dx / d * p.r, p.y - dy / d * p.r, Math.atan2(dy, dx), v > 300 ? 3 : 2, K.foam, 140 + v * 0.6);
      }
    }
    pace(m, p, dt);
    LS[0] = Game.enemies; LS[1] = Game.gems; LS[2] = Game.drops; LS[3] = Game.heals;
    for (j = 0; j < 4; j++) {
      for (i = 0; i < LS[j].length; i++) {
        o = LS[j][i];
        dx = a.x - o.x; dy = a.y - o.y; d = dx * dx + dy * dy;
        if (d <= F0 * F0) continue;
        if (!j && (o.dead || o.boss || o.zz || o.lk || o.air || o.def.kt)) continue;
        d = Math.sqrt(d); v = Math.min(K.flowE, this.krPull(d)) * dt / d;
        o.x += dx * v; o.y += dy * v;
      }
    }
  };

  K.lead = [0.4, 1.05]; K.leadF = 9;
  var PT = { x: 0, y: 0 }, PK = { x: 0, y: 0, best: null, list: [] };
  var ahead = function (m, k, o) { var p = Game.player; o.x = p.x + (m.vx || 0) * k; o.y = p.y + (m.vy || 0) * k; return o; };
  B.krLead = function (e, sec) { return ahead(e.m, U.rand(K.lead[0], K.lead[1]) * sec, PT); };
  B.krPick = function (e, sec) {
    var T = e.m.ts, k = U.rand(K.lead[0], K.lead[1]) * sec, i, j, q, bc = 1e9;
    PK.best = null;
    for (j = 0; j < 4 && !PK.best; j++, k = j < 3 ? k * 0.5 : 0) {
      ahead(e.m, k, PK); PK.list.length = 0;
      for (i = 0; i < T.length; i++) {
        q = this.krIdle(T[i]) ? this.krAim(e, T[i], PK.x, PK.y).cost : -1;
        if (q < 0) continue;
        PK.list.push(T[i]);
        if (q < bc) { bc = q; PK.best = T[i]; }
      }
    }
    return PK;
  };
  var pace = function (m, p, dt) {
    if (m.px !== undefined && dt > 0 && !p.krGrab && p.dashT <= 0) {
      var f = Math.min(1, dt * K.leadF), vx = (p.x - m.px) / dt, vy = (p.y - m.py) / dt;
      if (vx * vx + vy * vy < 8e5) { m.vx = (m.vx || 0) + (vx - (m.vx || 0)) * f; m.vy = (m.vy || 0) + (vy - (m.vy || 0)) * f; }
    }
    m.px = p.x; m.py = p.y;
  };

  var seen = function (x, y, r) { var p = Game.player, R = Game.viewRadius() + 160 + r; return U.dist2(x, y, p.x, p.y) < R * R; };
  var drown = function (L) {
    for (var i = 0; i < L.length; i++) {
      var w = L[i], x = w.x + w.w / 2, y = w.y + w.h / 2;
      if (!seen(x, y, 0)) continue;
      w.fall = 0; w.wet = 1;
      World.falling.push(w);
      FX.burst(x, y, 6, K.foam, 200, 0.8, 5);
    }
  };
  var foamAt = function (L) { for (var i = 0; i < L.length; i++) if (!L[i].dead && seen(L[i].x, L[i].y, 0)) FX.burst(L[i].x, L[i].y, 5, K.foam, 130, 0.6, 4); };
  var sink = function (s) { if (s.length && seen(s[0].x, s[0].y, s[0].r * 2)) World.sunk.push({ s: s, t0: Game.time }); };
  B.krUnder = function (c) {
    var i, q = c.camp;
    if (c.kr) return;
    c.kr = { walls: c.walls, crates: c.crates, isles: c.isles, camp: q, post: c.post };
    drown(c.walls); sink(c.isles);
    if (q && q.st === 1) {
      for (i = 0; i < q.list.length; i++) if (!q.list[i].dead) { q.list[i].dead = true; if (seen(q.list[i].x, q.list[i].y, 0)) FX.burst(q.list[i].x, q.list[i].y, 8, K.foam, 160, 0.6, 4); }
      q.list.length = 0; q.st = 0;
    }
    foamAt(c.crates);
    c.walls = []; c.crates = []; c.isles = []; c.camp = null; c.post = null;
  };
  B.krFlood = function (a) {
    var W = World, key, q, i, o;
    W.tide = { t0: Game.time, up: false, a: a };
    for (key in W.chunks) { q = key.split(':'); W.arenaStrip(W.chunks[key], +q[0], +q[1]); }
    for (i = 0; i < W.arenas.length; i++) {
      o = W.arenas[i];
      if (o === a || o.kr || U.dist(o.x, o.y, a.x, a.y) > a.Rx + o.Rx) continue;
      o.kr = { walls: o.walls, gate: o.gate, cover: o.cover, boxes: o.boxes, isles: o.isles, props: o.props };
      drown(o.walls); drown(o.gate); drown(o.cover); drown(o.boxes); sink(o.isles);
      o.walls = []; o.gate = []; o.cover = []; o.boxes = []; o.isles = []; o.props = [];
    }
  };
  var back = function (L) {
    var W = World, p = Game.player;
    return L.filter(function (w) {
      var x = w.x + w.w / 2, y = w.y + w.h / 2;
      delete w.fall; delete w.wet;
      if (W.inWalls([w], p.x, p.y, p.r + 10)) return false;
      for (var i = 0; i < Game.drops.length; i++) if (W.inWalls([w], Game.drops[i].x, Game.drops[i].y, 16)) return false;
      if (seen(x, y, 0)) { if (View3D.on) { w.kt = Game.time; W.rising.push(w); } FX.burst(x, y, 5, K.foam, 180, 0.7, 5); }
      return true;
    });
  };
  var dry = function (s) { for (var i = 0; i < s.length; i++) if (seen(s[0].x, s[0].y, s[0].r * 2)) s[i].kt = Game.time; return s; };
  B.krDry = function (a) {
    var W = World, p = Game.player, L = Game.enemies, i = W.arenas.indexOf(a), key, c, q, o, pt;
    a.st = 2;
    if (i >= 0) W.arenas.splice(i, 1);
    W.falling.length = 0; W.sunk.length = 0;
    W.tide = { t0: Game.time, up: true, a: a };
    W.gone.push({ x: a.x, y: a.y, R: SEA.gone });
    for (key in W.chunks) {
      c = W.chunks[key]; q = c.kr;
      if (!q) continue;
      c.kr = null; pt = key.split(':');
      if (!W.isGone(+pt[0], +pt[1])) { c.walls = back(q.walls); c.isles = dry(q.isles); c.camp = q.camp; c.post = q.post; }
      foamAt(q.crates);
      for (i = 0; i < c.crates.length; i++) q.crates.push(c.crates[i]);
      c.crates = q.crates;
    }
    for (i = 0; i < W.arenas.length; i++) {
      o = W.arenas[i]; q = o.kr;
      if (!q) continue;
      o.kr = null;
      if (o.st === 2 && U.dist(o.x, o.y, a.x, a.y) < SEA.gone) continue;
      o.walls = back(q.walls); o.gate = back(q.gate); o.cover = back(q.cover); o.boxes = back(q.boxes); o.isles = dry(q.isles); o.props = q.props;
    }
    W.refresh(p.x, p.y, Game.viewRadius() + 400);
    for (i = 0; i < L.length; i++) {
      o = L[i];
      if (o.dead || !o.def.sea || !W.land(o.x, o.y, o.r * 0.5)) continue;
      pt = this.waterNear(o.x, o.y, 900, o.r + 8, U.angleTo(o.x, o.y, p.x, p.y));
      if (pt) { o.x = pt.x; o.y = pt.y; }
    }
  };

  var h1 = function (n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  B.krFlow2d = function (ctx, a) {
    var G = Game, hw = G.w / 2 / G.scale + 40, hh = G.h / 2 / G.scale + 40, cx = G.cam.x, cy = G.cam.y, tm = G.time - a.t0, al = Math.min(1, tm / 1.2);
    var n = K.lane[0], f = K.lane[1], T0 = this.krT(660), T1 = this.krT(1700), i, c, g;
    if (!a.grd0) {
      a.grd0 = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, K.flow[0] + 60);
      a.grd0.addColorStop(0, 'rgba(4,20,28,' + K.dark * 0.6 + ')'); a.grd0.addColorStop(0.7, 'rgba(4,20,28,' + K.dark * 0.35 + ')'); a.grd0.addColorStop(1, 'rgba(4,20,28,0)');
    }
    ctx.save();
    ctx.globalAlpha = al; ctx.fillStyle = a.grd0;
    ctx.beginPath(); ctx.arc(a.x, a.y, K.flow[0] + 60, 0, Math.PI * 2); ctx.fill();
    if (U.dist(Math.abs(cx - a.x), Math.abs(cy - a.y), -hw, -hh) < K.flow[0]) return ctx.restore();
    if (!a.grd) {
      a.grd = ctx.createRadialGradient(a.x, a.y, K.flow[0], a.x, a.y, K.flow[1] + 60);
      a.grd.addColorStop(0, 'rgba(3,12,22,0)'); a.grd.addColorStop(0.45, 'rgba(3,12,22,.36)'); a.grd.addColorStop(1, 'rgba(3,12,22,.78)');
    }
    ctx.globalAlpha = al; ctx.fillStyle = a.grd;
    ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
    ctx.strokeStyle = K.foam; ctx.lineCap = 'round';
    for (i = 0; i < n; i++) {
      g = h1(i + 1) * 7;
      for (c = Math.ceil((T0 + tm) * f + g); c < (T1 + tm) * f + g; c++) {
        var r = h1(i * 3.7 + c * 11.3), th = (i + 0.5 + (r - 0.5) * 0.8) / n * 6.2832, ca = Math.cos(th), sa = Math.sin(th);
        var T = (c - g) / f - tm, r0 = this.krR(T), x = (r0 - K.flow[0]) / FW, vis = U.clamp((r0 - 670) / 90, 0, 1);
        if (h1(r * 91.7 + i) > 0.42 + 0.45 * x) continue;
        var r1 = this.krR(T + (0.3 + 0.3 * r) / f), rm = r0 + (r1 - r0) * 0.45, X = a.x + ca * r0, Y = a.y + sa * r0;
        if (X < cx - hw - (r1 - r0) || X > cx + hw + (r1 - r0) || Y < cy - hh - (r1 - r0) || Y > cy + hh + (r1 - r0)) continue;
        vis *= al * U.clamp(0.4 + 0.5 * x, 0.4, 0.9);
        ctx.lineWidth = 2 + 2.5 * U.clamp(x, 0, 1);
        ctx.globalAlpha = vis;
        ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(a.x + ca * rm, a.y + sa * rm); ctx.stroke();
        ctx.globalAlpha = vis * 0.4; ctx.lineWidth *= 0.7;
        ctx.beginPath(); ctx.moveTo(a.x + ca * rm, a.y + sa * rm); ctx.lineTo(a.x + ca * r1, a.y + sa * r1); ctx.stroke();
      }
    }
    ctx.restore();
  };

  B.krThick = function (f) { return K.w0 * (0.24 + 0.84 * Math.pow(1 - f, 0.9) + 0.46 * Math.exp(-f * f * 70)); };
})();
