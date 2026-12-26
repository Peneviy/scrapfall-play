var PF = {
  kind: CFG.platform,
  ready: false,
  ysdk: null,
  cg: null,
  gp: null,
  gpush: null,
  pkb: null,
  fsGap: 0,
  player: null,
  lb: null,
  lang: 'en',
  authorized: false,
  playerName: '',
  playerPhoto: '',
  lastFullscreen: 0,
  bootTime: 0,
  adRunning: false,
  adsOff: '',
  onAdStart: null,
  onAdSound: null,
  onAdEnd: null,
  onAdsOff: null,
  muteAudio: false,
  onMuteAudio: null,
  hold: false,
  demo: null,
  onHold: null,
  net: null,
  _netWait: null,
  noFill: 0,

  now: function () { return performance.now() / 1000; },

  init: function (done) {
    this.bootTime = this.now();
    this.lastFullscreen = this.now() - CFG.ads.fullscreenGap + CFG.ads.firstFullscreenAfter;

    var self = this;
    var fallback = function () {
      self.kind = 'local';
      self.lang = I18N.pick(navigator.language);
      self.ready = true;
      done();
    };

    if (this.kind === 'yandex') {
      if (typeof YaGames === 'undefined') { fallback(); return; }
      YaGames.init().then(function (sdk) {
        self.kind = 'yandex';
        self.ysdk = sdk;
        try { self.lang = I18N.pick(sdk.environment.i18n.lang); } catch (e) { self.lang = 'en'; }
        self._yaDemo(sdk);
        self.ready = true;
        self._yaEvents(sdk);
        self._yaPlayer();
        self._yaBoards(sdk);
        done();
      }).catch(fallback);
      return;
    }

    if (this.kind === 'friend' || this.kind === 'itch') {
      this.adsOff = 'free';
      fallback();
      return;
    }

    if (this.kind === 'gamepix') {
      if (typeof GamePix === 'undefined') { fallback(); return; }
      this.gp = GamePix;
      try { GamePix.loading(100); } catch (e) {}
      try { GamePix.loaded(); } catch (e) {}
      try {
        var hooks = {
          pause: function () {
            if (Game.running && !Game.paused) { self.pausedByPf = true; UI.togglePause(); }
          },
          resume: function () {
            if (self.pausedByPf && Game.running && Game.paused) UI.togglePause();
            self.pausedByPf = false;
          },
          soundOff: function () { self._setMute(true); },
          soundOn: function () { self._setMute(false); }
        };
        for (var hk in hooks) {
          GamePix[hk] = hooks[hk];
          if (GamePix.on && typeof GamePix.on === 'object') GamePix.on[hk] = hooks[hk];
        }
      } catch (e) {}
      try { self.lang = I18N.pick(GamePix.lang()); } catch (e) { self.lang = 'en'; }
      self.ready = true;
      done();
      return;
    }

    if (this.kind === 'gamedistribution' || this.kind === 'gamemonetize') {
      this.net = this.kind === 'gamedistribution' ? 'gd' : 'gm';
      this.lang = I18N.pick(navigator.language);
      var queued = window.PF_EVENTS || [];
      window.PF_EVENTS = [];
      for (var qi = 0; qi < queued.length; qi++) this.onSdkEvent(queued[qi]);
      this.ready = true;
      done();
      return;
    }

    if (this.kind === 'crazygames') {
      if (!window.CrazyGames || !window.CrazyGames.SDK) { fallback(); return; }
      this.cg = window.CrazyGames.SDK;
      var boot = function () {
        self.ready = true;
        try {
          var sys = self.cg.user;
          var loc = sys && sys.systemInfo ? String(sys.systemInfo.locale || '') : '';
          self.lang = I18N.pick(loc);
          var g = self.cg.game;
          if (g && g.settings) self._setMute(g.settings.muteAudio);
          if (g && g.addSettingsChangeListener) {
            g.addSettingsChangeListener(function (s) { self._setMute(s && s.muteAudio); });
          }
          if (self.cg.ad && self.cg.ad.hasAdblock) {
            self.cg.ad.hasAdblock().then(function (b) { if (b) self.setAdsOff('adblock'); }).catch(function () {});
          }
          if (sys && sys.getUser) {
            sys.getUser().then(function (u) { if (u) { self.playerName = u.username || ''; self.playerPhoto = u.profilePictureUrl || ''; self.authorized = true; } }).catch(function () {});
          }
        } catch (e) {}
        done();
      };
      if (this.cg.init) { this.cg.init().then(boot).catch(fallback); } else { boot(); }
      try { this.cg.game.loadingStart(); } catch (e) {}
      return;
    }

    if (this.kind === 'gamepush') {
      if (!window.onGPInit) { this.adsOff = 'free'; fallback(); return; }
      var gpTimer = setTimeout(function () {
        if (self.ready) return;
        self.onGpInit = null;
        self.adsOff = 'free';
        fallback();
      }, CFG.ads.timeout * 1000);
      this.onGpInit = function (gp) {
        if (self.ready) return;
        clearTimeout(gpTimer);
        self.onGpInit = null;
        self._gpBoot(gp, done);
      };
      if (window.GP_READY) this.onGpInit(window.GP_READY);
      return;
    }

    if (this.kind === 'pikabu') {
      var pkFree = function () { self.onPkbLoad = null; self.adsOff = 'free'; fallback(); };
      if (typeof window.onPkbLoad !== 'function' || window.top === window) { pkFree(); return; }
      var pkTimer = setTimeout(function () { if (!self.ready) pkFree(); }, CFG.ads.timeout * 1000);
      this.onPkbLoad = function (ok) {
        if (self.ready) return;
        if (!ok || typeof PkbSDK === 'undefined') { clearTimeout(pkTimer); pkFree(); return; }
        try {
          PkbSDK.init().then(function (sdk) {
            if (self.ready) return;
            clearTimeout(pkTimer);
            self.onPkbLoad = null;
            self._pkbBoot(sdk, done);
          }).catch(function () { if (!self.ready) { clearTimeout(pkTimer); pkFree(); } });
        } catch (e) { clearTimeout(pkTimer); pkFree(); }
      };
      if (window.PKB_LOADED !== undefined) this.onPkbLoad(window.PKB_LOADED);
      return;
    }

    fallback();
  },

  _yaPlayer: function () {
    var self = this;
    this._yaP = this.ysdk.getPlayer().then(function (p) {
      self.player = p;
      try {
        self.authorized = p.isAuthorized ? !!p.isAuthorized() : p.getMode() !== 'lite';
        self.playerName = p.getName() || '';
        self.playerPhoto = p.getPhoto ? p.getPhoto('small') : '';
      } catch (e) {}
      return p;
    });
    this._yaP.catch(function () {});
    return this._yaP;
  },

  _yaDemo: function (sdk) {
    var m = { les: 'forest', zaton: 'sea', svalka: 'scrap' }, k = null;
    try { k = m[sdk.environment.payload]; } catch (e) {}
    if (!k || this.ready) return;
    this.demo = k; this.noSave = true;
  },

  _yaBoards: function (sdk) {
    var self = this, L = sdk.leaderboards;
    if (L && L.setScore && L.getEntries) {
      this.lb = {
        set: function (name, n) { return L.setScore(name, n); },
        top: function (name, o) { return L.getEntries(name, o); }
      };
      return;
    }
    if (!sdk.getLeaderboards) return;
    try {
      sdk.getLeaderboards().then(function (old) {
        self.lb = {
          set: function (name, n) { return old.setLeaderboardScore(name, n); },
          top: function (name, o) { return old.getLeaderboardEntries(name, o); }
        };
      }).catch(function () {});
    } catch (e) {}
  },

  _yaEvents: function (sdk) {
    var self = this;
    if (!sdk.on) return;
    try {
      sdk.on('game_api_pause', function () { self.setHold(true); });
      sdk.on('game_api_resume', function () { self.setHold(false); });
      var ev = (sdk.EVENTS || {}).ACCOUNT_SELECTION_DIALOG_CLOSED;
      if (ev) sdk.on(ev, function () { self._yaRelog(); });
    } catch (e) {}
  },

  _yaRelog: function (cb) {
    var self = this;
    this.cloudWait = true;
    this._yaPlayer().then(function (p) { return p.getData(['sf']); }).then(function (r) {
      self.cloudWait = false;
      self._yaMiss = 0;
      if (r && r.sf) self._joinCloud(r.sf); else Save.flush(true);
      if (cb) cb();
    }).catch(function () { self._yaRetry(); if (cb) cb(); });
  },
  _yaRetry: function () {
    var self = this;
    this._yaMiss = (this._yaMiss || 0) + 1;
    if (this._yaMiss > 5) return;
    setTimeout(function () { self._yaRelog(); }, 20000);
  },

  setHold: function (on) {
    on = !!on;
    if (on === this.hold) return;
    this.hold = on;
    if (this.onHold) this.onHold(on);
    if (!on || this.adRunning) return;
    var self = this, t0 = Date.now();
    var h = function () {
      if (self.hold && Date.now() - t0 < 1500) return;
      window.removeEventListener('pointerdown', h, true);
      self.setHold(false);
    };
    window.addEventListener('pointerdown', h, true);
  },

  isFull: function (w, h) {
    try { if (window.matchMedia('(display-mode: fullscreen)').matches) return true; } catch (e) {}
    var sw = window.screen ? screen.width : 0, sh = window.screen ? screen.height : 0;
    if (!sw || !sh || !w || !h) return false;
    return Math.abs(w / h - sw / sh) < 0.02 && w >= sw * 0.8;
  },

  _pkbBoot: function (sdk, done) {
    var self = this;
    this.pkb = sdk;
    this.kind = 'pikabu';
    this.lang = 'ru';
    this.fsGap = Math.max(CFG.ads.fullscreenGap, 125);
    this._pkbPlayer();
    try { sdk.on('userAuthorized', function () { self._pkbPlayer(); self._pkbAuth(); }); } catch (e) {}
    try { sdk.on('storageSaveError', function (reason) { self.saveErr(reason); }); } catch (e) {}
    this.ready = true;
    done();
  },

  _pkbAuth: function () {
    var self = this, c = null, d = window.Save && Save.data;
    try { c = this.pkb.storage.get('sf') || null; if (typeof c === 'string') c = JSON.parse(c); } catch (e) { c = null; }
    if (!c || typeof c !== 'object' || !d || (c.mid && c.mid === d.mid)) return;
    this._joinCloud(c);
  },

  _joinCloud: function (c) {
    var self = this;
    this.authCloud = c;
    var go = function () {
      var wait = !!(window.Game && Game.running && Game.hold);
      if (window.Game && Game.running && !wait) { setTimeout(go, 1000); return; }
      var j = Save.merge(Save.join(self.authCloud, Save.data, true)), k;
      self.authCloud = null;
      for (k in Save.data) delete Save.data[k];
      for (k in j) Save.data[k] = j[k];
      if (window.Metrics) Metrics.adopt();
      Save.flush(true);
      try {
        if (wait && Save.data.runs) { Game.quit(); UI.show('scrMenu'); }
        if (window.UI && UI.refreshMenu) UI.refreshMenu();
      } catch (e) {}
    };
    go();
  },

  fixGap: 30, fixMax: 4, fixWin: 900,
  saveErr: function (reason) {
    if (reason !== 'REVISION_CONFLICT' || this.cloudDead) return;
    this.cloudDead = true;
    var self = this, hist = [], act = Date.now();
    var touch = function () { act = Date.now(); };
    try { window.addEventListener('pointerdown', touch, true); window.addEventListener('keydown', touch, true); } catch (e) {}
    try { hist = JSON.parse(sessionStorage.getItem('sf_cfix') || '[]') || []; } catch (e) { hist = []; }
    var now = Date.now();
    hist = hist.filter(function (t) { return now - t < self.fixWin * 1000; });
    if (hist.length >= this.fixMax) return;
    var after = hist.length ? hist[hist.length - 1] + this.fixGap * 1000 : 0;
    var shown = function (id) { var el = document.getElementById(id); return !!(el && !el.classList.contains('hidden')); };
    var menuT = 0, timer = setInterval(function () {
      var idle = !(window.Game && (Game.running || Game.fit)) && !self.adRunning && shown('scrMenu') &&
        !shown('scrShop') && !shown('scrBuy') && !shown('scrOver') && !shown('scrSettings');
      menuT = idle ? menuT + 1 : 0;
      if (menuT < 2 || Date.now() - act < 3000 || Date.now() < after) return;
      clearInterval(timer);
      hist.push(Date.now());
      try { sessionStorage.setItem('sf_cfix', JSON.stringify(hist)); } catch (e) {}
      self.reloadSafe();
    }, 1000);
  },
  reloadSafe: function () {
    try {
      if (window.Game && Game.running && !Game.committed) { if (!Game.settled) Game.settle(); Game.commit(); }
      Save.flush(true);
    } catch (e) {}
    setTimeout(function () { location.reload(); }, 300);
  },

  _pkbPlayer: function () {
    try {
      var p = this.pkb.player;
      this.authorized = !!p.isAuthorized;
      this.playerName = p.name || '';
      this.playerPhoto = p.avatar || '';
    } catch (e) {}
  },

  _gpBoot: function (gp, done) {
    var self = this;
    this.gpush = gp;
    this.kind = 'gamepush';
    try { this.lang = I18N.pick(gp.language); } catch (e) { this.lang = 'en'; }
    try {
      gp.on('pause', function () {
        if (Game.running && !Game.paused) { self.pausedByPf = true; UI.togglePause(); }
      });
      gp.on('resume', function () {
        if (self.pausedByPf && Game.running && Game.paused) UI.togglePause();
        self.pausedByPf = false;
      });
      if (gp.ads && gp.ads.isAdblockEnabled) this.setAdsOff('adblock');
      gp.ads.on('fullscreen:close', function (ok) { self._gpFsOk = !!ok; });
      if (gp.sounds) {
        if (gp.sounds.isMuted) this._setMute(true);
        gp.sounds.on('mute', function () { self._setMute(true); });
        gp.sounds.on('unmute', function () { self._setMute(false); });
      }
      if (gp.player && gp.player.ready) {
        gp.player.ready.then(function () {
          try {
            self.authorized = !!gp.player.isLoggedIn;
            self.playerName = gp.player.get('name') || '';
            self.playerPhoto = gp.player.get('avatar') || '';
          } catch (e) {}
        }).catch(function () {});
      }
    } catch (e) {}
    this.ready = true;
    done();
  },

  _setMute: function (m) {
    this.muteAudio = !!m;
    if (this.onMuteAudio) this.onMuteAudio(this.muteAudio);
  },

  onSdkEvent: function (e) {
    var name = e && e.name, w = this._netWait;
    if (name === 'SDK_GAME_PAUSE') {
      if (!this.adRunning) this._adStart(false);
      if (w) w.started();
    } else if (name === 'SDK_REWARDED_WATCH_COMPLETE') {
      if (w) w.rewarded = true;
    } else if (name === 'SDK_GAME_START') {
      if (w) w.done(); else if (this.adRunning) this._adEnd();
    }
  },

  _netAd: function (kind, cb) {
    var self = this, seen = false, over = false;
    var end = function (shown, rewarded) {
      if (over) return;
      over = true;
      clearTimeout(startT);
      if (self._netWait === w) self._netWait = null;
      cb(shown, rewarded);
    };
    var startT = setTimeout(function () { if (!seen) end(false, false); }, CFG.ads.timeout * 1000);
    var w = this._netWait = {
      rewarded: false,
      started: function () { seen = true; clearTimeout(startT); },
      done: function () { end(seen, w.rewarded || (seen && self.net === 'gm')); }
    };
    try {
      if (this.net === 'gd') {
        if (!window.gdsdk) { end(false, false); return; }
        var p = kind === 'reward' ? window.gdsdk.showAd('rewarded') : window.gdsdk.showAd();
        p.then(function () {
          setTimeout(function () { end(true, w.rewarded); }, 50);
        }).catch(function () { end(false, false); });
      } else {
        if (!window.sdk || !window.sdk.showBanner) { end(false, false); return; }
        window.sdk.showBanner();
      }
    } catch (e) { end(false, false); }
  },

  _consolation: function () { this.noFill++; return this.noFill >= 2; },

  setSound: function (on) {
    try {
      if (this.gpush && this.gpush.sounds) { if (on) this.gpush.sounds.unmute(); else this.gpush.sounds.mute(); }
    } catch (e) {}
  },

  loadingDone: function () {
    try {
      if (this.ysdk && !this._yaReady && this.ysdk.features && this.ysdk.features.LoadingAPI) {
        this._yaReady = true;
        this.ysdk.features.LoadingAPI.ready();
      }
      if (this.cg) this.cg.game.loadingStop();
      if (this.gpush) this.gpush.gameStart();
      if (this.pkb) this.pkb.gameStarted();
    } catch (e) {}
  },

  gameplayStart: function () {
    try {
      if (this.ysdk && this.ysdk.features && this.ysdk.features.GameplayAPI) this.ysdk.features.GameplayAPI.start();
      if (this.cg) this.cg.game.gameplayStart();
      if (this.gpush) this.gpush.gameplayStart();
    } catch (e) {}
  },

  gameplayStop: function () {
    try {
      if (this.ysdk && this.ysdk.features && this.ysdk.features.GameplayAPI) this.ysdk.features.GameplayAPI.stop();
      if (this.cg) this.cg.game.gameplayStop();
      if (this.gpush) this.gpush.gameplayStop();
    } catch (e) {}
  },

  fullscreenLeft: function () {
    return Math.max(0, Math.ceil((this.fsGap || CFG.ads.fullscreenGap) - (this.now() - this.lastFullscreen)));
  },
  canFullscreen: function (where) {
    if (this.adsOff || this.noAds) return false;
    if (this.cg && where) return false;
    return !this.adRunning && this.fullscreenLeft() === 0;
  },

  canReward: function () { return this.adsOff !== 'adblock'; },

  setAdsOff: function (why) {
    if (this.adsOff === why) return;
    this.adsOff = why;
    if (this.onAdsOff) this.onAdsOff(why);
  },

  _cgError: function (err) {
    var code = err && err.code;
    if (code === 'adsDisabledBasicLaunch') this.setAdsOff('basic');
    else if (code === 'adblock') this.setAdsOff('adblock');
  },

  _guard: function (fn, sec) {
    var done = false;
    var fire = function () {
      if (done) return;
      done = true;
      fn(true);
    };
    var timer = setTimeout(fire, sec * 1000);
    var pass = function (fromTimeout) {
      if (done) return false;
      done = true;
      clearTimeout(timer);
      return true;
    };
    pass.more = function (s) {
      if (done) return false;
      clearTimeout(timer);
      timer = setTimeout(fire, s * 1000);
      return true;
    };
    return pass;
  },

  _yaOpen: function (pass, finish) {
    if (pass.more(240)) this._backInGame(finish);
    else this.setHold(true);
  },

  _adStart: function (lateMute) {
    this.adRunning = true;
    if (this.onAdStart) this.onAdStart();
    if (!lateMute) this._sound(false);
  },
  _sound: function (on) {
    if (this.onAdSound) this.onAdSound(on);
  },
  _adEnd: function () {
    this.adRunning = false;
    if (this.ysdk) this.setHold(false);
    this._sound(true);
    this.refocus();
    if (this.onAdEnd) this.onAdEnd();
  },

  refocus: function () {
    var go = function () {
      try { window.focus(); } catch (e) {}
      try {
        var c = document.getElementById('game');
        if (c && c.focus) c.focus({ preventScroll: true });
      } catch (e) {}
    };
    go();
    setTimeout(go, 120);
    setTimeout(go, 500);
  },

  _backInGame: function (cb) {
    var t0 = Date.now(), evs = ['pointerdown'];
    var off = function () { evs.forEach(function (ev) { window.removeEventListener(ev, h, true); }); };
    var h = function () {
      if (Date.now() - t0 < 1500) return;
      off();
      cb();
    };
    evs.forEach(function (ev) { window.addEventListener(ev, h, true); });
    var self = this, iv = setInterval(function () { if (!self.adRunning) { clearInterval(iv); off(); } }, 1000);
  },

  showFullscreen: function (done, where) {
    done = done || function () {};
    if (!this.canFullscreen(where)) { done(false); return; }
    this.lastFullscreen = this.now();
    var self = this;
    var raw = function (shown) {
      self._adEnd();
      done(!!shown);
    };
    var pass = this._guard(function () {
      Metrics.error({ message: 'ad fullscreen timeout' }, 'ad ' + self.kind);
      raw(false);
    }, this.pkb ? 240 : CFG.ads.timeout);
    var finish = function (shown) { if (pass()) raw(shown); };
    if (this.pkb) this._backInGame(function () { finish(false); });
    this._adStart(!!this.cg);

    if (this.ysdk) {
      try {
        this.ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: function () { self._yaOpen(pass, function () { finish(true); }); },
            onClose: function (wasShown) { finish(wasShown); self.setHold(false); },
            onError: function () { finish(false); self.setHold(false); }
          }
        });
      } catch (e) { finish(false); }
      return;
    }
    if (this.cg) {
      try {
        this.cg.ad.requestAd('midgame', {
          adStarted: function () { self._sound(false); },
          adFinished: function () { finish(true); },
          adError: function (err) { self._cgError(err); finish(false); }
        });
      } catch (e) { finish(false); }
      return;
    }
    if (this.pkb) {
      var pfs = this.pkb.ads.fullscreen;
      try {
        pfs.canShow().then(function (ok) { return ok ? pfs.show() : { rendered: false }; })
          .then(function (r) { finish(!!(r && r.rendered)); })
          .catch(function () { finish(false); });
      } catch (e) { finish(false); }
      return;
    }
    if (this.gpush) {
      this._gpFsOk = false;
      try {
        this.gpush.ads.showFullscreen().then(function (ok) {
          finish(typeof ok === 'boolean' ? ok : self._gpFsOk);
        }).catch(function () { finish(false); });
      } catch (e) { finish(false); }
      return;
    }
    if (this.gp) {
      try {
        this.gp.interstitialAd().then(function (res) {
          finish(res && res.success);
        }).catch(function () { finish(false); });
      } catch (e) { finish(false); }
      return;
    }
    if (this.net) {
      this._netAd('inter', function (shown) { finish(shown); });
      return;
    }
    this._fakeAd(function () { finish(true); }, 2);
  },

  showRewarded: function (onReward, onFail) {
    onReward = onReward || function () {};
    onFail = onFail || function () {};
    if (this.adRunning || !this.canReward()) { onFail(); return; }
    if (this.adsOff === 'basic' || this.adsOff === 'free') { onReward(); return; }
    var self = this, rewarded = false, shown = false;
    this._adStart(!!this.cg);
    var raw = function () {
      if (shown || rewarded) {
        var quiet = self.now() - (self.fsGap || CFG.ads.fullscreenGap) + CFG.ads.rewardQuiet;
        self.lastFullscreen = Math.max(self.lastFullscreen, quiet);
      }
      self._adEnd();
      if (rewarded) onReward(); else onFail(shown ? 'closed' : 'none');
    };
    var pass = this._guard(function () { rewarded = false; raw(); }, this.pkb ? 240 : CFG.ads.rewardTimeout);
    var finish = function () { if (pass()) raw(); };

    if (this.ysdk) {
      try {
        this.ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: function () { shown = true; self._yaOpen(pass, finish); },
            onRewarded: function () { rewarded = true; },
            onClose: function () { finish(); self.setHold(false); },
            onError: function () { if (!shown) rewarded = false; finish(); self.setHold(false); }
          }
        });
      } catch (e) { rewarded = false; finish(); }
      return;
    }
    if (this.cg) {
      try {
        this.cg.ad.requestAd('rewarded', {
          adStarted: function () { shown = true; self._sound(false); },
          adFinished: function () { rewarded = true; finish(); },
          adError: function (err) {
            self._cgError(err);
            rewarded = self.adsOff === 'basic';
            finish();
          }
        });
      } catch (e) { rewarded = false; finish(); }
      return;
    }
    if (this.pkb) {
      var prw = this.pkb.ads.rewarded;
      var pkFail = function () { rewarded = self._consolation(); finish(); };
      try {
        prw.canShow().then(function (ok) { return ok ? prw.show() : { rendered: false, reward: false }; })
          .then(function (r) {
            if (r && r.rendered) shown = true;
            if (r && r.reward) { self.noFill = 0; rewarded = true; finish(); }
            else if (r && r.rendered) { rewarded = false; finish(); }
            else pkFail();
          }).catch(pkFail);
      } catch (e) { pkFail(); }
      return;
    }
    if (this.gpush) {
      try {
        this.gpush.ads.showRewardedVideo().then(function (ok) {
          if (ok) { self.noFill = 0; rewarded = true; }
          else rewarded = self._consolation();
          finish();
        }).catch(function () { rewarded = self._consolation(); finish(); });
      } catch (e) { rewarded = self._consolation(); finish(); }
      return;
    }
    if (this.gp) {
      var gpFail = function () { rewarded = self._consolation(); finish(); };
      try {
        this.gp.rewardAd().then(function (res) {
          if (res && res.success) { self.noFill = 0; rewarded = true; finish(); return; }
          return self.gp.interstitialAd().then(function (r2) {
            if (!(r2 && r2.success)) { gpFail(); return; }
            self.noFill = 0;
            self.lastFullscreen = self.now();
            rewarded = true;
            finish();
          });
        }).catch(gpFail);
      } catch (e) { gpFail(); }
      return;
    }
    if (this.net) {
      this._netAd('reward', function (seen, got) {
        if (seen) shown = true;
        if (got) { self.noFill = 0; rewarded = true; }
        else rewarded = seen ? false : self._consolation();
        finish();
      });
      return;
    }
    this._fakeAd(function () { shown = true; rewarded = true; finish(); }, 1.5);
  },

  _fakeAd: function (cb, sec) {
    var cover = document.getElementById('adCover');
    cover.classList.remove('hidden');
    setTimeout(function () {
      cover.classList.add('hidden');
      cb();
    }, sec * 1000);
  },

  banner: function (show) {
    if (!this.ysdk) return;
    try {
      if (show && !this.noAds) this.ysdk.adv.showBannerAdv();
      else this.ysdk.adv.hideBannerAdv();
    } catch (e) {}
  },

  noAds: false,

  shopTest: (function () {
    try {
      var m = /[?&]shoptest=(\w+)/.exec(location.search);
      return m && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? m[1] : '';
    } catch (e) { return ''; }
  })(),

  payStart: function () { this._adStart(false); },
  payEnd: function () { if (this.adRunning) this._adEnd(); },

  store: function () {
    var self = this;
    if (this.pkb && this.pkb.store) {
      var st = this.pkb.store;
      var norm = function (q) { return { id: q.productId, token: q.purchaseId, consumable: !!q.isConsumable }; };
      return {
        catalog: function (cb) {
          try {
            st.getProducts().then(function (list) {
              cb((list || []).map(function (q) {
                return { id: q.id, price: q.formattedPrice || (Math.round(q.price / 100) + ' \u20bd') };
              }));
            }).catch(function () { cb([]); });
          } catch (e) { cb([]); }
        },
        owned: function (cb) {
          try {
            st.getPurchases().then(function (list) { cb((list || []).map(norm)); }).catch(function () { cb([]); });
          } catch (e) { cb([]); }
        },
        buy: function (id, cb) {
          try {
            st.purchase({ productId: id }).then(function (r) {
              if (r && r.success && r.purchase) cb(norm(r.purchase));
              else cb(null, (r && r.reason) || 'UNKNOWN');
            }).catch(function () { cb(null, 'UNKNOWN'); });
          } catch (e) { cb(null, 'UNKNOWN'); }
        },
        consume: function (token) {
          var go = function () { try { st.consumePurchase(token).catch(function () {}); } catch (e) {} };
          if (!self.pkb.storage) { go(); return; }
          if (self.cloudDead) return;
          try {
            self.pkb.storage.flush().then(function (r) { if (!(r && r.success === false)) go(); }).catch(function () {});
          } catch (e) {}
        }
      };
    }
    if (this.shopTest) {
      var fail = this.shopTest === 'fail';
      return {
        catalog: function (cb) {
          var list = CFG.shop.packs.map(function (q, i) { return { id: q.id, price: [10, 25, 50, 100, 500][i] + ' \u20bd' }; });
          list.push({ id: CFG.shop.noAds, price: '30 \u20bd' });
          CFG.shop.cos.forEach(function (id, i) { list.push({ id: id, price: [149, 99, 79, 59, 39][i] + ' \u20bd' }); });
          cb(list);
        },
        owned: function (cb) { cb(window.SHOP_TEST_OWNED || []); },
        buy: function (id, cb) {
          self._fakeAd(function () {
            if (fail) cb(null, 'UNKNOWN');
            else cb({ id: id, token: 'test' + Date.now(), consumable: id !== CFG.shop.noAds && CFG.shop.cos.indexOf(id) < 0 });
          }, 1);
        },
        consume: function (token) { (window.SHOP_TEST_USED = window.SHOP_TEST_USED || []).push(token); }
      };
    }
    return null;
  },

  profile: (function () { try { var m = /[?&]profile=(new|easy|mid|strong|max|pro)\b/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } })(),
  noSave: (function () { try { return /[?&](nosave=1|profile=)/.test(location.search); } catch (e) { return false; } })(),

  save: function (data) {
    if (this.noSave) return;
    if (this.pkb) data.pa = this.authorized ? 1 : 0;
    try { localStorage.setItem('scrapfall_save', JSON.stringify(data)); } catch (e) {}
    if (this.player && this.player.setData && !this.cloudWait && !this.authCloud) this._yaSync(data);
    if (this.cg && this.cg.data) {
      try { this.cg.data.setItem('scrapfall_save', JSON.stringify(data)); } catch (e) {}
    }
    if (this.gp && this.gp.localStorage) {
      try { this.gp.localStorage.setItem('scrapfall_save', JSON.stringify(data)); } catch (e) {}
    }
    if (this.gpush && this.gpush.player) {
      try { this.gpush.player.set('sf', JSON.stringify(data)); } catch (e) {}
      this._gpSync();
    }
    if (this.pkb && this.pkb.storage && !this.authCloud && !this.cloudDead) {
      try { this.pkb.storage.set('sf', data); } catch (e) {}
    }
  },

  _yaSync: function (data, now) {
    var self = this, gap = 4, t = this.now(), left = gap - (t - (this._yaLast === undefined ? -gap : this._yaLast));
    if (!now && left > 0) {
      this._yaTail = data;
      if (!this._yaT) this._yaT = setTimeout(function () { self._yaT = 0; if (self._yaTail) self._yaSync(self._yaTail); }, left * 1000);
      return;
    }
    clearTimeout(this._yaT); this._yaT = 0;
    this._yaTail = null;
    this._yaLast = t;
    try {
      var pr = this.player.setData({ sf: data }, !!now);
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  },
  leave: function () {
    if (this._yaTail && this.player && !this.noSave) this._yaSync(this._yaTail, true);
  },

  _gpSync: function () {
    var self = this, gap = 15, t = this.now();
    if (t - (this._gpLastSync || -gap) >= gap) {
      this._gpLastSync = t;
      try { this.gpush.player.sync(); } catch (e) {}
      return;
    }
    if (this._gpSyncTimer) return;
    this._gpSyncTimer = setTimeout(function () {
      self._gpSyncTimer = null;
      self._gpLastSync = self.now();
      try { self.gpush.player.sync(); } catch (e) {}
    }, (gap - (t - this._gpLastSync)) * 1000);
  },

  pickSave: function (cloud, local) {
    if (!cloud || typeof cloud !== 'object') return local;
    if (!local || typeof local !== 'object') return cloud;
    var rc = cloud.runs || 0, rl = local.runs || 0;
    if (rc !== rl) return rc > rl ? cloud : local;
    return (local.at || 0) > (cloud.at || 0) ? local : cloud;
  },

  load: function (cb) {
    var self = this, local = null;
    try {
      var raw = localStorage.getItem('scrapfall_save');
      if (!raw && this.cg && this.cg.data) raw = this.cg.data.getItem('scrapfall_save');
      if (!raw && this.gp && this.gp.localStorage) raw = this.gp.localStorage.getItem('scrapfall_save');
      if (raw) local = JSON.parse(raw);
    } catch (e) {}

    if (this.pkb && this.pkb.storage) {
      var pcloud = null;
      try { pcloud = this.pkb.storage.get('sf') || null; if (typeof pcloud === 'string') pcloud = JSON.parse(pcloud); } catch (e) { pcloud = null; }
      cb(Save.join(pcloud, local));
      return;
    }
    if (this.gpush && this.gpush.player && this.gpush.player.ready) {
      var gpp = this.gpush.player;
      var gpPass = this._guard(function () { cb(local); }, CFG.ads.timeout);
      gpp.ready.then(function () {
        if (!gpPass()) return;
        var cloud = null;
        try { var cs = gpp.get('sf'); if (cs) cloud = typeof cs === 'string' ? JSON.parse(cs) : cs; } catch (e) {}
        cb(self.pickSave(cloud, local));
      }).catch(function () { if (gpPass()) cb(local); });
      return;
    }
    if (this.ysdk && this._yaP) {
      this.cloudWait = true;
      var yaPass = this._guard(function () { cb(local); }, 4);
      this._yaP.then(function (p) { return p.getData(['sf']); }).then(function (res) {
        var cloud = res && res.sf ? res.sf : null;
        self.cloudWait = false;
        if (yaPass()) cb(Save.join(cloud, local));
        else if (cloud) self._joinCloud(cloud);
        else Save.flush(true);
      }).catch(function () { if (yaPass()) cb(local); self._yaRetry(); });
      return;
    }
    cb(local);
  },

  reportScore: function (n) {
    if (!this.gp || this.noSave) return;
    try { this.gp.updateScore(Math.max(0, Math.floor(n))); } catch (e) {}
  },

  reportLevel: function (n) {
    if (!this.gp) return;
    try { this.gp.updateLevel(Math.max(1, Math.floor(n))); } catch (e) {}
  },

  happyMoment: function () {
    if (!this.gp) return;
    try { this.gp.happyMoment(); } catch (e) {}
  },

  lbSubmit: function (score) {
    if (!this.lb || !this.authorized || this.noSave) return;
    var top = Number(score) || 0, L = CFG.maps.list;
    try { for (var i = 0; i < L.length; i++) top = Math.max(top, Maps.rec(L[i].id).best.score || 0); } catch (e) {}
    if (!(top > 0)) return;
    try {
      var pr = this.lb.set(CFG.lb.name, Math.floor(top));
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  },

  lbLoad: function (cb) {
    if (!this.lb) { cb(null); return; }
    try {
      this.lb.top(CFG.lb.name, {
        quantityTop: CFG.lb.top, includeUser: !!this.authorized, quantityAround: 3
      }).then(function (res) { cb(res); }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  },

  auth: function (cb) {
    if (!this.ysdk) { cb(false); return; }
    var self = this;
    try {
      this.ysdk.auth.openAuthDialog().then(function () {
        self._yaRelog(function () {
          self.lbSubmit(0);
          cb(self.authorized);
        });
      }).catch(function () { cb(false); });
    } catch (e) { cb(false); }
  },

  needAuthForBoard: function () { return this.kind === 'yandex' && !this.authorized; }
};
