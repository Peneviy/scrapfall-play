var FX = {
  parts: [],
  rings: [],
  texts: [],
  bolts: [],
  blasts: [],
  scorch: [],
  strikes: [],
  slashes: [],
  shakeAmt: 0,
  shakeX: 0,
  shakeY: 0,
  maxParts: 420,

  reset: function () {
    this.parts.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
    this.bolts.length = 0;
    this.blasts.length = 0;
    this.scorch.length = 0;
    this.strikes.length = 0;
    this.slashes.length = 0;
    this.shakeAmt = 0;
  },

  blast: function (x, y, r, color) {
    if (this.blasts.length > 30) this.blasts.shift();
    this.blasts.push({ x: x, y: y, r: r, c: color || '#ffb35c', life: 0.45, max: 0.45, pop: false, rk: false });
    if (this.scorch.length > 40) this.scorch.shift();
    this.scorch.push({ x: x, y: y, r: r * 0.6, life: 9, a: Math.random() * 6.28 });
  },

  pop: function (x, y, r) {
    var n = 0;
    for (var i = this.blasts.length - 1; i >= 0; i--) {
      var b = this.blasts[i];
      if (!b.pop) continue;
      if (++n >= 8) return false;
      if (b.max - b.life < 0.12 && U.dist2(b.x, b.y, x, y) < r * r * 0.6) return false;
    }
    if (this.blasts.length > 30) this.blasts.shift();
    this.blasts.push({ x: x, y: y, r: r, c: '#ffb35c', life: 0.3, max: 0.3, pop: true, rk: false });
    return true;
  },

  rocket: function (x, y, r) {
    if (this.blasts.length > 30) this.blasts.shift();
    this.blasts.push({ x: x, y: y, r: r, c: '#ff9a3c', life: 0.42, max: 0.42, pop: false, rk: true });
    this.burst(x, y, 7, '#ffd27d', 240, 0.35, 3);
  },

  boom: function (x, y, r, c, st) {
    if (this.blasts.length > 30) this.blasts.shift();
    this.blasts.push({ x: x, y: y, r: r, c: c, life: 0.36, max: 0.36, pop: false, rk: true, bm: true, st: !!st });
    this.burst(x, y, 6, c, 220, 0.35, 3);
  },

  bolt: function (x1, y1, x2, y2, color) {
    var pts = [], n = 5;
    for (var i = 0; i <= n; i++) {
      var k = i / n;
      var off = (i === 0 || i === n) ? 0 : U.rand(-14, 14);
      var nx = -(y2 - y1), ny = (x2 - x1);
      var len = Math.sqrt(nx * nx + ny * ny) || 1;
      pts.push({ x: U.lerp(x1, x2, k) + nx / len * off, y: U.lerp(y1, y2, k) + ny / len * off });
    }
    this.bolts.push({ pts: pts, life: 0.18, max: 0.18, c: color || '#9fe8ff' });
  },

  strike: function (x, y) {
    if (this.strikes.length > 12) this.strikes.shift();
    var pts = [], n = 6;
    for (var i = 0; i <= n; i++) pts.push({ x: x + (i && i < n ? U.rand(-12, 12) : 0), y: y - 320 * (1 - i / n) });
    this.strikes.push({ x: x, y: y, pts: pts, life: 0.32, max: 0.32 });
  },

  lowFx: function () { return Save.data && Save.data.set.low; },

  burst: function (x, y, n, color, speed, life, size) {
    if (this.lowFx()) n = Math.ceil(n * 0.45);
    if (this.parts.length > this.maxParts) n = Math.min(n, 4);
    speed = speed || 160; life = life || 0.5; size = size || 3;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = speed * U.rand(0.35, 1);
      this.parts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: life * U.rand(0.6, 1.2), max: life,
        r: size * U.rand(0.6, 1.3), c: color, drag: 2.6
      });
    }
  },

  spray: function (x, y, ang, n, color, speed) {
    if (this.lowFx()) n = Math.ceil(n * 0.5);
    for (var i = 0; i < n; i++) {
      var a = ang + U.rand(-0.35, 0.35);
      var sp = speed * U.rand(0.4, 1);
      this.parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: U.rand(0.12, 0.3), max: 0.3, r: U.rand(1.5, 3), c: color, drag: 4
      });
    }
  },

  ring: function (x, y, r0, r1, color, life, width, flat) {
    this.rings.push({ x: x, y: y, r: r0, r1: r1, life: life || 0.35, max: life || 0.35, c: color, w: width || 3, flat: !!flat });
  },
  halo: function (o, r1, color, life, width) {
    for (var i = this.rings.length - 1; i >= 0; i--) if (this.rings[i].o === o) this.rings.splice(i, 1);
    this.ring(o.x, o.y, o.r, r1, color, life, width);
    this.rings[this.rings.length - 1].o = o;
  },
  ringA: function (r) { var k = r.life / r.max; return r.o ? Math.min(1, k * 1.8) : k; },

  slash: function (o, a, span, r, dir, color) {
    if (this.slashes.length > 6) this.slashes.shift();
    this.slashes.push({ o: o, x: o.x, y: o.y, a: a, span: span, r: r, dir: dir, c: color, life: 0.24, max: 0.24 });
  },
  slashPts: function (s, n, out, r) {
    r = r || s.r;
    var k = 1 - s.life / s.max, run = Math.min(1, k / 0.6);
    var a0 = s.a - s.dir * s.span / 2, head = a0 + s.dir * s.span * run;
    var tail = Math.max(0, run - 0.7 + Math.max(0, k - 0.6) * 1.75);
    var t0 = a0 + s.dir * s.span * Math.min(tail, run);
    out.length = 0;
    for (var i = 0; i <= n; i++) {
      var aa = t0 + (head - t0) * i / n;
      out.push(s.x + Math.cos(aa) * r, s.y + Math.sin(aa) * r);
    }
    return out;
  },
  _sp: [],

  text: function (x, y, str, color, size) {
    if (this.texts.length > 40) this.texts.shift();
    this.texts.push({ x: x, y: y, t: str, c: color || '#fff', s: size || 14, life: 0.8, vy: -46 });
  },

  SH: { k: 0.5, cap: 8, near: 260, far: 620 },
  shake: function (a, x, y) {
    if (Save.data && !Save.data.set.shake) return;
    a *= this.SH.k;
    var p = window.Game && Game.player;
    if (x !== undefined && p) {
      var d = U.dist(x, y, p.x, p.y);
      if (d >= this.SH.far) return;
      if (d > this.SH.near) a *= 1 - (d - this.SH.near) / (this.SH.far - this.SH.near);
    }
    this.shakeAmt = Math.min(this.SH.cap, this.shakeAmt + a);
  },

  update: function (dt) {
    var i, p;
    for (i = this.parts.length - 1; i >= 0; i--) {
      p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      var d = 1 - p.drag * dt;
      if (d < 0) d = 0;
      p.vx *= d; p.vy *= d;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (i = this.rings.length - 1; i >= 0; i--) {
      var r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) { this.rings.splice(i, 1); continue; }
      var k = 1 - r.life / r.max;
      if (r.o) { r.x = r.o.x; r.y = r.o.y; } else r.r = U.lerp(r.r, r.r1, Math.min(1, dt * 12));
      r.cur = U.lerp(r.r, r.r1, k);
    }
    for (i = this.texts.length - 1; i >= 0; i--) {
      var t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) { this.texts.splice(i, 1); continue; }
      t.y += t.vy * dt;
      t.vy *= 1 - 2.2 * dt;
    }
    for (i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }
    for (i = this.blasts.length - 1; i >= 0; i--) {
      this.blasts[i].life -= dt;
      if (this.blasts[i].life <= 0) this.blasts.splice(i, 1);
    }
    for (i = this.scorch.length - 1; i >= 0; i--) {
      this.scorch[i].life -= dt;
      if (this.scorch[i].life <= 0) this.scorch.splice(i, 1);
    }
    for (i = this.strikes.length - 1; i >= 0; i--) {
      this.strikes[i].life -= dt;
      if (this.strikes[i].life <= 0) this.strikes.splice(i, 1);
    }
    for (i = this.slashes.length - 1; i >= 0; i--) {
      var sl = this.slashes[i];
      sl.life -= dt;
      if (sl.life <= 0) { this.slashes.splice(i, 1); continue; }
      if (sl.o) { sl.x = sl.o.x; sl.y = sl.o.y; }
    }
    if (this.shakeAmt > 0) {
      this.shakeAmt = Math.max(0, this.shakeAmt - dt * 34);
      this.shakeX = U.rand(-this.shakeAmt, this.shakeAmt);
      this.shakeY = U.rand(-this.shakeAmt, this.shakeAmt);
    } else {
      this.shakeX = this.shakeY = 0;
    }
  },

  draw: function (ctx) {
    var i;
    ctx.save();
    for (i = 0; i < this.parts.length; i++) {
      var p = this.parts[i];
      var a = U.clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < this.rings.length; i++) {
      var r = this.rings[i];
      var k = 1 - r.life / r.max;
      ctx.globalAlpha = this.ringA(r);
      ctx.strokeStyle = r.c;
      ctx.lineWidth = r.w * (1 - k * 0.6);
      ctx.beginPath();
      ctx.arc(r.x, r.y, U.lerp(r.r, r.r1, k), 0, Math.PI * 2);
      ctx.stroke();
    }
    for (i = 0; i < this.bolts.length; i++) {
      var bo = this.bolts[i];
      ctx.globalAlpha = bo.life / bo.max;
      ctx.strokeStyle = bo.c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bo.pts[0].x, bo.pts[0].y);
      for (var q = 1; q < bo.pts.length; q++) ctx.lineTo(bo.pts[q].x, bo.pts[q].y);
      ctx.stroke();
    }
    for (i = 0; i < this.strikes.length; i++) {
      var st = this.strikes[i];
      ctx.globalAlpha = st.life / st.max;
      ctx.strokeStyle = '#e8f4ff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(st.pts[0].x, st.pts[0].y);
      for (var q2 = 1; q2 < st.pts.length; q2++) ctx.lineTo(st.pts[q2].x, st.pts[q2].y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(st.x, st.y, 26 * (1 - st.life / st.max) + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (i = 0; i < this.slashes.length; i++) {
      var sw = this.slashes[i], fade = Math.min(1, sw.life / sw.max * 2.2), wf = Math.max(6, sw.r * 0.55);
      var pts = this.slashPts(sw, 12, this._sp, sw.r - wf / 2), N = pts.length / 2 - 1, j, f;
      ctx.strokeStyle = sw.c;
      for (j = 0; j < N; j++) {
        f = (j + 1) / N;
        ctx.globalAlpha = fade * f * 0.45;
        ctx.lineWidth = wf * (0.4 + 0.6 * f);
        ctx.beginPath(); ctx.moveTo(pts[j * 2], pts[j * 2 + 1]); ctx.lineTo(pts[j * 2 + 2], pts[j * 2 + 3]); ctx.stroke();
      }
      pts = this.slashPts(sw, 12, this._sp);
      ctx.strokeStyle = '#fff4f6';
      ctx.lineCap = 'round';
      for (j = 0; j < N; j++) {
        f = (j + 1) / N;
        ctx.globalAlpha = fade * f;
        ctx.lineWidth = 1.5 + 2 * f;
        ctx.beginPath(); ctx.moveTo(pts[j * 2], pts[j * 2 + 1]); ctx.lineTo(pts[j * 2 + 2], pts[j * 2 + 3]); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  drawText: function (ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    for (var i = 0; i < this.texts.length; i++) {
      var t = this.texts[i];
      ctx.globalAlpha = U.clamp(t.life / 0.8, 0, 1);
      ctx.font = '900 ' + t.s + 'px Verdana, sans-serif';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,.65)';
      ctx.strokeText(t.t, t.x, t.y);
      ctx.fillStyle = t.c;
      ctx.fillText(t.t, t.x, t.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
};
