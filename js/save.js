var Save = {
  data: null,
  dirty: false,
  lastWrite: 0,

  def: function () {
    return {
      v: 1,
      coins: 0,
      runs: 0,
      mid: '',
      hintSeen: false,
      kills: 0,
      best: { score: 0, time: 0, level: 1 },
      chars: { scav: 1 },
      char: 'scav',
      guns: { pistol: 1 },
      gun: 'pistol',
      skins: { rust: 1 },
      skin: 'rust',
      auras: { none: 1 }, aura: 'none',
      shapes: { bolt: 1 }, shape: 'bolt',
      tints: { stock: 1 }, tint: 'stock',
      tails: { none: 1 }, tail: 'none',
      bangs: { stock: 1 }, bang: 'stock',
      up: { dmg: 0, hp: 0, spd: 0, xp: 0, loot: 0, cd: 0, radius: 0, tech: 0, regen: 0,
            scoop: 0, shield: 0, charge: 0, helm: 0, hold: 0 },
      up10: 1,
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
      if (PF.profile) raw = self.profile(PF.profile, raw);
      var d = self.merge(raw);
      self.data = d;
      cb(d);
    });
  },

  profiles: {
    mid: { up: 3, upSea: 1, chars: ['scav', 'brute', 'hound'], guns: ['pistol', 'smg', 'scatter'],
      char: 'brute', gun: 'smg', coins: 8000, runs: 25, rank: 1, wins: 2, seaRank: 0, seaWins: 0, beat: 1, lvl: 24 },
    pro: { up: 10, upSea: 10, chars: 'all', guns: 'all', char: 'rigger', gun: 'rail',
      coins: 150000, runs: 120, rank: 2, wins: 15, seaRank: 2, seaWins: 8, beat: 6, lvl: 38 }
  },
  profile: function (name, raw) {
    var d = this.def(), P = this.profiles[name], i, k;
    if (raw && raw.set && typeof raw.set === 'object') for (k in raw.set) d.set[k] = raw.set[k];
    if (!P) return d;
    var all = function (L) { var o = {}; for (var j = 0; j < L.length; j++) o[L[j].id] = 1; return o; };
    var pick = function (ids) { var o = {}; for (var j = 0; j < ids.length; j++) o[ids[j]] = 1; return o; };
    d.chars = P.chars === 'all' ? all(Content.chars) : pick(P.chars);
    d.guns = P.guns === 'all' ? all(Content.guns) : pick(P.guns);
    d.char = P.char; d.gun = P.gun;
    for (k in d.up) d.up[k] = Content.upgrades.some(function (u) { return u.id === k && u.need; }) ? P.upSea : P.up;
    d.coins = P.coins; d.runs = P.runs; d.kills = P.runs * 450; d.nb3 = 1; d.hintSeen = true;
    d.prestige = P.rank; d.wins = P.wins; d.nkWon = P.rank - 1; d.winBest = 1080;
    d.best = { score: 40000 * P.rank + 30000, time: 1200, level: P.lvl };
    for (i = 0; i < Bosses.list.length; i++) d.bosses[Bosses.list[i].id] = P.beat + (i % 3);
    if (P.seaWins) for (i = 0; i < Bosses.sea.length; i++) d.bosses[Bosses.sea[i].id] = P.beat;
    d.m.sea = { prestige: P.seaRank, nakal: -1, wins: P.seaWins, winBest: P.seaWins ? 1250 : 0,
      nkWon: P.seaWins ? P.seaRank - 1 : null, best: { score: P.seaWins ? 90000 : 0, time: P.seaWins ? 1300 : 0, level: P.seaWins ? P.lvl : 1 } };
    return d;
  },

  merge: function (raw) {
      var d = this.def();
      if (raw && typeof raw === 'object') {
        for (var k in d) {
          if (raw[k] === undefined) continue;
          if (typeof d[k] === 'object' && d[k] !== null && !Array.isArray(d[k])) {
            for (var kk in d[k]) if (raw[k][kk] !== undefined) d[k][kk] = raw[k][kk];
            if (k === 'chars' || k === 'guns' || k === 'skins' || k === 'bosses' || k === 'set' || k === 'm' || k === 'kit' ||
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
      return d;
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
    var field = kind.slice(0, -1);
    this.data[field] = id;
    this.flush(true);
  },

  upMax: 10,
  upBase: { dmg: 400, hp: 350, spd: 460, xp: 520, loot: 580, cd: 630, radius: 720, tech: 751.5, regen: 800,
            scoop: 700, shield: 850, charge: 900, helm: 760, hold: 820 },
  upK: { scoop: 6, shield: 4, chT: 0.04, chRage: 0.02, chHaste: 0.01, chHit: 5, helmSpd: 0.012, helmDash: 0.02, hold: 0.03 },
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
      dmg: 1 + 0.05 * u.dmg,
      hp: 1 + 0.06 * u.hp,
      spd: 1 + 0.018 * u.spd,
      xp: 1 + 0.05 * u.xp,
      loot: (1 + 0.06 * u.loot) * (1 + p * N.coin) * mc,
      cd: 1 - 0.03 * u.cd,
      radius: 1 + 0.04 * (u.radius || 0),
      tech: 1 + 0.05 * (u.tech || 0),
      regen: 0.25 * (u.regen || 0),
      scoop: K.scoop * (u.scoop || 0),
      shield: K.shield * (u.shield || 0),
      bf: this.bf(u.charge || 0),
      helmSpd: 1 + K.helmSpd * (u.helm || 0),
      helmDash: 1 - K.helmDash * (u.helm || 0),
      hold: K.hold * (u.hold || 0),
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
