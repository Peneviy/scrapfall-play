var Maps = {
  run: null,
  force: null,

  init: function () {
    try {
      var m = /[?&]map=([a-z]+)/.exec(location.search);
      if (m && this.byId(m[1])) this.force = m[1];
    } catch (e) {}
  },

  list: function () { return CFG.maps.list; },
  byId: function (id) {
    var L = CFG.maps.list;
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  },
  idx: function (id) {
    var L = CFG.maps.list;
    id = id || this.cur();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return i;
    return 0;
  },

  blank: function () { return { prestige: 0, nakal: -1, wins: 0, winBest: 0, nkWon: -1, best: { score: 0, time: 0, level: 1 } }; },
  rec: function (id) {
    var d = Save.data;
    id = id || this.cur();
    if (!d) return this.blank();
    if (id === CFG.maps.list[0].id || !this.byId(id)) return d;
    if (!d.m || typeof d.m !== 'object') d.m = {};
    if (!d.m[id]) d.m[id] = this.blank();
    return d.m[id];
  },

  open: function (id) {
    var m = this.byId(id);
    if (!m) return false;
    if (!m.need || this.force === id) return true;
    return (this.rec(m.need).wins | 0) > 0;
  },
  sel: function () {
    var d = Save.data, id = this.force || (d && d.map);
    return (id && this.byId(id) && this.open(id)) ? id : CFG.maps.list[0].id;
  },
  pick: function (id) {
    if (!this.open(id)) return false;
    if (this.force && this.force !== id) this.force = null;
    Save.data.map = id;
    Save.flush(true);
    return true;
  },
  begin: function () { this.run = this.sel(); },
  cur: function () { return (window.Game && Game.running && this.run) ? this.run : this.sel(); },
  def: function () { return this.byId(this.cur()) || CFG.maps.list[0]; },

  fits: function (only) { return !only || [].concat(only).indexOf(this.cur()) >= 0; },

  k: function (key) { var v = this.def()[key]; return v > 0 ? v : 1; },
  theme: function () { return this.def().theme || 'scrap'; },

  lbTier: function (n, id) { return this.idx(id) * 8 + (n | 0); },

  name: function (id) { return I18N.t('map_' + (id || this.cur())); },
  needText: function (id) {
    var need = this.byId(id).need, k = I18N.ru['mapNeed_' + need] !== undefined ? 'mapNeed_' + need : 'mapNeed';
    return I18N.t(k, { n: this.name(need) });
  },
  num: function (id) { return this.idx(id) + 1; },

  fresh: function (id) { var r = this.rec(id); return this.idx(id) > 0 && this.open(id) && !(r.wins > 0) && !(r.best && r.best.score > 0); },
  next: function (run) {
    var L = CFG.maps.list;
    for (var i = 0; i < L.length; i++) if (L[i].id !== run && !((this.rec(L[i].id).wins | 0) > 0)) return L[i].id;
    return '';
  },
  leftText: function (id, run) {
    var need = this.byId(id).need, n = (Game.bossOrder || []).length || 10;
    return need === run ? I18N.t(need === 'sea' ? 'nextNeed_sea' : 'nextNeed', { k: Math.min(n, Game.bossKills | 0), n: n }).replace(/(\d+) (\S+) (\d+)/, '$1\u00a0$2\u00a0$3') : this.needText(id);
  },

  win: function () {
    var L = CFG.maps.list, was = {}, i, got = '';
    for (i = 0; i < L.length; i++) was[L[i].id] = this.open(L[i].id);
    var r = this.rec(this.run);
    r.wins = (r.wins | 0) + 1;
    if (!r.winBest || Game.time < r.winBest) r.winBest = Math.floor(Game.time);
    for (i = 0; i < L.length; i++) if (!was[L[i].id] && this.open(L[i].id) && !got) got = L[i].id;
    return got;
  }
};
Maps.init();
(function () {
  var W = {
    ru: { mapNew: 'Новая', nextMap: 'Следующая карта', nextNeed: 'Победи всех боссов и КОРОЛЕВУ, сейчас {k} из {n}', nextNeed_sea: 'Победи всех боссов и КРАКЕНА, сейчас {k} из {n}', mapLoot: 'Лом и очки x{k}' },
    en: { mapNew: 'New', nextMap: 'Next map', nextNeed: 'Beat every boss and the QUEEN, now {k} of {n}', nextNeed_sea: 'Beat every boss and the KRAKEN, now {k} of {n}', mapLoot: 'Scrap and score x{k}' },
    tr: { mapNew: 'Yeni', nextMap: 'Sıradaki harita', nextNeed: 'Tüm bossları ve KRALİÇEYİ yen, şimdi {k}/{n}', nextNeed_sea: 'Tüm bossları ve KRAKEN\'i yen, şimdi {k}/{n}', mapLoot: 'Hurda ve puan x{k}' },
    de: { mapNew: 'Neu', nextMap: 'Nächste Karte', nextNeed: 'Besiege alle Bosse und die KÖNIGIN, jetzt {k} von {n}', nextNeed_sea: 'Besiege alle Bosse und den KRAKEN, jetzt {k} von {n}', mapLoot: 'Schrott und Punkte x{k}' },
    es: { mapNew: 'Nuevo', nextMap: 'Siguiente mapa', nextNeed: 'Vence a todos los jefes y a la REINA, ahora {k} de {n}', nextNeed_sea: 'Vence a todos los jefes y al KRAKEN, ahora {k} de {n}', mapLoot: 'Chatarra y puntos x{k}' },
    pt: { mapNew: 'Novo', nextMap: 'Próximo mapa', nextNeed: 'Vença todos os chefes e a RAINHA, agora {k} de {n}', nextNeed_sea: 'Vença todos os chefes e o KRAKEN, agora {k} de {n}', mapLoot: 'Sucata e pontos x{k}' }
  };
  for (var l in W) if (I18N[l]) for (var k in W[l]) I18N[l][k] = W[l][k];
})();
