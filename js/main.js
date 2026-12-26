(function () {
  var fill = document.getElementById('loadFill');
  var step = 0;
  function progress(p) {
    step = Math.max(step, p);
    fill.style.width = Math.round(step * 100) + '%';
  }
  progress(0.1);

  var field = function (e) {
    var t = e.target;
    return !!(t && t.closest && t.closest('input[type=text],textarea'));
  };
  ['contextmenu', 'selectstart', 'dragstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!field(e)) e.preventDefault(); });
  });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

  function keepRun() {
    if (!Game.running || Game.fit || Game.over || Game.committed || Game.settled || Game.time < 5) return;
    try {
      Game.settle();
      Game.pendSave();
    } catch (e) {}
    Game.settled = false;
    Game.res = null;
  }

  var booted = false, shown = false;
  function boot() {
    if (booted) { if (shown) PF.loadingDone(); return; }
    booted = true;
    progress(0.4);

    Save.load(function () {
      progress(0.7);
      Metrics.adopt();

      var devLang = null;
      try { devLang = localStorage.getItem('scrapfall_lang'); } catch (e) {}
      if (devLang && I18N.langs.indexOf(devLang) >= 0) Save.data.set.lang = devLang;
      I18N.set(Save.data.set.lang || PF.lang);

      var canvas = document.getElementById('game');
      Game.init(canvas);
      Input.init(canvas);
      var pend = Save.data.runPend;
      Game.pendApply();
      UI.init();
      if (PF.profile) {
        var pt = document.createElement('div');
        pt.textContent = I18N.lang === 'ru' ? 'ТЕСТ: ' + { 'new': 'новичок', easy: 'лёгкий', mid: 'средний', strong: 'сильный', max: 'максимум', pro: 'максимум' }[PF.profile] : 'TEST: ' + PF.profile;
        pt.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:9999;font:500 11px Oswald,sans-serif;letter-spacing:.5px;' +
          'color:#ffd27d;background:rgba(0,0,0,.55);padding:1px 6px;border-radius:3px;pointer-events:none';
        document.body.appendChild(pt);
      }
      if (PF.demo) {
        var dm = document.createElement('div');
        dm.textContent = I18N.lang === 'ru' ? 'Режим показа: все карты открыты, прогресс не сохраняется' : 'Showcase: all maps are open, progress is not saved';
        dm.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:9999;font:500 12px Oswald,sans-serif;letter-spacing:.4px;color:#ffd27d;background:rgba(0,0,0,.55);padding:1px 6px;border-radius:3px;pointer-events:none';
        document.body.appendChild(dm);
      }
      Shop.init();

      Snd.setSfx(Save.data.set.sfx);
      Snd.setMusic(Save.data.set.music);
      Snd.setVol(Save.data.set.vol);

      PF.onAdStart = function () {
        Input.reset();
        if (Game.running && !Game.paused) { Game.wasPausedByAd = true; Game.pause(true); }
      };
      PF.onAdSound = function (on) { Snd.mute(!on); };
      PF.onMuteAudio = function (m) { Snd.pfMute(m); };
      Snd.pfMute(PF.muteAudio);
      PF.onHold = function (on) { Input.reset(); Snd.apiMute(on); };
      if (PF.hold) PF.onHold(true);
      PF.onAdsOff = function (why) {
        if (why === 'adblock') UI.toast(I18N.t('adBlocked'));
        if (why === 'free' || why === 'basic') document.body.classList.add('no-ads');
        UI.syncAdButtons();
      };
      PF.onAdEnd = function () {
        Input.reset();
        UI.afterAd();
        if (Game.wasPausedByAd && !Game.over) {
          Game.wasPausedByAd = false;
          var overlayOpen = !document.getElementById('scrLevel').classList.contains('hidden') ||
            !document.getElementById('scrPause').classList.contains('hidden');
          if (!overlayOpen) Game.pause(false);
        }
        Game.wasPausedByAd = false;
      };
      if (PF.adsOff) PF.onAdsOff(PF.adsOff);

      var unlock = function () { Snd.unlock(); };
      ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, unlock, { passive: true, capture: true });
      });
      window.addEventListener('focus', unlock);
      window.addEventListener('pageshow', unlock);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) { unlock(); return; }
        keepRun();
        PF.leave();
      });
      window.addEventListener('pagehide', function () { keepRun(); PF.leave(); });

      progress(1);
      Metrics.session();
      setTimeout(function () {
        if (!Save.data.runs) {
          UI.startRun(true);
        } else {
          UI.show('scrMenu');
          UI.refreshMenu();
          PF.banner(true);
          if (pend && pend.c > 0) UI.toast(I18N.t('rewardCoins', { n: U.num(pend.c) }));
        }
        shown = true;
        PF.loadingDone();
        Game.run();
      }, 250);
    });
  }

  PF.init(boot);

  setTimeout(function () {
    if (!booted) {
      PF.kind = 'local';
      boot();
    }
  }, 6000);
})();
