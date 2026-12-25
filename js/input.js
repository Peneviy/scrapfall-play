var Input = {
  keys: {},
  move: { x: 0, y: 0 },
  dashWanted: false,
  touch: false,
  stick: { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0, max: 62 },
  mouse: { x: 0, y: 0, down: false },

  codeOf: function (e) {
    if (e.code) return e.code;
    var k = (e.key || '').toLowerCase();
    var map = {
      w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', p: 'KeyP',
      'ц': 'KeyW', 'ф': 'KeyA', 'ы': 'KeyS', 'в': 'KeyD', 'з': 'KeyP',
      arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight',
      ' ': 'Space', escape: 'Escape', shift: 'ShiftLeft',
      '1': 'Digit1', '2': 'Digit2', '3': 'Digit3'
    };
    return map[k] || '';
  },

  clear: function () {
    this.keys = {};
    this.move.x = this.move.y = 0;
    var s = this.stick;
    if (s.active) this.held = { id: s.id, ox: s.ox, oy: s.oy, x: s.x, y: s.y };
    this.stick.active = false;
    this.stick.id = -1;
  },

  held: null,
  heldAt: function (id) { return this.held && this.held.id === id ? this.held : null; },
  grab: function () {
    var h = this.held, s = this.stick;
    this.held = null;
    s.active = true; s.id = h.id; s.ox = h.ox; s.oy = h.oy; s.x = h.x; s.y = h.y;
  },

  reset: function () {
    this.clear();
    this.dashWanted = false;
  },

  scrollBox: function (el) {
    for (; el && el.nodeType === 1 && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) continue;
      var st = getComputedStyle(el), oy = st.overflowY, ox = st.overflowX;
      if (oy === 'auto' || oy === 'scroll' || ox === 'auto' || ox === 'scroll') return el;
    }
    return null;
  },

  isTouch: function () {
    return this.touch || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  },

  markTouch: function () {
    document.documentElement.classList.add('touch');
  },

  init: function (canvas) {
    var self = this;
    if (this.isTouch()) this.markTouch();

    window.addEventListener('keydown', function (e) {
      var code = self.codeOf(e);
      if (!code) return;
      self.keys[code] = true;
      if (code === 'Space' || code === 'ShiftLeft') self.dashWanted = true;
      if (code === 'Escape' && UI.escapeScreen()) return;
      if (code === 'Escape' || code === 'KeyP') UI.togglePause();
      if (code === 'Tab') { e.preventDefault(); if (!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) UI.toggleAim(); }
      if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') UI.pickByKey(+code.charAt(5) - 1);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(code) >= 0) e.preventDefault();
    });

    window.addEventListener('keyup', function (e) {
      var code = self.codeOf(e);
      if (!code) { self.clear(); return; }
      self.keys[code] = false;
    });

    window.addEventListener('wheel', function (e) {
      e.preventDefault();
      var box = self.scrollBox(e.target);
      if (box) {
        var k = e.deltaMode === 1 ? 32 : (e.deltaMode === 2 ? box.clientHeight : 1);
        box.scrollTop += e.deltaY * k;
        box.scrollLeft += e.deltaX * k;
        return;
      }
      if (Game.running && !Game.paused && e.deltaY) Game.zoomBy(e.deltaY);
    }, { passive: false });

    window.addEventListener('focus', function () { self.clear(); });
    window.addEventListener('blur', function () { self.clear(); });
    document.addEventListener('visibilitychange', function () { self.clear(); if (document.hidden) self.held = null; });
    window.addEventListener('pagehide', function () { self.clear(); self.held = null; });

    canvas.addEventListener('mousemove', function (e) { self.mouse.x = e.clientX; self.mouse.y = e.clientY; });
    canvas.addEventListener('mousedown', function () { self.mouse.down = true; });
    window.addEventListener('mouseup', function () { self.mouse.down = false; });

    canvas.addEventListener('touchstart', function (e) { self.onTouchStart(e); }, { passive: false });
    canvas.addEventListener('touchmove', function (e) { self.onTouchMove(e); }, { passive: false });
    canvas.addEventListener('touchend', function (e) { self.onTouchEnd(e); }, { passive: false });
    canvas.addEventListener('touchcancel', function (e) { self.onTouchEnd(e); }, { passive: false });

    var dash = document.getElementById('dashBtn');
    dash.addEventListener('touchstart', function (e) { e.preventDefault(); self.dashWanted = true; }, { passive: false });
    dash.addEventListener('mousedown', function (e) { e.preventDefault(); self.dashWanted = true; });
    this.dashSide();
  },

  dashSide: function () {
    var b = document.getElementById('dashBtn'), on = !!(Save.data && Save.data.set.dashL);
    if (b) b.classList.toggle('left', on);
    document.documentElement.classList.toggle('dash-left', on);
  },

  pinch: { id: -1, d0: 1, z0: 1 },

  tap: { end: 0, x: 0, y: 0, t0: 0 },

  onTouchStart: function (e) {
    var first = !this.touch;
    this.touch = true;
    this.markTouch();
    document.getElementById('dashBtn').classList.remove('hidden');
    if (first) Game.resize();
    var h = this.held, on = false, ti;
    for (ti = 0; h && ti < e.touches.length; ti++) if (e.touches[ti].identifier === h.id) on = true;
    if (h && !on) this.held = null;
    if (Game.running && Game.paused && !this.held) {
      var ht = e.changedTouches[0];
      this.held = { id: ht.identifier, ox: ht.clientX, oy: ht.clientY, x: ht.clientX, y: ht.clientY };
    }
    if (!Game.running || Game.paused) return;
    e.preventDefault();
    var now = performance.now();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (this.stick.active) {
        if (this.pinch.id < 0 && t.identifier !== this.stick.id) {
          var pd = Math.sqrt(Math.pow(t.clientX - this.stick.x, 2) + Math.pow(t.clientY - this.stick.y, 2));
          if (pd > 24) { this.pinch.id = t.identifier; this.pinch.d0 = pd; this.pinch.z0 = (Save.data.set.zoom) || 1; }
        }
        continue;
      }
      var tp = this.tap;
      if (tp.end && now - tp.end < 280 && Math.abs(t.clientX - tp.x) < 70 && Math.abs(t.clientY - tp.y) < 70) {
        this.dashWanted = true;
        tp.end = 0;
      }
      tp.t0 = now;
      this.stick.active = true;
      this.stick.id = t.identifier;
      this.stick.ox = t.clientX;
      this.stick.oy = t.clientY;
      this.stick.x = t.clientX;
      this.stick.y = t.clientY;
    }
  },

  onTouchMove: function (e) {
    for (var j = 0; this.held && j < e.changedTouches.length; j++) {
      var hm = this.heldAt(e.changedTouches[j].identifier);
      if (hm) { hm.x = e.changedTouches[j].clientX; hm.y = e.changedTouches[j].clientY; }
    }
    if (!this.stick.active) return;
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === this.pinch.id) {
        var pd = Math.sqrt(Math.pow(t.clientX - this.stick.x, 2) + Math.pow(t.clientY - this.stick.y, 2));
        Game.setZoom(this.pinch.z0 * pd / this.pinch.d0, false);
        continue;
      }
      if (t.identifier !== this.stick.id) continue;
      this.stick.x = t.clientX;
      this.stick.y = t.clientY;
    }
  },

  onTouchEnd: function (e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (this.heldAt(e.changedTouches[i].identifier)) this.held = null;
      if (e.changedTouches[i].identifier === this.pinch.id) { this.pinch.id = -1; Save.flush(false); continue; }
      if (e.changedTouches[i].identifier === this.stick.id) {
        if (this.pinch.id >= 0) { this.pinch.id = -1; Save.flush(false); }
        var s = this.stick, now = performance.now();
        var moved = Math.abs(s.x - s.ox) + Math.abs(s.y - s.oy);
        if (now - this.tap.t0 < 220 && moved < 16) { this.tap.end = now; this.tap.x = s.ox; this.tap.y = s.oy; }
        else this.tap.end = 0;
        this.stick.active = false;
        this.stick.id = -1;
      }
    }
  },

  gamepad: function () {
    if (!navigator.getGamepads) return null;
    var pads = navigator.getGamepads();
    for (var i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) return pads[i];
    }
    return null;
  },

  update: function () {
    if (document.hasFocus && !document.hasFocus()) {
      for (var kk in this.keys) { if (this.keys[kk]) { this.keys = {}; break; } }
    }
    var mx = 0, my = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

    if (this.held && !this.stick.active) this.grab();
    if (this.stick.active) {
      var dx = this.stick.x - this.stick.ox, dy = this.stick.y - this.stick.oy;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len > 8) {
        var k = Math.min(1, len / this.stick.max) / len;
        mx = dx * k;
        my = dy * k;
      }
    }

    var gp = this.gamepad();
    if (gp && !this.stick.active) {
      var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (Math.abs(ax) > 0.18 || Math.abs(ay) > 0.18) { mx = ax; my = ay; }
      if (gp.buttons[0] && gp.buttons[0].pressed) this.dashWanted = true;
    }

    var l = Math.sqrt(mx * mx + my * my);
    if (l > 1) { mx /= l; my /= l; }
    this.move.x = mx;
    this.move.y = my;
  },

  worldMouse: function () {
    if (View3D.on) return View3D.toGround(this.mouse.x, this.mouse.y);
    return {
      x: (this.mouse.x - Game.w / 2) / Game.scale + Game.cam.x,
      y: (this.mouse.y - Game.h / 2) / Game.scale + Game.cam.y
    };
  },

  takeDash: function () {
    var d = this.dashWanted;
    this.dashWanted = false;
    return d;
  },

  draw: function (ctx) {
    if (!this.stick.active) return;
    var s = this.stick;
    var dx = s.x - s.ox, dy = s.y - s.oy;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var k = Math.min(1, s.max / len);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#8fd3c8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.ox, s.oy, s.max, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#8fd3c8';
    ctx.beginPath();
    ctx.arc(s.ox + dx * k, s.oy + dy * k, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};
