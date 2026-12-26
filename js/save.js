var Save = {
  data: null,
  dirty: false,
  lastWrite: 0,

  def: function () {
    return {
      v: 1,
      coins: 0,
      runs: 0,
      runPend: null,
      mid: '',
      pa: 0,
      hintSeen: false,
      kills: 0,
      best: { score: 0, time: 0, level: 1 },
      chars: { scav: 1 },
      char: 'scav',
      guns: { pistol: 1 },
      gun: 'pistol',
      guns2: { proto: 1 },
      gun2: 'proto',
      skins: { rust: 1 },
      skin: 'rust',
      auras: { none: 1 }, aura: 'none',
      shapes: { bolt: 1 }, shape: 'bolt',
      tints: { stock: 1 }, tint: 'stock',
      tails: { none: 1 }, tail: 'none',
      bangs: { stock: 1 }, bang: 'stock',
      up: { dmg: 0, hp: 0, spd: 0, xp: 0, loot: 0, cd: 0, radius: 0, tech: 0, regen: 0,
            scoop: 0, shield: 0, charge: 0, helm: 0, hold: 0,
            g2dmg: 0, g2cd: 0, g2rng: 0, g2susp: 0, g2stash: 0 },
      up10: 1,
      hon: 0,
      bosses: {},
      kit: {},
      prestige: 0, prestigeOld: 0, nakal: -1,
      nkWon: null,
      map: 'scrap', m: {},
      wins: 0, winBest: 0,
      nb3: 0,
      at: 0,
      noAds: 0, paid: [],
      set: { sfx: 1, music: 1, shake: 1, low: 0, lang: null, aim: 'auto', zoom: 1, vol: 0.5 }
    };
  },

  load: function (cb) {
    var self = this;
    PF.load(function (raw) {
      if (PF.profile || PF.demo) raw = self.profile(PF.profile || 'strong', raw);
      if (PF.demo) raw.map = PF.demo;
      var d = self.merge(raw);
      self.data = d;
      if (PF.joined) self.flush(true);
      cb(d);
    });
  },

  profiles: {
    easy: { up: 3, sea: 0, forest: 0, chars: ['scav', 'brute'], guns: ['pistol', 'smg'], guns2: ['proto'],
      char: 'brute', gun: 'smg', coins: 2000, runs: 15, wins: [1, 0, 0], rank: [1, 0, 0], beat: 1, lvl: 24 },
    mid: { up: 5, sea: 5, forest: 0, chars: ['scav', 'brute', 'hound', 'ranger'], guns: ['pistol', 'smg', 'scatter', 'rail'], guns2: ['proto'],
      char: 'brute', gun: 'smg', coins: 8000, runs: 40, wins: [4, 1, 0], rank: [1, 1, 0], beat: 2, lvl: 30 },
    strong: { up: 8, sea: 8, forest: 3, chars: ['scav', 'brute', 'hound', 'ranger', 'rigger'], guns: ['pistol', 'smg', 'scatter', 'rail'], guns2: ['proto', 'burst', 'shrapnel'],
      char: 'brute', gun: 'smg', gun2: 'shrapnel', coins: 20000, runs: 80, wins: [9, 4, 1], rank: [2, 1, 1], beat: 4, lvl: 36 },
    max: { up: 10, sea: 10, forest: 10, chars: 'all', guns: 'all', guns2: 'all',
      char: 'rigger', gun: 'rail', coins: 150000, runs: 120, wins: [15, 8, 5], rank: [2, 2, 2], beat: 6, lvl: 38 }
  },
  profile: function (name, raw) {
    var d = this.def(), P = this.profiles[name === 'pro' ? 'max' : name], i, j, k;
    if (raw && raw.set && typeof raw.set === 'object') for (k in raw.set) d.set[k] = raw.set[k];
    if (!P) return d;
    var own = function (ids, L) {
      var o = {}, a = ids === 'all' ? L : ids;
      for (var q = 0; q < a.length; q++) o[a[q].id || a[q]] = 1;
      return o;
    };
    d.chars = own(P.chars, Content.chars); d.guns = own(P.guns, Content.guns);
    d.char = P.char; d.gun = P.gun;
    if (Content.guns2) { d.guns2 = own(P.guns2, Content.guns2); if (P.gun2) d.gun2 = P.gun2; }
    var need = {};
    Content.upgrades.forEach(function (u) { need[u.id] = u.need; });
    for (k in d.up) d.up[k] = need[k] ? P[need[k]] || 0 : P.up;
    d.coins = P.coins; d.runs = P.runs; d.kills = P.runs * 450; d.nb3 = 1; d.hintSeen = true;
    for (i = 0; i < Bosses.list.length; i++) d.bosses[Bosses.list[i].id] = P.beat + (i % 3);
    var nk = function (r) { return r > 0 && P.up < this.upMax ? 0 : -1; }.bind(this);
    d.prestige = P.rank[0]; d.nakal = nk(P.rank[0]); d.wins = P.wins[0]; d.nkWon = P.rank[0] - 1; d.winBest = 1080;
    d.best = { score: 40000 * P.rank[0] + 30000, time: 1200, level: P.lvl };
    var ML = CFG.maps.list;
    for (j = 1; j < ML.length; j++) {
      var w = P.wins[j] || 0, r = P.rank[j] || 0;
      if (w) for (i = 0; i < (Bosses[ML[j].id] || []).length; i++) d.bosses[Bosses[ML[j].id][i].id] = Math.max(1, P.beat - 1);
      if (w) d.bosses[Bosses.finals[ML[j].id]] = w;
      d.m[ML[j].id] = { prestige: r, nakal: nk(r), wins: w, winBest: w ? 1250 : 0, nkWon: w ? r - 1 : null,
        best: { score: w ? 90000 : 0, time: w ? 1300 : 0, level: w ? P.lvl : 1 } };
    }
    return d;
  },

  merge: function (raw) {
      var d = this.def();
      if (raw && typeof raw === 'object') {
        for (var k in d) {
          if (raw[k] === undefined) continue;
          if (typeof d[k] === 'object' && d[k] !== null && !Array.isArray(d[k])) {
            for (var kk in d[k]) if (raw[k][kk] !== undefined) d[k][kk] = raw[k][kk];
            if (k === 'chars' || k === 'guns' || k === 'guns2' || k === 'skins' || k === 'bosses' || k === 'set' || k === 'm' || k === 'kit' ||
                k === 'auras' || k === 'shapes' || k === 'tints' || k === 'tails' || k === 'bangs') {
              for (var id in raw[k]) d[k][id] = raw[k][id];
            }
          } else {
            d[k] = raw[k];
          }
        }
      }
      if (raw && typeof raw === 'object' && !raw.up10) {
        for (var uk in d.up) d.up[uk] = Math.min(this.upMax, 2 * Math.max(0, Math.floor(Number(d.up[uk]) || 0)));
        d.up10 = 1;
      }
      d.hon = U.clamp(Math.floor(Number(d.hon) || 0), 0, 20);
      var top = CFG.nakal.max, pr = Math.max(0, Math.floor(Number(d.prestige) || 0));
      if (pr > top) { d.prestigeOld = Math.max(d.prestigeOld | 0, pr); pr = top; }
      d.prestige = pr;
      d.nakal = Math.floor(Number(d.nakal));
      if (!(d.nakal >= 0 && d.nakal < pr)) d.nakal = -1;
      var mm = {}, ML = CFG.maps.list;
      for (var mi = 1; mi < ML.length; mi++) {
        var mr = d.m && d.m[ML[mi].id];
        if (!mr || typeof mr !== 'object') continue;
        var mp = Math.max(0, Math.min(top, Math.floor(Number(mr.prestige) || 0))), mn = Math.floor(Number(mr.nakal));
        var mb = mr.best && typeof mr.best === 'object' ? mr.best : {};
        mm[ML[mi].id] = {
          prestige: mp, nakal: (mn >= 0 && mn < mp) ? mn : -1,
          wins: Math.max(0, Math.floor(Number(mr.wins) || 0)), winBest: Math.max(0, Math.floor(Number(mr.winBest) || 0)),
          nkWon: typeof mr.nkWon === 'number' ? Math.max(-1, Math.min(top, Math.floor(mr.nkWon))) : null,
          best: { score: Math.max(0, Number(mb.score) || 0), time: Math.max(0, Number(mb.time) || 0), level: Math.max(1, Math.floor(Number(mb.level) || 1)) }
        };
      }
      d.m = mm;
      if (typeof d.map !== 'string') d.map = ML[0].id;
      if (!d.guns2 || typeof d.guns2 !== 'object') d.guns2 = { proto: 1 };
      d.guns2.proto = 1;
      if (typeof d.gun2 !== 'string' || !d.guns2[d.gun2] || Content.gun2(d.gun2).id !== d.gun2) d.gun2 = 'proto';
      return d;
  },

  join: function (cloud, local, force) {
    if (!cloud || typeof cloud !== 'object') return local;
    if (!local || typeof local !== 'object') return cloud;
    var ok = function (m) { return typeof m === 'string' && /^[a-z0-9]{8,32}$/.test(m); };
    var cm = ok(cloud.mid) ? cloud.mid : '', lm = ok(local.mid) ? local.mid : '';
    var same = !force && cm && lm && cm === lm;
    if (!force && !same && cm && lm && local.pa) return cloud;
    var known = force || !!(cm && lm && !same);
    var ca = Number(cloud.at) || 0, la = Number(local.at) || 0;
    var pr = known ? cloud : same && ca && la && ca !== la ? (ca > la ? cloud : local) : PF.pickSave(cloud, local);
    var or = pr === cloud ? local : cloud;
    var a = this.merge(pr), a0 = same ? JSON.stringify(a) : '', b = this.merge(or), i, k, id;
    var max = function (x, y) { return Math.max(Number(x) || 0, Number(y) || 0); };
    var fast = function (x, y) { x = Number(x) || 0; y = Number(y) || 0; return !x ? y : !y ? x : Math.min(x, y); };
    var won = function (r) { return typeof r.nkWon === 'number' ? r.nkWon : Math.min(r.prestige | 0, r.wins | 0) - 1; };
    var nk = function (x, y) {
      if (x.nkWon == null && y.nkWon == null && (x.prestige | 0) === (y.prestige | 0) && (x.wins | 0) === (y.wins | 0)) return null;
      return Math.max(won(x), won(y));
    };
    var best = function (x, y) { return (Number(y.score) || 0) > (Number(x.score) || 0) ? { score: y.score, time: y.time, level: y.level } : x; };
    var own = ['chars', 'guns', 'guns2', 'skins', 'auras', 'shapes', 'tints', 'tails', 'bangs'];
    for (i = 0; i < own.length; i++) for (id in b[own[i]]) if (b[own[i]][id] && !a[own[i]][id]) a[own[i]][id] = b[own[i]][id];
    for (k in a.up) a.up[k] = Math.min(this.upMax, max(a.up[k], b.up[k]));
    for (id in b.bosses) a.bosses[id] = max(a.bosses[id], b.bosses[id]);
    for (id in b.kit) if (!a.kit[id]) a.kit[id] = b.kit[id];
    a.runs = max(a.runs, b.runs); a.kills = max(a.kills, b.kills);
    a.hon = max(a.hon, b.hon);
    a.nkWon = nk(a, b);
    a.wins = max(a.wins, b.wins); a.winBest = fast(a.winBest, b.winBest);
    a.best = best(a.best, b.best);
    a.prestige = max(a.prestige, b.prestige); a.prestigeOld = max(a.prestigeOld, b.prestigeOld);
    a.nb3 = max(a.nb3, b.nb3); a.noAds = max(a.noAds, b.noAds); a.hintSeen = !!(a.hintSeen || b.hintSeen);
    a.paid = (a.paid || []).slice();
    for (i = 0; i < (b.paid || []).length; i++) if (a.paid.indexOf(b.paid[i]) < 0) a.paid.push(b.paid[i]);
    if (known) a.coins = max(a.coins, b.coins);
    for (id in b.m) {
      var x = a.m[id], y = b.m[id];
      if (!x) { a.m[id] = y; continue; }
      x.nkWon = nk(x, y);
      x.prestige = max(x.prestige, y.prestige); x.wins = max(x.wins, y.wins);
      x.winBest = fast(x.winBest, y.winBest); x.best = best(x.best, y.best);
    }
    a.set = JSON.parse(JSON.stringify(a.set || {}));
    if (!a.set.nick && b.set && b.set.nick) a.set.nick = b.set.nick;
    var fa = Array.isArray(a.set.mfav) ? a.set.mfav : [], fb = b.set && Array.isArray(b.set.mfav) ? b.set.mfav : [];
    var seen = {}, fav = [], key = function (r) { return r && (r.s + ':' + (r.n ? 1 : 0) + (r.w ? 'w' : '')); };
    for (i = 0; i < fa.length + fb.length; i++) {
      var r = i < fa.length ? fa[i] : fb[i - fa.length], rk = key(r);
      if (rk && !seen[rk]) { seen[rk] = 1; fav.push(r); }
    }
    if (fav.length) a.set.mfav = fav.slice(-30);
    a.mid = known ? (cm || a.mid || b.mid) : (a.mid || b.mid);
    if (same && JSON.stringify(a) === a0) return a;
    a.at = Date.now();
    PF.joined = 1;
    return a;
  },

  flush: function (force) {
    if (!this.data) return;
    var t = performance.now() / 1000;
    if (!force && t - this.lastWrite < 2) { this.dirty = true; return; }
    this.lastWrite = t;
    this.dirty = false;
    this.data.at = Date.now();
    PF.save(this.data);
  },

  tick: function () {
    if (this.dirty) this.flush(false);
  },

  addCoins: function (n) {
    this.data.coins = Math.max(0, Math.floor(this.data.coins + n));
    this.flush(false);
  },

  canPay: function (n) { return this.data.coins >= n; },

  pay: function (n) {
    if (!this.canPay(n)) return false;
    this.data.coins -= n;
    this.flush(true);
    return true;
  },

  has: function (kind, id) { return !!this.data[kind][id]; },

  unlock: function (kind, id) {
    this.data[kind][id] = 1;
    this.flush(true);
  },

  equip: function (kind, id) {
    var field = kind === 'guns2' ? 'gun2' : kind.slice(0, -1);
    this.data[field] = id;
    this.flush(true);
  },

  upMax: 10,
  upBase: { dmg: 400, hp: 350, spd: 460, xp: 520, loot: 580, cd: 630, radius: 720, tech: 751.5, regen: 800,
            scoop: 700, shield: 850, charge: 900, helm: 760, hold: 820,
            g2dmg: 900, g2cd: 950, g2rng: 1000, g2susp: 1050, g2stash: 1200 },
  upK: { dmg: 0.05, hp: 0.06, spd: 0.018, xp: 0.05, loot: 0.06, cd: 0.03, radius: 0.04, tech: 0.05, regen: 0.25,
    scoop: 6, shield: 4, chT: 0.04, chRage: 0.02, chHaste: 0.01, chHit: 5, helmSpd: 0.012, helmDash: 0.02, hold: 0.03,
    g2dmg: 0.06, g2cd: 0.03, g2rng: 0.04, g2susp: 0.012, g2stash: 0.03 },
  upCost: function (key, lvl) {
    if (lvl === undefined) lvl = this.data.up[key] || 0;
    var base = this.upBase[key] || 400;
    return Math.round(base * Math.pow(1.5, lvl) / 10) * 10;
  },
  upBuy: function (key) {
    if ((this.data.up[key] || 0) >= this.upMax) return false;
    var cost = this.upCost(key);
    if (!this.pay(cost)) return false;
    this.data.up[key] = (this.data.up[key] || 0) + 1;
    this.flush(true);
    return true;
  },
  upTotal: function () {
    var n = 0;
    for (var k in this.data.up) n += this.data.up[k];
    return n;
  },

  mult: function () {
    var u = this.data.up, p = Nakal.tier(), N = CFG.nakal, K = this.upK;
    var mc = Maps.k('coin'), mh = Maps.k('hp');
    return {
      dmg: 1 + K.dmg * u.dmg,
      hp: 1 + K.hp * u.hp,
      spd: 1 + K.spd * u.spd,
      xp: 1 + K.xp * u.xp,
      loot: (1 + K.loot * u.loot) * (1 + p * N.coin) * mc,
      cd: 1 - K.cd * u.cd,
      radius: 1 + K.radius * (u.radius || 0),
      tech: 1 + K.tech * (u.tech || 0),
      regen: K.regen * (u.regen || 0),
      scoop: K.scoop * (u.scoop || 0),
      shield: K.shield * (u.shield || 0),
      bf: this.bf(u.charge || 0),
      helmSpd: 1 + K.helmSpd * (u.helm || 0),
      helmDash: 1 - K.helmDash * (u.helm || 0),
      hold: K.hold * (u.hold || 0),
      g2dmg: 1 + K.g2dmg * (u.g2dmg || 0), g2cd: 1 - K.g2cd * (u.g2cd || 0), g2rng: 1 + K.g2rng * (u.g2rng || 0),
      g2susp: 1 + K.g2susp * (u.g2susp || 0), g2stash: K.g2stash * (u.g2stash || 0),
      enemyHp: (1 + p * N.hp) * mh,
      startLevel: 1 + p * N.startLevel
    };
  },
  bf: function (c) {
    var K = this.upK;
    return { t: 1 + K.chT * c, rage: 0.5 + K.chRage * c, haste: 0.3 + K.chHaste * c, hits: 3 + Math.floor(c / K.chHit) };
  },

  finishRun: function (res) {
    var d = this.data;
    d.runs++;
    d.kills += res.kills;
    if (res.car && res.kit) (d.kit || (d.kit = {}))[res.car] = res.kit;
    var b = Maps.rec(res.map).best;
    if (res.score > b.score) {
      b.score = res.score;
      b.time = res.time;
      b.level = res.level;
      this.flush(true);
      return true;
    }
    this.flush(true);
    return false;
  }
};
