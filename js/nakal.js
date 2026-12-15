var Nakal = {
  run: -1,

  max: function () { return CFG.nakal.max; },
  rank: function (id) {
    var d = Save.data && Maps.rec(id);
    return d ? Math.max(0, Math.min(this.max(), d.prestige | 0)) : 0;
  },
  sel: function (id) {
    var d = Save.data && Maps.rec(id), r = this.rank(id);
    if (!d) return 0;
    var s = d.nakal;
    return (typeof s === 'number' && s >= 0 && s < r) ? s : r;
  },
  pick: function (n, id) {
    var r = this.rank(id);
    n = Math.max(0, Math.min(r, n | 0));
    Maps.rec(id).nakal = n === r ? -1 : n;
    Save.flush(true);
  },
  won: function (id) {
    var d = Save.data && Maps.rec(id);
    if (!d) return -1;
    if (typeof d.nkWon === 'number') return Math.min(this.max(), d.nkWon);
    return Math.min(this.rank(id), d.wins | 0) - 1;
  },
  ranked: function (t, id) { return !(t > 0) || t <= this.won(id) + 1; },
  begin: function () { this.run = this.sel(); },
  tier: function () { return (window.Game && Game.running && this.run >= 0) ? this.run : this.sel(); },
  has: function (n) { return this.tier() >= n; },

  scoreK: function (t) { var S = CFG.nakal.score; t = t === undefined ? this.tier() : t; return S[Math.max(0, Math.min(S.length - 1, t))]; },
  phase: function (thr) { return this.has(CFG.nakal.at.phase) ? Math.max(thr, CFG.nakal.phase2) : thr; },
  elite: function () { return this.has(CFG.nakal.at.elite); },
  lairK: function () { return this.has(4) ? CFG.nakal.lairK : 1; },
  sleepMax: function () { return this.has(4) ? CFG.nakal.sleepMax : CFG.boss.lair.sleepMax; },
  healK: function () { return this.has(5) ? CFG.nakal.heal : 1; },

  win: function () {
    var d = Maps.rec(), r = this.rank(), t = this.run >= 0 ? this.run : this.sel();
    d.nkWon = Math.max(this.won(), t);
    if (t !== r || r >= this.max()) return 0;
    var keep = d.nakal;
    d.prestige = r + 1;
    if (keep !== -1 && keep >= r) d.nakal = -1;
    return r + 1;
  },

  nm: function (n) { return I18N.t('nkM' + Math.max(1, Math.min(3, (n | 0) + 1))); },
  icon: function (n, off) { return '<i class="medal m' + Math.max(1, Math.min(3, (n | 0) + 1)) + (off ? ' off' : '') + '"></i>'; },
  add: function (n) { return n > 0 ? I18N.t('nkAdd' + n) : I18N.t('nkAdd0'); },
  bonus: function (n) {
    var N = CFG.nakal, ch = Save.data && Content.char(Save.data.char);
    var pk = n > 0 && ch && ch.nk ? ', ' + I18N.name(ch) + ': ' + Player.nkText(ch, n) : '';
    return I18N.t('nkBonus', { s: this.scoreK(n), c: Math.round(n * N.coin * 100), p: pk, h: Math.round(n * N.hp * 100) });
  },
  pauseText: function () {
    var t = this.tier();
    return t > 0 ? this.icon(t) + ' ' + I18N.t('nkPause', { n: this.nm(t), s: this.scoreK(t) }) : '';
  },

  stepsHtml: function (id) {
    var r = this.rank(id), s = this.sel(id), w = this.won(id), html = '', i;
    for (i = 0; i <= this.max(); i++) {
      html += '<button type="button" class="nk-st md m' + (i + 1) + (i === s ? ' on' : '') + (i > r ? ' lock' : '') +
        '" data-n="' + i + '" title="' + (i > r ? this.lockText(i) : this.nm(i)) + '">' + this.icon(i, i > w) + '</button>';
    }
    return html;
  },
  lockText: function (n) { return I18N.t('nkLock', { m: this.nm(n), p: this.nm(n - 1) }); },
  cardHtml: function (id, on) {
    var r = this.rank(id), s = this.sel(id), html;
    html = '<span class="map-nk"><span class="nk-head"><b>' + I18N.t('nakal') + '</b>' +
      '<button type="button" class="nk-q" data-tip="nk">?</button><span class="nk-steps">' + this.stepsHtml(id);
    html += '</span></span>';
    if (on) {
      html += '<span class="nk-add"><b>' + this.nm(s) + ':</b> ' + (s > 0 ? '+ ' : '') + this.add(s) +
        (s === r && r < this.max() ? ', ' + I18N.t('nkNext', { m: this.nm(r + 1) }) : '') + '</span>' +
        '<span class="nk-bon">' + this.bonus(s) + '</span>';
    }
    return html + '</span>';
  }
};
