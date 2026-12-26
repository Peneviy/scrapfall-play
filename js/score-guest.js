(function (F) {
  var G = F.guest = {
    id: 'dandelion', name: 'A DANDELION GROWS', seed: 20261226, url: 'js/snd/dandelion.mp3',
    len: 147.2, part: 32 * 60 / 112.5, tonic: 1,
    vol: 0.6,
    FIRST: 1 / 6, MID: 1 / 3, FROM: 300, TO: 1080,
    ROOM: 45,
    HOLD: 2.2,
    st: '',
    hand: false, src: null, g: null, buf: null, req: false, t0: 0, pos: 0, at: 0, fT: -99, was: false, fresh: false
  };

  G.busy = function () { return G.st === 'on' || G.st === 'hush'; };
  G.rec = function () { return { s: G.seed, n: 0, m: 0, v: 0, f: null }; };

  G.load = function (S) {
    if (G.buf || G.req || !window.fetch || !window.Promise || !S.ctx) return;
    var OA = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = S.ctx;
    G.req = true;
    fetch((S.scRoot || '') + G.url + '?v=' + ((window.CFG && CFG.version) || 0))
      .then(function (r) { if (!r.ok) throw new Error('guest ' + r.status); return r.arrayBuffer(); })
      .then(function (a) {
        return new Promise(function (ok, no) {
          var d = c;
          try { if (OA) d = new OA(2, 1, 24000); } catch (e) {}
          var pr = d.decodeAudioData(a, ok, no);
          if (pr && pr.catch) pr.catch(function () {});
        });
      })
      .then(function (b) { G.req = false; G.buf = b; }).catch(function () { G.req = false; G.end(); });
  };
  G.end = function () { G.st = ''; G.hand = false; G.buf = null; };

  G.start = function (S, t, pos, fade) {
    var c = S.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = G.buf;
    g.gain.value = 0;
    g.gain.setValueAtTime(fade ? 0 : G.vol, t);
    if (fade) g.gain.linearRampToValueAtTime(G.vol, t + fade);
    s.connect(g);
    g.connect(S.musGain);
    s.start(t, pos);
    G.src = s; G.g = g; G.t0 = t - pos; G.st = 'on';
  };
  G.cut = function (S, sec) {
    var s = G.src, g = G.g, now = S.ctx.currentTime;
    if (!s) return;
    G.pos = Math.max(0, now - G.t0);
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + sec);
    s.stop(now + sec + 0.05);
    s.onended = function () { g.disconnect(); };
    G.src = G.g = null;
  };
  G.stop = function (S, sec) { G.cut(S, sec === undefined ? 1.2 : sec); G.end(); };

  G.play = function (S) {
    G.cut(S, 0.8);
    G.st = 'first'; G.hand = true;
    if (S.sc) F.drop(S, 1.2);
    G.load(S);
    return true;
  };

  G.tick = function (S, now) {
    var run = false, room = 0, fight = F.fight(S), calm, r;
    try {
      run = Game.running && !Game.over && !Game.fit;
      room = run && Finale.stage === 'bosses' ? Game.nextBoss - Game.time : 0;
    } catch (e) {}
    if (fight) { G.fT = now; G.was = true; }
    calm = !fight && now - G.fT > G.HOLD;
    if (G.fresh && run) {
      G.fresh = false;
      if (!G.hand) {
        if (G.src) G.stop(S, 1.5); else G.end();
        G.was = false;
        r = F.rng(S.scSeed || Date.now()); r(); r();
        r = [r(), r()];
        G.st = r[0] < G.FIRST ? 'first' : r[0] < G.FIRST + G.MID ? 'mid' : '';
        G.at = G.FROM + (G.TO - G.FROM) * r[1];
      }
    }
    if (G.st === 'on') {
      if (now > G.t0 + G.len) { G.cut(S, 0.1); G.end(); }
      else if (!S.musicOn || (!run && !G.hand)) G.stop(S, 1.5);
      else if (fight) {
        G.cut(S, F.OUT);
        G.pos = Math.floor(G.pos / G.part + 0.55) * G.part;
        if (G.hand || G.pos > G.len - 30) G.end(); else G.st = 'held';
        if (S.pc && !S.scB) {
          S.pc = S.makePiece({ tonic: G.tonic, minor: false, tone: S.pc.tone, mot: S.pc.mot, prog: S.pc.prog, night: S.pc.night }, S.nightSt, { tonic: G.tonic, minor: false });
          S.pieceStart(now + 0.1, false);
        }
      }
    } else if (G.st && G.st !== 'hush' && S.musicOn) {
      if (G.hand) { if (G.buf && calm) G.start(S, now + 1, 0, 0); }
      else if (run && !(S.pc && S.pc.rep)) {
        if (G.st === 'first') {
          G.load(S);
          if (Game.time > 12) { G.st = 'mid'; }
          else if (G.buf && !fight) G.start(S, now + 2, 0, 0);
        } else {
          if (G.st === 'held' || Game.time > G.at) G.load(S);
          if (G.was && calm && G.buf) {
            if ((G.st === 'held' || Game.time > G.at) && room > G.ROOM) G.start(S, now + 1.5, G.st === 'held' ? G.pos : 0, G.st === 'held' ? 1.2 : 0);
          }
        }
      }
    }
    if (calm) G.was = false;
    return G.busy();
  };

  G.pause = function (S, on) {
    if (on && G.st === 'on') { G.cut(S, 0.12); G.st = 'hush'; }
    else if (!on && G.st === 'hush' && G.buf) G.start(S, S.ctx.currentTime + 0.05, G.pos, 0.3);
  };
  G.now = function (S) {
    var t = G.st === 'hush' ? G.pos : S.ctx.currentTime - G.t0;
    return { id: G.id, name: G.name, t: Math.max(0, Math.min(G.len, t)), d: G.len };
  };
  G.skip = function (S, d) {
    if (d < 0 && G.st === 'on' && S.ctx.currentTime - G.t0 > 6) { G.cut(S, 0.6); G.start(S, S.ctx.currentTime + 0.7, 0, 0); }
    else G.stop(S, 1.2);
    return true;
  };
})(Score);
