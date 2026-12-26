var Score = {
  sets: {},
  WAIT: 9,
  REST: 4.6,
  GAP: 1.8,
  IN: 3,
  OUT: 5,
  HOLD: 2.5,
  force: '',

  inst: {
    st: { v: 0.68, send: 0.5, pan: 0, long: 1 },
    hn: { v: 0.88, send: 0.5, pan: 0.25, long: 1 },
    pn: { v: 0.64, send: 0.27, pan: -0.08, lp: [450, 2600], a: 0.014 },
    ce: { v: 0.78, send: 0.42, pan: 0.22, lp: [1800, 9000] },
    gl: { v: 0.7, send: 0.6, pan: -0.35 },
    mb: { v: 0.55, send: 0.4, pan: -0.25 },
    hp: { v: 0.62, send: 0.4, pan: -0.3, lp: [900, 5000] },
    ha: { v: 0.8, send: 0.42, pan: -0.28, lp: [1200, 5200], a: 0.004 },
    pz: { v: 0.95, send: 0.34, pan: 0.15, lp: [900, 4200] },
    sb: { v: 0.56, send: 0.3, pan: 0.4 },
    pb: { v: 0.6, send: 0.85, pan: 0.45, lp: [500, 2600] }
  },

  N: { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
  midi: function (s) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
    return this.N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
  },

  sec: function (mt, bars, rnd) {
    var F = this, S = {
      mt: mt, bars: bars, ev: [], slow: {}, rnd: rnd, v: 1,
      add: function (b, r, m, d, v, o) { S.ev.push({ b: b, r: r, m: m, d: d, v: v, o: o || S.none }); },
      none: {},
      pad: function (L, v, o) {
        var hold = {};
        L.forEach(function (c) {
          c[2].forEach(function (m, j) {
            var h = hold[j];
            if (h && h.m === m && Math.abs(h.b + h.d - c[0]) < 0.01 && h.d + c[1] <= (o.max || 8)) { h.d += c[1]; return; }
            hold[j] = { b: c[0], r: 'st', m: m, d: c[1], v: v, o: { a: o.a, e: o.e, p: (j - 1) * (o.w || 0.5) } };
            S.ev.push(hold[j]);
          });
        });
      },
      mel: function (r, bar, str, v, o) {
        o = o || {};
        var last = null;
        str.split('|').forEach(function (tk, i) {
          var b = 0;
          tk.trim().split(/\s+/).forEach(function (w) {
            var p = w.split(':'), d = +p[1];
            if (p[0] === '~') { if (last) last.d += d; }
            else if (p[0] !== '-') {
              var m = F.midi(p[0]) + (o.up || 0), ph = ((i % 8) + b / mt) / 8;
              var k = 0.84 + 0.16 * Math.sin(Math.PI * Math.min(1, ph * 1.15)) + (m - 72) * 0.006 + (b === 0 ? 0.04 : 0);
              if (o.nb && last && Math.abs(last.m - m) < 3) last.d = Math.min(last.d, (bar + i) * mt + b - last.b);
              S.add((bar + i) * mt + b, r, m, d + (o.leg || 0), v * k, o);
              last = S.ev[S.ev.length - 1];
            }
            b += d;
          });
          if (Math.abs(b - mt) > 0.01) throw new Error('score: bar ' + (bar + i) + ' = ' + b + ' (' + tk + ')');
        });
      }
    };
    return S;
  }

};

