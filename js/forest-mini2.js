(function () {
  var F = Forest, X = F.V, TAU = Math.PI * 2, HALF = Math.PI / 2;

  F.K.carica = {
    c: '#ffb52e', ch: '#ff7a1e', first: 150, every: [130, 180], lost: 1500, spot: [400, 560],
    sit: 40, alt: 88, keep: 250, fast: [1.3, 3.4], turn: 1.5, rise: 0.9, cd: [1.1, 1.6], range: 560, open: 2.8, openK: 1.6, near: 0.4,
    sw: { n: 10, tell: 1, lock: 0.35, v: 820, w: 64, over: 270, len: [460, 760], k: 1, cap: 0.3 },
    ho: { n: 3, n2: 4, r: 64, fly: 0.85, life: 5, out: [120, 190], k: 0.35, cap: 0.12 },
    st: { tell: 0.95, n: 36, gaps: 3, gw: 0.36, v: 250, k: 0.4, again: 0.6 }, heal: 0.4
  };
  F.K.auger = {
    c: '#ffb01e', first: 150, every: [130, 180], lost: 1500, front: 0.55, arc: 0.75, keep: [210, 340], turn: 1.8, rise: 0.9, cd: [0.8, 1.2], range: 560, jam: 3, openK: 1.6,
    ram: { tell: 1.05, lock: 0.35, back: 95, v: 540, w: 92, over: 240, len: [420, 700], k: 1, cap: 0.3, pull: [270, 80, 0.6], push: [330, 0.3], rest: 0.8 },
    sn: { tell: 0.7, n: 5, da: 0.3, gap: 0.09, fly: 0.75, r: 54, k: 0.6, cap: 0.22, life: 6, dr: 40 }
  };
  F.foes.carica = { hp: 270, speed: 60, dmg: 26, r: 40, coins: 12, xp: 40, body: '#ffbe2e', trim: '#ffc23a', from: 1e9, w: 0, fo: 14, air: true, heavy: true, ranged: true, mb: 3,
    ru: 'Королева пчёл', en: 'Queen Bee', tr: 'Kraliçe Arı', de: 'Bienenkönigin', es: 'Abeja Reina', pt: 'Abelha-Rainha',
    moves: {
      swarm: { ru: 'РОЙ', en: 'SWARM', tr: 'ARI SÜRÜSÜ', de: 'SCHWARM', es: 'ENJAMBRE', pt: 'ENXAME' },
      honey: { ru: 'МЁД', en: 'HONEY', tr: 'BAL', de: 'HONIG', es: 'MIEL', pt: 'MEL' },
      sting: { ru: 'ЖАЛА', en: 'STINGERS', tr: 'İĞNELER', de: 'STACHELN', es: 'AGUIJONES', pt: 'FERRÕES' }
    } };
  F.foes.auger = { hp: 400, speed: 66, dmg: 30, r: 38, coins: 12, xp: 40, body: '#ffae22', trim: '#ffb01e', from: 1e9, w: 0, fo: 15, heavy: true, ranged: true, mb: 4, mo: 'mini2',
    ru: 'Шнек', en: 'Auger', tr: 'Kar Burgusu', de: 'Schneefräse', es: 'Quitanieves', pt: 'Limpa-Neve',
    moves: {
      ram: { ru: 'ТАРАН ШНЕКОМ', en: 'AUGER RAM', tr: 'BURGU HÜCUMU', de: 'FRÄSENRAMME', es: 'EMBESTIDA', pt: 'INVESTIDA' },
      snow: { ru: 'ЗАЛП СНЕГА', en: 'SNOW VOLLEY', tr: 'KAR YAYLIMI', de: 'SCHNEESALVE', es: 'SALVA DE NIEVE', pt: 'SALVA DE NEVE' }
    } };
  (function () {
    var W = {
      ru: { qnSit: 'СЕЛА: БЕЙ!', snHide: 'ЗА СТВОЛ ИЛИ СУГРОБ!', snJam: 'ШНЕК ЗАБИТ' }, en: { qnSit: 'LANDED: HIT HER!', snHide: 'BEHIND A TREE OR A DRIFT!', snJam: 'AUGER JAMMED' },
      tr: { qnSit: 'KONDU: VUR!', snHide: 'AĞACIN YA DA KARIN ARKASINA!', snJam: 'BURGU TIKANDI' }, de: { qnSit: 'GELANDET: FEUER!', snHide: 'HINTER BAUM ODER SCHNEE!', snJam: 'FRÄSE VERSTOPFT' },
      es: { qnSit: 'SE POSÓ: ¡ATACA!', snHide: '¡TRAS UN ÁRBOL O LA NIEVE!', snJam: 'ATASCADO' }, pt: { qnSit: 'POUSOU: ATAQUE!', snHide: 'ATRÁS DA ÁRVORE OU DA NEVE!', snJam: 'EMPERROU' }
    };
    for (var l in W) { if (!I18N[l]) continue; for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k]; }
  })();

  F.hny = []; F.clp = []; F.dr = []; F.jars = [];
  var old = {};
  ['mnClean', 'miniB', 'mnBorn', 'mnProvoke', 'mnTick', 'mnLeave', 'arStep', 'egStep', 'mnDown', 'mnDraw', 'mnDraw1', 'blt', 'honeyTake'].forEach(function (k) { old[k] = F[k]; });
  F.mnClean = function () {
    old.mnClean.call(this);
    this.qn = this.sn = this.qnB = null; this.qnT = this.snT = 0; this.hintQ = this.hintS = 0;
    this.hny.length = this.clp.length = this.dr.length = this.jars.length = 0;
    var S = this.mnS; S.qn = S.qnW = S.qnK = S.sn = S.snW = S.snK = S.swarm = S.swHit = S.honey = S.sting = S.sit = S.ram = S.ramHit = S.volley = S.snHit = S.jam = S.jamT = S.jar = 0;
    if (this.more) this.more.mini2 = { hit: function (e, k, x, y) { return F.snHit(e, k, x, y); } };
  };
  F.mnClean();
  F.mnBio = function () {
    var w = this.biomeW() || {}, b = 'mix', m = w.mix || 0, i;
    for (i = 0; i < 4; i++) if (w[this.BIO[i]] > m) { m = w[this.BIO[i]]; b = this.BIO[i]; }
    return b;
  };
  F.mnOwn = ['autumn', 'summer', 'spring', 'winter'];
  F.mnHold = function (i) {
    var b = this.mnBio(), L = [this.eg, this.ar, this.qn, this.sn], j;
    if (b === 'mix' ? i > 1 : this.mnOwn[i] !== b) return true;
    for (j = 0; j < 4; j++) if (j !== i && L[j] && !L[j].dead && !L[j].calm) return true;
    return false;
  };
  F.miniB = function () {
    var best = old.miniB.call(this), p = Game.player, i, e;
    for (i = 0; i < 2; i++) {
      e = i ? this.sn : this.qn;
      if (!e || e.dead || e.calm || e.fly.s === 9) continue;
      if (!best || U.dist2(e.x, e.y, p.x, p.y) < U.dist2(best.x, best.y, p.x, p.y)) best = e;
    }
    return best;
  };
  F.mnBorn = function (e) {
    var q = e.type === 'carica', K, i, n;
    if (!q && e.type !== 'auger') return old.mnBorn.call(this, e);
    e.mini = true; e.calm = true; e.cur = null;
    var f = e.fly = { s: 0, t: 0, cd: 0, a: 0, h: 0, z: 0, mk: null, L: 0, m: U.chance(0.5) ? 1 : -1, n: 0, u: 0, len: 0, hit: false, go: 0, tx: e.x, ty: e.y, hv: null, fl: 1, b: null, P: null, i: 0, d: 1, sp: 0, ch: 1.6, up: 0, g0: 0, r2: 0 };
    if (!q) { this.sn = e; this.mnS.sn++; return; }
    e.air = 1; this.qn = e; this.mnS.qn++; K = this.K.carica; n = K.sw.n; f.z = K.alt; f.b = [];
    for (i = 0; i < n; i++) f.b.push({ x: e.x, y: e.y, z: K.alt, a: 0, ph: i / n * TAU, inn: false });
  };
  F.mnProvoke = function (e) {
    var q = e.type === 'carica', f = e.fly, K = q ? this.K.carica : this.K.auger;
    if (!q && e.type !== 'auger') return old.mnProvoke.call(this, e);
    if (f.s !== 0) return;
    e.calm = false; e.aggro = true;
    f.s = 1; f.t = K.rise; f.go = 0; f.n = 0; f.fl = 1;
    this.mnS[q ? 'qnW' : 'snW']++;
    Enemies.firstSeen(e.type);
    FX.ring(e.x, e.y, e.r, e.r + 110, K.c, 0.5, 5); Snd.play(q ? 'aggro' : 'horn');
  };
  F.honeyTake = function (p, o) {
    var h = this.honey; old.honeyTake.call(this, p, o);
    if (!h && this.honey && this.qn && this.qn.calm && this.qn.fly.hv === o) Enemies.provoke(this.qn);
  };

  F.mnTick = function (dt) {
    old.mnTick.call(this, dt);
    var p = Game.player, L = Game.enemies, i, e, K, T;
    if (!p) return;
    if (this.hny.length) this.hnStep(dt);
    if (this.clp.length || this.dr.length) this.drStep(dt);
    if (this.jars.length) this.jarStep(dt, p);
    if (this.qnB) { this.qnB.t += dt; for (i = 0; i < this.qnB.b.length; i++) { e = this.qnB.b[i]; e.x += Math.cos(e.a) * 260 * dt; e.y += Math.sin(e.a) * 260 * dt; e.z += 40 * dt; } if (this.qnB.t > 1.6) this.qnB = null; }
    var st = Finale.stage, busy = !!World.shut || !!Game.activeBoss() || !(st === 'bosses' || st === 'endless');
    for (i = 0; i < 2; i++) {
      e = i ? this.sn : this.qn; K = i ? this.K.auger : this.K.carica; T = i ? 'snT' : 'qnT';
      if (e) {
        if (!e.dead && L.indexOf(e) >= 0) {
          var d2 = U.dist2(e.x, e.y, p.x, p.y), vr = Game.viewRadius() + 160;
          if (busy && e.fly.s !== 9) this.mnLeave(e);
          if (d2 > K.lost * K.lost || (e.fly.s === 9 && d2 > vr * vr)) e.dead = true;
          else { if (!i) this.qnBees(e, e.fly, dt); continue; }
        }
        if (i) this.sn = null; else this.qn = null;
        if (e.fly.mk) { e.fly.mk.t = 0; e.fly.mk = null; }
        this[T] = U.rand(K.every[0], K.every[1]);
        continue;
      }
      if (busy || !p.alive || Game.fit || Game.time < K.first || Game.spawnT > 1e8) continue;
      if ((this[T] -= dt) > 0 || this.belt(p.x, p.y) < 1 || this.mnHold(i + 2)) continue;
      if (!(i ? this.snGo() : this.qnGo())) this[T] = 4;
    }
  };
  F.mnLeave = function (e) {
    if (e.type !== 'carica' && e.type !== 'auger') return old.mnLeave.call(this, e);
    var f = e.fly;
    if (f.mk) { f.mk.t = 0; f.mk = null; }
    if (e.type === 'carica') e.air = 1;
    e.calm = false; e.openT = 0; e.openK = 1; f.fl = 1; f.up = 0; f.s = 9;
  };
  F.mnYard = function (x, y) {
    var b = World.block, A = this.around(Math.floor(x / b), Math.floor(y / b)), B = [], i;
    for (i = 0; i < A.length; i++) B = B.concat(this.basesOf(A[i]));
    return this.inBase(B, x, y, 60);
  };
  F.arStep = function (e, dt, d, sp) { return e.type === 'carica' ? this.qnStep(e, dt, d, sp) : old.arStep.call(this, e, dt, d, sp); };
  F.egStep = function (e, dt, d, sp) { return e.type === 'carica' ? this.qnStep(e, dt, d, sp) : (e.type === 'auger' ? this.snStep(e, dt, d, sp) : old.egStep.call(this, e, dt, d, sp)); };
  var cap = function (e, k, c) { var p = Game.player; p.hurt(Math.min(e.dmg * k, p.st.maxHp * c)); };

  F.qnGo = function () {
    var K = this.K.carica, H = this.K.bees, p = Game.player, R = Enemies.ringMin() + 80, hv = null, bd = 1e18, i, o, d, x, y, a;
    for (i = 0; i < this.hvL.length; i++) { o = this.hvL[i]; d = U.dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; hv = o; } }
    if (hv) { x = hv.x; y = hv.y + H.hy - 14; }
    else {
      for (i = 0; i < 24; i++) {
        a = this.hd + U.rand(-1, 1) * (0.3 + i * 0.11); d = U.rand(K.spot[0], K.spot[1]); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d;
        if (this.mnFree(x, y, 62, null, false) && !this.mnYard(x, y)) break;
      }
      if (i === 24) return false;
    }
    a = Math.atan2(y - p.y, x - p.x); d = U.dist(x, y, p.x, p.y);
    var e = Enemies.put('carica', d > R ? x : p.x + Math.cos(a) * R, d > R ? y : p.y + Math.sin(a) * R);
    if (!e) return false;
    var f = e.fly; f.tx = x; f.ty = y; f.hv = hv; f.sz = K.sit + (hv ? 41 : 0); f.go = d > R ? 0 : 1; f.h = e.ang = a + Math.PI;
    if (!f.go) { f.z = f.sz; f.fl = 0; }
    return true;
  };
  F.qnStep = function (e, dt, d, sp) {
    var K = this.K.carica, f = e.fly, p = this.see(), to = Math.atan2(p.y - e.y, p.x - e.x), k = Math.min(1, dt * 5), dx, dy, L, v, A;
    e.hop = 1; e.lift = 0; e.vx = e.vy = 0; f.t -= dt; f.cd -= dt;
    if (d < Game.viewRadius() * 0.8) Enemies.firstSeen('carica');
    if (f.s === 0 || f.s === 5) { dx = f.tx - e.x; dy = f.ty - e.y; L = Math.sqrt(dx * dx + dy * dy) || 1; }
    if (f.s === 0) {
      if (f.go) {
        v = Math.min(sp * 4.4, L * 2.6 + 30); e.vx = dx / L * v; e.vy = dy / L * v; f.h = U.turn(f.h, Math.atan2(dy, dx), 4 * dt);
        if (L < 10) f.go = 0; else if (L < 130) f.z += (f.sz - f.z) * k * 0.5;
      } else { f.z += (f.sz - f.z) * k; f.fl = Math.max(0, f.fl - dt * 1.6); f.h = U.turn(f.h, f.hv ? HALF : to, 0.6 * dt); }
      e.ang = f.h; return;
    }
    if (f.s === 9) { f.h = U.turn(f.h, to + Math.PI, 5 * dt); e.ang = f.h; e.vx = Math.cos(f.h) * sp * 5; e.vy = Math.sin(f.h) * sp * 5; f.z += (K.alt * 1.5 - f.z) * k * 0.4; return; }
    if (f.s === 5) {
      f.z += (K.sit - f.z) * k * 1.4; v = Math.min(320, L * 5); e.vx = dx / L * v; e.vy = dy / L * v;
      if (e.air && f.z < K.sit + 7 && L < 14) {
        e.air = 0; e.openT = K.open; e.openK = K.openK; this.mnS.sit++;
        FX.ring(e.x, e.y, 20, 110, '#ffd27d', 0.5, 5); FX.burst(e.x, e.y, 12, '#d8b25a', 160, 0.5, 4); Snd.play('open');
        if (this.hintQ < 2) { this.hintQ++; FX.text(e.x, e.y - 74, I18N.t('qnSit'), '#ffd27d', 20); }
      }
      if (!e.air) { f.fl = Math.max(0.12, f.fl - dt * 3); if ((e.openT -= dt) <= 0) { e.openT = 0; e.openK = 1; e.air = 1; f.s = 1; f.t = 0.5; f.fl = 1; for (v = 0; v < f.b.length; v++) f.b[v].inn = false; Snd.play('swarm'); } }
      return;
    }
    f.fl = 1; f.z += (K.alt - f.z) * k * 0.7;
    if (f.s === 1) { f.h = U.turn(f.h, to, 4 * dt); e.ang = f.h; if (f.t <= 0) { f.s = 2; f.cd = 0.35; } return; }
    if (f.s === 3) {
      if (f.t > K.sw.lock) f.L = U.turn(f.L, Math.atan2(p.y + this.vy * 0.25 - e.y, p.x + this.vx * 0.25 - e.x), 5 * dt);
      else if (!f.lock) { f.lock = true; Snd.play('lockDone'); }
      f.h = U.turn(f.h, f.L, 6 * dt); e.ang = f.h;
      if (f.mk) { f.mk.x = e.x; f.mk.y = e.y; f.mk.a = f.L; }
      if (f.t <= 0) { f.s = 4; f.u = 50; f.hit = false; f.mk = null; f.x0 = e.x; f.y0 = e.y; Snd.play('leap'); }
      return;
    }
    if (f.s === 4) {
      var u0 = f.u - 100, c = Math.cos(f.L), s = Math.sin(f.L), hw = K.sw.w / 2 + Game.player.r * 0.45; A = Game.player;
      f.u += K.sw.v * dt;
      if (!f.hit && A.alive && this.segD2(A.x, A.y, f.x0 + c * Math.max(0, u0), f.y0 + s * Math.max(0, u0), f.x0 + c * f.u, f.y0 + s * f.u) < hw * hw) {
        f.hit = true; this.mnS.swHit++; FX.burst(A.x, A.y, 14, K.c, 260, 0.45, 4); FX.shake(5); Snd.play('slash'); cap(e, K.sw.k, K.sw.cap);
      }
      if (f.u >= f.len) { L = this.mnSpot(e.x + (p.x - e.x) * K.near, e.y + (p.y - e.y) * K.near, 46);
        f.tx = L.x; f.ty = L.y; f.s = 5; }
      return;
    }
    if (f.s === 7) {
      f.h = U.turn(f.h, to, 1.5 * dt); e.ang = f.h;
      if (f.t > 0) return;
      this.qnSting(e, f); f.g0 += Math.PI / K.st.gaps;
      if (f.r2-- > 0) f.t = K.st.again; else { f.s = 2; f.cd = U.rand(K.cd[0], K.cd[1]); }
      return;
    }
    if (f.s === 6 && f.t <= 0) f.s = 2;
    A = this.mnEye((e.x - p.x) / d, (e.y - p.y) / d) * K.keep; v = U.clamp((d - A) / A, -0.9, 1);
    f.a = U.turn(f.a, to + Math.PI + f.m * (HALF + v * 1.3), K.turn * dt); f.h = U.turn(f.h, to, 3 * dt); e.ang = f.h;
    v = sp * U.lerp(K.fast[0], K.fast[1], Math.max(0, v)) * (f.s === 6 ? 0.4 : 1);
    this.mnWalk(e, Math.cos(f.a) * v, Math.sin(f.a) * v, 36);
    if (f.s !== 2 || f.cd > 0 || !Game.player.alive || d > K.range) return;
    var h2 = e.hp < e.maxHp * 0.5; k = f.n++ % 3;
    if (!k) {
      f.s = 3; f.t = K.sw.tell; f.lock = false; f.L = to; f.len = U.clamp(d + K.sw.over, K.sw.len[0], K.sw.len[1]); this.mnS.swarm++;
      f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: to, len: f.len, w: K.sw.w, t: K.sw.tell, c: K.ch, o: e }); Snd.play('hiveTell'); this.moveTag(e, 'swarm');
    } else if (k === 1) { this.qnHoney(e, h2 ? K.ho.n2 : K.ho.n); f.s = 6; f.t = 0.7; f.cd = U.rand(K.cd[0], K.cd[1]) + 0.7; this.moveTag(e, 'honey'); }
    else { f.s = 7; f.t = K.st.tell; f.g0 = to + (U.chance(0.5) ? 1 : -1) * U.rand(0.3, 0.75); f.r2 = h2 ? 1 : 0; Snd.play('tell'); this.moveTag(e, 'sting'); }
  };
  F.qnHoney = function (e, n) {
    var K = this.K.carica.ho, p = this.see(), a0 = Math.random() * TAU, cx = p.x + this.vx * K.fly * 0.9, cy = p.y + this.vy * K.fly * 0.9, i, a, r, o;
    for (i = 0; i < n; i++) {
      a = a0 + i / (n - 1) * TAU; r = i ? U.rand(K.out[0], K.out[1]) : 0;
      o = { x0: e.x, y0: e.y, z0: e.fly.z, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, s: 0, t: -i * 0.07, r: K.r, e: e, ph: Math.random() * 6 };
      this.hny.push(o); Bosses.mark({ k: 'disc', x: o.x, y: o.y, r: K.r, t: K.fly + i * 0.07, c: this.K.carica.c, o: e });
    }
    this.mnS.honey++; Snd.play('oilThrow');
  };
  F.hnStep = function (dt) {
    var K = this.K.carica.ho, L = this.hny, p = Game.player, i, o, d2;
    for (i = L.length - 1; i >= 0; i--) {
      o = L[i]; o.t += dt; d2 = U.dist2(p.x, p.y, o.x, o.y);
      if (o.s === 0) {
        if (o.t < K.fly) continue;
        o.s = 1; o.t = 0; FX.burst(o.x, o.y, 10, this.K.carica.c, 170, 0.5, 5); Snd.play('oilSplat');
        if (p.alive && d2 < o.r * o.r) cap(o.e, K.k, K.cap);
      } else {
        if (o.t > K.life + 0.5) { L.splice(i, 1); continue; }
        if (o.t < K.life && p.alive && p.dashT <= 0 && d2 < o.r * o.r) p.slowT = Math.max(p.slowT, 0.12);
      }
    }
  };
  F.qnGap = function (f, a) { var K = this.K.carica.st, i; for (i = 0; i < K.gaps; i++) if (Math.abs(this.tpWrap(a - f.g0 - i * TAU / K.gaps)) < K.gw) return true; return false; };
  F.qnSting = function (e, f) {
    var K = this.K.carica, S = K.st, i, a;
    for (i = 0; i < S.n; i++) { a = f.g0 + i / S.n * TAU; if (!this.qnGap(f, a)) Game.spawnEnemyBullet(e.x + Math.cos(a) * 44, e.y + Math.sin(a) * 44, a, S.v, e.dmg * S.k, K.ch, { r: 7, life: 2.4, spear: true, pw: true }); }
    this.mnS.sting++; FX.ring(e.x, e.y, 30, 130, K.ch, 0.35, 6); Snd.play('spit');
  };
  F.qnBees = function (e, f, dt) {
    var K = this.K.carica, B = f.b, n = B.length, c = Math.cos(f.L), s = Math.sin(f.L), i, b, x, y, z, q, k, dx, dy, L;
    for (i = 0; i < n; i++) {
      b = B[i]; b.ph += dt * (f.s === 0 && !f.go ? 1.3 : 2.8); k = 1 - Math.exp(-dt * 6);
      if (f.s === 3 || f.s === 4) {
        q = Math.ceil(i / 2); x = (f.s === 4 ? f.u : 74) - q * 17; y = (i % 2 ? 1 : -1) * q * 8.5; z = 34 + (i % 3) * 5; if (f.s === 4) k = 1 - Math.exp(-dt * 26);
        L = f.s === 4 ? f : e; dx = (f.s === 4 ? f.x0 : e.x) + c * x - s * y; dy = (f.s === 4 ? f.y0 : e.y) + s * x + c * y;
      } else if (f.s === 5) {
        dx = e.x - b.x; dy = e.y - b.y; L = Math.sqrt(dx * dx + dy * dy) || 1; q = Math.min(L, Math.max(300, L / 0.9) * dt); z = K.sit + 10;
        if (L < 16 && !e.air) b.inn = true;
        dx = b.x + dx / L * q; dy = b.y + dy / L * q; k = 1;
      } else { q = 56 + 14 * Math.sin(b.ph * 0.7 + i); dx = e.x + Math.cos(b.ph) * q; dy = e.y + Math.sin(b.ph) * q; z = f.z + 8 + 18 * Math.sin(b.ph * 1.7 + i * 2); }
      x = b.x; y = b.y; b.x += (dx - x) * k; b.y += (dy - y) * k; b.z += (z - b.z) * Math.min(1, dt * 5);
      if (f.s === 3 || f.s === 4) b.a = U.turn(b.a, f.L, 14 * dt); else if (Math.abs(b.x - x) + Math.abs(b.y - y) > 0.3) b.a = U.turn(b.a, Math.atan2(b.y - y, b.x - x), 10 * dt);
    }
  };
  F.jarStep = function (dt, p) {
    var J = this.jars, i, o, n;
    for (i = J.length - 1; i >= 0; i--) {
      o = J[i]; if ((o.t += dt) > 60) { J.splice(i, 1); continue; }
      if (o.t < 0.6 || !p.alive || p.hp >= p.st.maxHp - 1 || U.dist2(p.x, p.y, o.x, o.y) > (p.r + 24) * (p.r + 24)) continue;
      J.splice(i, 1); this.mnS.jar++; n = p.st.maxHp * this.K.carica.heal; p.heal(n);
      FX.text(p.x, p.y - 32, I18N.t('beeHoney') + ' +' + Math.round(n * p.healK), this.K.carica.c, 19); FX.ring(o.x, o.y, 8, 80, this.K.carica.c, 0.5, 5); Snd.play('coin');
    }
  };

  F.snGo = function () {
    var p = Game.player, b = World.block, A = this.around(Math.floor(p.x / b), Math.floor(p.y / b)), R = Enemies.ringMin() + 80, best = null, bs = 1e9, i, j, k, q, m, d, P, o, a, e, f;
    for (i = 0; i < A.length; i++) for (j = 0; j < A[i].paths.length; j++) for (P = A[i].paths[j], k = 0; k < P.length; k++) {
      d = U.dist(P[k].x, P[k].y, p.x, p.y);
      if (d < R || d > R + 420 || this.bioAt(P[k].x, P[k].y, this.bioT).winter < 0.4) continue;
      for (a = -1; a <= 1; a += 2) {
        for (m = 1e9, q = 1; q < 12 && (o = P[k + q * a]); q++) m = Math.min(m, U.dist(o.x, o.y, p.x, p.y));
        m = Math.abs(m - 150) + Math.random() * 60 + (d - R) * 0.1;
        if (m < bs) { bs = m; best = { P: P, i: k, d: a }; }
      }
    }
    if (best && bs < 420) { o = best.P[best.i]; e = Enemies.put('auger', o.x, o.y); if (!e) return false; f = e.fly; f.P = best.P; f.d = best.d; f.i = best.i + best.d; o = f.P[f.i] || p; f.a = Math.atan2(o.y - e.y, o.x - e.x); }
    else {
      a = this.hd + U.rand(-0.6, 0.6); m = (U.chance(0.5) ? 1 : -1) * U.rand(190, 270);
      e = Enemies.put('auger', p.x + Math.cos(a) * R - Math.sin(a) * m, p.y + Math.sin(a) * R + Math.cos(a) * m); if (!e) return false; f = e.fly; f.a = a + Math.PI;
    }
    e.ang = f.a; f.m = f.d;
    return true;
  };
  F.snStep = function (e, dt, d, sp) {
    var K = this.K.auger, R = K.ram, f = e.fly, p = this.see(), to = Math.atan2(p.y - e.y, p.x - e.x), a, v, o, k, w = f.s === 3 || f.s === 4 ? 26 : (f.s === 5 ? 0 : 9);
    e.hop = 1; e.lift = 0; e.vx = e.vy = 0; f.t -= dt; f.cd -= dt;
    f.sp += (w - f.sp) * Math.min(1, dt * (f.s === 5 ? 12 : 4)); f.spin = (f.spin || 0) + f.sp * dt;
    k = f.s === 7 ? this.tpWrap(to - f.a) : 1.6 * f.m; f.ch += this.tpWrap(k - f.ch) * Math.min(1, dt * 7); f.up += ((f.s === 7 ? 1 : 0) - f.up) * Math.min(1, dt * 8);
    if (e.openT > 0 && (e.openT -= dt) <= 0) e.openK = 1;
    if (d < Game.viewRadius() * 0.8) Enemies.firstSeen('auger');
    e.ang = f.a;
    if (f.s === 0) {
      o = f.P && f.P[f.i];
      if (o) {
        if (U.dist2(o.x, o.y, e.x, e.y) < 3600) { f.i += f.d; k = f.P[f.i]; if (!k || this.bioAt(k.x, k.y, this.bioT).winter < 0.3) { f.d = -f.d; f.i += f.d * 2; } }
        f.a = U.turn(f.a, Math.atan2(o.y - e.y, o.x - e.x), 1.2 * dt);
      }
      this.mnWalk(e, Math.cos(f.a) * sp, Math.sin(f.a) * sp, e.r); return;
    }
    if (f.s === 9) { f.a = U.turn(f.a, to + Math.PI, 2.2 * dt); this.mnWalk(e, Math.cos(f.a) * sp * 2.6, Math.sin(f.a) * sp * 2.6, e.r + 4); return; }
    if (f.s === 1) { f.a = U.turn(f.a, to, 2.4 * dt); if (f.t <= 0) { f.s = 2; f.cd = 0.2; } return; }
    if (f.s === 5 || f.s === 6) { if (f.t <= 0) { f.s = 2; f.cd = U.rand(K.cd[0], K.cd[1]); f.m = -f.m; } return; }
    if (f.s === 3) {
      if (f.t > R.lock) { f.a = U.turn(f.a, Math.atan2(p.y + this.vy * 0.2 - e.y, p.x + this.vx * 0.2 - e.x), 3.6 * dt); this.mnWalk(e, -Math.cos(f.a) * R.back, -Math.sin(f.a) * R.back, e.r + 2); }
      else { if (!f.lock) { f.lock = true; Snd.play('lockDone'); } this.snPull(e, f, dt); }
      this.snWay(e, f);
      if (f.mk) { f.mk.x = e.x; f.mk.y = e.y; f.mk.a = f.a; f.mk.len = Math.max(60, Math.min(f.len, f.k + 30)); }
      if (f.t <= 0) { f.s = 4; f.u = 0; f.hit = false; f.mk = null; Snd.play('jet'); }
      return;
    }
    if (f.s === 4) {
      v = R.v * Math.min(1, 0.35 + f.u / 90); f.u += v * dt; k = Game.player;
      e.vx = Math.cos(f.a) * v; e.vy = Math.sin(f.a) * v; this.snPull(e, f, dt);
      if (Math.random() < 0.5) FX.spray(e.x + Math.cos(f.a) * 40, e.y + Math.sin(f.a) * 40, f.a + f.m * 1.4 + U.rand(-0.4, 0.4), 2, '#f4faff', 320);
      if (!f.hit && k.alive) {
        var ux = k.x - e.x, uy = k.y - e.y, al = ux * Math.cos(f.a) + uy * Math.sin(f.a), la = Math.abs(uy * Math.cos(f.a) - ux * Math.sin(f.a));
        if (al > -30 && al < e.r + 34 && la < R.w / 2 + k.r * 0.4) { f.hit = true; this.mnS.ramHit++; if (!(k.inv > 0) && k.dashT <= 0) Enemies.shove(f.a + (uy * Math.cos(f.a) - ux * Math.sin(f.a) >= 0 ? 0.9 : -0.9), R.push[0], R.push[1]); FX.shake(8); Snd.play('ram'); cap(e, R.k, R.cap); }
      }
      this.snWay(e, f);
      if (f.k < 12 && f.u > 30) return this.snJam(e, f);
      if (f.u > f.len) { f.s = 6; f.t = R.rest; }
      return;
    }
    if (f.s === 7) { if (f.t <= 0) { this.snFire(e); f.s = 6; f.t = 0.75; } return; }
    a = to + (d > K.keep[1] ? 0 : f.m * (d < K.keep[0] ? 1.9 : 1.2)); f.a = U.turn(f.a, a, K.turn * dt); v = sp * (d > K.range ? 3 : (d > K.keep[1] ? 1.9 : 1.15));
    this.mnWalk(e, Math.cos(f.a) * v, Math.sin(f.a) * v, e.r + 4);
    if (f.cd > 0 || !Game.player.alive || d > K.range) return;
    if (f.n++ % 3 === 0) { f.s = 7; f.t = K.sn.tell; this.mnS.volley++; this.snAim(e, f, d, to); Snd.play('frostTell'); this.moveTag(e, 'snow'); return; }
    f.s = 3; f.t = R.tell; f.lock = false; f.len = U.clamp(d + R.over, R.len[0], R.len[1]); f.k = f.len; this.mnS.ram++;
    f.mk = Bosses.mark({ k: 'line', x: e.x, y: e.y, a: f.a, len: f.len, w: R.w, t: R.tell, c: K.c, o: e }); Snd.play('rushTell'); this.moveTag(e, 'ram');
    if (this.hintS < 2) { this.hintS++; FX.text(p.x, p.y - 58, I18N.t('snHide'), '#b8ffc4', 20); }
  };
  F.snWay = function (e, f) {
    var c = Math.cos(f.a), s = Math.sin(f.a), n = e.r + 22, L = Math.max(60, f.len - f.u), i, q, k = L, w = null, D = this.dr;
    for (i = -1; i <= 1; i++) {
      var x = e.x - s * i * 26, y = e.y + c * i * 26; q = this.mnRay(x, y, x + c * (L + n), y + s * (L + n)) * (L + n) - n;
      if (q < k && this.mnW) { k = q; w = this.mnW; }
    }
    for (i = 0; i < D.length; i++) {
      var dx = D[i].x - e.x, dy = D[i].y - e.y; q = dx * c + dy * s;
      if (q > 0 && Math.abs(dy * c - dx * s) < D[i].r + 22 && q - n - D[i].r * 0.5 < k) { k = q - n - D[i].r * 0.5; w = D[i]; }
    }
    f.k = Math.max(0, k); f.w = w;
  };
  F.snPull = function (e, f, dt) {
    var P = this.K.auger.ram.pull, p = Game.player, dx = e.x - p.x, dy = e.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (!p.alive || p.dashT > 0 || p.hook || f.hit || d > P[0] || d < 60 || Math.abs(this.tpWrap(Math.atan2(-dy, -dx) - f.a)) > P[2]) return;
    p.x += dx / d * P[1] * dt; p.y += dy / d * P[1] * dt; World.resolve(p);
  };
  F.snJam = function (e, f) {
    var K = this.K.auger, w = f.w, nx = e.x + Math.cos(f.a) * (e.r + 24), ny = e.y + Math.sin(f.a) * (e.r + 24), dr = w && this.dr.indexOf(w) >= 0;
    e.vx = e.vy = 0; f.s = 5; f.t = K.jam; f.mk = null; e.openT = K.jam; e.openK = K.openK; this.mnS.jam++; if (!dr) this.mnS.jamT++; if (dr) w.t = Math.max(w.t, w.T - 0.3);
    FX.burst(nx, ny, 26, dr ? '#f4faff' : '#c98d4e', 300, 0.7, 6); FX.burst(nx, ny, 10, '#ffd27d', 260, 0.5, 4); FX.ring(e.x, e.y, e.r, e.r + 90, '#ffd27d', 0.5, 5); FX.shake(8);
    FX.text(e.x, e.y - 66, I18N.t('snJam'), '#ffd27d', 20); Snd.play(dr ? 'rockLand' : 'crack');
  };
  F.snAim = function (e, f, d, to) {
    var K = this.K.auger.sn, p = this.see(), x = p.x + this.vx * 0.5, y = p.y + this.vy * 0.5, a = Math.atan2(y - e.y, x - e.x), r = Math.max(150, U.dist(x, y, e.x, e.y)), i, k, o;
    f.q = [];
    for (i = 0; i < K.n; i++) {
      k = i - (K.n - 1) / 2; o = { x: e.x + Math.cos(a + k * K.da) * r, y: e.y + Math.sin(a + k * K.da) * r, w: Math.abs(k) * K.gap };
      f.q.push(o); Bosses.mark({ k: 'disc', x: o.x, y: o.y, r: K.r, t: K.tell + K.fly + o.w, c: '#8fd8ff', o: e });
    }
  };
  F.snFire = function (e) {
    var f = e.fly, a = f.a + f.ch, i, o; if (!f.q) return;
    for (i = 0; i < f.q.length; i++) { o = f.q[i]; this.clp.push({ x0: e.x + Math.cos(f.a) * 26 + Math.cos(a) * 20, y0: e.y + Math.sin(f.a) * 26 + Math.sin(a) * 20, x: o.x, y: o.y, t: -o.w, e: e }); }
    f.q = null; FX.spray(e.x, e.y, a, 12, '#f4faff', 340); FX.shake(3); Snd.play('rockThrow');
  };
  F.drStep = function (dt) {
    var K = this.K.auger.sn, C = this.clp, D = this.dr, E = Game.ebullets, p = Game.player, i, j, o;
    for (i = C.length - 1; i >= 0; i--) {
      o = C[i]; if ((o.t += dt) < K.fly) continue;
      C.splice(i, 1); FX.burst(o.x, o.y, 14, '#f4faff', 210, 0.5, 6); FX.ring(o.x, o.y, 10, K.r, '#cfeeff', 0.35, 5); if (i === 0) Snd.play('rockLand');
      if (p.alive && U.dist2(p.x, p.y, o.x, o.y) < (K.r + p.r * 0.3) * (K.r + p.r * 0.3) && !(o.e.hitT > Game.time)) { o.e.hitT = Game.time + 0.6; this.mnS.snHit++; cap(o.e, K.k, K.cap); }
      if (!o.e.dead && this.mnFree(o.x, o.y, 22, null, true)) D.push({ x: o.x, y: o.y, r: K.dr, t: 0, T: K.life, h: 0, a: Math.random() * 6.28 });
    }
    for (i = D.length - 1; i >= 0; i--) {
      o = D[i]; o.h = Math.max(0, o.h - dt * 5); if ((o.t += dt) >= o.T) { D.splice(i, 1); continue; }
      for (j = 0; j < E.length; j++) if (E[j].life > 0 && U.dist2(E[j].x, E[j].y, o.x, o.y) < o.r * o.r * 0.8) { E[j].life = 0; o.h = 1; FX.burst(E[j].x, E[j].y, 4, '#f4faff', 120, 0.35, 4); }
    }
  };
  F.blt = function (b, ox, oy) {
    for (var i = 0, D = this.dr; i < D.length; i++) if (D[i].t < D[i].T - 0.2 && U.dist2(b.x, b.y, D[i].x, D[i].y) < D[i].r * D[i].r * 0.8 && U.dist2(ox, oy, D[i].x, D[i].y) >= D[i].r * D[i].r * 0.8) { D[i].h = 1; FX.burst(b.x, b.y, 4, '#f4faff', 120, 0.35, 4); return true; }
    return old.blt.call(this, b, ox, oy);
  };
  F.snHit = function (e, k, x, y) {
    if (e.openT > 0 || Math.abs(this.tpWrap(Math.atan2(y - e.y, x - e.x) - e.fly.a)) > this.K.auger.arc) return k;
    if (Math.random() < 0.25) FX.spray(e.x + Math.cos(e.fly.a) * 46, e.y + Math.sin(e.fly.a) * 46, Math.atan2(y - e.y, x - e.x), 2, '#ffd9a0', 170);
    return k * this.K.auger.front;
  };

  F.mnDown = function (e) {
    var q = e.type === 'carica', f = e.fly, K = q ? this.K.carica : this.K.auger, i, o;
    if (!q && e.type !== 'auger') return old.mnDown.call(this, e);
    if (f.mk) { f.mk.t = 0; f.mk = null; }
    this.mnS[q ? 'qnK' : 'snK']++;
    FX.blast(e.x, e.y, 110, '#ffb35c'); FX.burst(e.x, e.y, 30, q ? K.c : '#ffae22', 300, 0.8, 5); FX.burst(e.x, e.y, 18, q ? '#2a2420' : '#f4faff', 240, 0.7, 5); FX.ring(e.x, e.y, 20, 210, K.c, 0.6, 7); FX.shake(10); Snd.play('boom');
    this.mnChest(e.x, e.y, 1);
    if (!q) return;
    for (i = 0; i < f.b.length; i++) f.b[i].a = i / f.b.length * TAU;
    this.qnB = { b: f.b, t: 0 };
    for (i = 0; i < this.hny.length; i++) if (this.hny[i].s) this.hny[i].t = Math.max(this.hny[i].t, this.K.carica.ho.life);
    o = this.mnSpot(e.x + 58, e.y + 12, 18); this.jars.push({ x: o.x, y: o.y, t: 0 });
  };

  var geo = function (L, two) {
    var P = [], C = [], i, j, g = new THREE.BufferGeometry();
    for (i = 0; i < L.length; i++) {
      var q = L[i], c = Models.color(q[3]);
      for (j = 0; j < (two ? 6 : 3); j++) { var v = q[j < 3 ? j : 5 - j]; P.push(v[0], v[1], v[2]); C.push(c.r, c.g, c.b); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.computeVertexNormals();
    return g;
  };
  X.qnBody = function () {
    var M = Models, B = M.B, C = M.C, S = M.S, K = M.K, am = '#ffbe2e', dk = '#2a2420', D = '#3a342c', ol = '#6a7458', cr = '#f3e7c8', gd = '#ffd24a', self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i, s, rr = [0.5, 0.8, 0.96, 1, 0.92, 0.74, 0.5, 0.2], n = 7, l = 0.33;
      for (i = 0; i < n; i++) {
        var x = -0.42 - (i + 0.5) * l, y = -0.02 - i * i * 0.022;
        a(new THREE.CylinderGeometry(rr[i], rr[i + 1], l, 12, 1, i > 0 && i < n - 1), i % 2 ? dk : am, x, y, 0, 0, 0, 0.09 * i * 0.6 - HALF);
        if (i % 2 === 0 && i < 5) for (s = -1; s <= 1; s++) a.g(C(0.13, 0.13, 0.05, 6), '#ffb52e', x, y + (rr[i] + rr[i + 1]) * 0.5 * Math.cos(s * 0.62), (rr[i] + rr[i + 1]) * 0.5 * Math.sin(s * 0.62), s * 0.62, 0, 0);
      }
      a(K(0.17, 0.75, 6), '#4a433c', -3.05, -1.02, 0, 0, 0, HALF + 0.42); a.g(S(0.07, 5, 3), '#ff6a1e', -3.36, -1.17, 0);
      a(S(0.74, 10, 7), ol, 0.12, 0.06, 0); a(C(0.44, 0.52, 0.16, 6), gd, 0.1, 0.72, 0); a.g(C(0.26, 0.26, 0.05, 6), '#ff9a1e', 0.1, 0.82, 0);
      for (i = 0; i < 9; i++) { s = i / 9 * TAU; a(B(0.36, 0.3, 0.34), i % 2 ? cr : '#e2cf9c', 0.7, 0.08 + 0.56 * Math.cos(s), 0.56 * Math.sin(s), s, 0, 0.25); }
      a(S(0.52, 9, 6), D, 1.16, 0.1, 0); a(B(0.3, 0.2, 0.5), am, 1.56, 0.12, 0);
      for (s = -1; s <= 1; s += 2) {
        a.g(S(0.3, 8, 6), '#7dffe8', 1.36, 0.24, s * 0.36); a(M.T(0.29, 0.05, 4, 10), dk, 1.38, 0.24, s * 0.38, 0, s * -0.6 + HALF, 0);
        a(K(0.1, 0.46, 5), '#ffe2a0', 1.78, -0.16, s * 0.18, 0, s * 0.3, -HALF - 0.2);
        for (i = 0; i < 3; i++) { var x0 = 0.5 - i * 0.42, x1 = x0 + 0.34 - i * 0.34, x2 = x1 + 0.12 - i * 0.12; a.seg(0.1, 0.08, 5, dk, x0, -0.4, s * 0.42, x1, -0.5, s * 1.12); a(S(0.12, 5, 4), am, x1, -0.5, s * 1.12); a.seg(0.08, 0.04, 5, D, x1, -0.5, s * 1.12, x2, -1.33, s * 1.3); }
      }
      a(C(0.42, 0.38, 0.2, 12), gd, 1.06, 0.6, 0); a(C(0.36, 0.36, 0.06, 10), dk, 1.06, 0.7, 0);
      for (i = 0; i < 7; i++) { s = i / 7 * TAU; var cx = Math.cos(s), cz = Math.sin(s), h = i % 2 ? 1.12 : 1.36; a.seg(0.085, 0.03, 5, gd, 1.06 + cx * 0.36, 0.62, cz * 0.36, 1.06 + cx * 0.58, h, cz * 0.58); a.g(S(0.085, 6, 4), i % 2 ? '#7dffe8' : '#fff0a0', 1.06 + cx * 0.6, h + 0.04, cz * 0.6); }
    });
  };
  X.shBody = function () {
    var M = Models, B = M.B, C = M.C, ye = '#ffb01e', or = '#ff7a1e', dk = '#2b2d30', gr = '#59646e', wh = '#f3f1ea', self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i, s;
      for (s = -1; s <= 1; s += 2) {
        a(B(2.5, 0.34, 0.46), dk, -0.35, 0.34, s * 0.86); a(B(2.0, 0.16, 0.44), dk, -0.35, 0.08, s * 0.86); a(B(2.1, 0.12, 0.48), '#3f444a', -0.35, 0.56, s * 0.86);
        for (i = 0; i < 5; i++) a(C(0.17, 0.17, 0.08, 8), i % 2 ? gr : '#aeb8bf', -1.2 + i * 0.44, 0.28, s * 1.11, HALF, 0, 0);
        for (i = 0; i < 9; i++) a(B(0.1, 0.06, 0.52), '#8a949c', -1.5 + i * 0.29, 0.64, s * 0.86);
        a(B(2.2, 0.1, 0.62), ye, -0.35, 0.74, s * 0.84);
        a(B(0.86, 1.2, 0.1), ye, 1.66, 0.72, s * 1.24); for (i = 0; i < 3; i++) a(B(0.13, 1.0, 0.03), dk, 1.42 + i * 0.25, 0.74, s * 1.3, 0, 0, 0.45);
        a.g(B(0.08, 0.2, 0.26), '#fffbe0', 1.2, 1.52, s * 0.78); a(B(0.2, 0.3, 0.36), gr, 1.1, 1.52, s * 0.78);
      }
      a(B(2.3, 0.56, 1.26), ye, -0.35, 0.98, 0); a(B(1.0, 0.5, 1.16), or, -1.0, 1.42, 0); a(B(0.06, 0.34, 0.9), dk, -1.52, 1.42, 0);
      for (i = 0; i < 4; i++) a(B(0.8, 0.05, 0.1), dk, -1.0, 1.69, -0.42 + i * 0.28);
      a.seg(0.09, 0.09, 6, gr, -1.25, 1.6, 0.42, -1.25, 2.15, 0.42);
      a(B(0.86, 0.82, 1.04), ye, 0.12, 1.62, 0); a.g(B(0.05, 0.42, 0.86), '#9fe8ff', 0.57, 1.72, 0); a.g(B(0.56, 0.38, 0.05), '#9fe8ff', 0.12, 1.72, 0.54); a.g(B(0.56, 0.38, 0.05), '#9fe8ff', 0.12, 1.72, -0.54);
      a(B(1.0, 0.12, 1.18), wh, 0.12, 2.08, 0); a(C(0.15, 0.17, 0.1, 8), dk, -0.12, 2.18, 0.3); a.g(C(0.12, 0.13, 0.2, 8), '#ff8a1e', -0.12, 2.3, 0.3);
      a(B(0.1, 1.2, 2.44), or, 1.24, 0.72, 0); a(B(0.62, 0.1, 2.58), ye, 1.5, 1.34, 0, 0, 0, -0.1); a(B(0.24, 0.08, 2.5), gr, 2.02, 0.1, 0);
      for (i = 0; i < 8; i++) a(M.K(0.09, 0.3, 4), wh, 2.2, 0.12, -1.06 + i * 0.303, 0, 0, -HALF);
      a(C(0.24, 0.28, 0.3, 9), gr, 0.94, 1.42, 0);
    });
  };
  X.shAug = function () {
    var L = [], N = 20, s, i, k, R = [[0.13, 0.42, '#c9d2d8'], [0.42, 0.62, '#ff5a1e']], M = Models, self = this;
    for (s = -1; s <= 1; s += 2) for (i = 0; i < N; i++) for (k = 0; k < 2; k++) {
      var t0 = i / N * 1.75 * TAU, t1 = (i + 1) / N * 1.75 * TAU, z0 = s * (1.16 - i / N * 1.1), z1 = s * (1.16 - (i + 1) / N * 1.1), q = R[k];
      var p = function (r, t, z) { return [Math.cos(t) * r, Math.sin(t) * r, z]; };
      L.push([p(q[0], t0, z0), p(q[1], t0, z0), p(q[1], t1, z1), q[2]], [p(q[0], t0, z0), p(q[1], t1, z1), p(q[0], t1, z1), q[2]]);
    }
    var g = geo(L, true);
    return { blade: g, core: M.build(function (raw) { var a = self.kit(raw), j; a(M.C(0.15, 0.15, 2.4, 7), '#59646e', 0, 0, 0, HALF, 0, 0); for (j = 0; j < 4; j++) a(M.B(0.92, 0.12, 0.16), '#ffd24a', 0, 0, 0, 0, 0, j * HALF / 2); }).geo };
  };
  X.shTube = function () {
    var M = Models, C = M.C, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw);
      a(C(0.21, 0.25, 0.8, 9), '#ff7a1e', 0, 0.4, 0); a(C(0.27, 0.27, 0.12, 9), '#2b2d30', 0, 0.1, 0); a(C(0.24, 0.24, 0.1, 9), '#f3f1ea', 0, 0.62, 0);
      a.seg(0.22, 0.2, 9, '#ff7a1e', -0.03, 0.74, 0, 0.3, 1.06, 0); a.seg(0.2, 0.25, 9, '#ffb01e', 0.26, 1.03, 0, 0.72, 1.14, 0); a.seg(0.2, 0.2, 9, '#2b2d30', 0.7, 1.135, 0, 0.74, 1.145, 0);
    });
  };
  X.driftG2 = function () {
    var R = [0, 0.28, 0.56, 0.84, 1.12], H = [0.66, 0.6, 0.4, 0.14, 0], n = 14, L = [], i, j, C = ['#ffffff', '#f3f9ff', '#d5e8fb', '#b4d2ef'];
    var p = function (k, q) { var a = q / n * TAU, b = k ? 1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5) : 1; return [Math.cos(a) * R[k] * b, H[k] * (1 + (k ? 0.12 * Math.sin(a * 2 + k) : 0)), Math.sin(a) * R[k] * b]; };
    for (i = 0; i < 4; i++) for (j = 0; j < n; j++) { L.push([p(i, j), p(i + 1, j + 1), p(i + 1, j), C[i]]); if (i) L.push([p(i, j), p(i, j + 1), p(i + 1, j + 1), C[i]]); }
    return geo(L);
  };
  var bat0 = X.batches, sync0 = X.sync;
  X.batches = function (V, add) {
    bat0.call(this, V, add);
    var B = View3D.Batch, P = this.m2b = {}, g = this.shAug();
    var pair = function (k, m, n, sh) { P[k] = add(new B(m.geo, V.matLit, n, true)); P[k].mesh.castShadow = !!sh; P[k].mesh.renderOrder = 2; if (m.glow) add(new B(m.glow, V.matGlow, n, false, P[k])).mesh.renderOrder = 2; };
    pair('qn', this.qnBody(), 1, 1); pair('sh', this.shBody(), 1, 1); pair('aug', { geo: g.blade }, 1, 1); pair('core', { geo: g.core }, 1); pair('tube', this.shTube(), 1, 1);
    pair('drift', { geo: this.driftG2() }, 24, 1); P.drift.mesh.receiveShadow = true;
    pair('clod', { geo: geo((function () { var o = new THREE.IcosahedronGeometry(1, 0).attributes.position, L = [], i; for (i = 0; i < o.count; i += 3) L.push([[o.getX(i), o.getY(i), o.getZ(i)], [o.getX(i + 1), o.getY(i + 1), o.getZ(i + 1)], [o.getX(i + 2), o.getY(i + 2), o.getZ(i + 2)], i % 2 ? '#ffffff' : '#dcecfb']); return L; })()) }, 70);
  };
  X.sync = function (V, cx, cy) {
    sync0.call(this, V, cx, cy);
    if (this.m2b && (F.qn || F.sn || F.qnB || F.hny.length || F.clp.length || F.dr.length || F.jars.length)) this.mn2Sync(V);
  };
  X.bee2 = function (b, s, k) { var P = this.hvb; P.bee.put(b.x, b.z, b.y, b.a, s, s, s); P.wing.put(b.x, b.z + 2.6 * s, b.y, b.a, s, s * (0.25 + 0.95 * Math.abs(Math.sin(Game.time * 38 + b.ph * 3))) * k, s); };
  X.mn2Sync = function (V) {
    var P = this.m2b, t = Game.time, i, q, o, k, z, x, y, W = V.markCol('#ffffff'), am = V.markCol(F.K.carica.c), KH = F.K.carica.ho, KS = F.K.auger.sn;
    for (i = 0; i < F.hny.length; i++) {
      o = F.hny[i];
      if (o.s === 0) { if (o.t < 0) continue; k = o.t / KH.fly; x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k); z = U.lerp(o.z0, 8, k) + Math.sin(k * Math.PI) * 80; q = P.clod.putR(x, z, y, t * 7, i, 0, 13); P.clod.tint(q, am, 1.25); V.halo(x, z, y, 30, am, 0.8); continue; }
      k = Math.min(1, o.t * 5) * U.clamp((KH.life + 0.5 - o.t) / 0.6, 0, 1); z = o.r * (0.7 + 0.3 * k);
      q = V.shadows.put(o.x, 0.9, o.y, 0, z * 1.12, 1, z * 1.12); V.shadows.disc(q, V.markCol('#5a2c08'), 0, 0.22, 1, 0.8 * k);
      q = V.shadows.put(o.x, 1.2, o.y, 0, z, 1, z); V.shadows.disc(q, V.markCol('#f08a10'), 0, 0.2, 1, 0.92 * k);
      q = V.shadows.put(o.x - z * 0.08, 1.5, o.y - z * 0.1, 0, z * 0.7, 1, z * 0.7); V.shadows.disc(q, V.markCol('#ffc23a'), 0, 0.6, 1, 0.9 * k);
      for (x = 0; x < 3; x++) { y = (t * 0.5 + x / 3 + o.ph) % 1; q = V.rings.put(o.x + Math.cos(o.ph + x * 2.1) * z * 0.5, 1.8, o.y + Math.sin(o.ph + x * 2.1) * z * 0.5, 0, 4 + 8 * y, 1, 4 + 8 * y); V.rings.disc(q, V.markCol('#fff0b0'), 0.25, 0, 0, (1 - y) * k); }
    }
    for (i = 0; i < F.clp.length; i++) { o = F.clp[i]; if (o.t < 0) continue; k = o.t / KS.fly; q = P.clod.putR(U.lerp(o.x0, o.x, k), 90 * (1 - k) + 14 + Math.sin(k * Math.PI) * 110, U.lerp(o.y0, o.y, k), t * 6 + i, i, t * 4, 19); P.clod.tint(q, W, 1.05); }
    for (i = 0; i < F.dr.length; i++) { o = F.dr[i]; k = Math.min(1, o.t * 6) * U.clamp((o.T - o.t) / 0.5, 0, 1); q = P.drift.put(o.x, 0.4, o.y, o.a, o.r * (1.05 + 0.1 * (1 - k)), o.r * 0.95 * k, o.r * (1.05 + 0.1 * (1 - k))); P.drift.tint(q, W, 1 + o.h * 0.5); q = V.shadows.put(o.x + 5, 0.7, o.y + 6, 0, o.r * 1.3, 1, o.r * 1.3); V.shadows.disc(q, null, 0, 0.9, 1, 0.3 * k); }
    for (i = 0; i < F.jars.length; i++) { o = F.jars[i]; this.hvb.jar.put(o.x, Math.max(0, 40 * (1 - o.t * 3)), o.y, 0, 1, 1, 1); V.halo(o.x, 15, o.y, 24 + 3 * Math.sin(t * 3), am, 0.5); q = V.rings.put(o.x, 1.6, o.y, 0, 26, 1, 26); V.rings.disc(q, V.markCol(CFG.col.heal), 0.12, 0, 0, 0.75); }
    if (F.qnB) for (i = 0; i < F.qnB.b.length; i++) this.bee2(F.qnB.b[i], 1.9, 1);
    if (F.qn && !F.qn.dead) this.qnDraw(V, P, F.qn, t);
    if (F.sn && !F.sn.dead) this.snDraw(V, P, F.sn, t);
  };
  X.gold2 = function (V, e, R, t) {
    var g = V.markCol('#ffd27d'), q = V.rings.put(e.x, 2, e.y, 0, R + 3, 1, R + 3); V.rings.disc(q, V.markCol('#3a2408'), 0.17, 0, 0, 0.6);
    V.glows.disc(V.glows.put(e.x, 2, e.y, 0, R * 1.25, 1, R * 1.25), g, 0, 1.2, 1, 0.6 + 0.15 * Math.sin(t * 10));
    q = V.rings.put(e.x, 2.4, e.y, 0, R, 1, R); V.rings.disc(q, g, 0.1, 0, 0.12, 0.85 + 0.15 * Math.sin(t * 10));
  };
  X.qnDraw = function (V, P, e, t) {
    var f = e.fly, K = F.K.carica, ms = e.r * 0.78, W = V.markCol('#ffffff'), am = V.markCol(K.c), a = f.h, ca = Math.cos(a), sa = Math.sin(a), sit = 1 - U.clamp((f.z - (f.sz && f.s === 0 ? f.sz : K.sit)) / 40, 0, 1), h = f.z + Math.sin(t * 2.6) * 4 * (1 - sit) + (sit ? Math.sin(t * 1.7) * 0.8 : 0), fl = e.flash > 0 ? 1.7 : 1, q, i, s, z;
    var st = f.s === 7 ? U.clamp(1 - f.t / K.st.tell, 0, 1) : 0, pit = f.s === 3 ? -0.3 * U.clamp(1 - f.t / K.sw.tell, 0, 1) * 1.6 : (f.s === 7 ? 0.42 * st : (sit ? 0 : -0.06)), jx = st > 0.5 ? Math.sin(t * 60) * 1.4 : 0;
    q = P.qn.putR(e.x + jx, h, e.y, Math.sin(t * 1.9) * 0.05 * (1 - sit), -a, pit, ms); P.qn.tint(q, W, fl);
    z = f.fl > 0.2 ? 0.2 + 1.0 * Math.abs(Math.sin(t * 34)) * f.fl : 0.12; s = ms * 0.2;
    this.hvb.wing.put(e.x - ca * 2 + jx, h + ms * 0.62, e.y - sa * 2, a, s, s * z, s * (f.fl > 0.2 ? 1 : 0.72));
    q = V.shadows.put(e.x + 8 * (1 - sit), 0.6, e.y + 10 * (1 - sit), a, ms * 2.5, 1, ms * 1.5); V.shadows.disc(q, null, 0, 1, 1, 0.34 + 0.2 * sit);
    V.halo(e.x + ca * 1.06 * ms, h + 1.1 * ms, e.y + sa * 1.06 * ms, ms * (e.calm ? 0.5 : 0.7), V.markCol('#ffd24a'), e.calm ? 0.2 : 0.34 + 0.12 * Math.sin(t * 9));
    if (e.openT > 0) { this.gold2(V, e, ms * 2.5, t); V.halo(e.x, h, e.y, ms * (1.8 + 0.2 * Math.sin(t * 12)), V.markCol('#ffd27d'), 0.32); }
    for (i = 0; i < f.b.length; i++) if (!f.b[i].inn) { this.bee2(f.b[i], 1.9, 1); if (f.s === 3 || f.s === 4) V.halo(f.b[i].x, f.b[i].z, f.b[i].y, 20, V.markCol(K.ch), 0.6); }
    if (f.s === 4) { var c = Math.cos(f.L), sn = Math.sin(f.L), u = Math.max(0, f.u - 190); q = V.lines.line(f.x0 + c * u, f.y0 + sn * u, f.x0 + c * f.u, f.y0 + sn * f.u, K.sw.w * 1.1, 2); V.lines.strip(q, am, f.u - u, -70, 2, 0.8); }
    if (f.s !== 7) return;
    var S = K.st, n = 48, R = 74 + 46 * st, ga = TAU / S.gaps, G = V.markCol('#8dffa6'), rd = V.markCol(K.ch), dk = V.markCol('#1a1420'), j;
    for (i = 0; i < n; i++) { z = f.g0 + i / n * TAU; if (F.qnGap(f, z)) continue; var c0 = Math.cos(z - 0.072), s0 = Math.sin(z - 0.072), c1 = Math.cos(z + 0.072), s1 = Math.sin(z + 0.072); q = V.lines.line(e.x + c0 * R, e.y + s0 * R, e.x + c1 * R, e.y + s1 * R, 26, 1.6); V.lines.strip(q, dk, R * 0.145, 0, 2, 0.6); q = V.lines.line(e.x + c0 * R, e.y + s0 * R, e.x + c1 * R, e.y + s1 * R, 12, 2.2); V.lines.strip(q, rd, R * 0.145, 0, 2, 0.5 + 0.5 * st); if (i % 2) { q = V.lines.line(e.x + c0 * (R + 10), e.y + s0 * (R + 10), e.x + c0 * (R + 34 + 60 * st), e.y + s0 * (R + 34 + 60 * st), 5, 2); V.lines.strip(q, rd, 24 + 60 * st, -40, 2, 0.8); } }
    for (i = 0; i < S.gaps; i++) for (j = 0; j < 2; j++) {
      z = f.g0 + i * ga; var r = R + 14 + j * 30 + 8 * Math.sin(t * 8), ux = Math.cos(z), uy = Math.sin(z);
      for (s = -1; s <= 1; s += 2) { q = V.lines.line(e.x + ux * r - uy * 24 * s, e.y + uy * r + ux * 24 * s, e.x + ux * (r + 20), e.y + uy * (r + 20), 8, 2.6); V.lines.strip(q, G, 30, 0, 2, j ? 0.6 : 1); }
    }
  };
  X.snDraw = function (V, P, e, t) {
    var f = e.fly, K = F.K.auger, ms = e.r * 0.86, W = V.markCol('#ffffff'), a = f.a, ca = Math.cos(a), sa = Math.sin(a), jam = f.s === 5, fl = e.flash > 0 ? 1.7 : 1, q, i, k, o, c, s;
    var bump = jam ? Math.sin(t * 40) * 0.9 : Math.abs(Math.sin(t * (f.s === 4 ? 26 : 9))) * (Math.abs(e.vx) + Math.abs(e.vy) > 5 ? 1.6 : 0.5), tl = f.s === 3 ? U.clamp(1 - f.t / K.ram.tell, 0, 1) : 0, pit = f.s === 3 ? 0.1 * Math.sin(tl * Math.PI) - 0.06 * tl : (f.s === 4 ? -0.05 : (f.s === 7 ? -0.05 : 0)), bx = e.x - ca * tl * 12, by = e.y - sa * tl * 12;
    q = V.shadows.put(e.x + 6, 0.6, e.y + 8, a, ms * 2.6, 1, ms * 1.9); V.shadows.disc(q, null, 0, 0.8, 1, 0.5);
    q = P.sh.putR(bx, bump, by, 0, -a, pit, ms); P.sh.tint(q, W, fl);
    var ax = bx + ca * 1.72 * ms, ay = by + sa * 1.72 * ms, ah = 0.68 * ms + bump + pit * 1.72 * ms;
    q = P.aug.putR(ax, ah, ay, 0, -a, -(f.spin || 0), ms); P.aug.tint(q, W, fl); q = P.core.putR(ax, ah, ay, 0, -a, -(f.spin || 0), ms); P.core.tint(q, W, fl);
    var ta = a + f.ch, tx = bx + ca * 0.94 * ms, ty = by + sa * 0.94 * ms, th = (1.5 + 0.35 * f.up) * ms + bump;
    q = P.tube.putR(tx, th, ty, 0, -ta, 0.35 * f.up, ms * (1 + 0.12 * f.up)); P.tube.tint(q, W, fl);
    k = Math.sin(t * (e.calm ? 5 : 11)); V.halo(bx - ca * 0.12 * ms - sa * 0.3 * ms, 2.32 * ms, by - sa * 0.12 * ms + ca * 0.3 * ms, 14 + 18 * Math.max(0, k), V.markCol('#ff8a1e'), 0.35 + 0.65 * Math.max(0, k));
    for (i = -1; i <= 1; i += 2) V.halo(bx + ca * 1.26 * ms - sa * 0.78 * ms * i, 1.52 * ms, by + sa * 1.26 * ms + ca * 0.78 * ms * i, 15, V.markCol('#fffbe0'), 0.6);
    if (!jam && f.s !== 7 && f.s !== 3) { c = Math.cos(ta); s = Math.sin(ta); for (i = 0; i < 34; i++) { k = (t * 1.25 + i / 34) % 1; o = Math.sin(i * 12.9) * 0.3 * (0.4 + k); var L = (f.s === 4 ? 150 : 105) * k; q = P.clod.putR(tx + (c - s * o) * (26 + L), th + ms * 1.1 + (58 + 12 * Math.sin(i * 7.7)) * k - 128 * k * k, ty + (s + c * o) * (26 + L), t * 5 + i, i, 0, 2.6 + (5.5 + 3 * Math.sin(i * 5.3)) * k); P.clod.tint(q, W, 1.05); } }
    if (f.s === 3 || f.s === 4) V.halo(ax, ah, ay, ms * (0.7 + 0.6 * tl), V.markCol('#ff7a1e'), 0.35 + 0.35 * tl);
    if ((f.s === 3 && f.lock) || f.s === 4) for (i = 0; i < 7; i++) { o = a + (i - 3) * 0.17; k = 1 - (t * 1.9 + i * 0.37) % 1; c = Math.cos(o); s = Math.sin(o); q = V.lines.line(ax + c * (30 + 170 * k), ay + s * (30 + 170 * k), ax + c * (54 + 190 * k), ay + s * (54 + 190 * k), 5, 2.6); V.lines.strip(q, W, 30, -14, 2, 0.8 * (1 - k)); }
    if (f.s === 3 && f.w && f.k < f.len - 40) { c = e.x + ca * (f.k + e.r + 30); s = e.y + sa * (f.k + e.r + 30); q = V.rings.put(c, 2.2, s, 0, 50, 1, 50); V.rings.disc(q, V.markCol('#141c38'), 0.24, 0, 0, 0.6); q = V.rings.put(c, 2.5, s, 0, 48, 1, 48); V.rings.disc(q, V.markCol('#ffd27d'), 0.14, 0, 0.18, 0.75 + 0.25 * Math.sin(t * 12)); }
    if (jam) { this.gold2(V, e, ms * 2.5, t); V.halo(e.x, 1.1 * ms, e.y, ms * (1.9 + 0.2 * Math.sin(t * 12)), V.markCol('#ffd27d'), 0.4); for (i = 0; i < 5; i++) { k = (t * 0.8 + i / 5) % 1; V.halo(ax + Math.sin(i * 7 + t) * 9, ah + 70 * k, ay + Math.cos(i * 5) * 9, 12 + 22 * k, V.markCol('#cfd8de'), 0.45 * (1 - k)); } for (i = -2; i <= 2; i++) { q = P.clod.putR(ax - sa * i * 15, ah + 6 - Math.abs(i) * 3, ay + ca * i * 15, i, i * 2, 0, 11 - Math.abs(i)); P.clod.tint(q, W, 1.05); } }
  };

  F.mnDraw = function (ctx) {
    old.mnDraw.call(this, ctx);
    var i, j, k, o, x, y, t = Game.time, KH = this.K.carica.ho, KS = this.K.auger.sn, e = this.qn, s = this.sn, f, z;
    var circ = function (x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
    ctx.save();
    for (i = 0; i < this.hny.length; i++) {
      o = this.hny[i];
      if (o.s === 0) { if (o.t < 0) continue; k = o.t / KH.fly; ctx.fillStyle = '#ffb52e'; circ(U.lerp(o.x0, o.x, k), U.lerp(o.y0, o.y, k) - Math.sin(k * Math.PI) * 60, 11); ctx.fill(); continue; }
      ctx.globalAlpha = 0.9 * Math.min(1, o.t * 5) * U.clamp((KH.life + 0.5 - o.t) / 0.6, 0, 1);
      ctx.fillStyle = '#5a2c08'; circ(o.x, o.y, o.r); ctx.fill(); ctx.fillStyle = '#f08a10'; circ(o.x, o.y, o.r * 0.92); ctx.fill(); ctx.fillStyle = '#ffc23a'; circ(o.x - 5, o.y - 7, o.r * 0.62); ctx.fill();
      ctx.fillStyle = '#fff0b0'; circ(o.x - o.r * 0.3, o.y - o.r * 0.36, 6); ctx.fill();
    }
    for (i = 0; i < this.dr.length; i++) {
      o = this.dr[i]; k = Math.min(1, o.t * 6) * U.clamp((o.T - o.t) / 0.5, 0, 1); ctx.globalAlpha = k;
      ctx.fillStyle = 'rgba(20,40,80,.35)'; circ(o.x + 5, o.y + 7, o.r * 1.08); ctx.fill(); ctx.fillStyle = '#b9d6f0'; circ(o.x, o.y, o.r); ctx.fill(); ctx.fillStyle = o.h > 0.2 ? '#ffffff' : '#e4f1fd'; circ(o.x - 4, o.y - 6, o.r * 0.74); ctx.fill(); ctx.fillStyle = '#ffffff'; circ(o.x - 8, o.y - 11, o.r * 0.4); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < this.jars.length; i++) { o = this.jars[i]; ctx.fillStyle = '#6a4a2a'; circ(o.x, o.y, 13); ctx.fill(); ctx.fillStyle = '#ffc23a'; circ(o.x, o.y, 8.5); ctx.fill(); ctx.fillStyle = CFG.col.heal; ctx.fillRect(o.x - 5, o.y - 1.2, 10, 2.4); ctx.fillRect(o.x - 1.2, o.y - 5, 2.4, 10); }
    if (e && !e.dead && e.fly.s === 7) {
      f = e.fly; k = U.clamp(1 - f.t / this.K.carica.st.tell, 0, 1); z = 74 + 46 * k; j = Math.PI / this.K.carica.st.gaps - this.K.carica.st.gw;
      for (i = 0; i < this.K.carica.st.gaps; i++) {
        o = f.g0 + (i + 0.5) * TAU / this.K.carica.st.gaps; ctx.strokeStyle = 'rgba(26,20,32,.6)'; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(e.x, e.y, z, o - j, o + j); ctx.stroke(); ctx.strokeStyle = this.K.carica.ch; ctx.lineWidth = 10; ctx.stroke();
        o = f.g0 + i * TAU / this.K.carica.st.gaps; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(o); ctx.strokeStyle = '#8dffa6'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(z + 8, -22); ctx.lineTo(z + 28, 0); ctx.lineTo(z + 8, 22); ctx.stroke(); ctx.restore();
      }
    }
    if (s && !s.dead && s.fly.s === 3 && s.fly.w && s.fly.k < s.fly.len - 40) { f = s.fly; ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 6; circ(s.x + Math.cos(f.a) * (f.k + s.r + 30), s.y + Math.sin(f.a) * (f.k + s.r + 30), 46 + 3 * Math.sin(t * 12)); ctx.stroke(); }
    for (i = 0; i < 2; i++) { o = i ? s : e; if (o && !o.dead && o.openT > 0) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffd27d'; circ(o.x, o.y, o.r * (1.9 + 0.1 * Math.sin(t * 12))); ctx.fill(); ctx.globalAlpha = 1; } }
    for (i = 0; i < this.clp.length; i++) { o = this.clp[i]; if (o.t < 0) continue; k = o.t / KS.fly; x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k) - Math.sin(k * Math.PI) * 70; ctx.fillStyle = '#9fc4e6'; circ(x + 2, y + 3, 15); ctx.fill(); ctx.fillStyle = '#ffffff'; circ(x, y, 14); ctx.fill(); }
    ctx.restore();
    if (this.qnB) for (i = 0; i < this.qnB.b.length; i++) this.bee2d(ctx, this.qnB.b[i]);
  };
  F.bee2d = function (ctx, b) {
    var w = 5 + 5 * Math.abs(Math.sin(Game.time * 40 + b.ph));
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(b.x + 4, b.y + 6, 6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.translate(b.x, b.y - b.z * 0.35); ctx.rotate(b.a); ctx.fillStyle = 'rgba(230,255,251,.65)'; ctx.fillRect(-3, -w - 4, 6, w * 2 + 8);
    ctx.fillStyle = '#2a2420'; ctx.fillRect(-11, -5, 21, 10); ctx.fillStyle = '#ffbe2e'; ctx.fillRect(-8, -5, 4, 10); ctx.fillRect(0, -5, 4, 10); ctx.fillStyle = '#7dffe8'; ctx.fillRect(8, -4, 3, 8); ctx.restore();
  };
  F.mnDraw1 = function (ctx, e) {
    var q = e.type === 'carica', f = e.fly, R = e.r, w = e.flash > 0, i, k, t = Game.time;
    if (!q && e.type !== 'auger') return old.mnDraw1.call(this, ctx, e);
    ctx.save(); ctx.lineJoin = 'round';
    if (q) {
      k = f.z * 0.35; ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(e.x + k * 0.5, e.y + k * 0.5, R * 1.7, R * 0.8, f.h, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.translate(e.x, e.y - k); ctx.rotate(f.h);
      ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 4; for (i = 0; i < 6; i++) { k = (i % 2 ? 1 : -1); var lx = 12 - Math.floor(i / 2) * 14; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + 6 - Math.floor(i / 2) * 7, k * R * 0.95); ctx.stroke(); }
      ctx.fillStyle = w ? '#ffffff' : '#2a2420'; ctx.beginPath(); ctx.moveTo(-R * 2.35, 0); ctx.lineTo(-R * 1.7, -7); ctx.lineTo(-R * 1.7, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-R * 0.95, 0, R * 0.98, R * 0.72, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = w ? '#ffffff' : '#ffbe2e'; for (i = 0; i < 4; i++) ctx.fillRect(-R * 1.86 + i * R * 0.5, -R, R * 0.26, R * 2); ctx.restore();
      k = 0.55 + 0.45 * Math.abs(Math.sin(t * 34)) * f.fl; ctx.fillStyle = 'rgba(214,250,244,.62)'; ctx.strokeStyle = 'rgba(90,130,130,.7)'; ctx.lineWidth = 1.5;
      for (i = -1; i <= 1; i += 2) { ctx.save(); ctx.rotate(i * (f.fl > 0.2 ? 1.25 : 2.5)); ctx.beginPath(); ctx.ellipse(R * 0.95, 0, R * 0.95, R * 0.34 * k, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = w ? '#ffffff' : '#6a7458'; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = w ? '#ffffff' : '#3a342c'; ctx.beginPath(); ctx.arc(R * 0.8, 0, R * 0.42, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7dffe8'; ctx.beginPath(); ctx.arc(R * 1.02, -R * 0.24, 6.5, 0, TAU); ctx.arc(R * 1.02, R * 0.24, 6.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#7a4a08'; ctx.lineWidth = 1.5; ctx.beginPath(); for (i = 0; i < 14; i++) { k = i / 14 * TAU; ctx.lineTo(R * 0.74 + Math.cos(k) * R * (i % 2 ? 0.2 : 0.42), Math.sin(k) * R * (i % 2 ? 0.2 : 0.42)); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      for (i = 0; i < f.b.length; i++) if (!f.b[i].inn) this.bee2d(ctx, f.b[i]);
      return;
    }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(e.x + 6, e.y + 8, R * 1.2, 0, TAU); ctx.fill();
    ctx.translate(e.x, e.y); ctx.rotate(f.a);
    ctx.fillStyle = '#2b2d30'; ctx.fillRect(-R * 1.25, -R * 0.95, R * 2.1, R * 0.42); ctx.fillRect(-R * 1.25, R * 0.53, R * 2.1, R * 0.42);
    ctx.fillStyle = '#7d858c'; for (i = 0; i < 8; i++) { k = -R * 1.22 + ((i * 10 + (Math.abs(e.vx) + Math.abs(e.vy) > 4 ? t * 60 : 0)) % 80); ctx.fillRect(k, -R * 0.95, 3, R * 0.42); ctx.fillRect(k, R * 0.53, 3, R * 0.42); }
    ctx.fillStyle = w ? '#ffffff' : '#ffb01e'; ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 2; ctx.fillRect(-R * 1.2, -R * 0.58, R * 2, R * 1.16); ctx.strokeRect(-R * 1.2, -R * 0.58, R * 2, R * 1.16);
    ctx.fillStyle = w ? '#ffffff' : '#ff7a1e'; ctx.fillRect(-R * 1.15, -R * 0.46, R * 0.7, R * 0.92); ctx.fillStyle = '#f3f1ea'; ctx.fillRect(-R * 0.3, -R * 0.48, R * 0.76, R * 0.96); ctx.fillStyle = '#9fe8ff'; ctx.fillRect(R * 0.34, -R * 0.4, R * 0.14, R * 0.8);
    ctx.fillStyle = '#2b2d30'; ctx.fillRect(R * 0.86, -R * 1.12, R * 0.72, R * 2.24); ctx.save(); ctx.beginPath(); ctx.rect(R * 0.94, -R * 1.06, R * 0.6, R * 2.12); ctx.clip(); ctx.strokeStyle = f.s === 5 ? '#e8f4ff' : '#ff7a1e'; ctx.lineWidth = 7;
    k = ((f.spin || 0) * 5) % 20; for (i = -1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(R * 0.9, -i * 20 + k - 20); ctx.lineTo(R * 1.6, -i * 20 + k - 6); ctx.moveTo(R * 0.9, i * 20 - k + 20); ctx.lineTo(R * 1.6, i * 20 - k + 6); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = '#ffb01e'; ctx.lineWidth = 3; ctx.strokeRect(R * 0.86, -R * 1.12, R * 0.72, R * 2.24);
    ctx.fillStyle = Math.sin(t * (e.calm ? 5 : 11)) > 0 ? '#ff5a1e' : '#7a2a08'; ctx.beginPath(); ctx.arc(-R * 0.05, R * 0.22, 5, 0, TAU); ctx.fill();
    ctx.translate(R * 0.66, 0); ctx.rotate(f.ch); ctx.fillStyle = '#ff7a1e'; ctx.fillRect(-6, -6, 26 + 8 * f.up, 12); ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 2; ctx.strokeRect(-6, -6, 26 + 8 * f.up, 12);
    if (f.s !== 5 && f.s !== 7 && f.s !== 3) { ctx.fillStyle = '#ffffff'; for (i = 0; i < 14; i++) { k = (t * 1.25 + i / 14) % 1; ctx.globalAlpha = 1 - k * 0.7; ctx.beginPath(); ctx.arc(24 + 100 * k, Math.sin(i * 12.9) * 18 * k, 2.5 + 4 * k, 0, TAU); ctx.fill(); } }
    ctx.restore();
  };
})();
