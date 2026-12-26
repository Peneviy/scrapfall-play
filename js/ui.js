var UI = {
  screens: ['scrLoading', 'scrMenu', 'scrShop', 'scrBuy', 'scrBoard', 'scrMaps', 'scrSettings', 'scrLevel', 'scrPause', 'scrOver'],
  tab: 'chars',
  lastCrate: -999,
  cards: [],
  toastT: 0,

  el: function (id) { return document.getElementById(id); },

  init: function () {
    var self = this;
    Icons.apply();
    this.el('verText').textContent = CFG.version;
    var vt = document.querySelectorAll('.ver-tag');
    for (var vi = 0; vi < vt.length; vi++) vt[vi].textContent = 'v' + CFG.version;
    var taps = document.querySelectorAll('.ver-tap'), tapN = 0, tapT = 0;
    var onTap = function () {
      var now = Date.now();
      tapN = now - tapT < 900 ? tapN + 1 : 1;
      tapT = now;
      if (tapN >= 3) { tapN = 0; self.sndDbg(); }
    };
    for (vi = 0; vi < taps.length; vi++) taps[vi].addEventListener('click', onTap);

    this.el('btnPlay').onclick = function () { self.startRun(); };
    this.el('btnShop').onclick = function () { self.openShop(); };
    this.el('btnModules').onclick = function () { self.openShop('upgrades'); };
    this.el('btnBoard').onclick = function () { self.openBoard(); };
    this.el('menuMap').onclick = function () { Snd.play('pick'); self.openMaps(); };
    this.el('btnSettings').onclick = function () { self.show('scrSettings'); };
    this.el('btnFreeCoins').onclick = function () { self.freeCoins(); };

    var backs = document.querySelectorAll('[data-back]');
    for (var i = 0; i < backs.length; i++) backs[i].onclick = function () { self.show('scrMenu'); self.refreshMenu(); };

    var tabs = document.querySelectorAll('.tab');
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].onclick = function () {
        var t = this.getAttribute('data-tab');
        var all = document.querySelectorAll('.tab');
        for (var k = 0; k < all.length; k++) all[k].classList.toggle('active', all[k] === this);
        self.tab = t;
        self.renderShop();
      };
    }

    this.el('btnPause').onclick = function () { self.togglePause(); };
    this.el('btnResume').onclick = function () { self.togglePause(); };
    this.el('btnQuit').onclick = function () { self.quitAsk(); };
    this.el('gfxLostGo').onclick = function () { self.gfxLostEnd(false); };
    this.el('gfxLostQuit').onclick = function () { self.gfxLostEnd(true); };
    this.el('btnAimMode').onclick = function () { self.toggleAim(); this.blur(); };
    this.el('abAim').onclick = function () { self.toggleAim(); this.blur(); };
    this.el('abPause').onclick = function () { this.blur(); self.togglePause(); };
    this.el('abDash').onclick = function () { this.blur(); Input.dashWanted = true; };

    this.el('btnReroll').onclick = function () { self.reroll(); };
    this.el('btnSkip').onclick = function () { self.skipCards(); };
    this.el('btnRevive').onclick = function () { self.revive(); };
    this.el('btnDouble').onclick = function () { self.doubleCoins(); };
    this.el('btnAgain').onclick = function () { self.again(); };
    this.el('btnRefight').onclick = function () { Refight.go(); };
    this.el('btnToMenu').onclick = function () { self.finishToMenu(); };
    this.el('btnWinNext').onclick = function () { self.winNext(); };
    this.el('btnWinTake').onclick = function () { self.finishToMenu('upgrades'); };
    this.el('btnWinDouble').onclick = function () { self.winDouble(); };
    if (CFG.xmas && Models.xmas()) { this.el('btnDouble').classList.add('xmas'); this.el('btnWinDouble').classList.add('xmas'); }
    this.tipInit();
    this.pauseSpinInit();
    this.el('btnAuth').onclick = function () {
      PF.auth(function (ok) { if (ok) self.openBoard(); });
    };

    var set = Save.data.set;
    this.el('setSfx').checked = !!set.sfx;
    this.el('setMusic').checked = !!set.music;
    this.el('setShake').checked = !!set.shake;
    this.el('pauseShake').checked = !!set.shake;
    this.el('pauseSfx').checked = !!set.sfx;
    this.el('pauseMusic').checked = !!set.music;
    this.el('setSfx').onchange = function () { self.setSound('sfx', this.checked); };
    this.el('setMusic').onchange = function () { self.setSound('music', this.checked); };
    this.el('pauseSfx').onchange = function () { self.setSound('sfx', this.checked); };
    this.el('pauseMusic').onchange = function () { self.setSound('music', this.checked); };
    this.syncVol();
    this.el('setVol').oninput = function () { self.setVol(this.value / 100, false); };
    this.el('pauseVol').oninput = function () { self.setVol(this.value / 100, false); };
    this.el('setVol').onchange = function () { self.setVol(this.value / 100, true); };
    this.el('pauseVol').onchange = function () { self.setVol(this.value / 100, true); };
    var zin = function () { Game.setZoomPct(+this.value); self.syncZoom(); };
    this.el('setZoom').oninput = zin; this.el('pauseZoom').oninput = zin;
    this.syncZoom();
    var shakeSet = function () {
      Save.data.set.shake = this.checked ? 1 : 0;
      self.el('setShake').checked = self.el('pauseShake').checked = this.checked;
      if (!this.checked) FX.shakeAmt = FX.shakeX = FX.shakeY = 0;
      Save.flush(true);
    };
    this.el('setShake').onchange = shakeSet;
    this.el('pauseShake').onchange = shakeSet;
    Quality.start(View3D.weak);
    var qb = document.querySelectorAll('#setQ .btn, #pauseQ .btn');
    for (var qi = 0; qi < qb.length; qi++) {
      qb[qi].onclick = function () { Quality.choose(this.getAttribute('data-q')); self.markQ(); };
    }
    this.markQ();
    var vb = document.querySelectorAll('#setView .btn');
    for (var vi = 0; vi < vb.length; vi++) {
      vb[vi].onclick = function () { self.setView(this.getAttribute('data-v')); };
    }
    this.markView();
    this.el('setDashL').checked = !!set.dashL;
    this.el('setDashL').onchange = function () { set.dashL = this.checked ? 1 : 0; Input.dashSide(); Save.flush(true); };

    var row = document.querySelector('.lang-row');
    if (row) {
      row.innerHTML = '';
      for (var li = 0; li < I18N.langs.length; li++) {
        var lb = document.createElement('button');
        lb.className = 'btn lang';
        lb.setAttribute('data-lang', I18N.langs[li]);
        lb.textContent = I18N.langs[li].toUpperCase();
        row.appendChild(lb);
      }
    }
    var langs = document.querySelectorAll('.btn.lang');
    for (var m = 0; m < langs.length; m++) {
      langs[m].onclick = function () {
        var l = this.getAttribute('data-lang');
        Save.data.set.lang = l;
        if (!PF.noSave) try { localStorage.setItem('scrapfall_lang', l); } catch (e) {}
        Save.flush(true);
        I18N.set(l);
        self.markLang();
        self.syncAim();
        self.refreshMenu();
      };
    }
    this.markLang();
    this.syncAim();
  },

  toggleAim: function () {
    var s = Save.data.set;
    s.aim = s.aim === 'mouse' ? 'auto' : 'mouse';
    Save.flush(true);
    this.syncAim();
    this.toast(I18N.t(s.aim === 'mouse' ? 'aimMouse' : 'aimAuto'));
  },

  syncAim: function () {
    var key = Save.data.set.aim === 'mouse' ? 'aimMouse' : 'aimAuto', txt = I18N.t(key);
    this.el('abAimText').setAttribute('data-i18n', key);
    this.el('btnAimMode').setAttribute('data-i18n', key);
    this.el('abAimText').textContent = txt;
    this.el('btnAimMode').textContent = txt;
  },

  markQ: function () {
    var qb = document.querySelectorAll('#setQ .btn, #pauseQ .btn');
    for (var i = 0; i < qb.length; i++) qb[i].classList.toggle('active', qb[i].getAttribute('data-q') === Save.data.set.q);
  },

  setView: function (v) {
    var flat = v === '2d';
    if (flat === !View3D.on) { this.markView(); return; }
    if (!View3D.setFlat(flat)) { this.toast(I18N.t('view3dNo')); this.markView(); return; }
    Save.data.set.view = flat ? '2d' : '3d';
    Save.flush(true);
    this.markView();
    this.refreshMenu();
  },

  markView: function () {
    var flat = !View3D.on;
    var vb = document.querySelectorAll('#setView .btn');
    for (var i = 0; i < vb.length; i++) {
      var d3 = vb[i].getAttribute('data-v') === '3d';
      vb[i].classList.toggle('active', d3 !== flat);
      if (d3) vb[i].disabled = flat && !Game.ctxAlpha;
    }
    this.el('setViewNo').classList.toggle('hidden', !(flat && !Game.ctxAlpha));
    this.el('setQRow').classList.toggle('hidden', flat);
    this.el('pauseQRow').classList.toggle('hidden', flat);
  },

  markLang: function () {
    var langs = document.querySelectorAll('.btn.lang');
    for (var i = 0; i < langs.length; i++) {
      langs[i].classList.toggle('active', langs[i].getAttribute('data-lang') === I18N.lang);
    }
  },

  show: function (id) {
    if (Game.fit) Fit.end();
    this.bossViewClose();
    for (var i = 0; i < this.screens.length; i++) {
      this.el(this.screens[i]).classList.toggle('hidden', this.screens[i] !== id);
    }
    this.el('hud').classList.add('hidden');
    this.tipHide();
  },

  hideAll: function () {
    for (var i = 0; i < this.screens.length; i++) this.el(this.screens[i]).classList.add('hidden');
    this.tipHide();
  },

  adToast: function (why) {
    this.toast(I18N.t(why === 'closed' ? 'adClosed' : 'adFail'));
  },

  perkHtml: function (ch) {
    var k = ch.pk;
    if (!k) return '';
    var up = [], dn = [], D = k.dbf || {}, id;
    if (k.on) up.push(I18N.t('pkOn_' + k.on));
    var fast = [], slow = [];
    for (id in D) (D[id] > 1 ? fast : slow).push(I18N.t('debuff_' + id));
    if (fast.length) up.push(I18N.t('pkFast', { n: fast.join(', ') }));
    if (slow.length) dn.push(I18N.t('pkSlow', { n: slow.join(', ') }));
    var nk = ch.nk ? I18N.t('nkPerk', { m1: Nakal.nm(1), a: Player.nkText(ch, 1), m2: '\u0001' + Nakal.nm(2), b: Player.nkText(ch, 2, true) }).split(/,\s*\u0001/).map(function (s, i) {
      return '<em class="pk-nk m' + (i + 2) + '"><span class="medal m' + (i + 2) + '"></span>' + s + '</em>';
    }).join('') : '';
    return '<div class="perk">' + (up.length ? '<i>▲ ' + up.join(', ') + '</i>' : '') + (dn.length ? '<s>▼ ' + dn.join(', ') + '</s>' : '') + nk + '</div>';
  },

  bossTicks: function () {
    var pad = this.el('bossBar').classList.contains('mini') ? 2 : 3, key = Game.w + 'x' + Game.h + ':' + pad;
    if (this.ticksK === key) return;
    var w = this.el('bossTrack').clientWidth;
    if (!w) return;
    this.ticksK = key;
    var inner = w - pad * 2, h = '';
    for (var k = 1; k < 10; k++) h += '<b style="left:' + (pad + Math.round(inner * k / 10) - 1) + 'px"></b>';
    this.el('bossTicks').innerHTML = h;
  },

  toast: function (text) {
    var t = this.el('toast');
    t.textContent = text;
    var over = document.querySelector('.screen:not(.hidden)');
    t.classList.toggle('ingame', !!(Game.running && !over && !Game.fit));
    t.classList.toggle('fit', !!Game.fit);
    t.style.bottom = '';
    if (t.classList.contains('ingame')) {
      var hb = document.querySelector('.hud-bottom'), hr = hb && hb.getBoundingClientRect();
      if (hr && hr.height) {
        var need = window.innerHeight - hr.top + 8, cur = parseFloat(getComputedStyle(t).bottom) || 0;
        if (need > cur && need < window.innerHeight * 0.45) t.style.bottom = Math.round(need) + 'px';
      }
    }
    t.classList.remove('hidden');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(function () { t.classList.add('hidden'); }, 1900);
  },

  syncAdButtons: function () {
    var off = !PF.canReward();
    this.el('btnFreeCoins').classList.toggle('hidden', off);
    this.adSums();
    this.el('btnReroll').classList.toggle('hidden', off || (Game.running && Nakal.has(7)));
    this.syncSkip(off);
    if (off) {
      this.el('btnRevive').classList.add('hidden');
      this.el('btnDouble').classList.add('hidden');
    }
  },

  crateCoins: function () { return Math.round(CFG.ads.freeCoins * Save.mult().loot); },
  adSums: function () {
    var add = '+' + U.num(Math.round((Game.payout || 0) * (CFG.ads.lootX - 1)));
    this.el('crateSum').textContent = '+' + U.num(this.crateCoins());
    this.el('dblSum').textContent = add;
    this.el('winDblSum').textContent = add;
  },

  refreshMenu: function () {
    var d = Save.data;
    this.syncAdButtons();
    var mid = Maps.sel();
    this.el('menuBest').textContent = U.num(Maps.rec(mid).best.score);
    this.el('menuMapName').textContent = Maps.name(mid);
    this.el('menuMap').className = 'map-card th-' + Maps.byId(mid).theme;
    this.menuRest(mid);
    if (View3D.setTheme) View3D.setTheme(Maps.theme());
    var mp = this.el('menuPrestige'), self = this;
    mp.innerHTML = Nakal.stepsHtml(mid);
    if (!mp.onclick) mp.onclick = function (e) {
      var b = e.target.closest && e.target.closest('.nk-st');
      if (!b || !self.nkTap(b, Maps.sel())) return;
      self.refreshMenu();
      if (self.tipFor && self.tipFor.contains(mp)) self.tipShow(self.tipFor);
    };
    this.el('menuCoins').textContent = U.num(d.coins);
    this.el('menuBosses').textContent = Bosses.defeated() + ' / ' + Bosses.list.length;
    this.renderQuickUp();

    var ch = Content.char(d.char), gun = Content.gun(d.gun);
    this.el('heroName').textContent = I18N.name(ch);
    this.el('heroWeapon').textContent = I18N.name(gun);
    this.el('heroPerk').textContent = I18N.desc(ch);

    var c = this.el('heroPreview');
    if (!View3D.thumb(c, 'car', ch.id, d.skin, undefined, false, d.gun)) {
      var g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      Content.drawChar(g, c.width / 2, c.height / 2, 46, ch.id, d.skin, -Math.PI / 2, false);
    }
    I18N.apply();
  },

  startRun: function (hold) {
    Snd.unlock();
    Input.reset();
    this.hideAll();
    this.el('hud').classList.remove('hidden');
    Game.start();
    this.updateHud();
    Game.mmBox(true);
    if (hold) this.holdStart();
    if (hold || !Save.data.hintSeen) this.showCtrlHint();
    else if (Save.data.set.aim === 'mouse' && !Input.isTouch()) this.toast(I18N.t('aimMouse') + ' (TAB)');
  },

  crash: function () {
    try { Snd.mute(true); } catch (e) {}
    try { this.hideAll(); } catch (e) {}
    var el = this.el('crashScreen');
    if (!el) return;
    el.classList.remove('hidden');
    try { I18N.apply(); } catch (e) {}
    var go = function () {
      el.onclick = null;
      try {
        if (Game.running && !Game.settled) Game.settle();
        if (Game.running && !Game.committed) Game.commit();
        Save.flush(true);
      } catch (e) {}
      setTimeout(function () { location.reload(); }, 400);
    };
    el.onclick = go;
  },

  holdStart: function () {
    var self = this;
    Game.hold = true;
    var go = function () {
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
        window.removeEventListener(ev, go, true);
      });
      Game.hold = false;
      self.el('ctrlHint').classList.remove('hold');
    };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, go, { capture: true, passive: true });
    });
  },

  showCtrlHint: function () {
    var el = this.el('ctrlHint');
    var touch = Input.isTouch();
    el.classList.toggle('is-touch', touch);
    el.classList.toggle('is-pc', !touch);
    el.classList.toggle('hold', !!Game.hold);
    el.classList.remove('hidden', 'fade');
    this.ctrlHintT = 0;
    this.ctrlHintMoved = 0;
    I18N.apply();
  },

  tickCtrlHint: function (dt) {
    var el = this.el('ctrlHint');
    if (el.classList.contains('hidden') || el.classList.contains('fade')) return;
    this.ctrlHintT += dt;
    if (Input.move.x || Input.move.y) this.ctrlHintMoved += dt;
    if (this.ctrlHintMoved < 1.5 && this.ctrlHintT < 8) return;
    el.classList.add('fade');
    setTimeout(function () { el.classList.add('hidden'); }, 600);
    Save.data.hintSeen = true;
    Save.flush(false);
  },

  gfxLost: function () {
    this.markView();
    if (!Game.running || Game.over || Game.fit) {
      this.toast(I18N.t('gfxLostToast'));
      if (Game.fit) Fit.render();
      return;
    }
    if (!Game.paused) this.togglePause();
    this.el('gfxLost').classList.remove('hidden');
  },
  gfxLostEnd: function (quit) {
    this.el('gfxLost').classList.add('hidden');
    if (quit) { this.quitRun(); return; }
    if (Game.running && Game.paused && !this.el('scrPause').classList.contains('hidden')) this.togglePause();
  },

  quitAsk: function () {
    var b = this.el('btnQuit'), self = this;
    clearTimeout(this.quitT);
    if (b.classList.contains('sure')) { this.quitReset(); this.quitRun(); return; }
    b.classList.add('sure');
    b.textContent = I18N.t('quitSure');
    try { Snd.play('pick'); } catch (e) {}
    this.quitT = setTimeout(function () { self.quitReset(); }, 3000);
  },
  quitReset: function () {
    var b = this.el('btnQuit');
    clearTimeout(this.quitT);
    if (!b.classList.contains('sure')) return;
    b.classList.remove('sure');
    b.textContent = I18N.t('quit');
  },

  quitRun: function () {
    Game.settle();
    Game.commit();
    Game.quit();
    this.show('scrMenu');
    this.refreshMenu();
  },

  setSound: function (kind, on) {
    var set = Save.data.set;
    set[kind] = on ? 1 : 0;
    if (kind === 'sfx') Snd.setSfx(set.sfx); else Snd.setMusic(set.music);
    this.el('setSfx').checked = !!set.sfx; this.el('pauseSfx').checked = !!set.sfx;
    this.el('setMusic').checked = !!set.music; this.el('pauseMusic').checked = !!set.music;
    PF.setSound(set.sfx || set.music);
    Save.flush(true);
  },

  sndDbg: function () {
    var box = document.getElementById('sndDbg');
    if (box) { clearInterval(this.sndDbgT); box.parentNode.removeChild(box); return; }
    box = document.createElement('div');
    box.id = 'sndDbg';
    var fpsL = function () { return 'FPS: ' + (Save.data.set.fps ? 'ВКЛ' : 'ВЫКЛ'); };
    box.innerHTML = '<pre></pre><div><button type="button" class="btn" data-a="beep">ПИСК</button>' +
      '<button type="button" class="btn" data-a="play">ЗВУК ИГРЫ</button><button type="button" class="btn" data-a="fps">' + fpsL() + '</button>' +
      '<button type="button" class="btn" data-a="x">ЗАКРЫТЬ</button></div>';
    document.body.appendChild(box);
    var pre = box.firstChild, self = this;
    var fill = function () { try { pre.textContent = Snd.diag().join('\n'); } catch (e) { pre.textContent = String(e); } };
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'beep') Snd.beep();
      if (a === 'play') { Snd.unlock(); Snd.play('level'); }
      if (a === 'fps') { Game.perfSet(!Save.data.set.fps); e.target.textContent = fpsL(); }
      if (a === 'x') self.sndDbg();
      fill();
    });
    fill();
    this.sndDbgT = setInterval(fill, 500);
  },

  syncZoom: function () {
    var pct = Game.zoomPct();
    this.el('setZoom').value = pct; this.el('pauseZoom').value = pct;
    this.el('setZoomText').textContent = pct + '%'; this.el('pauseZoomText').textContent = pct + '%';
  },

  setVol: function (v, done) {
    var set = Save.data.set;
    set.vol = Math.round(U.clamp(v, 0, 1) * 100) / 100;
    Snd.setVol(set.vol);
    this.syncVol();
    if (done) { Save.flush(true); Snd.play('coin'); }
  },

  syncVol: function () {
    var v = Save.data.set.vol, pct = Math.round((v === undefined ? 0.5 : v) * 100);
    this.el('setVol').value = pct; this.el('pauseVol').value = pct;
    this.el('setVolText').textContent = pct + '%'; this.el('pauseVolText').textContent = pct + '%';
  },

  openMaps: function (peek) { this.show('scrMaps'); this.renderMaps(peek); },
  mapPic: function (lock) {
    return '<i class="map-pic"></i>' + (lock ? '<i class="map-lock"><svg viewBox="0 0 24 24"><path d="M7.6 11V7.7a4.4 4.4 0 0 1 8.8 0V11" fill="none" stroke="currentColor" stroke-width="2.6"/>' +
      '<path d="M4.5 10.4h15V21h-15z" fill="currentColor"/><path d="M12 13.8v3.6" stroke="#1d150b" stroke-width="2.6"/></svg></i>' : '');
  },
  menuRest: function (mid) {
    var box = this.el('menuRest'), self = this, html = '';
    Maps.list().forEach(function (m) {
      if (m.id === mid) return;
      var open = Maps.open(m.id);
      html += '<button type="button" class="map-mini th-' + m.theme + (open ? '' : ' lock') + '" data-id="' + m.id + '" title="' + (open ? Maps.name(m.id) : Maps.needText(m.id)) + '">' +
        self.mapPic(!open) + (Maps.fresh(m.id) ? '<em class="map-new">' + I18N.t('mapNew') + '</em>' : '') + '<b>' + Maps.name(m.id) + '</b></button>';
    });
    box.innerHTML = html;
    if (!box.onclick) box.onclick = function (e) {
      var b = e.target.closest && e.target.closest('.map-mini'), id = b && b.getAttribute('data-id');
      if (!id) return;
      Snd.play('pick');
      if (Maps.pick(id)) self.refreshMenu(); else self.openMaps(id);
    };
  },
  renderMaps: function (peek) {
    var L = Maps.list(), sel = Maps.sel(), html = '', i, self = this;
    View3D.setTheme(peek ? Maps.byId(peek).theme : Maps.theme());
    for (i = 0; i < L.length; i++) {
      var m = L[i], open = Maps.open(m.id), r = Maps.rec(m.id), on = m.id === sel;
      html += '<div role="button" tabindex="0" class="map-it go th-' + m.theme + (on ? ' on' : '') + (open ? '' : ' lock') + (m.id === peek ? ' peek' : '') + '" data-id="' + m.id + '">' +
        '<span class="map-top">' + this.mapPic(!open) + (Maps.fresh(m.id) ? '<em class="map-new">' + I18N.t('mapNew') + '</em>' : '') +
        '<b class="map-nm">' + Maps.name(m.id) + '</b>' + '<strong>' + I18N.t(on ? 'mapOn' : (open ? 'mapGo' : 'mapLock')) + '</strong></span>' +
        '<span class="map-tx">' + (open ? '' : '<s class="need">' + Maps.needText(m.id) + '</s>') + '<em>' + I18N.t('mapD_' + m.id) + '</em>' +
        (open && r.best.score > 0 ? '<s>' + I18N.t('best') + ' ' + U.num(r.best.score) + '</s>' : '') + '</span>' +
        (open ? Nakal.cardHtml(m.id, on) : '') + '</div>';
    }
    html += '<div class="map-soon">';
    for (i = 0; i < CFG.maps.soon.length; i++) {
      html += '<div class="map-it soon sn-' + CFG.maps.soon[i] + '"><span class="map-top">' + this.mapPic(true) + '<b class="map-nm">? ? ?</b><strong>' + I18N.t('mapSoon') + '</strong></span></div>';
    }
    var list = this.el('mapsList');
    list.innerHTML = html + '</div>';
    var its = list.querySelectorAll('.map-it.go'), pk = list.querySelector('.peek');
    for (i = 0; i < its.length; i++) this.mapBind(its[i]);
    list.querySelector('.map-soon').onclick = function (e) {
      if (e.target !== this) { Snd.play('deny'); self.toast(I18N.t('mapSecret')); }
    };
    if (pk && pk.scrollIntoView) pk.scrollIntoView({ block: 'nearest' });
  },
  mapBind: function (el) {
    var self = this, id = el.getAttribute('data-id'), nk = el.querySelector('.map-nk'), j;
    el.onclick = function () {
      var peeked = View3D.theme !== Maps.theme(), key = document.activeElement === el, now;
      Snd.play('pick');
      if (id === Maps.sel() && !peeked) { self.show('scrMenu'); self.refreshMenu(); return; }
      self.renderMaps(Maps.pick(id) ? '' : id);
      if (key && (now = self.el('mapsList').querySelector('[data-id="' + id + '"]'))) now.focus();
    };
    el.onkeydown = function (e) {
      if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.onclick(); }
    };
    if (!nk) return;
    nk.onclick = function (e) { e.stopPropagation(); };
    var sts = nk.querySelectorAll('.nk-st');
    for (j = 0; j < sts.length; j++) {
      sts[j].onclick = function () {
        if (this.classList.contains('lock')) { self.nkTap(this, id); return; }
        if (id !== Maps.sel()) Maps.pick(id);
        self.nkTap(this, id);
        self.tipHide();
        self.renderMaps();
      };
    }
  },
  nkTap: function (b, id) {
    var n = +b.getAttribute('data-n');
    if (b.classList.contains('lock')) { Snd.play('deny'); this.toast(Nakal.lockText(n)); return false; }
    Nakal.pick(n, id);
    Snd.play('pick');
    return true;
  },

  escapeScreen: function () {
    if (this.bossViewClose()) return true;
    if (Game.fit) { Fit.close(); return true; }
    var ids = ['scrShop', 'scrBoard', 'scrMaps', 'scrSettings'];
    for (var i = 0; i < ids.length; i++) {
      if (!this.el(ids[i]).classList.contains('hidden')) { this.show('scrMenu'); this.refreshMenu(); return true; }
    }
    return false;
  },

  togglePause: function () {
    if (!Game.running || Game.over || Game.fit) return;
    this.quitReset();
    if (!this.el('scrLevel').classList.contains('hidden')) return;
    if (!this.el('scrOver').classList.contains('hidden')) return;
    if (PF.adRunning && Game.paused) return;
    Input.reset();
    if (Game.paused) {
      this.tipHide();
      this.el('scrPause').classList.add('hidden');
      this.el('hud').classList.remove('hidden');
      Game.pause(false);
    } else {
      Game.pause(true);
      this.syncZoom();
      this.renderPauseSkills();
      this.pauseAng = -0.7;
      this.drawPauseCar();
      this.el('pauseSlots').innerHTML = this.slotsHtml();
      this.el('pauseLvl').textContent = I18N.t('lvlUp') + ' ' + Game.player.level;
      var nk = Nakal.pauseText(), pn = this.el('pauseNakal');
      pn.innerHTML = nk; pn.classList.toggle('hidden', !nk);
      this.el('pauseSfx').checked = !!Save.data.set.sfx;
      this.el('pauseMusic').checked = !!Save.data.set.music;
      this.el('pauseShake').checked = !!Save.data.set.shake;
      this.el('scrPause').classList.remove('hidden');
      this.el('hud').classList.add('hidden');
    }
  },

  slotsHtml: function (cards) {
    var p = Game.player, tk = Skills.taken(p), html = '', kinds = ['spell', 'part'];
    var hl = this.slotMap(p, tk, cards);
    for (var k = 0; k < kinds.length; k++) {
      var kind = kinds[k], list = tk[kind], n = Skills.cap(p, kind);
      html += '<div class="slot-grp ' + kind + '"><u>' + I18N.t(kind === 'spell' ? 'slotSpells' : 'slotParts') + ' ' + list.length + '/' + n + '</u>';
      for (var i = 0; i < n; i++) {
        var s = list[i], h = hl[kind + i], hc = '';
        if (h) for (var j = 0; j < h.length; j++) hc += ' c' + h[j].c;
        if (!s) {
          if (!h) { html += '<div class="sl empty"></div>'; continue; }
          var ns = h[0].s, ics = '';
          for (j = 0; j < h.length; j++) ics += Glyph.html(h[j].s.ic, h[j].s.col || '#ffd27d', 'n' + h[j].c + (j ? ' alt' : ''));
          html += '<div class="sl empty hl new' + hc + '" data-tip="s:' + ns.id + '">' + ics + '<b>+</b></div>';
          continue;
        }
        var lvl = p.skills[s.id], ev = p.evo[s.id] && Evo.of(s.id);
        var mark = h ? (h[0].evo ? '<b class="ev">★</b>' : '<b class="cur">' + lvl + '</b><b class="up">▲' + (lvl + 1) + '</b>') : '<b>' + lvl + '</b>';
        html += '<div class="sl r' + Skills.tier(s, ev) + (ev ? ' evo' : '') + (lvl >= s.max ? ' max' : '') + (h ? ' hl' + (h[0].evo ? ' hlev' : '') + hc : '') +
          '" data-tip="s:' + s.id + '">' +
          (ev ? '<u class="ev-star">★</u>' : '') +
          Glyph.html(s.ic, s.col || '#ffd27d') + mark + '</div>';
      }
      html += '</div>';
    }
    return html;
  },

  slotMap: function (p, tk, cards) {
    var hl = {}, add = {};
    if (!cards) return hl;
    for (var c = 0; c < cards.length; c++) {
      var s = cards[c], evo = false;
      if (Perk.isFish(s)) continue;
      if (this.mode === 'evo') {
        if (s.boss || !s.skill) continue;
        s = Skills.byId(s.skill); evo = true;
        if (!s) continue;
      }
      var kind = Skills.kindOf(s), list = tk[kind], idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === s.id) idx = i;
      if (idx < 0) {
        if (evo) continue;
        add[kind] = add[kind] || 0;
        var cap = Skills.cap(p, kind);
        idx = list.length + add[kind] < cap ? list.length + add[kind] : list.length;
        add[kind]++;
        if (idx >= cap) continue;
      }
      (hl[kind + idx] = hl[kind + idx] || []).push({ c: c, s: s, evo: evo });
    }
    return hl;
  },

  slotHot: function (n) {
    var row = this.el('lvlSlots');
    row.classList.remove('hot', 'hot0', 'hot1', 'hot2');
    if (n >= 0) row.classList.add('hot', 'hot' + n);
  },

  renderPauseSkills: function () {
    var p = Game.player, html = '', tk = Skills.taken(p), own = tk.spell.concat(tk.part);
    for (var oi = 0; oi < own.length; oi++) {
      var s = own[oi], id = s.id, lvl = p.skills[id];
      var ev = p.evo[id] && Evo.of(id);
      html += '<div class="ps r' + Skills.tier(s, ev) + (ev ? ' evo' : '') + '" data-tip="s:' + id + '">' +
        Glyph.html(s.ic, s.col || '#ffd27d') +
        '<b>' + (ev ? '★ ' + I18N.name(ev) : I18N.name(s)) + '</b><span>' + lvl + '/' + s.max + '</span>' +
        Nums.html(Nums.of(p, s, lvl), null, 'mini') + '</div>';
    }
    var gev = p.evo[p.gun.id] && Evo.of(p.gun.id);
    if (gev) html += '<div class="ps evo" data-tip="g:">' + Glyph.html(gev.ic) + '<b>★ ' + I18N.name(gev) + '</b><span></span>' +
      (gev.nums ? Nums.html(gev.nums(1, p), null, 'mini') : '<em>' + I18N.name(p.gun) + '</em>') + '</div>';
    for (var ti = 0; ti < Trophy.list.length; ti++) {
      var tr = Trophy.list[ti];
      if (!p.tr[tr.boss]) continue;
      html += '<div class="ps troph" data-tip="t:' + tr.boss + '">' + Glyph.html(tr.ic, Bosses.byId(tr.boss).trim) +
        '<b>' + I18N.name(tr) + '</b><span>' + Trophy.bossName(tr) + '</span><em>' + I18N.desc(tr) + '</em>' +
        Nums.html(Trophy.nums(tr), null, 'mini') + '</div>';
    }
    this.el('pauseSkills').innerHTML = Perk.pause(p) + html;
  },

  tipInit: function () {
    var self = this;
    function find(t) {
      while (t && t.getAttribute) {
        if (t.getAttribute('data-tip')) return t;
        t = t.parentNode;
      }
      return null;
    }
    document.addEventListener('mouseover', function (e) {
      if (self.tipTouchT && Date.now() - self.tipTouchT < 800) return;
      var t = find(e.target);
      if (t) self.tipShow(t); else self.tipHide();
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      self.tipTouchT = Date.now();
      self.tipHeld = 0;
      clearTimeout(self.tipHoldT);
      clearTimeout(self.tipHudT);
      var t = find(e.target);
      var hudTip = !t && (t = self.hudTipAt(e.clientX, e.clientY));
      var bb = t && e.target.closest && e.target.closest('.buy-btn,.qu-buy,.qu-tap');
      if (bb) {
        self.tipHide();
        self.tipHoldXY = [e.clientX, e.clientY];
        self.tipHoldT = setTimeout(function () { self.tipHeld = Date.now(); self.tipShow(t); }, 420);
        return;
      }
      if (t && t !== self.tipFor) {
        self.tipShow(t);
        if (hudTip) self.tipHudT = setTimeout(function () { if (self.tipFor === t) self.tipHide(); }, 3500);
      } else self.tipHide();
    }, true);
    var holdEnd = function () { clearTimeout(self.tipHoldT); };
    document.addEventListener('pointerup', holdEnd, true);
    document.addEventListener('pointercancel', holdEnd, true);
    document.addEventListener('pointermove', function (e) {
      var o = self.tipHoldXY;
      if (o && Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]) > 12) holdEnd();
    }, true);
    document.addEventListener('click', function (e) {
      if (self.tipHeld && Date.now() - self.tipHeld < 2000) { self.tipHeld = 0; e.preventDefault(); e.stopPropagation(); }
    }, true);
    document.addEventListener('contextmenu', function (e) { if (find(e.target)) e.preventDefault(); });
    document.addEventListener('scroll', function () { self.tipHide(); }, true);
    window.addEventListener('resize', function () { self.tipHide(); });
  },

  hudTipAt: function (x, y) {
    var hud = this.el('hud'), st = this.el('skillStrip');
    if (!Game.running || Game.paused || Game.fit || !st || hud.classList.contains('hidden')) return null;
    var r = st.getBoundingClientRect();
    if (x < r.left - 3 || x > r.right + 3 || y < r.top - 3 || y > r.bottom + 3) return null;
    for (var i = 0; i < st.children.length; i++) {
      var c = st.children[i].getBoundingClientRect();
      if (c.bottom > r.bottom + 1 || c.top < r.top - 1) continue;
      if (x >= c.left - 3 && x <= c.right + 3 && y >= c.top - 3 && y <= c.bottom + 3) return st.children[i];
    }
    return null;
  },

  tipHtml: function (key) {
    var p = Game.player, k = key.split(':'), html = '';
    if (k[0] === 'car') {
      if (!p || !p.char) return '';
      var st = p.st, gn = p.gun, row = function (l, v) { return '<div class="ci-row"><span>' + l + '</span><b>' + v + '</b></div>'; };
      var shots = (gn.count || 1) + (st.count | 0);
      return '<h3>' + I18N.name(p.char) + '</h3><p>' + I18N.name(gn) + '</p>' +
        row(I18N.t('st_hp'), Math.ceil(p.hp) + ' / ' + Math.round(st.maxHp)) +
        row(I18N.t('st_armor'), Math.round(st.armor * 100) + '%') +
        row(I18N.t('st_dmg'), Math.round(gn.dmg * st.dmg) + (shots > 1 ? ' x' + shots : '')) +
        row(I18N.t('st_rate'), (1 / Math.max(0.01, gn.cd * st.rate)).toFixed(1) + I18N.t('perSec')) +
        row(I18N.t('st_crit'), Math.round(st.crit * 100) + '%') +
        row(I18N.t('st_spd'), Math.round(st.speed)) +
        row(I18N.t('st_pickup'), Math.round(st.pickup)) +
        '<div class="ci-hint">' + I18N.t('carDrag') + '</div>';
    }
    if (k[0] === 'nk') {
      var nks = Nakal.sel(), nkr = Nakal.rank();
      return '<h3>' + I18N.t('nakal') + ': ' + Nakal.icon(nks) + ' ' + Nakal.nm(nks) + '</h3>' +
        '<div class="next">' + (nks > 0 ? '+ ' : '') + Nakal.add(nks) + (nks === nkr && nkr < Nakal.max() ? ', ' + I18N.t('nkNext', { m: Nakal.nm(nkr + 1) }) : '') + '. ' + Nakal.bonus(nks) + '</div>' +
        '<p>' + I18N.t('nkInfo1') + '</p><p>' + I18N.t('nkInfo2') + '</p><p>' + I18N.t('nkInfo3') + '</p>';
    }
    if (k[0] === 'u') {
      var up = Content.upgrades.filter(function (x) { return x.id === k[1]; })[0];
      if (!up) return '';
      var ul = Save.data.up[up.id] || 0;
      return '<h3 class="tip-ic">' + Icons.svg(up.id, 16) + ' ' + I18N.name(up) + '</h3><p>' + I18N.desc(up) + '</p>' +
        '<div class="stack">' + I18N.t('stack', { n: ul, m: Save.upMax }) + '</div>' +
        Nums.html(Content.upNums(up.id, Math.min(ul + 1, Save.upMax)), ul && ul < Save.upMax ? Content.upNums(up.id, ul) : null) +
        (ul < Save.upMax ? '<div class="next">' + I18N.t('buy') + ': ' + U.num(Save.upCost(up.id)) + '</div>' : '');
    }
    if (k[0] === 'st') {
      return '<h3 class="tip-ic tip-' + k[1] + '">' + Icons.svg(this._cst[k[1]], 16) + ' ' + I18N.t('st_' + k[1]) + '</h3>' +
        '<p>' + I18N.t('stTip_' + k[1], { n: /^(armor|blade|shield)$/.test(k[1]) ? k[2] : k[2] + '%' }) + '</p>';
    }
    if (k[0] === 'c') {
      var ci = window.Cos && Cos.item(k[1], k[2]);
      if (!ci) return '';
      var cc = Cos.rarCol(ci.rar);
      return '<h3 style="color:' + cc + '">' + I18N.name(ci) + '</h3>' +
        '<div class="stack" style="color:' + cc + '">' + I18N.t('cosK_' + k[1]) + ', ' + Cos.rarName(ci.rar) + '</div>' +
        (k[3] === 'lb' ? '' : '<p style="margin-top:4px">' + I18N.desc(ci) + '</p>') +
        (k[1] === 'auras' && ci.col ? '<p style="margin-top:4px;color:' + ci.col + '">' + I18N.t('cosNick') + '</p>' : '');
    }
    if (!p) return '';
    if (k[0] === 's') {
      var s = Skills.byId(k[1]);
      if (!s) return '';
      var lvl = p.skills[s.id] || 0, ev = p.evo[s.id] && Evo.of(s.id);
      html = '<h3>' + Glyph.html(s.ic, s.col || '#ffd27d') + ' ' + I18N.name(s) + '</h3>' +
        '<p' + (ev && ev.swap ? ' class="was"' : '') + '>' + I18N.desc(s) + '</p>' +
        '<div class="stack">' + I18N.t('stack', { n: lvl, m: s.max }) + ', ' + I18N.t(Skills.kindOf(s) === 'spell' ? 'kindSpell' : 'kindPart') + '</div>' +
        (ev && ev.swap ? '' : Nums.html(s.nums(lvl || 1, p)));
      if (ev) html += '<div class="tip-evo"><h3>★ ' + I18N.name(ev) + '</h3><p>' + I18N.desc(ev) + '</p>' + Nums.html(ev.nums(lvl, p)) + '</div>';
      return html;
    }
    if (k[0] === 'g') {
      var gev = p.evo[p.gun.id] && Evo.of(p.gun.id);
      if (!gev) return '';
      return '<h3>' + I18N.name(p.gun) + '</h3><p>' + I18N.desc(p.gun) + '</p>' +
        '<div class="tip-evo"><h3>★ ' + I18N.name(gev) + '</h3><p>' + I18N.desc(gev) + '</p>' + Nums.html(gev.nums(1, p)) + '</div>';
    }
    if (k[0] === 'f') return Perk.tip(p, k[1]);
    if (k[0] === 't') {
      var tr = Trophy.byBoss(k[1]);
      if (!tr) return '';
      return '<h3 class="tip-tr">' + I18N.name(tr) + '</h3><p>' + I18N.desc(tr) + '</p>' +
        '<div class="stack tip-tr">' + I18N.t('trophyOf', { n: Trophy.bossName(tr) }) + '</div>' + Nums.html(Trophy.nums(tr));
    }
    return '';
  },

  tipShow: function (el) {
    var tip = this.el('tip'), html = this.tipHtml(el.getAttribute('data-tip'));
    if (!html) { this.tipHide(); return; }
    if (this.tipFor === el && !tip.classList.contains('hidden')) return;
    this.tipFor = el;
    tip.innerHTML = html;
    var rt = /\br[0-4]\b/.exec(el.className);
    tip.className = 'tip' + (rt ? ' ' + rt[0] : '') + (el.classList.contains('evo') ? ' evo' : '') + (el.classList.contains('troph') ? ' troph' : '');
    var r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, m = 8;
    tip.style.left = '0px'; tip.style.top = '0px';
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = U.clamp(r.left + r.width / 2 - tw / 2, m, Math.max(m, W - tw - m));
    var y = r.top - th - 8;
    if (y < m) y = r.bottom + 8;
    if (y + th > H - m) y = Math.max(m, H - th - m);
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
  },

  tipHide: function () {
    this.tipFor = null;
    var tip = this.el('tip');
    if (tip && !tip.classList.contains('hidden')) tip.classList.add('hidden');
  },

  lairText: function (k, b, short) {
    var p = Bosses.power(b) - 100, n = I18N.name(b.bd);
    return p > 0 ? I18N.t(k + (short ? 'Short' : 'Wait'), { n: n, p: p }) : I18N.t(k + 'In', { n: n });
  },

  hudSeen: {},
  hudT: function (id, v) {
    v = String(v);
    if (this.hudSeen[id] === v) return;
    this.hudSeen[id] = v;
    this.el(id).textContent = v;
  },
  hudW: function (id, k) {
    var v = Math.round(U.clamp(k, 0, 1) * 1000) / 10 + '%';
    if (this.hudSeen[id] === v) return;
    this.hudSeen[id] = v;
    this.el(id).style.width = v;
  },

  updateHud: function () {
    var p = Game.player;
    if (!p) return;
    if (!(p.mxT <= Game.time && Game.time - p.mxT < 1)) { p.mxT = Game.time; p.maxed = Skills.full(p); }
    var pb = Perk.bar(p), mx = !pb && !!p.maxed, xc = pb ? pb.cls : mx ? 'maxed' : '';
    if (this.hudSeen.xc !== xc) {
      this.hudSeen.xc = xc;
      var xb = this.el('xpFill').parentNode;
      xb.classList.toggle('maxed', mx);
      xb.classList.toggle('fish', !!pb);
      xb.classList.toggle('white', xc === 'white');
      xb.classList.toggle('gold', xc === 'gold');
      xb.classList.toggle('green', xc === 'green');
      this.el('xpMax').classList.toggle('hidden', !xc);
      this.el('xpMax').classList.toggle('fish', !!pb);
    }
    if (xc) this.hudT('xpMax', pb ? pb.txt : I18N.t('xpMax'));
    this.hudW('xpFill', pb ? pb.k : mx ? 1 : p.xp / p.xpNeed);
    this.hudT('lvlText', p.level);
    var xn = pb ? pb.xs : Math.min(24, 3 + Math.floor((p.level - 1) / 2));
    if (this.hudSeen.xn !== xn) { this.hudSeen.xn = xn; this.el('xpFill').parentNode.style.setProperty('--xs', (100 / xn) + '%'); }
    this.hudT('timeText', U.time(Game.time));
    this.hudT('coinText', U.num(Game.runCoins));
    this.hudT('killText', Game.kills);
    this.hudT('scoreText', U.num(Game.finalScore()) + ' ' + I18N.t('scoreShort'));
    LB.tick();
    this.hudW('hpFill', p.hp / p.st.maxHp);
    var shc = Player.shCap(p), shb = this.el('shBar');
    shb.classList.toggle('hidden', !(shc > 0));
    if (shc > 0) {
      this.hudW('shFill', p.sh / shc);
      shb.classList.toggle('hit', p.shHit > 0);
    }
    this.hudT('hpText', Math.ceil(p.hp) + ' / ' + Math.round(p.st.maxHp) + (p.sh >= 1 ? ' +' + Math.floor(p.sh) : ''));

    var dash = this.el('dashBtn');
    dash.classList.toggle('cd', (p.dashCdT > 0 && !p.dashQ) || p.muteT > 0);

    var ab = this.el('abDash');
    var onCd = (p.dashCdT > 0 && !p.dashQ) || p.muteT > 0;
    ab.classList.toggle('cool', onCd);
    var dmax = Spells.dashMax(p), dn = 0, dk = 0;
    if (dmax > 1) {
      dn = (p.dashCdT <= 0 ? 1 : 0) + p.dashQ;
      if (dn < dmax) dk = Math.floor(U.clamp(1 - (p.dashCdT > 0 ? p.dashCdT : p.dashQT) / Spells.dashCd(p), 0, 1) * 20);
    }
    var dsig = dmax > 1 ? dn + ':' + dmax + ':' + dk : '';
    if (dsig !== this.dashSig) {
      var dq = this.el('dashQ'), an = this.el('abDashN');
      if (this.dashSig === undefined || dsig.split(':', 2).join() !== String(this.dashSig).split(':', 2).join()) {
        var pips = '';
        for (var qi = 0; qi < dmax && dmax > 1; qi++) pips += '<i' + (qi < dn ? ' class="on"' : '') + '></i>';
        dq.innerHTML = pips; an.innerHTML = pips;
        dash.classList.toggle('q', dmax > 1);
        an.classList.toggle('hidden', dmax <= 1);
      }
      this.dashSig = dsig;
      dash.style.setProperty('--dq', (dk * 5) + '%');
      if (dmax > 1) this.hudW('abDashCd', dn < dmax ? dk / 20 : 0);
    }
    if (dmax <= 1) this.hudW('abDashCd', onCd ? 1 - p.dashCdT / p.st.dashCd : 0);

    var dbf = Player.debuffs(p);
    var bsig = Math.ceil(p.buffs.rage) + ':' + Math.ceil(p.buffs.haste) + ':' + p.buffs.shield + ':' + Math.ceil(p.buffs.shieldT);
    for (var bi = 0; bi < dbf.length; bi += 2) bsig += ':' + dbf[bi] + Math.ceil(dbf[bi + 1]);
    if (bsig !== this.buffSig) {
      this.buffSig = bsig;
      var bh = '', BC = CFG.col.buff;
      for (bi = 0; bi < dbf.length; bi += 2) {
        var dic = { jam: 'cd', acid: 'dmg' }[dbf[bi]];
        bh += '<div class="bad" style="--dc:' + (CFG.col.debuffs[dbf[bi]] || CFG.col.debuff) + '">' + (dic ? Icons.svg(dic, 12) : '') + I18N.t('debuff_' + dbf[bi]) + ' <s>' + I18N.t('debuffEff_' + dbf[bi]) + '</s>' + (dbf[bi + 1] > 0 ? ' ' + Math.ceil(dbf[bi + 1]) : '') + '</div>';
      }
      if (p.buffs.rage > 0) bh += '<div style="color:' + BC.rage + ';border-color:' + BC.rage + '">' + Icons.svg('b_rage', 12) + I18N.t('buff_rage') + ' <s>' + I18N.t('buffEff_rage', { n: Math.round(p.bf.rage * 100) }) + '</s> ' + Math.ceil(p.buffs.rage) + '</div>';
      if (p.buffs.haste > 0) bh += '<div style="color:' + BC.haste + ';border-color:' + BC.haste + '">' + Icons.svg('b_haste', 12) + I18N.t('buff_haste') + ' <s>' + I18N.t('buffEff_haste', { n: Math.round((1 / (1 - p.bf.haste) - 1) * 100) }) + '</s> ' + Math.ceil(p.buffs.haste) + '</div>';
      if (p.buffs.shield > 0) bh += '<div style="color:' + BC.shield + ';border-color:' + BC.shield + '">' + Icons.svg('b_shield', 12) + I18N.t('buff_shield') + ' <s>' + I18N.t('buffEff_shield') + '</s> ' + p.buffs.shield + ', ' + I18N.t('buffSec', { t: Math.ceil(p.buffs.shieldT) }) + '</div>';
      this.el('buffStrip').innerHTML = bh;
    }

    var boss = Game.activeBoss() || Enemies.miniBoss();
    var bar = this.el('bossBar');
    if (boss) {
      bar.classList.remove('hidden');
      if (this.barBoss !== boss) {
        this.barBoss = boss;
        this.el('bossName').textContent = boss.bd ? I18N.name(boss.bd) : Enemies.foeName(boss.type);
        var mini = !boss.boss, tag = this.el('bossTag');
        bar.classList.toggle('mini', mini);
        tag.classList.toggle('hidden', !mini);
        if (mini) tag.textContent = I18N.t('miniBoss');
      }
      this.bossTicks();
      this.hudW('bossFill', boss.hp / boss.maxHp);
      this.hudT('bossHpText', Math.ceil(boss.hp / boss.maxHp * 100) + '%');
      var hm = boss.hs && boss.m, hk = hm && (hm.sh2 || hm.sh), hsl = this.el('bossShell');
      if (hk) {
        var hcol = Enemies.defs['hs' + hk].trim;
        if (this.hudSeen.bossShellC !== hcol) { this.hudSeen.bossShellC = hcol; hsl.style.background = hcol; }
        var hfr = U.clamp(hm.sh2 ? hm.sh2Hp / hm.sh2Max : hm.shHp / hm.shMax, 0, 1);
        var hv = 'calc(' + Math.round(hfr * 1000) / 10 + '% - ' + Math.round(hfr * 6) + 'px)';
        if (this.hudSeen.bossShell !== hv) { this.hudSeen.bossShell = hv; hsl.style.width = hv; }
      }
      if (this.hudSeen.bossShellOn !== !!hk) { this.hudSeen.bossShellOn = !!hk; hsl.classList.toggle('hidden', !hk); }
    } else {
      bar.classList.add('hidden');
      this.barBoss = null;
    }

    var sb = this.el('stageBar');
    if (boss || !Game.flags) sb.classList.add('hidden');
    else {
      sb.classList.remove('hidden');
      var waiting = Bosses.waiting(this.lairList || (this.lairList = []));
      var t0 = Game.stageT0, t1 = Math.max(Game.nextBoss, t0 + 1), left = t1 - Game.time;
      this.hudW('stageFill', (Game.time - t0) / (t1 - t0));
      var fsig = Game.stageN + ':' + Math.round(t1) + ':' + Game.flags.map(function (f) { return f.done ? 1 : 0; }).join('');
      if (fsig !== this.flagSig) {
        this.flagSig = fsig;
        this.el('stageNow').textContent = Game.stageN;
        this.el('stageNext').textContent = Game.stageN + 1;
        this.el('stageFlags').innerHTML = Game.flags.map(function (f) {
          return '<u class="' + (f.done ? 'done' : '') + '" style="left:' + U.clamp((f.at - t0) / (t1 - t0) * 100, 0, 100).toFixed(1) + '%"></u>';
        }).join('');
      }
      var soon = left <= 10;
      var w0 = waiting[0];
      var ab = World.arenas.length && Bosses.arenaWait();
      var fg = Finale.goal(), lw = fg ? null : (ab && ab.state === 'sleep' ? ['arena', ab, '']
        : (w0 ? ['lair', w0, waiting.length > 1 ? ' +' + (waiting.length - 1) : ''] : null));
      var goal = fg || (lw ? this.lairText(lw[0], lw[1]) + lw[2] : I18N.t('stageGoal', { t: U.time(Math.max(0, Math.ceil(left))) }));
      if (goal !== this.goalText) {
        this.goalText = goal;
        var ge = this.el('stageGoal');
        ge.textContent = goal;
        if (lw && ge.scrollWidth > ge.clientWidth + 1) ge.textContent = this.lairText(lw[0], lw[1], true) + lw[2];
      }
      sb.classList.toggle('soon', soon);
      sb.classList.toggle('intro', Game.stageN === 1 && Game.time < 5);
    }

    var sig = p.evoN + ':' + p.trN + ':';
    for (var k in p.skills) sig += k + p.skills[k] + (p.evo[k] ? '*' : '');
    if (sig !== this.skillSig) {
      this.skillSig = sig;
      var html = '', gev = p.evo[p.gun.id] && Evo.of(p.gun.id);
      if (gev) html += '<div class="evo" data-tip="g:">' + Glyph.html(gev.ic) + '</div>';
      for (var id in p.skills) {
        var s = Skills.byId(id), ev = p.evo[id] && Evo.of(id);
        if (!s) continue;
        html += '<div class="r' + Skills.tier(s, ev) + (ev ? ' evo' : '') + '" data-tip="s:' + id + '">' + Glyph.html(s.ic, s.col || '#ffd27d') + ' <b>' + (ev ? '★' : '') + p.skills[id] + '</b></div>';
      }
      for (var ti = 0; ti < Trophy.list.length; ti++) {
        var tr = Trophy.list[ti];
        if (p.tr[tr.boss]) html += '<div class="troph" data-tip="t:' + tr.boss + '">' + Glyph.html(tr.ic, Bosses.byId(tr.boss).trim) + '</div>';
      }
      var strip = this.el('skillStrip');
      if (this.tipFor && this.tipFor.parentNode === strip) this.tipHide();
      strip.innerHTML = html;
    }
  },

  bossBanner: function (name, incoming, fem) {
    this.banner(I18N.t(incoming ? 'bossIn' : (fem && I18N.lang === 'ru' ? 'bossOutF' : 'bossOut')), name);
  },

  banner: function (kind, name) {
    var b = this.el('bossBanner');
    this.el('bannerKind').textContent = kind;
    this.el('bannerName').textContent = name;
    b.classList.remove('hidden');
    var top = 0, bars = ['stageBar', 'bossBar'];
    for (var i = 0; i < bars.length; i++) {
      var bar = this.el(bars[i]);
      if (bar && !bar.classList.contains('hidden')) top = Math.max(top, bar.getBoundingClientRect().bottom);
    }
    b.style.top = '';
    if (top) {
      var bh = b.offsetHeight, mid = window.innerHeight / 2;
      top += 10;
      if (top + bh > mid - 28 && mid + 40 + bh < window.innerHeight - 40) top = mid + 40;
      b.style.top = Math.round(top) + 'px';
    }
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(function () { b.classList.add('hidden'); }, 2600);
  },

  showLevelUp: function () {
    var p = Game.player;
    if (Perk.on(p)) { this.showMini(p); return; }
    this.showCards(Perk.fill(p, Skills.roll(p, 3)));
  },
  lvlKind: function (cls) {
    var L = this.el('scrLevel');
    L.classList.remove('evo', 'troph', 'fish', 'white', 'kush', 'slot', 'two');
    if (cls) L.classList.add.apply(L.classList, cls.split(' '));
    return L;
  },
  showCards: function (cards) {
    if (!cards.length) { this.noCards(Game.player); return; }
    Game.pause(true);
    Input.reset();
    Snd.play('level');
    this.mode = 'lvl';
    this.el('lvlNum').textContent = Game.player.level;
    this.el('hud').classList.add('hidden');
    this.lvlKind('');
    this.el('scrLevel').classList.remove('hidden');
    this.renderCards(cards);
    var rr = this.el('btnReroll');
    rr.disabled = Game.rerollsLeft <= 0;
    this.syncAdButtons();
  },

  showMini: function (p) {
    var nx = Perk.next(p);
    if (nx.k === 'card') { this.showCards(Perk.fill(p, nx.c)); return; }
    if (!nx.c.length) { this.noCards(p); return; }
    if (nx.k === 'slot' && nx.c.length < 2) nx.c = Perk.fill(p, nx.c);
    Game.pause(true);
    Input.reset();
    this.mode = 'perk';
    this.perk = nx;
    this.perkLeft = nx.two ? 2 : 1;
    var fish = nx.k === 'fish' || nx.k === 'white';
    this.lvlKind(nx.k === 'white' ? 'fish white' : nx.k);
    this.perkTitle();
    this.el('hud').classList.add('hidden');
    this.el('scrLevel').classList.remove('hidden');
    if (nx.k === 'kush') Perk.show(p); else Snd.play('level');
    this.renderCards(nx.c);
    if (fish) { this.el('btnReroll').disabled = Game.rerollsLeft <= 0; this.syncAdButtons(); }
  },
  perkTitle: function () {
    var nx = this.perk, R = CFG.r2;
    this.el('perkWord').textContent = nx.k === 'kush' ? I18N.t('kushTitle') : nx.k === 'slot' ? I18N.t('slotTitle') :
      nx.two ? I18N.name(Perk.byId('k_dubl')) : I18N.t('fishTitle');
    this.el('perkNum').textContent = nx.k === 'kush' ? (R.kush.indexOf(nx.n) + 1) + '/' + R.kush.length :
      nx.k === 'slot' ? (R.slot.indexOf(nx.n) + 1) + '/' + R.slot.length : nx.two ? (3 - this.perkLeft) + '/2' : Game.player.level;
  },
  pickPerk: function (c) {
    var p = Game.player, nx = this.perk;
    Input.reset();
    this.cardGlow(c, nx.k === 'kush');
    Perk.take(p, c);
    Snd.play('buy');
    if (--this.perkLeft > 0 && this.cards.length > 1) {
      nx.c = this.cards.filter(function (x) { return x !== c; });
      this.perkTitle();
      this.renderCards(nx.c);
      return;
    }
    this.closeCards();
    if (nx.k === 'kush') this.banner(I18N.t('kushBan', { n: nx.n }), I18N.name(c));
  },

  noCards: function (p) {
    p.heal(p.st.maxHp * 0.35);
    Game.runCoins += 25;
    FX.text(p.x, p.y - 30, I18N.t('hpFull'), '#7ee08a', 15);
    Snd.play('level');
  },

  renderCards: function (cards) {
    var row = this.el('cardRow'), self = this, p = Game.player;
    row.innerHTML = '';
    this.cards = cards;
    row.classList.toggle('kb', !Input.isTouch());
    for (var i = 0; i < cards.length; i++) {
      (function (s, n) {
        var div = document.createElement('div');
        if (self.mode === 'perk' || Perk.isFish(s)) {
          div.className = 'card ' + Perk.cls(s);
          div.innerHTML = Perk.card(p, s, n);
          div.onclick = function () { self.mode === 'perk' ? self.pickPerk(s) : self.pickCard(s); };
          row.appendChild(div);
          return;
        }
        if (self.mode === 'evo' && s.boss) {
          div.className = 'card troph';
          div.innerHTML = '<div class="key">' + (n + 1) + '</div>' +
            '<div class="ic" style="color:' + Bosses.byId(s.boss).trim + '">' + Glyph.html(s.ic) + '</div>' +
            '<h3>' + I18N.name(s) + '</h3>' +
            '<p>' + I18N.desc(s) + '</p>' +
            '<div class="stack">' + I18N.t('trophyOf', { n: Trophy.bossName(s) }) + '</div>' +
            Nums.html(Trophy.nums(s));
          div.onclick = function () { self.pickEvo(s); };
          row.appendChild(div);
          return;
        }
        if (self.mode === 'evo') {
          var base = s.skill ? Skills.byId(s.skill) : null;
          div.className = 'card evo';
          div.innerHTML = '<div class="key">' + (n + 1) + '</div>' +
            '<div class="ic" style="color:' + (base ? base.col : '#f2c46a') + '">' + Glyph.html(s.ic) + '</div>' +
            '<h3>' + I18N.name(s) + '</h3>' +
            '<p>' + I18N.desc(s) + '</p>' +
            '<div class="stack">' + Evo.base(p, s) + '</div>' + Nums.html(s.nums(Evo.level(p, Evo.key(s)) || 1, p));
          div.onclick = function () { self.pickEvo(s); };
          row.appendChild(div);
          return;
        }
        var lvl = p.skills[s.id] || 0, ev = p.evo[s.id] && Evo.of(s.id);
        div.className = 'card r' + Skills.tier(s, ev) + (ev ? ' evolved' : '');
        div.innerHTML = '<div class="key">' + (n + 1) + '</div>' +
          '<div class="ic" style="color:' + (s.col || '#ffd27d') + '">' + Glyph.html(s.ic) + '</div>' +
          '<h3>' + I18N.name(s) + (ev ? ' <s>' + I18N.name(ev) + '</s>' : '') + '</h3>' +
          '<p>' + (ev ? (ev.swap ? '<s class="was">' + I18N.desc(s) + '</s>' : I18N.desc(s)) + '<em>' + I18N.desc(ev) + '</em>' : I18N.desc(s)) + '</p>' +
          '<div class="stack">' + (lvl ? I18N.t('stackUp', { a: lvl, n: lvl + 1, m: s.max }) : I18N.t('newSkill') + ', ' + I18N.t(Skills.kindOf(s) === 'spell' ? 'kindSpell' : 'kindPart')) + '</div>' +
          Nums.html(Nums.of(p, s, lvl + 1), lvl ? Nums.of(p, s, lvl) : null);
        div.onclick = function () { self.pickCard(s); };
        row.appendChild(div);
      })(cards[i], i);
    }
    for (var ci = 0; ci < row.children.length; ci++) {
      (function (n) {
        var d = row.children[n];
        d.onmouseenter = function () { self.slotHot(n); };
        d.onmouseleave = function () { self.slotHot(-1); };
        var hold = null, held = 0, xy = null;
        var stop = function () { clearTimeout(hold); hold = null; };
        d.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse') return;
          stop(); xy = [e.clientX, e.clientY];
          hold = setTimeout(function () { hold = null; held = Date.now(); d.classList.add('held'); self.slotHot(n); }, 350);
        });
        d.addEventListener('pointermove', function (e) {
          if (hold && xy && Math.abs(e.clientX - xy[0]) + Math.abs(e.clientY - xy[1]) > 12) stop();
        });
        var up = function () {
          stop();
          if (d.classList.contains('held')) { d.classList.remove('held'); self.slotHot(-1); held = Date.now(); }
        };
        d.addEventListener('pointerup', up);
        d.addEventListener('pointercancel', up);
        d.addEventListener('contextmenu', function (e) { if (held) e.preventDefault(); });
        d.addEventListener('click', function (e) {
          if (held && Date.now() - held < 700) { held = 0; e.stopImmediatePropagation(); e.preventDefault(); }
        }, true);
      })(ci);
    }
    this.slotHot(-1);
    this.el('lvlSlots').innerHTML = this.slotsHtml(this.mode === 'perk' ? [] : cards);
  },

  showEvo: function () {
    var p = Game.player, cards = Evo.cards(p);
    if (!cards.length) return;
    Game.pause(true);
    Input.reset();
    Snd.play('level');
    this.mode = 'evo';
    var allTr = true;
    for (var i = 0; i < cards.length; i++) if (!cards[i].boss) allTr = false;
    this.el('evoWord').textContent = I18N.t(allTr ? 'trophyTitle' : 'evoTitle');
    this.el('evoNum').textContent = allTr ? (p.trN + 1) + '/' + (Trophy.max + (p.trX | 0)) : (p.evoN + 1) + '/' + (Evo.max + (p.evoX | 0));
    this.el('hud').classList.add('hidden');
    this.lvlKind(allTr ? 'evo troph' : 'evo');
    this.el('scrLevel').classList.remove('hidden');
    this.renderCards(cards);
  },

  sameSize: function (from, to) {
    var s = getComputedStyle(from), t = to.style;
    ['display', 'fontSize', 'lineHeight', 'letterSpacing', 'padding', 'margin', 'rowGap', 'columnGap', 'gridTemplateColumns'].forEach(function (a) { t[a] = s[a]; });
  },

  cardGlow: function (card, big) {
    var i = this.cards ? this.cards.indexOf(card) : -1, c = i >= 0 && this.el('cardRow').children[i];
    var p = Game.player, col = big ? '#ffcf4a' : (card.col || (Perk.isFish(card) ? Perk.icCol(card) : '#ffd27d')), w = null;
    if (p) {
      setTimeout(function () {
        var rc = w && getComputedStyle(w).getPropertyValue('--rc').trim();
        if (p === Game.player && p.alive) FX.halo(p, p.r + (big ? 190 : 110), rc || col, big ? 1.9 : 1.5, big ? 8 : 6);
      }, big ? 330 : 230);
      if (big) FX.burst(p.x, p.y, 26, col, 280, 0.7, 4);
    }
    if (!c) return;
    var r = c.getBoundingClientRect(), k = c.cloneNode(true);
    var ko = k.getElementsByTagName('*');
    [].forEach.call(c.getElementsByTagName('*'), function (o, n) { UI.sameSize(o, ko[n]); });
    this.sameSize(c, k);
    w = document.createElement('div');
    var lite = Save.data.set.low || Quality.level() < 2;
    w.className = c.className.replace(/\bcard\b/, 'card-took') + (big ? ' big' : '') + (lite ? ' lite' : '');
    var ns = lite ? 0 : (big ? 22 : card.id && Skills.byId(card.id) === card ? [9, 11, 13, 16, 22][Skills.tier(card)] : 9), j, a, q;
    for (j = 0; j < ns; j++) {
      a = (j + 0.5 * Math.sin(j * 7.3)) / ns * 6.283; q = 0.75 + 0.45 * Math.abs(Math.sin(j * 3.7));
      var sp = document.createElement('i'), sx = Math.cos(a), sy = Math.sin(a);
      sp.style.cssText = 'left:' + (50 + sx * 46) + '%;top:' + (50 + sy * 46) + '%;--x:' + Math.round(sx * 130 * q) + 'px;--y:' + Math.round(sy * 130 * q) + 'px;--k:' + (0.6 + 0.8 * Math.abs(Math.sin(j * 5.1))).toFixed(2);
      w.appendChild(sp);
    }
    var W = window.innerWidth, H = window.innerHeight, px = W / 2, s = this._tk || (this._tk = {});
    if (p && View3D.on) { View3D.toScreen(p.x, p.y, p.r, s); if (s.x > 0 && s.x < W) px = s.x; }
    w.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;--dx:' +
      Math.round(px - r.left - r.width / 2) + 'px;--dy:' + Math.round(Math.min(-H * 0.3, H * 0.06 - r.top - r.height / 2)) + 'px';
    w.insertBefore(k, w.firstChild);
    ['s', 'u', 'b'].forEach(function (t) { w.insertBefore(document.createElement(t), w.firstChild); });
    document.body.appendChild(w);
    setTimeout(function () { w.remove(); }, big ? 1450 : 1050);
  },

  pickEvo: function (ev) {
    Input.reset();
    this.cardGlow(ev, true);
    Evo.pick(Game.player, ev);
    Snd.play('buy');
    this.el('scrLevel').classList.add('hidden');
    this.el('scrLevel').classList.remove('evo');
    this.el('scrLevel').classList.remove('troph');
    this.mode = 'lvl';
    this.skillSig = null;
    this.resumeAfterCards();
  },

  pickByKey: function (n) {
    if (this.el('scrLevel').classList.contains('hidden')) return;
    if (PF.adRunning) return;
    if (this.cards && this.cards[n]) {
      if (this.mode === 'evo') this.pickEvo(this.cards[n]);
      else if (this.mode === 'perk') this.pickPerk(this.cards[n]);
      else this.pickCard(this.cards[n]);
    }
  },

  syncSkip: function (off) {
    var b = this.el('btnSkip'), n = Game.skipsFree | 0, free = n > 0;
    b.classList.toggle('free', free);
    this.el('skipN').textContent = free ? '(' + n + ')' : '';
    b.classList.toggle('hidden', !free && (off === undefined ? !PF.canReward() : off));
  },
  skipCards: function () {
    var self = this;
    if (this.el('scrLevel').classList.contains('hidden')) return;
    if (this.mode !== 'lvl' && !(this.mode === 'perk' && this.perkFish())) return;
    var skip = function () {
      Input.reset();
      Snd.play('pop');
      self.closeCards();
    };
    if (Game.skipsFree > 0) { Game.skipsFree--; skip(); return; }
    PF.showRewarded(skip, function (why) { self.adToast(why); });
  },
  perkFish: function () { return this.perk && (this.perk.k === 'fish' || this.perk.k === 'white'); },
  pickCard: function (skill) {
    Input.reset();
    this.cardGlow(skill, false);
    if (Perk.isFish(skill)) Perk.take(Game.player, skill); else Player.take(Game.player, skill);
    Snd.play('buy');
    this.closeCards();
  },
  closeCards: function () {
    this.el('scrLevel').classList.add('hidden');
    this.skillSig = null;

    Game.adLevelCounter++;
    var self = this;
    if (Game.adLevelCounter % CFG.ads.levelEvery === 0 && PF.canFullscreen('run')) {
      PF.showFullscreen(function () { self.resumeAfterCards(); }, 'run');
    } else {
      this.resumeAfterCards();
    }
  },

  afterAd: function () {
    var self = this;
    clearTimeout(this.gateT);
    this.gateT = setTimeout(function () {
      if (Input.touch || !document.hasFocus || document.hasFocus()) return;
      if (!Game.running || Game.paused || Game.over) return;
      var g = self.el('focusGate');
      var sp = g.querySelector('span');
      if (sp) sp.setAttribute('data-i18n', Input.isTouch() ? 'focusGateTouch' : 'focusGate');
      I18N.apply();
      Game.pause(true);
      g.classList.remove('hidden');
      var done = function () {
        window.removeEventListener('focus', done);
        g.removeEventListener('pointerdown', done);
        g.classList.add('hidden');
        PF.refocus();
        Input.reset();
        var overlay = !self.el('scrPause').classList.contains('hidden') ||
          !self.el('scrLevel').classList.contains('hidden');
        if (Game.running && Game.paused && !Game.over && !overlay) Game.pause(false);
      };
      window.addEventListener('focus', done);
      g.addEventListener('pointerdown', done);
    }, 700);
  },

  resumeAfterCards: function () {
    if (Game.over) return;
    Input.reset();
    this.el('hud').classList.remove('hidden');
    Game.pause(false);
  },

  reroll: function () {
    var self = this;
    if (Game.running && Nakal.has(7)) return;
    if (Game.rerollsLeft <= 0) { this.toast(I18N.t('rerollOut')); Snd.play('deny'); return; }
    if (this.mode === 'perk' && !this.perkFish()) return;
    PF.showRewarded(function () {
      Game.rerollsLeft--;
      var rc = self.mode === 'perk' ? Perk.roll(Game.player, self.cards.length, self.perk.k === 'white') : Perk.fill(Game.player, Skills.roll(Game.player, 3));
      if (self.mode === 'perk') self.perk.c = rc;
      if (rc.length) self.renderCards(rc);
      self.el('btnReroll').disabled = Game.rerollsLeft <= 0;
    }, function (why) {
      self.adToast(why);
    });
  },

  bannerHide: function () {
    clearTimeout(this.bannerT);
    this.el('bossBanner').classList.add('hidden');
  },

  showGameOver: function () {
    Input.reset();
    this.bannerHide();
    var res = Game.settle();
    Game.pendSave();
    this.fillOver(res, false);
    this.el('btnRevive').classList.toggle('hidden', Game.reviveLeft <= 0);
    this.el('btnDouble').classList.toggle('hidden', !!Game.doubled || !!Game.refight);
    this.el('btnRefight').classList.toggle('hidden', !Refight.last || Game.won);
    this.el('scrOver').classList.toggle('rf', !!Refight.last && !Game.won);
    this.syncAdButtons();
    this.el('scrOver').classList.remove('hidden');
  },

  showWin: function () {
    this.bannerHide();
    Input.reset();
    Game.pause(true);
    var res = Game.settle();
    Game.pendSave();
    this.fillOver(res, true);
    this.el('scrOver').classList.remove('hidden');
    PF.happyMoment();
  },

  winNext: function () {
    Input.reset();
    Game.unsettle();
    Finale.cont();
    this.el('scrOver').classList.add('hidden');
    this.el('scrOver').classList.remove('win');
    this.el('hud').classList.remove('hidden');
    Game.pause(false);
  },

  fillOver: function (res, win) {
    this.el('hud').classList.add('hidden');
    this.el('scrLevel').classList.add('hidden');
    var ov = this.el('scrOver'), title = ov.querySelector('.over-title');
    ov.classList.toggle('win', win);
    title.setAttribute('data-i18n', win ? 'winTitle' : (Game.won ? 'overWon' : 'over'));
    title.textContent = I18N.t(title.getAttribute('data-i18n'));
    this.el('ovWinSub').classList.toggle('hidden', !win);
    var mapN = Maps.name(res.map);
    this.el('ovWinSub').innerHTML = I18N.t(res.map === 'sea' && Bosses.finals.sea === 'kraken' ? 'winSubSea' : (res.map === 'forest' && Bosses.finals.forest === 'hybrid' ? 'winSubForest' : 'winSub')) + '. ' + I18N.t('winsN', { n: Maps.rec(res.map).wins || 0 }) +
      '<span class="nk-win map-done">' + Nakal.icon(res.nakal) + ' ' + I18N.t('mapDoneNk', { m: mapN, n: Nakal.nm(res.nakal) }) + '</span>' +
      (Game.nakalUp ? '<span class="nk-win nk-up">' + Nakal.icon(Game.nakalUp) + ' ' + I18N.t('nkOpened', { m: Nakal.nm(Game.nakalUp) }) + '</span>' : '') +
      (Game.mapUp ? '<span class="nk-win map-win">' + I18N.t('mapOpened', { m: Maps.name(Game.mapUp) }) + '</span>' : '');
    ['btnRevive', 'btnDouble', 'btnAgain', 'btnToMenu'].forEach(function (id) { this.el(id).classList.toggle('hidden', win); }, this);
    this.el('winGoWrap').classList.toggle('hidden', !win);
    this.el('btnWinTake').classList.toggle('hidden', !win); this.el('btnRefight').classList.add('hidden');
    this.el('btnWinDouble').classList.toggle('hidden', !win || !!Game.doubled || !!Game.refight || !PF.canReward());
    this.el('ovScore').textContent = U.num(res.score);
    this.el('ovTime').textContent = U.time(res.time);
    this.el('ovKills').textContent = res.kills;
    this.el('ovCoins').textContent = U.num(Game.payout);
    this.adSums();
    var sp = Game.scoreParts;
    this.el('ovBreak').innerHTML =
      '<div><span>' + I18N.t('breakKills') + '</span><b>' + U.num(sp.kills) + '</b></div>' +
      '<div><span>' + I18N.t('breakLevels') + '</span><b>' + U.num(sp.levels) + '</b></div>' +
      (Game.player && Game.player.fishN ? '<div class="fsh"><span>' + I18N.t('ovFish') + '</span><b>' + Game.player.fishN + '</b></div>' : '') +
      (sp.klad ? '<div class="kl"><span>' + I18N.name(Perk.byId('k_klad')) + '</span><b>+' + U.num(sp.klad) + '</b></div>' : '') +
      (sp.bosses ? '<div><span>' + I18N.t('breakBosses') + '</span><b>' + U.num(sp.bosses) + '</b></div>' : '') +
      (sp.win ? '<div class="bw"><span>' + I18N.t('breakWin') + ', ' + I18N.t('winLootX') + '</span><b>' + U.num(sp.win) + '</b></div>' : '') +
      '<div><span>' + I18N.t('breakTime') + '</span><b>' + U.num(sp.time) + '</b></div>' +
      (res.nakal > 0 ? '<div class="nk-x"><span>' + Nakal.icon(res.nakal) + ' ' + Nakal.nm(res.nakal) + '</span><b>x' + Nakal.scoreK(res.nakal) + '</b></div>' : '');
    this.el('ovNewBest').classList.toggle('hidden', Game.refight || res.score <= Maps.rec(res.map).best.score);
    this.ovNextMap(res, win);
    LB.over(Game.refight ? null : res);
  },
  ovNextMap: function (res, win) {
    var el = this.el('ovNext'), self = this, id = Game.mapUp || Maps.next(res.map);
    el.classList.toggle('hidden', !id);
    this.el('scrOver').classList.toggle('nx', !!id);
    if (!id) return;
    var m = Maps.byId(id), open = Maps.open(id), up = Game.mapUp === id, go = open && !win;
    el.className = 'ov-next th-' + m.theme + (open ? '' : ' lock') + (up ? ' up' : '') + (go ? ' go' : '');
    el.disabled = !go;
    el.innerHTML = '<span class="map-top">' + this.mapPic(!open) + '</span><span class="on-tx">' + (up ? '' : '<u>' + I18N.t('nextMap') + '</u>') +
      '<b>' + (up ? I18N.t('mapOpened', { m: Maps.name(id) }) : Maps.name(id)) + '</b><em>' + (open ? I18N.t('mapLoot', { k: m.score }) : Maps.leftText(id, res.map)) + '</em></span>' +
      (go ? '<strong>' + I18N.t('play') + '</strong>' : '');
    el.onclick = go ? function () { self.again(id); } : null;
  },

  revive: function () {
    var self = this;
    if (Game.reviveLeft <= 0) { this.toast(I18N.t('reviveOut')); return; }
    PF.showRewarded(function () {
      Game.reviveLeft--;
      Input.reset();
      self.el('scrOver').classList.add('hidden');
      self.el('hud').classList.remove('hidden');
      Game.unsettle();
      Game.revive();
    }, function (why) {
      self.adToast(why);
    });
  },

  doubleCoins: function () {
    var self = this;
    PF.showRewarded(function () {
      if (Game.doubled) return;
      Game.doubled = true;
      Game.payout *= CFG.ads.lootX;
      Game.pendSave();
      self.el('ovCoins').textContent = U.num(Game.payout);
      self.el('btnDouble').classList.add('hidden');
      Snd.play('coin');
    }, function (why) {
      self.adToast(why);
    });
  },

  winDouble: function () {
    var self = this;
    PF.showRewarded(function () {
      if (!Game.doubled) {
        Game.doubled = true;
        Game.payout *= CFG.ads.lootX;
        self.el('ovCoins').textContent = U.num(Game.payout);
        Snd.play('coin');
      }
      self.finishToMenu('upgrades', true);
    }, function (why) {
      self.adToast(why);
    });
  },

  again: function (map) {
    Game.commit();
    if (map) Maps.pick(map);
    var self = this;
    if (PF.canFullscreen()) {
      PF.showFullscreen(function () { self.startRun(); });
    } else {
      this.startRun();
    }
  },

  finishToMenu: function (shopTab, noAd) {
    Game.commit();
    Game.quit();
    var self = this;
    function go() {
      self.show('scrMenu');
      self.refreshMenu();
      if (typeof shopTab === 'string') self.openShop(shopTab);
    }
    if (!noAd && PF.canFullscreen('nav')) PF.showFullscreen(go, 'nav');
    else go();
  },

  openShop: function (tab) {
    this.hgPeek = null;
    View3D.setTheme(Maps.theme());
    if (tab) {
      this.tab = tab;
      var tabs = document.querySelectorAll('.tab');
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle('active', tabs[i].getAttribute('data-tab') === tab);
      }
    }
    this.show('scrShop');
    this.renderShop();
  },

  mapIc: function (theme) { return Icons.svg('th_' + theme, 15) || '<i></i>'; },

  renderShopMaps: function (list) {
    var L = Maps.list(), self = this, i;
    if (!View3D.on || L.length < 2) return;
    var box = document.createElement('div');
    box.className = 'shop-maps';
    list.appendChild(box);
    var sel = Maps.sel(), peek = this.hgPeek && !Maps.open(this.hgPeek) ? this.hgPeek : null, html = '';
    for (i = 0; i < L.length; i++) {
      var m = L[i];
      html += '<button type="button" class="sm-chip th-' + m.theme + (m.id === sel ? ' on' : '') + (m.id === peek ? ' peek' : '') +
        (Maps.open(m.id) ? '' : ' lock') + '" data-id="' + m.id + '">' + this.mapIc(m.theme) + Maps.name(m.id) + '</button>';
    }
    if (peek) html += '<s>' + Maps.needText(peek) + '</s>';
    box.innerHTML = html;
    var bs = box.querySelectorAll('.sm-chip');
    for (i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        var id = this.getAttribute('data-id');
        if (Maps.open(id)) {
          self.hgPeek = null;
          if (id !== Maps.sel()) Maps.pick(id);
        } else self.hgPeek = self.hgPeek === id ? null : id;
        Snd.play('pick');
        View3D.setTheme(self.hgPeek ? Maps.byId(self.hgPeek).theme : Maps.theme());
        self.renderShop();
      };
    }
  },

  renderShop: function () {
    var list = this.el('shopList'), d = Save.data, self = this;
    this.el('shopCoins').textContent = U.num(d.coins);
    list.innerHTML = '';
    list.classList.toggle('cos-list', this.tab === 'skins');

    if (this.tab === 'upgrades') {
      this.renderUpgrades(list);
      return;
    }
    if (this.tab === 'trophies') {
      this.renderTrophies(list);
      return;
    }

    this.renderShopMaps(list);
    if (this.tab === 'skins') {
      this.renderCos(list);
      return;
    }
    if (this.tab === 'weapons') { this.renderGunSlots(list); if (this.gunSlot === 'g2') { this.renderGuns2(list); return; } }
    var kind = this.tab === 'chars' ? 'chars' : 'guns';
    var items = kind === 'chars' ? Content.chars : Content.guns;
    var cur = kind === 'chars' ? d.char : d.gun;
    var note = document.createElement('p');
    note.className = 'shop-note';
    note.textContent = I18N.t(kind === 'chars' ? 'carNote' : 'gunNote') + (kind === 'chars' && Object.keys(d.kit).length ? ' ' + I18N.t('kitNote') : '');
    list.appendChild(note);
    var curCh = Content.char(d.char);
    var sum = document.createElement('p');
    sum.className = 'shop-sum';
    sum.innerHTML = this.comboHtml(curCh, Content.gun(d.gun), kind === 'guns');
    list.appendChild(sum);

    for (var i = 0; i < items.length; i++) {
      (function (it) {
        var owned = Save.has(kind, it.id);
        var active = cur === it.id;
        var lock = !owned && !!it.need && !Maps.open(it.need);
        var pr = it.ach ? Cos.achProg(it.ach) : null, can = pr && pr.n >= pr.of;
        var div = document.createElement('div');
        div.className = 'item' + (owned ? ' owned' : ' locked') + (active ? ' active' : '');

        var extra = '';
        if (kind === 'guns') {
          extra = self.gunNums(it, self.gunOn(it, curCh, true));
        }
        div.innerHTML =
          (active ? '<div class="tag">' + I18N.t('equipped') + '</div>' : '') +
          (kind === 'chars' ? self.carStats(it) : '') +
          '<h4>' + I18N.name(it) + '</h4>' +
          '<p>' + I18N.desc(it) + '</p>' + (kind === 'chars' ? self.perkHtml(it) : '') + extra +
          (owned ? (pr && can ? '<div class="cos-ach done"><em>✓ ' + Cos.achText(it.ach) + '</em></div>' : '') +
            '<div class="price">' + (active ? '' : I18N.t('equip')) + '</div>'
            : lock ? '<div class="price">' + I18N.t('upNeedMap', { m: Maps.name(it.need) }) + '</div>'
            : pr ? '<div class="cos-ach' + (can ? ' done' : '') + '"><em>' + Cos.achText(it.ach) + '</em>' +
              (can ? '' : '<b>' + Cos.achNum(it.ach, pr) + '</b><span class="cos-bar"><span style="width:' +
                Math.round(pr.n / pr.of * 100) + '%"></span></span>') + '</div>' +
              (can ? '<div class="buy"><span class="buy-btn">' + I18N.t('cosClaim') + '</span></div>' : '')
            : self.buyHtml(it.cost));

        if (kind === 'chars') {
          var c = document.createElement('canvas');
          c.width = c.height = 96;
          var kit = d.kit && d.kit[it.id];
          if (View3D.on) self.bigThumb(c, it.id, d.skin, d.gun, kit);
          else {
            Content.drawChar(c.getContext('2d'), 48, 48, 26, it.id, d.skin, -Math.PI / 2, false);
            if (kit) Content.drawKit(c.getContext('2d'), 48, 48, 26, -Math.PI / 2, kit.s, kit.e, d.gun);
          }
          div.insertBefore(c, div.firstChild);
          div.querySelector('.cstats').onclick = function (e) { e.stopPropagation(); };
        }
        if (kind === 'guns' && View3D.on) {
          var c3 = document.createElement('canvas');
          self.bigThumb(c3, d.char, d.skin, it.id);
          div.insertBefore(c3, div.firstChild);
        }

        self.buyBind(div, function () {
          if (pr ? can : Save.pay(it.cost)) {
            Save.unlock(kind, it.id);
            Save.equip(kind, it.id);
            Snd.play('buy');
            self.renderShop();
          } else {
            Snd.play('deny');
            self.toast(I18N.t('noCoins'));
          }
        });
        div.onclick = function () {
          if (lock) { Snd.play('deny'); self.toast(I18N.t('upNeedMap', { m: Maps.name(it.need) })); return; }
          if (!owned && pr && !can) { Snd.play('deny'); self.toast(Cos.achText(it.ach) + ': ' + Cos.achNum(it.ach, pr)); return; }
          if (!owned) { self.nudge(div); return; }
          Save.equip(kind, it.id);
          Snd.play('buy');
          self.renderShop();
        };
        list.appendChild(div);
      })(items[i]);
    }
  },

  gunSlot: 'main',
  renderGunSlots: function (list) {
    var self = this, box = document.createElement('div'), two = this.gunSlot === 'g2', i;
    box.className = 'shop-maps cos-kinds g2-slots';
    box.innerHTML = '<button type="button" class="sm-chip ck' + (two ? '' : ' on') + '" data-s="main">' + Icons.svg('gun', 16) + '<span>' + I18N.t('gunMain') + '</span></button>' +
      '<button type="button" class="sm-chip ck' + (two ? ' on' : '') + (Maps.open('forest') ? '' : ' lock') + '" data-s="g2">' + Icons.svg('gun2', 16) + '<span>' + I18N.t('gunSecond') + '</span></button>';
    list.appendChild(box);
    var bs = box.querySelectorAll('.sm-chip');
    for (i = 0; i < bs.length; i++) bs[i].onclick = function () { self.gunSlot = this.getAttribute('data-s'); Snd.play('pick'); self.renderShop(); };
  },
  g2Thumb: function (c, id, dark) {
    c.width = c.height = 192;
    c.style.width = c.style.height = '112px';
    if (View3D.thumb(c, 'g2', id, dark ? null : Save.data.skin, 0.45, dark)) return;
    var g = c.getContext('2d');
    g.fillStyle = dark ? '#241b14' : '#5d5752'; g.beginPath(); g.arc(96, 110, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = dark ? '#241b14' : '#3a4650'; g.fillRect(84, 34, 10, 70); g.fillRect(100, 34, 10, 70);
    g.fillStyle = dark ? '#241b14' : '#4f8fb8'; g.fillRect(74, 90, 46, 34);
  },
  renderGuns2: function (list) {
    var d = Save.data, self = this, i;
    var note = document.createElement('p');
    note.className = 'shop-note';
    note.textContent = I18N.t('g2Note', { m: Maps.name('forest') });
    list.appendChild(note);
    if (!Maps.open('forest')) {
      var lk = document.createElement('div');
      lk.className = 'item locked g2-lock';
      lk.innerHTML = '<h4>' + I18N.t('g2Title') + '</h4><p>' + I18N.name(Content.guns2[0]) + ', ' + I18N.name(Content.guns2[1]) + ', ' +
        I18N.name(Content.guns2[2]) + '...</p><div class="price">' + Maps.needText('forest') + '</div>';
      var c0 = document.createElement('canvas');
      this.g2Thumb(c0, 'proto', true);
      lk.insertBefore(c0, lk.firstChild);
      lk.onclick = function () { Snd.play('deny'); self.toast(Maps.needText('forest')); };
      list.appendChild(lk);
      return;
    }
    for (i = 0; i < Content.guns2.length; i++) {
      (function (it) {
        var owned = Save.has('guns2', it.id), active = d.gun2 === it.id;
        var pr = it.ach ? Cos.achProg(it.ach) : null, can = pr && pr.n >= pr.of;
        var div = document.createElement('div');
        div.className = 'item' + (owned ? ' owned' : ' locked') + (active ? ' active' : '');
        div.innerHTML =
          (active ? '<div class="tag">' + I18N.t('equipped') + '</div>' : '') +
          '<h4>' + I18N.name(it) + '</h4><p>' + I18N.desc(it) + '</p>' +
          self.gunNums(it, { d: +it.dmg.toFixed(2), r: (1 / it.cd).toFixed(1), g: it.range }) +
          (owned ? '<div class="price">' + (active ? '' : I18N.t('equip')) + '</div>'
            : pr ? '<div class="cos-ach' + (can ? ' done' : '') + '"><em>' + Cos.achText(it.ach) + '</em>' +
              (can ? '' : '<b>' + Cos.achNum(it.ach, pr) + '</b><span class="cos-bar"><span style="width:' +
                Math.round(pr.n / pr.of * 100) + '%"></span></span>') + '</div>' +
              (can ? '<div class="buy"><span class="buy-btn">' + I18N.t('cosClaim') + '</span></div>' : '')
            : self.buyHtml(it.cost));
        var c = document.createElement('canvas');
        self.g2Thumb(c, it.id, false);
        div.insertBefore(c, div.firstChild);
        self.buyBind(div, function () {
          if (pr ? can : Save.pay(it.cost)) {
            Save.unlock('guns2', it.id);
            Save.equip('guns2', it.id);
            Snd.play('buy');
            self.renderShop();
          } else {
            Snd.play('deny');
            self.toast(I18N.t('noCoins'));
          }
        });
        div.onclick = function () {
          if (!owned && pr && !can) { Snd.play('deny'); self.toast(Cos.achText(it.ach) + ': ' + Cos.achNum(it.ach, pr)); return; }
          if (!owned) { self.nudge(div); return; }
          Save.equip('guns2', it.id);
          Snd.play('buy');
          self.renderShop();
        };
        list.appendChild(div);
      })(Content.guns2[i]);
    }
  },

  gunOn: function (g, ch, mark) {
    var cr = ch.range || 1, dm = g.dmg * g.count * ch.dmg;
    var n = { d: dm < 10 ? +dm.toFixed(1) : Math.round(dm), r: (ch.rate / g.cd).toFixed(1), g: Math.round(g.range * cr) };
    if (mark) {
      var hl = function (v, k) { return k === 1 ? v : '<b class="' + (k > 1 ? 'cb-up' : 'cb-dn') + '">' + v + '</b>'; };
      n.d = hl(n.d, ch.dmg); n.r = hl(n.r, ch.rate); n.g = hl(n.g, cr);
    }
    return n;
  },
  gunNums: function (g, q) {
    var a = [['dmg', q.d], ['rateS', q.r], ['rng', q.g]];
    if (g.count > 1) a.push(['n', g.count, 'pellets']);
    if (g.pierce) a.push(['n', g.pierce, 'pierce']);
    if (g.splash) a.push(['r', g.splash, 'boomR']);
    return Nums.html(a);
  },
  comboHtml: function (ch, g, here) {
    var w = I18N.t('cbW').split('|'), L = [], cn = I18N.name(ch);
    if (ch.dmg !== 1) L.push(w[0] + ' x' + ch.dmg);
    if (ch.rate !== 1) L.push(w[1] + ' x' + ch.rate);
    if ((ch.range || 1) !== 1) L.push(w[2] + ' x' + ch.range);
    return '<b>' + cn + ' + ' + I18N.name(g) + ':</b> ' + I18N.t('dps', this.gunOn(g, ch, true)) + '<br>' +
      (L.length ? I18N.t('cbBy', { c: cn, l: L.join(', ') }) : I18N.t('cbNone', { c: cn })) +
      (here && L.length ? '. ' + I18N.t('cbHere') : '');
  },

  _cst: { hp: 'st_hp', spd: 'st_spd', armor: 'st_armor', dmg: 'dmg', rate: 'cd', loot: 'loot', pickup: 'st_pickup',
    range: 'st_range', dash: 'helm', blade: 'st_blade', gcd: 'charge', radius: 'radius', shield: 'shield' },
  carStats: function (ch) {
    var m = Save.mult(), P = CFG.player, L = [], self = this;
    function pc(k) { var n = Math.round((k - 1) * 100); return (n > 0 ? '+' : '') + n + '%'; }
    L.push(['hp', Math.round(P.hp * ch.hp * m.hp), ch.hp]);
    L.push(['spd', Math.round(P.speed * ch.speed * m.spd), ch.speed]);
    if (ch.armor > 0) L.push(['armor', Math.round(ch.armor * 100) + '%', 1]);
    if (ch.dmg !== 1) L.push(['dmg', pc(ch.dmg), ch.dmg]);
    if (ch.rate !== 1) L.push(['rate', pc(ch.rate), ch.rate]);
    if (ch.loot !== 1) L.push(['loot', pc(ch.loot), ch.loot]);
    if (ch.pickup !== 1) L.push(['pickup', pc(ch.pickup), ch.pickup]);
    if (ch.range) L.push(['range', pc(ch.range), 1]);
    if (ch.dash) L.push(['dash', pc(ch.dash), 1]);
    if (ch.blade) L.push(['blade', Player.BL.dmg, 1]);
    if (ch.gcd) L.push(['gcd', pc(ch.gcd), 1]);
    if (ch.radius) L.push(['radius', pc(ch.radius), 1]);
    if (ch.shield) L.push(['shield', ch.shield, 1]);
    return '<div class="cstats">' + L.map(function (s) {
      return '<span class="cst cst-' + s[0] + (s[2] < 1 ? ' lo' : '') + '" data-tip="st:' + s[0] + ':' + String(s[1]).replace('%', '') + '">' +
        Icons.svg(self._cst[s[0]], 14) + '<b>' + s[1] + '</b></span>';
    }).join('') + '</div>';
  },

  buyBind: function (div, fn) {
    var b = div.querySelector('.buy-btn,.qu-buy');
    if (!b) return false;
    b.onclick = function (e) { e.stopPropagation(); fn(); };
    return true;
  },
  nudge: function (div) {
    var b = div.querySelector('.buy-btn,.qu-buy,.qu-cost');
    if (!b) return;
    b.classList.remove('nudge');
    void b.offsetWidth;
    b.classList.add('nudge');
  },

  cosKind: 'skins',

  renderCosKinds: function (list) {
    var self = this, K = Cos.kinds, html = '', i;
    var box = document.createElement('div');
    box.className = 'shop-maps cos-kinds';
    for (i = 0; i < K.length; i++) {
      html += '<button type="button" class="sm-chip ck' + (K[i] === this.cosKind ? ' on' : '') + '" data-k="' + K[i] + '">' +
        Icons.svg('ck_' + K[i], 16) + '<span>' + I18N.t('cosK_' + K[i]) + '</span></button>';
    }
    html += '<button type="button" class="buy-btn fit-open">' + Icons.svg('fit', 16) + '<span>' + I18N.t('fitTry') + '</span></button>';
    box.innerHTML = html;
    list.appendChild(box);
    var bs = box.querySelectorAll('.sm-chip');
    for (i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        self.cosKind = this.getAttribute('data-k');
        Snd.play('pick');
        self.renderShop();
      };
    }
    box.querySelector('.fit-open').onclick = function () {
      Snd.play('pick');
      Fit.open(self.cosKind, self.hgPeek || Maps.sel());
    };
  },

  renderCos: function (list) {
    var self = this, d = Save.data, kind = this.cosKind, L = Cos.list(kind), cur = Cos.cur(kind), jobs = [];
    this.renderCosKinds(list);
    for (var i = 0; i < L.length; i++) {
      (function (it) {
        var owned = Cos.owned(kind, it.id), active = cur === it, way = Cos.way(it), foot, pr, done;
        var div = document.createElement('div');
        div.className = 'item cos' + (owned ? ' owned' : ' locked') + (active ? ' active' : '');
        div.style.setProperty('--rar', Cos.rarCol(it.rar));

        if (owned) {
          foot = (way === 'ach' ? '<div class="cos-ach done"><em>✓ ' + Cos.achText(it.src.ach) + '</em></div>' : '') +
            '<div class="price">' + (active ? '' : I18N.t('equip')) + '</div>';
        } else if (way === 'ach') {
          pr = Cos.achProg(it.src.ach);
          done = pr.n >= pr.of;
          foot = '<div class="cos-ach' + (done ? ' done' : '') + '"><em>' + Cos.achText(it.src.ach) + '</em>' +
            (done ? '' : '<b>' + Cos.achNum(it.src.ach, pr) + '</b><span class="cos-bar"><span style="width:' +
              Math.round(pr.n / pr.of * 100) + '%"></span></span>') + '</div>' +
            (done ? '<div class="buy"><span class="buy-btn">' + I18N.t('cosClaim') + '</span></div>' : '');
        } else if (way === 'rub') {
          foot = '<div class="buy"><span class="buy-btn">' + I18N.t('buy') + ' <b class="cos-rub"></b></span></div>';
        } else {
          foot = self.buyHtml(Cos.cost(it));
        }
        div.innerHTML =
          (active ? '<div class="tag">' + I18N.t('equipped') + '</div>' : '') +
          '<u class="cos-rar">' + Cos.rarName(it.rar) + '</u>' +
          '<h4>' + I18N.name(it) + '</h4>' +
          '<p>' + I18N.desc(it) + '</p>' +
          (kind === 'auras' && it.col ? '<p class="cos-nick" style="color:' + it.col + '"><i class="lb-au' + (it.rar >= 4 ? ' hi' : '') +
            '" style="--au:' + it.col + '"></i>' + I18N.t('cosNick') + '</p>' : '') +
          (kind === 'bangs' ? '<button type="button" class="cos-hear">' + I18N.t('cosHear') + '</button>' : '') + foot;
        var rub = div.querySelector('.cos-rub');
        if (rub) rub.textContent = Shop.price[it.src.sku];

        var c = document.createElement('canvas');
        c.width = c.height = 192;
        if (kind === 'skins') {
          if (View3D.on) self.bigThumb(c, d.char, it.id, d.gun);
          else Content.drawChar(c.getContext('2d'), 96, 96, 52, d.char, it.id, -Math.PI / 2, false);
        } else {
          jobs.push({ c: c, g: c.getContext('2d'), it: it });
        }
        div.insertBefore(c, div.firstChild);

        var hb = div.querySelector('.cos-hear');
        if (hb) {
          hb.onclick = function (e) {
            e.stopPropagation();
            Cos.fit.bangs = it.id;
            Snd.play('shot', true);
            delete Cos.fit.bangs;
          };
        }

        var act = function () {
          var r = Cos.get(kind, it.id), p;
          if (r === 'poor') {
            Snd.play('deny');
            self.toast(I18N.t('noCoins'));
            return;
          }
          if (r === 'lock') {
            p = Cos.achProg(it.src.ach);
            Snd.play('deny');
            self.toast(Cos.achText(it.src.ach) + ': ' + Cos.achNum(it.src.ach, p));
            return;
          }
          if (r !== 'ok') return;
          Snd.play('buy');
          if (!owned) self.toast(Cos.gotText(it));
          self.renderShop();
        };
        if (!owned && self.buyBind(div, act)) div.onclick = function () { self.nudge(div); };
        else div.onclick = act;
        list.appendChild(div);
      })(L[i]);
    }
    this.cosAnim(kind, jobs);
  },

  cosAnim: function (kind, jobs) {
    var self = this, id = (this.cosAnimId = (this.cosAnimId || 0) + 1), t0 = 0, last = 0;
    function draw(t) {
      for (var i = 0; i < jobs.length; i++) Cos.sample(jobs[i].g, jobs[i].c.width, jobs[i].c.height, kind, jobs[i].it, t);
    }
    draw(0);
    if (!jobs.length || Save.data.set.low) return;
    function frame(ts) {
      if (id !== self.cosAnimId || !document.body.contains(jobs[0].c) || self.el('scrShop').classList.contains('hidden')) return;
      if (!t0) t0 = ts;
      if (ts - last >= 33) { last = ts; draw((ts - t0) / 1000); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  },

  buyHtml: function (cost) {
    var need = cost - Save.data.coins;
    function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    return '<div class="buy' + (need > 0 ? ' poor' : '') + '"><span class="buy-btn">' + I18N.t('buy') +
      ' <b class="coin">' + num(cost) + '</b></span>' +
      (need > 0 ? '<s>' + I18N.t('upNeed', { n: num(need) }) + '</s>' : '') + '</div>';
  },

  bigThumb: function (c, charId, skinId, gunId, kit) {
    c.width = c.height = 192;
    c.style.width = c.style.height = '112px';
    View3D.thumb(c, 'car', charId, skinId, -0.5, false, gunId, undefined, kit);
  },

  kitCar: function (c, charId, skinId, gunId, kit, ang) {
    if (ang === undefined) ang = -0.7;
    if (View3D.thumb(c, 'car', charId, skinId, ang, false, gunId, undefined, kit)) return;
    var g = c.getContext('2d'), r = c.width * 0.22, a2 = -Math.PI / 2 - (ang + 0.7);
    g.clearRect(0, 0, c.width, c.height);
    Content.drawChar(g, c.width / 2, c.height * 0.54, r, charId, skinId, a2, false);
    if (kit) Content.drawKit(g, c.width / 2, c.height * 0.54, r, a2, kit.s, kit.e, gunId);
  },

  pauseAng: -0.7,
  pauseSpinInit: function () {
    var self = this, c = this.el('pauseCar'), x0 = null, a0 = 0;
    if (!c) return;
    c.setAttribute('data-tip', 'car');
    c.addEventListener('pointerdown', function (e) {
      x0 = e.clientX; a0 = self.pauseAng;
      try { c.setPointerCapture(e.pointerId); } catch (er) {}
    });
    c.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      self.pauseAng = a0 + (e.clientX - x0) * 0.018;
      self.drawPauseCar();
    });
    var up = function () { x0 = null; };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
  },
  drawPauseCar: function () {
    var p = Game.player;
    if (p && p.char) this.kitCar(this.el('pauseCar'), p.char.id, p.skin, p.gun.id, Content.kitOf(p), this.pauseAng);
  },

  buyUpgrade: function (id) {
    if ((Save.data.up[id] || 0) >= Save.upMax) return false;
    if (Save.upBuy(id)) { Snd.play('buy'); return true; }
    Snd.play('deny');
    this.toast(I18N.t('noCoins'));
    return false;
  },

  quickUp: ['dmg', 'hp', 'xp', 'loot', 'cd'],

  renderQuickUp: function () {
    var box = this.el('quickUp'), self = this;
    if (!box) return;
    box.innerHTML = '';
    for (var i = 0; i < this.quickUp.length; i++) {
      (function (u) {
        if (!u) return;
        var lvl = Save.data.up[u.id] || 0, max = lvl >= Save.upMax;
        var cost = max ? 0 : Save.upCost(u.id), need = cost - Save.data.coins;
        var dots = '';
        for (var k = 0; k < Save.upMax; k++) dots += '<i class="' + (k < lvl ? 'on' : '') + '"></i>';
        var b = document.createElement('div');
        b.className = 'qu ' + (max ? 'max' : 'qu-tap ' + (need <= 0 ? 'can' : 'poor'));
        b.setAttribute('data-tip', 'u:' + u.id);
        b.innerHTML = '<span class="qu-ic">' + Icons.svg(u.id, 22) + '</span>' +
          '<b>' + I18N.name(u) + '</b>' +
          '<span class="lvl-dots">' + dots + '</span>' +
          (max ? '<em>' + I18N.t('lvlMax') + '</em>'
            : '<em class="coin qu-cost">' + U.num(cost) + '</em>' +
              (need > 0 ? '<s data-short="-' + U.num(need) + '">' + I18N.t('upNeed', { n: U.num(need) }) + '</s>' : ''));
        if (!max) b.onclick = function () {
          if (!self.buyUpgrade(u.id)) { self.nudge(b); return; }
          var tipOn = self.tipFor === b;
          self.refreshMenu();
          var nb = self.el('quickUp').children[self.quickUp.indexOf(u.id)];
          if (nb) nb.classList.add('bought');
          if (tipOn && nb) { self.tipFor = null; self.tipShow(nb); }
        };
        box.appendChild(b);
      })(Content.upgrades.filter(function (x) { return x.id === self.quickUp[i]; })[0]);
    }
  },

  renderUpgrades: function (list) {
    var self = this;
    for (var i = 0; i < Content.upgrades.length; i++) {
      (function (u) {
        var lvl = Save.data.up[u.id] || 0;
        var max = lvl >= Save.upMax;
        var cost = Save.upCost(u.id);
        var lock = !!u.need && !Maps.open(u.need);
        var dots = '';
        for (var k = 0; k < Save.upMax; k++) dots += '<i class="' + (k < lvl ? 'on' : '') + '"></i>';
        var div = document.createElement('div');
        div.className = 'item' + (lvl > 0 ? ' owned' : '') + (lock ? ' locked' : '');
        div.innerHTML = '<div class="u-ic">' + Icons.svg(u.id, 30) + '</div>' +
          '<h4>' + I18N.name(u) + '</h4><p>' + I18N.desc(u) + '</p>' +
          Nums.html(Content.upNums(u.id, Math.min(lvl + 1, Save.upMax)), lvl && !max ? Content.upNums(u.id, lvl) : null) +
          '<div class="lvl-dots">' + dots + '</div>' +
          (lock ? '<div class="price">' + I18N.t('upNeedMap', { m: Maps.name(u.need) }) + '</div>'
            : (max ? '<div class="price">' + I18N.t('lvlMax') + '</div>' : self.buyHtml(cost)));
        self.buyBind(div, function () { if (self.buyUpgrade(u.id)) self.renderShop(); });
        div.onclick = function () {
          if (lock) { Snd.play('deny'); self.toast(I18N.t('upNeedMap', { m: Maps.name(u.need) })); return; }
          self.nudge(div);
        };
        list.appendChild(div);
      })(Content.upgrades[i]);
    }
  },

  spinBind: function (c, kind, id, dark, ang, size) {
    var K = 0.022, pid = -1, x0 = 0, tMove = 0, tPrev = 0, v = 0, raf = 0, far = 0;
    c.spinAng = ang;
    function frame(ts) {
      raf = 0;
      if (!document.body.contains(c)) return;
      if (pid < 0) {
        var dt = Math.max(0, Math.min(0.05, (ts - tPrev) / 1000));
        ang += v * dt;
        v *= Math.pow(0.05, dt);
        if (Math.abs(v) < 0.08) v = 0;
      }
      tPrev = ts;
      c.spinAng = ang;
      View3D.thumb(c, kind, id, null, ang, dark, undefined, size);
      if (pid < 0 && v) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function end(e) {
      if (e.pointerId !== pid) return;
      pid = -1;
      if (performance.now() - tMove > 90) v = 0;
      tPrev = performance.now();
      if (far > 6) c.spunAt = tPrev;
      kick();
    }
    c.className = 'spin3d';
    c.onpointerdown = function (e) {
      if (pid >= 0) return;
      pid = e.pointerId; x0 = e.clientX; tMove = performance.now(); v = 0;
      far = 0;
      try { c.setPointerCapture(pid); } catch (err) {}
      if (e.pointerType === 'mouse') e.preventDefault();
    };
    c.onpointermove = function (e) {
      if (e.pointerId !== pid) return;
      var now = performance.now(), d = (e.clientX - x0) * K, dt = Math.max(0.008, (now - tMove) / 1000);
      far += Math.abs(e.clientX - x0);
      x0 = e.clientX; tMove = now;
      ang += d;
      v = Math.max(-14, Math.min(14, v * 0.4 + d / dt * 0.6));
      kick();
    };
    c.onpointerup = end;
    c.onpointercancel = end;
  },

  trophyFlat: function (c, b, wins) {
    var g = c.getContext('2d'), s = c.width, R = s * 0.3125;
    g.clearRect(0, 0, s, s);
    g.fillStyle = wins ? b.body : '#1b2a31';
    g.strokeStyle = wins ? b.trim : '#2c4750';
    g.lineWidth = Math.max(3, s / 32);
    g.beginPath();
    for (var k = 0; k < b.shape; k++) {
      var a = k / b.shape * Math.PI * 2 + Math.PI / b.shape;
      var px = s / 2 + Math.cos(a) * R, py = s / 2 + Math.sin(a) * R;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
  },

  renderTrophies: function (list) {
    var self = this, all = [];
    [['scrap', Bosses.list], ['sea', Bosses.sea], ['forest', Bosses.forest]].forEach(function (m) {
      var F = Bosses.finals[m[0]], L = m[1].filter(function (b) { return b.id !== F; }).concat(F ? [Bosses.byId(F)] : []);
      if (!m[1].length) return;
      all.push({ head: Maps.name(m[0]), n: L.filter(function (b) { return Bosses.wins(b.id); }).length, of: L.length });
      all = all.concat(L);
    });
    for (var i = 0; i < all.length; i++) {
      if (all[i].head) {
        var hd = document.createElement('div');
        hd.className = 'troph-h';
        hd.innerHTML = '<b>' + all[i].head + '</b><span>' + all[i].n + ' / ' + all[i].of + '</span>';
        list.appendChild(hd);
        continue;
      }
      (function (b) {
        var wins = Bosses.wins(b.id), fin = Bosses.isFin(b);
        var div = document.createElement('div');
        div.className = 'item trophy' + (wins ? ' done' : '') + (fin ? ' fin' : '');

        var c = document.createElement('canvas');
        c.width = c.height = 96;
        if (View3D.on) {
          c.width = c.height = 192;
          c.style.width = c.style.height = '112px';
          View3D.thumb(c, 'boss', b.id, null, -0.7, !wins);
          self.spinBind(c, 'boss', b.id, !wins, -0.7);
        } else self.trophyFlat(c, b, wins);
        div.innerHTML = '<h4>' + (wins ? I18N.name(b) : '???') + '</h4>' + (fin ? '<i class="tf">' + I18N.t('trophyFin') + '</i>' : '') +
          '<p>' + (wins ? I18N.desc(b) : I18N.t('trophyNone')) + '</p>' +
          '<div class="cnt">' + (wins ? I18N.t('trophyWins', { n: wins }) : '') + '</div>';
        div.insertBefore(c, div.firstChild);
        div.onclick = function () {
          if (performance.now() - (c.spunAt || -1e9) < 400) return;
          Snd.play('pick');
          self.bossView(b.id, c.spinAng);
        };
        list.appendChild(div);
      })(all[i]);
    }
  },

  bossView: function (id, ang) {
    var b = Bosses.byId(id), box = this.el('bossView'), self = this;
    if (!b) return;
    var wins = Bosses.wins(b.id);
    var W = window.innerWidth, H = window.innerHeight;
    var side = W > H * 1.2 && H < 560;
    var s = Math.floor(side ? Math.min(H - 60, W * 0.52) : Math.min(W - 44, H - 210, 620));
    s = Math.max(160, s);
    var old = this.el('bvCanvas'), c = document.createElement('canvas');
    c.id = 'bvCanvas';
    old.parentNode.replaceChild(c, old);
    c.style.width = c.style.height = s + 'px';
    box.classList.toggle('side', side);
    this.el('bvName').textContent = wins ? I18N.name(b) : '???';
    this.el('bvDesc').textContent = wins ? I18N.desc(b) : I18N.t('trophyNone');
    this.el('bvWins').textContent = wins ? I18N.t('trophyWins', { n: wins }) : '';
    box.classList.toggle('done', !!wins);
    box.classList.remove('hidden');
    if (View3D.on) {
      var px = Math.max(256, Math.min(768, Math.round(s * Math.min(2, window.devicePixelRatio || 1))));
      ang = typeof ang === 'number' ? ang : -0.7;
      c.width = c.height = px;
      View3D.thumb(c, 'boss', b.id, null, ang, !wins, undefined, px);
      this.spinBind(c, 'boss', b.id, !wins, ang, px);
    } else {
      c.width = c.height = Math.min(512, s * 2);
      this.trophyFlat(c, b, wins);
    }
    this.bvId = id;
    if (!this.bvBound) {
      this.bvBound = true;
      this.el('bvClose').onclick = function () { self.bossViewClose(); };
      box.onclick = function (e) { if (e.target === box) self.bossViewClose(); };
      window.addEventListener('resize', function () {
        if (!self.bvId) return;
        var cv = self.el('bvCanvas');
        self.bossView(self.bvId, cv ? cv.spinAng : undefined);
      });
    }
  },

  bossViewClose: function () {
    if (!this.bvId) return false;
    this.bvId = null;
    this.el('bossView').classList.add('hidden');
    var old = this.el('bvCanvas'), c = document.createElement('canvas');
    c.id = 'bvCanvas';
    old.parentNode.replaceChild(c, old);
    return true;
  },

  openBoard: function () {
    this.show('scrBoard');
    var list = this.el('boardList'), self = this;
    list.innerHTML = '';
    this.el('btnAuth').classList.toggle('hidden', !PF.needAuthForBoard());

    if (LB.on) { LB.board(list); return; }
    if (PF.kind !== 'yandex' || !PF.lb) {
      var b = Maps.rec().best;
      list.innerHTML = '<div class="board-row"><span class="nm">' +
        I18N.t('boardLocal', { n: U.num(b.score) }) + '</span></div>' +
        (b.score ? '<div class="board-row me"><span class="nm">' + I18N.t('survived') + '</span><span class="sc">' + U.time(b.time) + '</span></div>' +
          '<div class="board-row me"><span class="nm">' + I18N.t('lvlUp') + '</span><span class="sc">' + b.level + '</span></div>' : '');
      return;
    }

    PF.lbLoad(function (res) {
      if (!res || !res.entries || !res.entries.length) {
        list.innerHTML = '<div class="board-row"><span class="nm">' + I18N.t('boardEmpty') + '</span></div>';
        return;
      }
      var html = '';
      for (var i = 0; i < res.entries.length; i++) {
        var e = res.entries[i];
        var me = res.userRank && e.rank === res.userRank;
        var nm = (e.player && e.player.publicName) ? String(e.player.publicName).replace(/&/g, '&amp;').replace(/</g, '&lt;') : I18N.t('raider', { n: e.rank });
        var av = '';
        try { av = e.player.getAvatarSrc ? e.player.getAvatarSrc('small') : ''; } catch (err) {}
        html += '<div class="board-row' + (me ? ' me' : '') + '">' +
          '<span class="rank">' + e.rank + '</span>' +
          (av ? '<img src="' + av + '" alt="">' : '') +
          '<span class="nm">' + nm + '</span>' +
          '<span class="sc">' + U.num(e.score) + '</span></div>';
      }
      list.innerHTML = html;
      self.el('btnAuth').classList.toggle('hidden', !PF.needAuthForBoard());
    });
  },

  freeCoins: function () {
    var t = PF.now(), self = this;
    var left = Math.ceil(CFG.ads.freeCoinsGap - (t - this.lastCrate));
    if (left > 0) { this.toast(I18N.t('adWait', { n: left })); return; }
    PF.showRewarded(function () {
      self.lastCrate = PF.now();
      var amount = self.crateCoins();
      Save.addCoins(amount);
      Snd.play('coin');
      self.toast(I18N.t('rewardCoins', { n: amount }));
      self.refreshMenu();
    }, function (why) {
      self.adToast(why);
    });
  }
};
