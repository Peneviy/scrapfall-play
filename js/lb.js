var LB = {
  on: false,
  base: '',
  tag: 0,
  rows: null,
  total: 0,
  me: null,
  at: 0,
  loading: false,
  live: null,
  plate: null,
  seasons: false,
  noArch: false,
  view: 0,
  tierView: 0,
  mapView: '',
  rowsTier: -1,

  init: function () {
    var m = window.Metrics;
    if (!m || !m.url || !m.uid || CFG.platform === 'yandex' || CFG.platform === 'crazygames') return;
    this.base = m.url.replace(/\/e$/, '');
    this.tag = this.tagOf(m.uid);
    try { this.words(); this.build(); this.on = true; } catch (e) { this.on = false; return; }
    var self = this;
    setTimeout(function () { self.resend(); }, 4000);
  },

  tagOf: function (uid) {
    var h = 0x811c9dc5;
    for (var i = 0; i < uid.length; i++) { h ^= uid.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 1000 + h % 9000;
  },

  rawName: function () {
    var s = (Save.data && Save.data.set.nick) || PF.playerName || '';
    return String(s).replace(/\s+/g, ' ').trim().slice(0, 32);
  },
  nm: function (name, tag) { return name || I18N.t('lbAnon', { n: tag }); },
  myName: function () { return this.nm(this.rawName().slice(0, 16), this.tag); },

  qs: function (s, tr) {
    var L = CFG.lb || {};
    if (tr === undefined) tr = window.Nakal ? Maps.lbTier(Nakal.tier()) : (L.tier | 0);
    return '&season=' + (s === undefined ? (L.season | 0) : s) + '&tier=' + (tr === 'all' ? 'all' : tr | 0);
  },

  _get: function (path, cb) {
    var done = false, fin = function (d) { if (!done) { done = true; cb(d); } };
    setTimeout(function () { fin(null); }, 8000);
    try {
      fetch(this.base + path, { mode: 'cors' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(fin).catch(function () { fin(null); });
    } catch (e) { fin(null); }
  },
  _post: function (path, body, cb) {
    if (PF.noSave) return;
    try {
      fetch(this.base + path, { method: 'POST', mode: 'cors', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain' } })
        .then(function (r) { return r.json().then(function (j) { cb(r.status, j); }, function () { cb(r.status, null); }); })
        .catch(function () { cb(0, null); });
    } catch (e) { cb(0, null); }
  },

  load: function (cb) {
    var self = this;
    var tr = window.Nakal ? Maps.lbTier(Nakal.tier()) : 0;
    if (this.rows && this.rowsTier === tr && Date.now() - this.at < 60000) { if (cb) cb(true); return; }
    if (this.loading) { if (cb) this.waits.push(cb); return; }
    this.loading = true;
    this._get('/lb/near?id=' + encodeURIComponent(Metrics.uid) + this.qs(undefined, tr), function (d) {
      self.loading = false;
      if (d && d.rows && d.tier !== undefined && d.tier !== tr) d = { rows: [], total: 0, season: d.season, arch: d.arch };
      if (d && d.rows) {
        self.rows = d.rows; self.total = d.total | 0; self.at = Date.now(); self.rowsTier = tr;
        self.seasons = d.season !== undefined;
        self.noArch = d.arch === 0;
        self.me = d.me ? { s: d.me.s, r: d.me.r } : null;
        if (!self.seasons) self.syncBest();
      }
      var ok = !!(d && d.rows), W = self.waits.splice(0);
      if (cb) cb(ok);
      for (var i = 0; i < W.length; i++) W[i](ok);
    });
  },
  waits: [],

  syncBest: function () {
    if (this._synced) return;
    this._synced = true;
    var b = Save.data && Save.data.best, sc = CFG.score;
    if (!b || !(b.score > 0) || (this.me && this.me.s >= b.score)) return;
    var t = Math.floor(b.time), l = b.level | 0;
    var k = Math.max(0, Math.ceil((b.score - t * sc.perSec - l * sc.perLvl) / sc.perKill));
    this.send({ v: 1, id: Metrics.uid, pf: CFG.platform, ver: CFG.version, name: this.rawName(),
      s: Math.floor(b.score), t: t, l: l, b: 0, k: k, old: 1 });
  },

  runStart: function () {
    if (!this.on) return;
    this.live = { x: -1, j: -1, rank: 0, next: '', gap: '', prev: '', lead: '', flashT: 0, flashAt: -1e9, pend: 0, who: null, best: 1e9 };
    this.plate.classList.toggle('off', !!Save.data.set.lbHide);
    this.plate.classList.add('hidden');
    var self = this;
    this.load(function () { if (self.live) self.tick(); });
  },

  idx: function (x) {
    var a = this.rows, lo = 0, hi = a.length;
    while (lo < hi) { var m = (lo + hi) >> 1; if (a[m][1] > x) lo = m + 1; else hi = m; }
    return lo;
  },

  rankAt: function (x, j) {
    var a = this.rows;
    if (!a.length || j === 0) return 1;
    if (j >= a.length) return this.total + 1;
    var r = a[j - 1], q = a[j];
    var lo = Math.max(r[0], j), hi = q[0] - 1;
    if (hi <= lo) return lo + 1;
    var f = (r[1] - x) / Math.max(1, r[1] - q[1]);
    return Math.round(lo + (hi - lo) * Math.min(1, Math.max(0, f))) + 1;
  },

  tick: function () {
    var L = this.live;
    if (!this.on || !L || !this.rows || !Game.running) return;
    var now = Game.time * 1000;
    var x = Game.finalScore();
    if (x !== L.x) {
      L.x = x;
      var j = this.idx(x);
      if (L.j >= 0 && j < L.j) { L.pend += L.j - j; L.who = this.rows[j]; }
      L.j = j;
      L.rank = this.rankAt(x, j);
      var up = j > 0 ? this.rows[j - 1] : null;
      var mine = this.me && this.me.s > x && (!up || this.me.s <= up[1]) ? this.me.s : 0;
      L.self = mine > 0;
      L.next = mine ? I18N.t('lbYou') + ', ' + this.myName() : (up ? this.nm(up[2], up[3]) : '');
      L.gap = mine ? '+' + U.num(mine - x + 1) : (up ? '+' + U.num(up[1] - x + 1) : '');
      var dn = j < this.rows.length ? this.rows[j] : null;
      L.prev = dn ? this.nm(dn[2], dn[3]) : '';
      L.lead = dn ? '-' + U.num(x - dn[1]) : '';
      if (L.rank < L.best) {
        if (L.rank === 1 && this.total > 0 && L.best > 1) this.flash(I18N.t('lbFirst'), now, true);
        else if (L.rank <= 10 && L.best > 10 && this.total >= 10) this.flash(I18N.t('lbTop10'), now, true);
        L.best = L.rank;
      }
    }
    if (L.pend && L.who && now - L.flashAt > 4000 && now > 2000) {
      this.flash(I18N.t('lbPassed', { n: this.nm(L.who[2], L.who[3]) }), now, false, L.pend > 1 ? '+' + (L.pend - 1) : '');
    }
    this.draw(now);
  },

  flash: function (text, now, big, more) {
    var L = this.live;
    L.flashT = now + (big ? 2200 : 1700);
    L.flashAt = now;
    L.flashText = text;
    L.flashMore = more || '';
    L.pend = 0; L.who = null;
    this.plate.classList.remove('flash');
    void this.plate.offsetWidth;
    this.plate.classList.add('flash');
  },

  draw: function (now) {
    var L = this.live, p = this.plate;
    p.classList.remove('hidden');
    var rank = '#' + L.rank;
    if (this._rank !== rank) { this._rank = rank; this._r.textContent = rank; }
    var fl = L.flashT > now;
    var n = L.next, g = L.next ? L.gap : '';
    var pt = fl ? L.flashText : L.prev, pg = fl ? L.flashMore : L.lead;
    if (this._n !== n) { this._n = n; this._nm.textContent = n; this._nx.classList.toggle('none', !n); }
    if (this._me !== !!L.self) { this._me = !!L.self; this._nx.classList.toggle('me', this._me); }
    if (this._g !== g) { this._g = g; this._gp.textContent = g; }
    if (this._p !== pt) { this._p = pt; this._pn.textContent = pt; this._pv.classList.toggle('hidden', !pt); }
    if (this._pl !== pg) { this._pl = pg; this._pg.textContent = pg; }
    if (!fl && p.classList.contains('flash') && now - L.flashAt > 1300) p.classList.remove('flash');
    p.classList.toggle('flashing', fl);
  },

  over: function (res) {
    var el = this.ovEl, self = this;
    if (!this.on || !el) return;
    this.ovRes = res;
    if (!res) { el.classList.add('hidden'); return; }
    if (window.Nakal && !Nakal.ranked(res.nakal, res.map)) {
      el.textContent = I18N.t('lbNkLock', { n: res.nakal, p: res.nakal - 1 });
      el.classList.remove('hidden');
      return;
    }
    if (!this.rows) {
      el.classList.add('hidden');
      this.load(function (ok) {
        if (ok && self.rows && self.ovRes === res && !UI.el('scrOver').classList.contains('hidden')) self.over(res);
      });
      return;
    }
    var r = this.rankAt(res.score, this.idx(res.score));
    var html = I18N.t('lbOver', { r: r });
    if (this.me && this.me.r && res.score > this.me.s && r < this.me.r) html += ' <s>' + I18N.t('lbUp', { r: this.me.r }) + '</s>';
    el.innerHTML = html;
    el.classList.remove('hidden');
    this.ovS = Math.floor(res.score);
    this.overFix();
  },

  overFix: function () {
    var v = this.verdict, el = this.ovEl;
    if (!v || !el || v.s !== this.ovS || el.classList.contains('hidden')) return;
    if (!v.ok && v.step) { el.textContent = I18N.t('lbNkLock', { n: v.step, p: v.step - 1 }); return; }
    if (!v.ok) { el.textContent = I18N.t('lbWait'); return; }
    if (v.best !== v.s || !(v.rank > 0)) return;
    var html = I18N.t('lbOver', { r: v.rank });
    if (v.prev > v.rank) html += ' <s>' + I18N.t('lbUp', { r: v.prev }) + '</s>';
    el.innerHTML = html;
  },

  body: function (res) {
    if (!this.on || !res || !(res.score > 0)) return null;
    if (window.Nakal && !Nakal.ranked(res.nakal, res.map)) return null;
    return {
      v: 1, id: Metrics.uid, pf: CFG.platform, ver: CFG.version, name: this.rawName(),
      s: Math.floor(res.score), t: Math.floor(res.time), l: res.level | 0, b: Game.bossKills | 0, k: res.kills | 0,
      se: CFG.lb.season | 0, tr: Maps.lbTier(res.nakal, res.map), w: res.won ? 1 : 0,
      a: this.aura(), bd: this.runBuild()
    };
  },

  submit: function (res) {
    var body = this.body(res);
    if (!body) return;
    this.live = null;
    this.verdict = null;
    this.send(body);
  },

  send: function (body) {
    var self = this;
    this._post('/lb', body, function (st, d) {
      if (st === 200 && d && d.ok && d.step) {
        self._pend(null, body);
        self.verdict = { s: body.s, ok: false, step: (body.tr | 0) & 7 };
      } else if (st === 200 && d && d.ok) {
        self.me = { s: d.best, r: d.rank };
        self._pend(null, body);
        self.verdict = { s: body.s, ok: true, best: d.best, rank: d.rank | 0, prev: d.prev | 0 };
        var set = Save.data.set;
        if (set.nick && d.name !== set.nick) { set.nick = d.name; Save.flush(false); }
      } else {
        if (st === 0 || st === 429 || st >= 500 || (st === 422 && d && (d.error === 'implausible' || (d.error === 'season' && body.tr > 7)))) self._pend(body);
        else self._pend(null, body);
        self.verdict = { s: body.s, ok: false };
      }
      self.overFix();
    });
  },

  _pkey: function (tr) { var mi = (tr | 0) >> 3; return mi > 0 ? 'sf_lbq' + mi : 'sf_lbq'; },
  _pend: function (body, sent) {
    try {
      var key = this._pkey((body || sent || {}).tr);
      var old = JSON.parse(localStorage.getItem(key) || 'null');
      if (body) {
        if (!old || body.s >= old.s) {
          if (!body.q) body.q = Date.now();
          localStorage.setItem(key, JSON.stringify(body));
        }
      } else if (old && sent && old.s <= sent.s) localStorage.removeItem(key);
    } catch (e) {}
  },

  resend: function () {
    for (var mi = 0; mi < CFG.maps.list.length; mi++) {
      try {
        var key = this._pkey(mi * 8);
        var b = JSON.parse(localStorage.getItem(key) || 'null');
        if (b && b.q && Date.now() - b.q > 14 * 864e5) { localStorage.removeItem(key); continue; }
        if (b && b.id === Metrics.uid) { b.name = this.rawName(); b.a = this.aura(); this.send(b); }
      } catch (e) {}
    }
  },

  board: function (list, view, tier, map) {
    var self = this, cur = CFG.lb.season | 0;
    view = view === undefined ? cur : view;
    var memMap = Save.data && Save.data.set.lbMap;
    if (!map) map = this.mapView || (Maps.byId(memMap) || memMap === 'world' ? memMap : 'world');
    if (view === 0 || (!Maps.byId(map) && map !== 'world')) map = CFG.maps.list[0].id;
    this.mapView = map;
    var mem = Save.data && Save.data.set.lbTier;
    if (tier === undefined && typeof mem === 'number' && mem >= 0 && mem <= CFG.nakal.max) tier = mem | 0;
    tier = view === 0 ? 0 : (tier === undefined ? (window.Nakal ? Nakal.sel() : 0) : tier);
    this.view = view;
    this.tierView = tier;
    this.boardList = list;
    var code = map === 'world' ? 'all' : Maps.lbTier(tier, map);
    this.markTabs();
    list.innerHTML = '';
    list.appendChild(this._line(I18N.t('lbLoading'), 'lb-head'));
    this.nickBtn.classList.remove('hidden');
    this._get('/lb/top?n=100&id=' + encodeURIComponent(Metrics.uid) + this.qs(view, code), function (d) {
      if (self.view !== view || self.tierView !== tier || self.mapView !== map) return;
      list.innerHTML = '';
      if (!d || !d.top) {
        list.appendChild(self._line(I18N.t('lbFail', { n: U.num(Maps.rec(map).best.score) }), 'lb-head'));
        return;
      }
      if (view !== 0 && d.tier !== undefined && d.tier !== code) {
        self.seasons = d.season !== undefined;
        self.markTabs();
        list.appendChild(self._line(I18N.t('lbMapWait'), 'lb-head'));
        return;
      }
      self.seasons = d.season !== undefined;
      self.noArch = d.arch === 0;
      self.markTabs();
      if (d.me && view === cur && code === self.rowsTier) self.me = { s: d.me.s, r: d.me.r };
      if (view === 0 && self.seasons) list.appendChild(self._line(I18N.t('lbArchiveHint'), 'lb-head lb-arch'));
      if (map === 'world') list.appendChild(self._line(I18N.t(d.sum ? 'lbSumHint' : 'lbAllHint'), d.sum ? 'lb-head lb-sum' : 'lb-head lb-arch'));
      list.appendChild(self._line(d.me ? I18N.t('lbYour', { r: d.me.r, t: d.total }) : I18N.t(view === 0 && self.seasons ? 'lbArchNo' : 'lbNoRec'), 'lb-head'));
      if (!d.top.length) { list.appendChild(self._line(I18N.t('boardEmpty'), 'board-row')); return; }
      for (var i = 0; i < d.top.length; i++) list.appendChild(self._row(d.top[i]));
      if (d.me) { var pin = self._row(d.me); pin.className += ' pin'; list.appendChild(pin); }
    });
  },

  markTabs: function () {
    var t = this.tabs;
    if (!t) return;
    t.classList.toggle('hidden', !this.seasons || this.noArch);
    var cur = CFG.lb.season | 0;
    this.tabSeason.textContent = I18N.t('lbSeason', { n: cur });
    this.tabSeason.classList.toggle('active', this.view === cur);
    this.tabArch.classList.toggle('active', this.view === 0);
    var tt = this.tiersEl;
    if (!tt) return;
    tt.classList.toggle('hidden', !this.seasons || this.view === 0 || this.mapView === 'world');
    for (var i = 0; i < this.tierBtns.length; i++) this.tierBtns[i].classList.toggle('on', i === this.tierView);
    var mt = this.mapsEl;
    if (mt) {
      mt.classList.toggle('hidden', !this.seasons || this.view === 0);
      for (i = 0; i < this.mapBtns.length; i++) {
        var mb = this.mapBtns[i], mid = mb.getAttribute('data-id');
        mb.classList.toggle('active', mid === this.mapView);
        mb.innerHTML = Icons.svg('lb_' + (mid === 'world' ? 'world' : (Maps.byId(mid) || {}).theme === 'sea' ? 'sea' : 'scrap'), 14) +
          '<span>' + I18N.t(mid === 'world' ? 'lbMapAll' : 'map_' + mid) + '</span>';
      }
    }
    this.fitHead();
  },

  fitHead: function () {
    var h = this.headEl, bl = this.boardList || document.getElementById('boardList');
    if (!h || !bl) return;
    bl.style.top = h.offsetHeight > 4 ? (h.offsetTop + h.offsetHeight + 6) + 'px' : '';
  },

  _line: function (text, cls) {
    var el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    return el;
  },

  aura: function () {
    var id = window.Cos && Save.data ? Save.data.aura : '';
    return id && id !== 'none' && Cos.owned('auras', id) ? id : undefined;
  },
  auraMark: function (el, id) {
    var it = id && window.Cos ? Cos.item('auras', id) : null;
    var ic = document.createElement('i');
    if (!it || !it.col) {
      if (el.parentNode) { ic.className = 'lb-au no'; el.parentNode.insertBefore(ic, el); }
      return;
    }
    ic.className = 'lb-au' + (it.rar >= 4 ? ' hi' : '');
    ic.style.setProperty('--au', it.col);
    ic.setAttribute('data-tip', 'c:auras:' + id + ':lb');
    if (el.parentNode) { el.parentNode.insertBefore(ic, el); el.setAttribute('data-tip', 'c:auras:' + id + ':lb'); }
    else el.insertBefore(ic, el.firstChild);
    el.style.color = it.col;
  },

  _row: function (e) {
    var row = document.createElement('div'), self = this;
    row.className = 'board-row' + (e.me ? ' me' : '');
    row.onclick = function () { self.card(e); };
    var a = document.createElement('span'); a.className = 'rank'; a.textContent = e.r;
    var b = document.createElement('span'); b.className = 'nm';
    b.textContent = e.me ? this.myName() : this.nm(e.n, e.g);
    var c = document.createElement('span'); c.className = 'lb-meta'; c.textContent = U.time(e.t) + ', ' + I18N.t('lbLvl', { n: e.l });
    var w = null;
    if (e.k !== undefined && this.mapView === 'world') { w = document.createElement('span'); w.className = 'lb-where'; w.innerHTML = this.where(e.k); }
    var d = document.createElement('span'); d.className = 'sc'; d.textContent = U.num(e.s);
    row.appendChild(a); row.appendChild(b); if (w) row.appendChild(w); row.appendChild(c); row.appendChild(d);
    this.auraMark(b, e.me ? this.aura() : e.a);
    return row;
  },

  where: function (k) {
    var m = CFG.maps.list[k >> 3];
    return Maps.name(m ? m.id : 'scrap') + ' ' + Nakal.icon(k % 8);
  },

  runBuild: function () {
    var p = Game.player;
    if (!p) return undefined;
    var on = function (o) { var a = []; for (var k in o) if (o[k]) a.push(k); return a; };
    return JSON.stringify({ c: p.char.id, g: p.gun.id, s: p.skills, e: on(p.evo), t: on(p.tr) });
  },
  parseBuild: function (d) {
    if (!d) return null;
    try { var b = typeof d === 'string' ? JSON.parse(d) : d; return b && b.c ? b : null; } catch (er) { return null; }
  },
  card: function (e) {
    var el = this.cardEl, self = this;
    if (!el) {
      el = this.cardEl = document.createElement('div');
      el.className = 'lb-card hidden';
      el.onclick = function () { el.classList.add('hidden'); };
      document.body.appendChild(el);
    }
    var bd = this.parseBuild(e.d), tier = this.view === 0 ? -1 : this.tierView;
    var nk = function (n) { return n < 0 ? '' : ', ' + Nakal.icon(n) + ' ' + Nakal.nm(n); };
    var where = Maps.name(this.mapView || Maps.sel()) + nk(tier);
    var tierName = function (k) { var wm = CFG.maps.list[k >> 3]; return Maps.name(wm ? wm.id : 'scrap') + nk(k % 8); };
    if (this.mapView === 'world' && e.k !== undefined) where = tierName(e.k);
    var sum = '';
    if (this.mapView === 'world' && e.p && e.p.length) {
      sum = '<div class="lbc-sum"><div class="lbc-sum-t">' + I18N.t('lbSumOf') + '</div>';
      e.p.forEach(function (q) { sum += '<div class="lbc-pr"><span>' + tierName(q[0]).replace(/^([^,]*), /, '$1 ') + '</span><b>' + U.num(q[1]) + '</b><s>#' + (q[2] | 0) + '</s></div>'; });
      sum += '<div class="lbc-pr tot"><span>' + I18N.t('lbSumTot') + '</span><b>' + U.num(e.s) + '</b><s></s></div></div>';
      where = I18N.t('lbBestRun', { w: where });
    }
    var cell = function (k, v) { return '<div><s>' + I18N.t(k) + '</s><b>' + v + '</b></div>'; };
    var h = '<div class="lbc-box"><div class="lbc-head"><span class="rank">#' + e.r + '</span><span class="nm"></span></div>' + sum +
      '<div class="lbc-map">' + where + '</div>' +
      '<div class="lbc-grid">' + cell('lbCardS', U.num(this.mapView === 'world' && e.x ? e.x : e.s)) + cell('lbCardT', U.time(e.t)) + cell('lbCardL', e.l) + cell('lbCardB', e.b | 0) + '</div>';
    if (bd) {
      var ch = Content.char(bd.c), gun = Content.gun(bd.g), ev = bd.e || [], sk = '', tr = '', id;
      h += '<div class="lbc-car"><b>' + (ch ? I18N.name(ch) : bd.c) + '</b> + ' + (gun ? I18N.name(gun) : bd.g) + (ev.indexOf(bd.g) >= 0 ? ' ★' : '') + '</div>';
      for (id in bd.s || {}) {
        var s = Skills.byId(id);
        if (s) sk += '<i' + (ev.indexOf(id) >= 0 ? ' class="evo"' : '') + '>' + Glyph.html(s.ic, s.col || '#ffd27d') + (ev.indexOf(id) >= 0 ? '★' : '') + (bd.s[id] | 0) + '</i>';
      }
      (bd.t || []).forEach(function (b) { var T = Trophy.byBoss(b), B = Bosses.byId(b); if (T && B) tr += '<i class="troph">' + Glyph.html(T.ic, B.trim) + '</i>'; });
      h += '<div class="lbc-sk">' + sk + tr + '</div>';
    } else h += '<p class="lbc-no">' + I18N.t('lbCardNo') + '</p>';
    if (e.v || e.w) {
      var dt = '';
      if (e.w) { try { dt = new Date(e.w + 'T12:00:00Z').toLocaleDateString(I18N.lang, { timeZone: 'UTC' }); } catch (er) { dt = e.w; } }
      h += '<p class="lbc-ver">' + (e.v ? I18N.t('lbCardV', { v: this.verNow(String(e.v).replace(/[<>&"]/g, '')), d: dt }) : dt) + '</p>';
    }
    el.innerHTML = h + '</div>';
    var nm = el.querySelector('.nm');
    nm.textContent = e.me ? this.myName() : this.nm(e.n, e.g);
    this.auraMark(nm, e.me ? this.aura() : e.a);
    el.classList.remove('hidden');
    Snd.play('pick');
  },

  verNow: function (v) {
    var m = /^0\.20\.(\d+)(.*)$/.exec(v);
    if (m) return '2.' + m[1] + m[2];
    m = /^0\.1(\d)\.(\d+)(.*)$/.exec(v);
    if (m) return '1.' + m[1] + '.' + m[2] + m[3];
    return v;
  },

  setNick: function (v) {
    var self = this, set = Save.data.set;
    v = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    if (v === (set.nick || '')) return;
    set.nick = v;
    this._nickAt = Date.now();
    Save.flush(true);
    this._post('/lb/name', { v: 1, id: Metrics.uid, name: this.rawName() }, function (st, d) {
      if (st !== 200 || !d) { UI.toast(I18N.t('lbNickOk')); return; }
      if (v && d.name !== v) {
        set.nick = d.name; Save.flush(true);
        self.nickIn.value = d.name;
        UI.toast(I18N.t('lbNickBad', { n: self.myName() }));
      } else UI.toast(I18N.t('lbNickOk'));
    });
  },

  build: function () {
    var self = this, $ = function (id) { return document.getElementById(id); };

    var p = document.createElement('div');
    p.id = 'lbPlate';
    p.className = 'lb-plate hidden';
    p.innerHTML = '<div class="lbp-body"><div class="lbp-next"><span></span><s></s></div>' +
      '<div class="lbp-rank"><i data-i18n="lbWorld"></i><b></b></div>' +
      '<div class="lbp-prev hidden"><span></span><s></s></div></div>';
    ($('hudRight') || $('hud')).appendChild(p);
    this.plate = p;
    this._r = p.querySelector('.lbp-rank b');
    this._nx = p.querySelector('.lbp-next');
    this._nm = p.querySelector('.lbp-next span');
    this._gp = p.querySelector('.lbp-next s');
    this._pv = p.querySelector('.lbp-prev');
    this._pn = p.querySelector('.lbp-prev span');
    this._pg = p.querySelector('.lbp-prev s');
    var toggle = function (e) {
      e.preventDefault(); e.stopPropagation();
      var off = !p.classList.contains('off');
      p.classList.toggle('off', off);
      Save.data.set.lbHide = off ? 1 : 0;
      Save.flush(false);
    };
    p.addEventListener('click', toggle);

    var ov = document.createElement('em');
    ov.id = 'ovWorld';
    ov.className = 'ov-world hidden';
    var sc = $('ovScore');
    sc.parentNode.insertBefore(ov, sc);
    this.ovEl = ov;

    var row = document.createElement('label');
    row.className = 'sw nick';
    row.innerHTML = '<span data-i18n="lbNick"></span><b class="nick-box"><input type="text" id="setNick" maxlength="16" autocomplete="off" spellcheck="false" enterkeyhint="done">' +
      '<button type="button" id="setNickOk" class="nick-ok">OK</button></b>';
    var list = document.querySelector('.settings-list');
    list.insertBefore(row, list.querySelector('.lang-row'));
    var inp = row.querySelector('input');
    this.nickIn = inp;
    ['keydown', 'keyup'].forEach(function (ev) {
      inp.addEventListener(ev, function (e) {
        e.stopPropagation();
        if (ev === 'keydown' && e.key === 'Enter') inp.blur();
      });
    });
    inp.addEventListener('change', function () { self.setNick(inp.value); });
    var ok = row.querySelector('.nick-ok');
    var norm = function (v) { return String(v || '').replace(/s+/g, ' ').trim().slice(0, 16); };
    var dirty = function () { ok.classList.toggle('on', norm(inp.value) !== (Save.data.set.nick || '')); };
    inp.addEventListener('input', dirty);
    ok.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (norm(inp.value) !== (Save.data.set.nick || '')) self.setNick(inp.value);
      else if (Date.now() - (self._nickAt || 0) > 1500) UI.toast(I18N.t('lbNickOk'));
      inp.blur(); dirty();
    });
    var fill = function () {
      inp.value = Save.data.set.nick || '';
      inp.placeholder = PF.playerName ? String(PF.playerName).slice(0, 16) : I18N.t('lbAnon', { n: self.tag });
      dirty();
    };
    $('btnSettings').addEventListener('click', fill);

    var nbtn = document.createElement('button');
    nbtn.id = 'lbNickBtn';
    nbtn.className = 'btn hidden';
    nbtn.setAttribute('data-i18n', 'lbNickBtn');
    nbtn.onclick = function () { UI.show('scrSettings'); fill(); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50); };
    $('scrBoard').appendChild(nbtn);
    this.nickBtn = nbtn;

    var tabs = document.createElement('div');
    tabs.id = 'lbTabs';
    tabs.className = 'lb-tabs hidden';
    tabs.innerHTML = '<button type="button" class="btn lbt"></button><button type="button" class="btn lbt" data-i18n="lbArchive"></button>';
    var bl = $('boardList');
    bl.parentNode.insertBefore(tabs, bl);
    this.tabs = tabs;
    this.tabSeason = tabs.children[0];
    this.tabArch = tabs.children[1];
    this.tabSeason.onclick = function () { if (self.view !== (CFG.lb.season | 0)) self.board(bl, CFG.lb.season | 0); };
    this.tabArch.onclick = function () { if (self.view !== 0) self.board(bl, 0); };

    var tiers = document.createElement('div');
    tiers.id = 'lbTiers';
    tiers.className = 'lb-tiers hidden';
    tiers.innerHTML = '<i data-i18n="nakal"></i>';
    this.tierBtns = [];
    for (var ti = 0; ti <= CFG.nakal.max; ti++) {
      var tb = document.createElement('button');
      tb.type = 'button'; tb.className = 'nk-st md m' + (ti + 1); tb.setAttribute('data-n', ti);
      tb.innerHTML = Nakal.icon(ti); tb.title = Nakal.nm(ti);
      tb.onclick = function () {
        var n = +this.getAttribute('data-n');
        if (Save.data) { Save.data.set.lbTier = n; Save.flush(false); }
        if (n !== self.tierView) self.board(bl, self.view, n);
      };
      tiers.appendChild(tb); this.tierBtns.push(tb);
    }
    var maps = document.createElement('div');
    maps.id = 'lbMaps';
    maps.className = 'lb-tabs lb-maps hidden';
    this.mapBtns = [];
    var mapIds = ['world'].concat(CFG.maps.list.map(function (m) { return m.id; }));
    for (var mi = 0; mi < mapIds.length; mi++) {
      var mb = document.createElement('button');
      mb.type = 'button'; mb.className = 'btn lbt'; mb.setAttribute('data-id', mapIds[mi]);
      mb.onclick = function () {
        var id = this.getAttribute('data-id');
        if (Save.data) { Save.data.set.lbMap = id; Save.flush(false); }
        if (id !== self.mapView) self.board(bl, self.view, self.tierView, id);
      };
      maps.appendChild(mb); this.mapBtns.push(mb);
    }
    this.mapsEl = maps;
    var head = document.createElement('div');
    head.id = 'lbHead';
    bl.parentNode.insertBefore(head, bl);
    head.appendChild(tabs); head.appendChild(maps); head.appendChild(tiers);
    this.headEl = head;
    this.tiersEl = tiers;
    window.addEventListener('resize', function () { self.fitHead(); });

    document.documentElement.classList.add('lb-on');
    I18N.apply();
  },

  words: function () {
    var W = {
      ru: { lbSumOf: 'Из чего сумма', lbSumTot: 'Итого', lbBestRun: 'Лучший забег: {w}', lbMapAll: 'МИР', lbCardV: 'патч {v}, {d}', lbWhereNk: 'Н{n}', lbAllHint: 'Лучший результат каждого игрока со всех карт и ступеней НАКАЛА', lbSumHint: 'Сумма лучших очков со всех карт и ступеней НАКАЛА', lbCardNk: 'НАКАЛ {n}', lbCardS: 'очки', lbCardT: 'время', lbCardL: 'уровень', lbCardB: 'боссов', lbCardNo: 'Сборка не записана: рекорд поставлен до 3.26', lbWorld: 'мир', lbAnon: 'Игрок #{n}', lbPassed: 'обогнал {n}', lbYou: 'вы', lbTop10: 'ТОП-10 мира!', lbFirst: '№1 в мире!',
        lbYour: 'Твоё место в мире: #{r} из {t}', lbNoRec: 'Сыграй рейд, чтобы попасть в мировой рейтинг', lbLoading: 'Загружаю рейтинг...',
        lbFail: 'Рейтинг не загрузился. Твой рекорд: {n}', lbNick: 'Ник в рейтинге', lbNickBtn: 'Сменить ник', lbNickOk: 'Ник сохранён',
        lbNickBad: 'Такой ник не подойдёт, в рейтинге будет {n}', lbOver: '#{r} в мире', lbUp: 'было #{r}', lbLvl: 'ур. {n}',
        lbSeason: 'Сезон {n}', lbArchive: 'Архив', lbArchiveHint: 'Рекорды до финала (до версии 2.44)', lbArchNo: 'В архиве твоих очков нет', lbWait: 'место уточняется', lbNkLock: 'рейтинг НАКАЛА {n} - после победы на НАКАЛЕ {p}', lbMapWait: 'Таблица этой карты появится чуть позже. Результаты не пропадут' },
      en: { lbSumOf: 'Where the sum comes from', lbSumTot: 'Total', lbBestRun: 'Best run: {w}', lbMapAll: 'WORLD', lbCardV: 'patch {v}, {d}', lbWhereNk: 'H{n}', lbAllHint: 'Best result of every player across all maps and HEAT tiers', lbSumHint: 'Sum of best scores across all maps and HEAT tiers', lbCardNk: 'HEAT {n}', lbCardS: 'score', lbCardT: 'time', lbCardL: 'level', lbCardB: 'bosses', lbCardNo: 'No build saved: record set before 3.26', lbWorld: 'world', lbAnon: 'Player #{n}', lbPassed: 'passed {n}', lbYou: 'you', lbTop10: 'World top 10!', lbFirst: '#1 in the world!',
        lbYour: 'Your world place: #{r} of {t}', lbNoRec: 'Play a raid to join the world ranking', lbLoading: 'Loading ranking...',
        lbFail: 'Ranking did not load. Your best: {n}', lbNick: 'Name in ranking', lbNickBtn: 'Change name', lbNickOk: 'Name saved',
        lbNickBad: 'That name will not do, the ranking shows {n}', lbOver: '#{r} world', lbUp: 'was #{r}', lbLvl: 'lv {n}',
        lbSeason: 'Season {n}', lbArchive: 'Archive', lbArchiveHint: 'Records from before the finale (before 2.44)', lbArchNo: 'No score of yours in the archive', lbWait: 'rank pending', lbNkLock: 'HEAT {n} ranking opens after a win on HEAT {p}', lbMapWait: 'This map gets its ranking a bit later. Results are kept' },
      tr: { lbSumOf: 'Toplam nereden geliyor', lbSumTot: 'Toplam', lbBestRun: 'En iyi koşu: {w}', lbMapAll: 'DÜNYA', lbCardV: 'yama {v}, {d}', lbWhereNk: 'K{n}', lbAllHint: 'Her oyuncunun tüm haritalar ve KIZIŞMA kademelerindeki en iyi sonucu', lbSumHint: 'Tüm haritalar ve KIZIŞMA kademelerindeki en iyi puanların toplamı', lbCardNk: 'KIZIŞMA {n}', lbCardS: 'puan', lbCardT: 'süre', lbCardL: 'seviye', lbCardB: 'boss', lbCardNo: 'Yapı kaydı yok: rekor 3.26 öncesi', lbWorld: 'dünya', lbAnon: 'Oyuncu #{n}', lbPassed: '{n} geçildi', lbYou: 'sen', lbTop10: 'Dünya ilk 10!', lbFirst: 'Dünyada 1 numara!',
        lbYour: 'Dünya sıran: #{r} / {t}', lbNoRec: 'Dünya sıralamasına girmek için bir baskın oyna', lbLoading: 'Sıralama yükleniyor...',
        lbFail: 'Sıralama yüklenmedi. En iyin: {n}', lbNick: 'Sıralamadaki adın', lbNickBtn: 'Adını değiştir', lbNickOk: 'Ad kaydedildi',
        lbNickBad: 'Bu ad olmaz, sıralamada {n} görünecek', lbOver: 'dünyada #{r}', lbUp: 'önce #{r}', lbLvl: 'sv {n}',
        lbSeason: 'Sezon {n}', lbArchive: 'Arşiv', lbArchiveHint: 'Finalden önceki rekorlar (2.44 öncesi)', lbArchNo: 'Arşivde puanın yok', lbWait: 'sıra bekleniyor', lbNkLock: 'KIZIŞMA {n} sıralaması KIZIŞMA {p} zaferinden sonra açılır', lbMapWait: 'Bu haritanın sıralaması biraz sonra gelecek. Sonuçlar saklanıyor' },
      de: { lbSumOf: 'Woraus die Summe besteht', lbSumTot: 'Gesamt', lbBestRun: 'Bester Lauf: {w}', lbMapAll: 'WELT', lbCardV: 'Patch {v}, {d}', lbWhereNk: 'H{n}', lbAllHint: 'Bestes Ergebnis jedes Spielers über alle Karten und HITZE-Stufen', lbSumHint: 'Summe der besten Punkte über alle Karten und HITZE-Stufen', lbCardNk: 'HITZE {n}', lbCardS: 'Punkte', lbCardT: 'Zeit', lbCardL: 'Stufe', lbCardB: 'Bosse', lbCardNo: 'Kein Build gespeichert: Rekord vor 3.26', lbWorld: 'welt', lbAnon: 'Spieler #{n}', lbPassed: '{n} überholt', lbYou: 'du', lbTop10: 'Welt-Top 10!', lbFirst: 'Platz 1 weltweit!',
        lbYour: 'Dein Weltplatz: #{r} von {t}', lbNoRec: 'Spiel einen Raid, um in die Weltrangliste zu kommen', lbLoading: 'Rangliste lädt...',
        lbFail: 'Rangliste nicht geladen. Dein Bestwert: {n}', lbNick: 'Name in der Rangliste', lbNickBtn: 'Namen ändern', lbNickOk: 'Name gespeichert',
        lbNickBad: 'Dieser Name geht nicht, angezeigt wird {n}', lbOver: 'Welt #{r}', lbUp: 'vorher #{r}', lbLvl: 'St. {n}',
        lbSeason: 'Saison {n}', lbArchive: 'Archiv', lbArchiveHint: 'Rekorde vor dem Finale (vor 2.44)', lbArchNo: 'Im Archiv hast du keine Punkte', lbWait: 'Platz wird geprüft', lbNkLock: 'Rangliste HITZE {n} erst nach einem Sieg auf HITZE {p}', lbMapWait: 'Die Rangliste dieser Karte kommt etwas später. Ergebnisse bleiben erhalten' },
      es: { lbSumOf: 'De dónde sale la suma', lbSumTot: 'Total', lbBestRun: 'Mejor partida: {w}', lbMapAll: 'MUNDO', lbCardV: 'parche {v}, {d}', lbWhereNk: 'C{n}', lbAllHint: 'El mejor resultado de cada jugador en todos los mapas y niveles de CALOR', lbSumHint: 'Suma de las mejores puntuaciones en todos los mapas y niveles de CALOR', lbCardNk: 'CALOR {n}', lbCardS: 'puntos', lbCardT: 'tiempo', lbCardL: 'nivel', lbCardB: 'jefes', lbCardNo: 'Sin build guardada: récord anterior a 3.26', lbWorld: 'mundo', lbAnon: 'Jugador #{n}', lbPassed: 'superaste a {n}', lbYou: 'tú', lbTop10: '¡Top 10 mundial!', lbFirst: '¡N.º 1 del mundo!',
        lbYour: 'Tu puesto mundial: #{r} de {t}', lbNoRec: 'Juega una incursión para entrar en el ranking mundial', lbLoading: 'Cargando ranking...',
        lbFail: 'El ranking no cargó. Tu mejor marca: {n}', lbNick: 'Nombre en el ranking', lbNickBtn: 'Cambiar nombre', lbNickOk: 'Nombre guardado',
        lbNickBad: 'Ese nombre no vale, se verá {n}', lbOver: 'mundo #{r}', lbUp: 'antes #{r}', lbLvl: 'nv {n}',
        lbSeason: 'Temporada {n}', lbArchive: 'Archivo', lbArchiveHint: 'Récords de antes del final (antes de 2.44)', lbArchNo: 'No tienes puntos en el archivo', lbWait: 'puesto pendiente', lbNkLock: 'el ranking de CALOR {n} se abre tras ganar en CALOR {p}', lbMapWait: 'El ranking de este mapa llegará un poco más tarde. Los resultados se guardan' },
      pt: { lbSumOf: 'De onde vem a soma', lbSumTot: 'Total', lbBestRun: 'Melhor partida: {w}', lbMapAll: 'MUNDO', lbCardV: 'patch {v}, {d}', lbWhereNk: 'C{n}', lbAllHint: 'O melhor resultado de cada jogador em todos os mapas e níveis de CALOR', lbSumHint: 'Soma das melhores pontuações em todos os mapas e níveis de CALOR', lbCardNk: 'CALOR {n}', lbCardS: 'pontos', lbCardT: 'tempo', lbCardL: 'nível', lbCardB: 'chefes', lbCardNo: 'Sem build salva: recorde anterior à 3.26', lbWorld: 'mundo', lbAnon: 'Jogador #{n}', lbPassed: 'passou {n}', lbYou: 'você', lbTop10: 'Top 10 mundial!', lbFirst: 'Nº 1 do mundo!',
        lbYour: 'Sua posição mundial: #{r} de {t}', lbNoRec: 'Jogue uma incursão para entrar no ranking mundial', lbLoading: 'Carregando ranking...',
        lbFail: 'O ranking não carregou. Seu melhor: {n}', lbNick: 'Nome no ranking', lbNickBtn: 'Mudar nome', lbNickOk: 'Nome salvo',
        lbNickBad: 'Esse nome não serve, aparecerá {n}', lbOver: 'mundo #{r}', lbUp: 'antes #{r}', lbLvl: 'nv {n}',
        lbSeason: 'Temporada {n}', lbArchive: 'Arquivo', lbArchiveHint: 'Recordes de antes do final (antes de 2.44)', lbArchNo: 'Você não tem pontos no arquivo', lbWait: 'posição pendente', lbNkLock: 'o ranking de CALOR {n} abre após vencer no CALOR {p}', lbMapWait: 'O ranking deste mapa chega um pouco depois. Os resultados ficam guardados' }
    };
    for (var l in W) {
      if (!I18N[l]) continue;
      for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k];
    }
  }
};
LB.init();