(function (F) {
  F.rng = function (seed) {
    var x = seed >>> 0;
    return function () { x = (Math.imul ? Math.imul(x, 1664525) : (x * 1664525) % 4294967296) + 1013904223 >>> 0; return x / 4294967296; };
  };

  F.want = function (S) {
    if (S.scWant) return S.scWant();
    if (F.guest && F.guest.busy()) return null;
    try {
      if (!S.musicOn || !Game.running || Game.over || Game.fit) return null;
      if (S.pc && S.pc.rep) return null;
      for (var id in F.sets) {
        var w = F.sets[id].want();
        if (!w) continue;
        if (F.force) { w = {}; w[F.force] = 1; }
        return { set: id, w: w };
      }
    } catch (e) {}
    return null;
  };

  F.fight = function (S) {
    if (S.scB || S.wantLayer() === 3) return true;
    try { return !S.scWant && !!window.Finale && Finale.stage === 'queen'; } catch (e) { return false; }
  };

  F.newRun = function (S) { if (S.sc) S.sc.fresh = true; if (F.guest) F.guest.fresh = true; };

  F.load = function (S, id, cb) {
    var c = S.ctx, set = F.sets[id], OA = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var fin = function (b) {
      if (S.scSet === id) { S.scBuf = b; if (b) S.scAt = F.fit(b); }
      if (cb) cb(b);
    };
    S.scSet = id;
    S.scBuf = null;
    S.scReq = 1;
    if (!window.fetch || !c || !window.Promise) return fin(null);
    fetch((S.scRoot || '') + set.url + '?v=' + ((window.CFG && CFG.version) || 0))
      .then(function (r) { if (!r.ok) throw new Error('score ' + r.status); return r.arrayBuffer(); })
      .then(function (a) {
        return new Promise(function (ok, no) {
          var d = c;
          try { if (OA) d = new OA(1, 1, 32000); } catch (e) {}
          var pr = d.decodeAudioData(a, ok, no);
          if (pr && pr.catch) pr.catch(function () {});
        });
      })
      .then(fin).catch(function () { fin(null); });
  };
  F.fit = function (b) {
    var x = b.getChannelData(0), sr = b.sampleRate, n = Math.min(x.length, Math.floor(sr * 0.5)), i, mx = 0;
    for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(x[i]));
    for (i = 0; i < n; i++) if (Math.abs(x[i]) > mx * 0.05) break;
    return Math.max(-0.06, Math.min(0.1, i / sr - F.fitAt));
  };
  F.fitAt = 0.107;

  F.hall = function (c) {
    var sr = c.sampleRate, n = Math.floor(sr * 2.4), buf = c.createBuffer(2, n, sr), r = F.rng(90125);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch), lp = 0, l2 = 0, hp = 0, pre = Math.floor(sr * (0.016 + ch * 0.003)), i, e = 0;
      for (i = pre; i < n; i++) {
        var t = (i - pre) / sr, k = 0.10 + 0.42 * Math.exp(-t * 2.6);
        if (sr > 50000) k *= 0.6;
        lp += ((r() * 2 - 1) - lp) * k;
        l2 += (lp - l2) * Math.min(1, k * 1.7);
        hp += (l2 - hp) * 0.012;
        d[i] = (l2 - hp) * Math.exp(-t * 2.9) * (1 - Math.exp(-t * 60)) * Math.min(1, (n - i) / (0.2 * sr));
        e += d[i] * d[i];
      }
      e = 1 / Math.sqrt(e);
      for (i = 0; i < n; i++) d[i] *= e;
    }
    return buf;
  };

  F.build = function (S) {
    var c = S.ctx, m = S.sc = { tr: [], on: null, cur: '', live: {}, at: {}, pass: {}, last: c.currentTime, fT: -99, fresh: true, r: F.rng(777) };
    m.bus = c.createGain();
    m.bus.connect(S.musGain);
    m.verb = c.createConvolver();
    m.verb.normalize = false;
    m.verb.buffer = F.hall(c);
    m.verb.connect(m.bus);
    return m;
  };

  F.turn = function (S, mood, d) {
    var m = S.sc, L = F.sets[S.scSet].lists[mood], k = m.at[mood];
    k = k === undefined ? Math.floor(m.R() * L.length) % L.length : (k + d + L.length) % L.length;
    m.at[mood] = k;
    if (m.pass[L[k]] === undefined) m.pass[L[k]] = 0; else if (d > 0) m.pass[L[k]]++;
    return (m.live[mood] = { id: L[k], i: 0, pass: m.pass[L[k]], last: false, tr: null });
  };

  F.open = function (S, mood, now, x, t0) {
    var c = S.ctx, m = S.sc, P = m.live[mood], set = F.sets[S.scSet];
    var tr = { id: P.id, T: set.tracks[P.id], set: set, buf: S.scBuf, at: S.scAt, mood: mood, solo: set.lists[mood].length < 2,
      x: x || 0, bus: {}, i: P.i, pass: P.pass, t0: t0 || now + 0.12, q: null, qi: 0 };
    tr.g = tr.T.vol || 1;
    m.bus.gain.setValueAtTime(set.vol, now);
    tr.dry = c.createGain(); tr.wet = c.createGain();
    tr.dry.gain.value = tr.wet.gain.value = tr.g * Math.sin(tr.x * Math.PI / 2);
    tr.dry.connect(m.bus);
    tr.wet.connect(m.verb);
    m.tr.push(tr);
    P.tr = tr;
    F.section(S, tr);
    return tr;
  };
  F.close = function (S, tr) {
    var m = S.sc, P = m.live[tr.mood];
    if (P && P.tr === tr) { P.i = tr.i; P.pass = tr.pass; P.last = !!tr.last; P.tr = null; }
    m.tr.splice(m.tr.indexOf(tr), 1);
    try { tr.dry.disconnect(); tr.wet.disconnect(); } catch (e) {}
  };
  F.drop = function (S, sec) { S.sc.tr.forEach(function (tr) { tr.drop = true; tr.fo = sec; }); S.sc.on = null; };

  F.bars = function (T, sec) {
    var at = [0], q = 60 / T.bpm;
    for (var i = 0; i < sec.bars; i++) at.push(at[i] + T.mt * q * (sec.slow[i] || 1));
    return at;
  };
  F.durs = function (T) {
    if (T.durs) return T.durs;
    var D = [0];
    T.form.forEach(function (name, i) {
      var sec = F.sec(T.mt, 0, F.rng(1));
      T.make(sec, name, 0);
      D.push(D[i] + F.bars(T, sec)[sec.bars]);
    });
    return (T.durs = D);
  };

  F.section = function (S, tr) {
    var T = tr.T, sec = F.sec(T.mt, 0, S.sc.r);
    T.make(sec, T.form[tr.i], tr.pass);
    var at = F.bars(T, sec), tm = function (b) {
      var k = Math.min(sec.bars - 1, Math.floor(b / T.mt + 1e-6)), f = b / T.mt - k;
      return at[k] + f * (at[k + 1] - at[k]);
    };
    tr.q = sec.ev.map(function (e) { return { t: tm(e.b), d: tm(e.b + e.d) - tm(e.b), r: e.r, m: e.m, v: e.v * sec.v, o: e.o }; });
    tr.q.sort(function (a, b) { return a.t - b.t; });
    tr.qi = 0;
    tr.b = at;
    tr.len = at[sec.bars];
    tr.off = F.durs(T)[tr.i];
    tr.i++;
    if (tr.i >= T.form.length) {
      if (tr.solo) { tr.i = T.from || 0; tr.pass++; } else tr.last = true;
    }
  };

  F.bus = function (S, tr, r, pan) {
    var key = r + Math.round(pan * 10), c = S.ctx, I = F.inst[r], M = tr.T && tr.T.mix;
    if (tr.bus[key]) return tr.bus[key];
    var g = c.createGain(), out = g, s = c.createGain();
    g.gain.value = I.v * (M && M[r] || 1);
    if (c.createStereoPanner) {
      out = c.createStereoPanner();
      out.pan.value = pan;
      g.connect(out);
    }
    out.connect(tr.dry);
    s.gain.value = I.send;
    out.connect(s);
    s.connect(tr.wet);
    return (tr.bus[key] = g);
  };

  F.note = function (S, tr, n, t) {
    var I = F.inst[n.r], o = n.o, r = S.sc.r;
    if (I.long && n.d > 3.4) {
      var h = n.d / 2, oo = {}, z;
      for (z in o) oo[z] = o[z];
      oo.a = Math.max(0.5, o.a || 0);
      F.note(S, tr, { r: n.r, m: n.m, v: n.v, d: h, o: o }, t);
      F.note(S, tr, { r: n.r, m: n.m, v: n.v, d: h, o: oo }, t + h - 0.12);
      return;
    }
    t += (r() - 0.5) * (I.long ? 0.02 : 0.014);
    var v = n.v * (0.95 + 0.1 * r());
    if (o.two) {
      F.voice(S, tr, n, t, v * 0.72, (o.p !== undefined ? o.p : I.pan) - 0.4, 0, -3);
      F.voice(S, tr, n, t + 0.012, v * 0.72, (o.p !== undefined ? o.p : I.pan) + 0.4, 1, 3);
    } else F.voice(S, tr, n, t, v, o.p !== undefined ? o.p : I.pan, 0, 0);
  };

  F.voice = function (S, tr, n, t, v, pan, alt, det) {
    var c = S.ctx, I = F.inst[n.r], R = I.as || n.r, L = tr.set.map[R], o = n.o, f = 440 * Math.pow(2, (n.m - 69) / 12), i, j = 0, d, best = 1e9;
    if (n.r === 'sb') { j = n.m % L.length; f = 0; } else {
      for (i = 0; i < L.length; i++) { d = Math.abs(Math.log(f / L[i][2])); if (d < best - 1e-4) { best = d; j = i; } }
      if (alt && L.length > 1) j = j + (L[j + 1] && (f >= L[j][2] || !j) ? 1 : -1);
    }
    var N = L[j], rate = (f ? f / N[2] : 1) * Math.pow(2, det / 1200), r = S.sc.r;
    var src = c.createBufferSource(), g = c.createGain(), out = src, lp = null;
    src.buffer = tr.buf;
    src.playbackRate.value = rate;
    var off = N[0] + tr.at, len = N[1];
    v *= N[3];
    if (I.long) {
      var sk = r() * 0.35;
      off += 0.05 + sk; len -= 0.1 + sk;
      var a = o.a || 0.2, e = o.e || 0.4, D = Math.min(n.d, len / rate - e * 1.3);
      a = Math.min(a, D * 0.45);
      g.gain.value = 0;
      g.gain.setValueAtTime(0, t);
      var w = Math.min(1, D / 2.2);
      g.gain.linearRampToValueAtTime(v * (1 - 0.28 * w), t + a);
      g.gain.linearRampToValueAtTime(v, t + a + (D - a) * 0.5);
      g.gain.linearRampToValueAtTime(v * (1 - 0.18 * w), t + D);
      g.gain.linearRampToValueAtTime(0, t + D + e);
      src.start(t, off, len);
      src.stop(t + D + e + 0.02);
    } else {
      var rel = R === 'pn' ? 0.28 : 0.4, end = Math.max(0.12, n.d), full = len / rate;
      if (I.a) { g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + I.a); } else g.gain.setValueAtTime(v, t);
      if (end < full - 0.05 && n.r !== 'sb') { g.gain.setValueAtTime(v, t + end); g.gain.setTargetAtTime(0, t + end, rel / 3); }
      if (I.lp) {
        lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 0.4;
        lp.frequency.value = I.lp[0] + I.lp[1] * Math.min(1, n.v);
        src.connect(lp);
        out = lp;
      }
      src.start(t, off, len);
      src.stop(t + Math.min(full, end + rel * 2.2));
    }
    out.connect(g);
    g.connect(F.bus(S, tr, n.r, Math.max(-0.8, Math.min(0.8, pan))));
    src.onended = function () { g.disconnect(); if (lp) lp.disconnect(); };
    if (S.scLog) S.scLog.push([t, n.r, n.m, n.d, v, tr.id]);
  };

  F.tick = function (S, now) {
    var W = F.want(S), m = S.sc, set, b;
    if (!W && !m) { S.scK = 0; return; }
    if (W && S.scSet !== W.set) {
      S.scSet = W.set; S.scBuf = null; S.scReq = 0;
      if (m) { F.drop(S, F.OUT); m.fresh = true; }
    }
    if (W && !S.scReq) for (b in W.w) if (F.sets[W.set].lists[b]) { F.load(S, W.set); break; }
    if (!m) {
      if (!S.scBuf) { S.scK = 0; return; }
      m = F.build(S);
    }
    var dt = Math.min(1, Math.max(0, now - m.last));
    m.last = now;
    if (W && m.fresh) {
      m.fresh = false;
      F.drop(S, 1.5);
      m.live = {}; m.at = {}; m.pass = {}; m.cur = ''; m.fT = -99;
      m.R = F.rng(S.scSeed || Date.now());
      m.R(); m.R();
    }
    var fight = F.fight(S), go = '', at = 0, was = m.on;
    set = F.sets[S.scSet];
    if (W) {
      var bw = -1, nb = '';
      for (b in W.w) if (W.w[b] > bw) { bw = W.w[b]; nb = b; }
      if (nb !== m.cur && (!m.cur || bw > (W.w[m.cur] || 0) + 0.12)) go = nb;
      if (was && !go) was.cut = 0;
      if (was && go && !fight && set.lists[go]) {
        if (was.t0 > now + 0.65) { at = was.t0; F.close(S, was); }
        else {
          if (!was.cut) was.cut = F.phrase(was, now);
          if (was.cut && now + 0.6 >= was.cut) { at = was.cut + F.REST; F.finish(S, was); } else go = '';
        }
      }
      if (go) { m.cur = go; m.enter = true; }
    }
    var P = null;
    if (W && S.scBuf && set.lists[m.cur]) {
      P = m.live[m.cur];
      if (!P || (P.last && !P.tr) || (m.enter && !(P.tr && P.tr.x > 0))) P = F.turn(S, m.cur, 1);
      m.enter = false;
    }
    if (fight) m.fT = now;
    if (fight && !m.fight && S.scK && m.on && S.pc) {
      var T = m.on.T;
      S.scK = 0;
      S.pc = S.makePiece({ tonic: T.tonic, minor: T.minor, tone: S.pc.tone, mot: S.pc.mot, prog: S.pc.prog, night: S.pc.night }, S.nightSt, { tonic: T.tonic, minor: T.minor });
      S.pieceStart(now + 0.1, false);
    }
    m.fight = fight;
    var on = !!P && now - m.fT > F.HOLD, alone = true, i;
    for (i = 0; i < m.tr.length; i++) if (m.tr[i].x > 0.05 && !(P && m.tr[i] === P.tr)) alone = false;
    if (on && !P.tr) F.open(S, m.cur, now, at ? 1 : 0, at);
    m.on = on ? P.tr : null;
    m.tr.slice().forEach(function (tr) {
      var to = on && !tr.drop && (tr === P.tr || tr.done) ? 1 : 0;
      var x = Math.max(0, Math.min(1, tr.x + (to ? dt / F.IN : -dt / (tr.fo || F.OUT))));
      if (x !== tr.x) {
        tr.x = x;
        if (tr.done) return;
        var y = tr.g * Math.sin(x * Math.PI / 2);
        [tr.dry.gain, tr.wet.gain].forEach(function (p) {
          p.cancelScheduledValues(now);
          p.setTargetAtTime(y, now, 0.12);
        });
      }
      if (tr.done) { if (now > tr.done || x <= 0) F.close(S, tr); return; }
      if (x <= 0 && !to) { if (!tr.end) tr.end = now + 1; else if (now > tr.end) { F.close(S, tr); return; } } else tr.end = 0;
      if (x > 0 || to) F.run(S, tr, now);
    });
    S.scK = on ? 1 : 0;
    if (!W && !m.tr.length) m.cur = '';
  };

  F.phrase = function (tr, now) {
    var e = tr.b.length - 1, n, k, x = 0;
    for (n = 4; n > 1 && (!x || x > now + F.WAIT); n -= 2) {
      for (x = 0, k = n; k < e + n && !x; k += n) if (tr.t0 + tr.b[Math.min(k, e)] > now + 0.7) x = tr.t0 + tr.b[Math.min(k, e)];
    }
    return x;
  };
  F.finish = function (S, tr) {
    var T = tr.T, M = tr.set.map, r = T.end || (M.ha ? 'ha' : M.hp ? 'hp' : 'pn'), t = tr.cut, P = S.sc.live[tr.mood];
    var m = 36 + (T.tonic + 4) % 12;
    [0, 7, 12, T.minor ? 15 : 16, 19, 24].forEach(function (d, i) { F.note(S, tr, { r: r, m: m + d, v: [0.5, 0.34, 0.36, 0.34, 0.3, 0.34][i], d: 3.4, o: {} }, t + i * 0.11); });
    [12, 19].forEach(function (d) { F.note(S, tr, { r: 'st', m: m + d, v: 0.24, d: 1.4, o: { a: 0.3, e: 1.4, two: 1 } }, t); });
    [tr.dry.gain, tr.wet.gain].forEach(function (p) { p.setTargetAtTime(0, t + 0.9, 0.5); });
    tr.done = t + 5;
    if (P && P.tr === tr) { P.tr = null; P.last = true; }
  };

  F.run = function (S, tr, now) {
    var m = S.sc, next = tr.q[tr.qi] ? tr.q[tr.qi].t : tr.len, z;
    if (tr.t0 + next < now - 0.3) { z = now + 0.1 - next - tr.t0; tr.t0 += z; if (tr.cut) tr.cut += z; }
    z = Math.min(now + 0.6, tr.cut ? tr.cut - 0.04 : 1e9);
    for (;;) {
      while (tr.qi < tr.q.length && tr.t0 + tr.q[tr.qi].t < z) {
        var n = tr.q[tr.qi++];
        F.note(S, tr, n, Math.max(now + 0.005, tr.t0 + n.t));
      }
      if (tr.qi < tr.q.length || tr.t0 + tr.len > now + 0.6) return;
      tr.t0 += tr.len;
      if (tr.last) {
        tr.done = tr.t0 + 5;
        if (tr === m.on) {
          F.turn(S, tr.mood, 1);
          m.on = F.open(S, tr.mood, now, 1, Math.max(tr.t0, now) + F.GAP);
          F.run(S, m.on, now);
        }
        return;
      }
      F.section(S, tr);
    }
  };

  F.now = function (S) {
    if (S.scB) return F.boss.now(S);
    if (F.guest && F.guest.busy()) return F.guest.now(S);
    var m = S.sc, tr = m && S.scK ? m.on : null;
    if (!tr) return null;
    var D = F.durs(tr.T), d = D[D.length - 1], t = tr.off + (S.musPaused ? S.musHoldT || 0 : S.ctx.currentTime) - tr.t0;
    return { id: tr.id, name: tr.T.name, t: Math.max(0, Math.min(d, t)), d: d };
  };
  F.skip = function (S, d) {
    if (S.scB) return false;
    if (F.guest && F.guest.busy()) return F.guest.skip(S, d);
    var N = F.now(S), m = S.sc, now;
    if (!N) return false;
    F.turn(S, m.cur, d < 0 && N.t > 6 ? 0 : d);
    F.drop(S, 1.2);
    now = S.ctx.currentTime;
    m.on = F.open(S, m.cur, now, 1, now + 0.8);
    return true;
  };
})(Score);
