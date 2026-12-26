
Forest.K.alert = {
  up: 20, down: 8, siren: 2.3,
  on: [6.5, 11], third: 0.4, r: [118, 126, 112],
  go: 0.76, chase: 0.62, min: 125, turn: 0.42, arc: [30, 330], breathe: 0.62, lead: 0.55, far: 640, ahead: 430,
  fill: 1.5, drain: 2, n: 6, step: 76, gap: 0.15, back: [1.6, -0.6], dmg: 17, one: 0.3, all: 0.34,
  off: [4, 5], cool: 5.5, repK: 1.6, probes: 2,
  pad: 30, len: 110,
  end: 5, offs: [4.9, 4.2, 3.5], still: 3.4, steps: [2.7, 1.75, 0.8],
  c: '#ff2436', soil: '#8a5a3a'
};

Forest.al = 0; Forest.alS = null;
Forest.alClean = function () { this.al = 0; this.alS = null; };

Forest.hiders = [function () { return !!Forest.eye; }];
Forest.seen = function (p) {
  for (var i = 0; i < this.hiders.length; i++) if (this.hiders[i](p)) return false;
  return true;
};

Forest.alStart = function () {
  var K = this.K.alert, p = Game.player, S = this.alS = { t0: Game.time, sir: K.siren, L: [], cool: 0, end: -1, st: 0, w: 1, lt: 0, jolt: 0, hidT: 0, fires: 0, hits: 0, cx: p.x, cy: p.y, rnd: Finale.rng(Math.floor(Game.time * 1000) ^ 77123) };
  var az = [-2.5, -0.62, -1.62];
  for (var i = 0; i < 3; i++) {
    var a = [2.6, -0.5, -1.8][i];
    S.L.push({ i: i, r: K.r[i], x: p.x + Math.cos(a) * 420, y: p.y + Math.sin(a) * 420, vx: 0, vy: 0, on: 0, st: 0, t: 0, f: 0, hot: 0, a: a, dir: i % 2 ? -1 : 1, sw: 4 + i, ph: i * 2.1, az: az[i],
      sx: Math.cos(az[i]), sy: Math.sin(az[i]), T: [], see: false, inside: false, lost: 0, lx: 0, ly: 0, fl: 0 });
  }
};
Forest.alReady = function () { var S = this.alS; return !S || (S.end > 0 && Game.time >= S.end); };

Forest.alStep = function (dt) {
  var K = this.K.alert, st = Finale.stage, S = this.alS, p = Game.player, hot = st === 'frenzy' || st === 'queen', i, L;
  if (hot) this.al = Math.min(1, this.al + dt / K.up); else if (this.al > 0) this.al = Math.max(0, this.al - dt / K.down);
  if (!S) return;
  if (this.al <= 0) { this.alS = null; return; }
  var left = S.end > 0 ? S.end - Game.time : 1e9, w = st === 'frenzy' ? (left < K.still ? 0 : 1) : (Game.time - S.end < 1.6 && S.end > 0 ? 2.6 : 1);
  S.w += (w - S.w) * Math.min(1, dt * (w > S.w ? 9 : 2.6));
  S.lt += dt * S.w; S.jolt *= Math.pow(0.02, dt);
  if (S.sir > 0 && (S.sir -= dt) <= 0) Snd.play('alarm');
  if (S.cool > 0) S.cool -= dt;
  if (S.hidT > 0) S.hidT -= dt;
  if (st !== 'frenzy' || !p) { for (i = 0; i < 3; i++) this.alDim(S.L[i], 0, dt); return; }

  if (S.end < 0 && Finale.t - Game.time <= K.end && Finale.repN >= Finale.reps.length && !Finale.repAlive()) S.end = Math.max(Finale.t, Game.time + K.end);
  if (S.end > 0) {
    left = S.end - Game.time;
    if (S.st < K.steps.length && left <= K.steps[S.st]) this.alStomp(S, S.st++);
  }
  var q = Math.min(1, dt * 1.7);
  S.cx += (p.x + this.vx * K.lead - S.cx) * q; S.cy += (p.y + this.vy * K.lead - S.cy) * q;
  var e = Game.time - S.t0, len = Math.max(30, Finale.t - S.t0);
  for (i = 0; i < 3; i++) {
    L = S.L[i];
    if (S.end > 0 && L.st !== 3 && left <= K.offs[i]) { L.st = 3; L.f = 0; L.see = false; if (L.on > 0.1) Snd.play('lockClick'); }
    if (L.st === 0 && S.end < 0 && e >= (i < 2 ? K.on[i] : len * K.third)) { L.st = 1; this.alPlace(S, L); }
    if (L.st === 2 && (L.t -= dt) <= 0) { L.st = 1; this.alPlace(S, L); }
    if (L.on > 0.01 || L.st === 1) this.alLight(S, L, dt);
    this.alDim(L, L.st === 1 && !L.away ? 1 : 0, dt);
  }
  for (i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) {
    var A = S.L[i], B = S.L[j]; if (A.on < 0.05 || B.on < 0.05) continue;
    var dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 1, m = (A.r + B.r) * 0.92 - d;
    if (m <= 0) continue;
    m = Math.min(m, 90 * dt) / d;
    if (!B.see) { B.x += dx * m; B.y += dy * m; } else { A.x -= dx * m; A.y -= dy * m; }
  }
};
Forest.alDim = function (L, to, dt) { L.on = L.on < to ? Math.min(to, L.on + dt * 2) : Math.max(to, L.on - dt * 3.3); if (L.on <= 0) { L.f = 0; L.see = L.inside = false; } };
Forest.alPlace = function (S, L) {
  var K = this.K.alert, p = Game.player, mv = this.vx * this.vx + this.vy * this.vy > 3600;
  L.a = (mv ? Math.atan2(this.vy, this.vx) : S.rnd() * 6.28) + (S.rnd() - 0.5) * 1.5;
  L.x = p.x + Math.cos(L.a) * K.ahead; L.y = p.y + Math.sin(L.a) * K.ahead;
  L.vx = L.vy = 0; L.f = 0; L.away = false; L.lost = 0; L.ph = 2.4 + S.rnd(); L.dir = S.rnd() < 0.5 ? 1 : -1; L.sw = 3 + S.rnd() * 3;
};

Forest.alTrees = function (L) {
  var K = this.K.alert, N = World.near, T = L.T, i, j, w, R, d;
  T.length = 0;
  for (i = 0; i < N.length; i++) {
    w = N[i];
    if (w.kind !== 'trunk' || !w.rw) continue;
    R = w.rw.m; d = U.dist(w.tx, w.ty, L.x, L.y) - R;
    if (d > L.r + K.len) continue;
    for (j = T.length; j > 0 && T[j - 1].d > d; j--) T[j] = T[j - 1];
    T[j] = { x: w.tx, y: w.ty, r: R, l: (w.form > 11 && w.form < 15 ? 0.45 : 1) * K.len + R, d: d };
    if (T.length > 4) T.length = 4;
  }
};
Forest.alShade = function (L, x, y) {
  var T = L.T, pad = this.K.alert.pad, m = 1e3;
  for (var i = 0; i < T.length; i++) {
    var q = T[i], vx = x - q.x, vy = y - q.y, t = U.clamp(-(vx * L.sx + vy * L.sy), 0, q.l), ax = vx + L.sx * t, ay = vy + L.sy * t;
    m = Math.min(m, Math.sqrt(vx * vx + vy * vy) - q.r - pad, Math.sqrt(ax * ax + ay * ay) - q.r * 0.95);
  }
  return m;
};

Forest.alLight = function (S, L, dt) {
  var K = this.K.alert, p = Game.player, car = p.st.speed || CFG.player.speed, v = Math.max(K.min, car * K.go), gx, gy, dx, dy, d, sp;
  L.az += Math.sin(Game.time * 0.17 + L.i * 2) * 0.05 * dt; L.sx = Math.cos(L.az); L.sy = Math.sin(L.az);
  this.alTrees(L);
  L.inside = L.on > 0.75 && p.alive && U.dist2(p.x, p.y, L.x, L.y) < (L.r - 3) * (L.r - 3);
  var hid = L.inside && this.alShade(L, p.x, p.y) < 0, can = S.end < 0 && S.cool <= 0 && (Finale.t < Game.time || Finale.t - Game.time > K.end + 1.5), see = L.inside && !hid && can && this.seen(p);
  if (see && !L.see) {
    Snd.play('tell');
    if (Save.data && Save.data.set && !Save.data.set.hAl) { Save.data.set.hAl = 1; Save.flush(false); UI.toast(I18N.t('alertHint')); }
  }
  if (hid && can && S.hidT <= 0) { S.hidT = 5; FX.text(p.x, p.y - 38, I18N.t('alertHid'), '#c8fff6', 21); }
  L.see = see;
  if (see) { L.lx = p.x; L.ly = p.y; L.lost = 0.9; L.f += dt / K.fill; } else L.f = Math.max(0, L.f - dt / K.drain);
  if (L.f >= 1) { this.alFire(S, L); return; }

  if (see) { v = Math.max(80, car * K.chase); gx = p.x + this.vx * K.lead * 0.8; gy = p.y + this.vy * K.lead * 0.8; }
  else if (L.lost > 0 && !hid) { L.lost -= dt; v *= 0.7; gx = L.lx; gy = L.ly; }
  else {
    if (hid) L.ph = Math.min(L.ph + dt * 1.2, 3.6);
    if ((L.sw -= dt) <= 0) { L.dir = -L.dir; L.sw = 4 + S.rnd() * 4; }
    L.a += L.dir * K.turn * dt; L.ph += dt * K.breathe;
    var R = S.cool > 1 ? K.arc[1] : U.lerp(K.arc[0], K.arc[1], 0.5 - 0.5 * Math.cos(L.ph));
    gx = S.cx + Math.cos(L.a) * R; gy = S.cy + Math.sin(L.a) * R;
  }
  dx = gx - L.x; dy = gy - L.y; d = Math.sqrt(dx * dx + dy * dy) || 1; sp = Math.min(v, d * 2.4);
  var q = Math.min(1, dt * 3);
  L.vx += (dx / d * sp - L.vx) * q; L.vy += (dy / d * sp - L.vy) * q;
  L.x += L.vx * dt; L.y += L.vy * dt;
  if (L.st === 1 && !L.away && U.dist2(L.x, L.y, p.x, p.y) > K.far * K.far) L.away = true;
  if (L.away && L.on <= 0.02) this.alPlace(S, L);
};

Forest.alFire = function (S, L) {
  var K = this.K.alert, p = Game.player, mv = this.vx * this.vx + this.vy * this.vy, a = mv > 1600 ? Math.atan2(this.vy, this.vx) : Math.atan2(L.vy, L.vx), c = Math.cos(a), s = Math.sin(a), i, j;
  var dmg = Math.min(K.dmg * Enemies.dmgMult() * Maps.k('bossDmg') * CFG.finale.hot.dmg, p.st.maxHp * K.one), G = { left: p.st.maxHp * K.all };
  var back = U.lerp(K.back[0], K.back[1], Math.min(1, Math.sqrt(mv) / (p.st.speed || 205)));
  S.fires++; S.cool = K.cool * (Finale.repAlive() ? K.repK : 1);
  for (i = 0; i < 3; i++) { S.L[i].f = 0; S.L[i].see = false; }
  L.st = 2; L.t = K.off[0] + S.rnd() * (K.off[1] - K.off[0]); L.fl = 1;
  for (i = 0; i < K.n; i++) {
    var o = (i - back) * K.step, x = p.x + c * o, y = p.y + s * o, wall = false;
    for (j = 0; j < L.T.length && !wall; j++) wall = U.dist2(x, y, L.T[j].x, L.T[j].y) < L.T[j].r * L.T[j].r;
    if (wall) continue;
    this.q.push({ o: { x: x, y: y, dead: false }, t: i * K.gap, x: x, y: y, sx: x + L.sx * 560, sy: y + L.sy * 560, dmg: dmg, c: K.c, al: G });
  }
  FX.ring(L.x, L.y, L.r * 0.6, L.r * 1.25, K.c, 0.45, 6);
  FX.shake(3);
  Snd.play('horn');
  if (this.airN() + K.probes <= this.K.airMax) {
    var pos = U.ring(p.x, p.y, Enemies.ringMin(), Enemies.ringMax());
    Enemies.spawn('probe', pos.x, pos.y, false);
  }
};
Forest.alHurt = function (s) { var d = Math.min(s.dmg, s.al.left); s.al.left -= d; if (this.alS) this.alS.hits++; return d; };

Forest.alStomp = function (S, i) {
  var p = Game.player;
  S.jolt = 1;
  FX.shake([9, 12, 16][i]);
  FX.ring(p.x, p.y, 60, 620, this.K.alert.soil, 0.7, 5 + i * 2);
  for (var k = 0; k < 6; k++) { var a = S.rnd() * 6.28, d = 120 + S.rnd() * 300; FX.burst(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 4, '#e8a060', 90, 0.5, 4); }
  Snd.play('quake');
  if (i === 2) Snd.play('crack');
};

Forest.AL2 = { floor2: '#3a120c', shore2: '#5a2616', water2: '#4a2630', deep2: '#5c2c34' };
Forest.alTone = function (h, key) {
  var a = this.rgbOf(h), b = this.rgbOf(this.AL2[key] || '#4a1c12'), k = 0.75 * Math.round(this.al * 40) / 40;
  return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')';
};
Forest.alDraw = function (ctx) {
  var S = this.alS, K = this.K.alert, i, j;
  ctx.save();
  for (i = 0; i < 3; i++) {
    var L = S.L[i], T = L.T;
    if (L.on < 0.02) continue;
    ctx.save();
    ctx.globalAlpha = L.on;
    ctx.beginPath(); ctx.arc(L.x, L.y, L.r, 0, 6.2832); ctx.clip();
    var g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r), hc = L.see || L.f > 0.02;
    g.addColorStop(0, hc ? 'rgba(255,190,160,.5)' : 'rgba(255,240,205,.5)'); g.addColorStop(1, hc ? 'rgba(255,90,70,.2)' : 'rgba(255,236,190,.14)');
    ctx.fillStyle = g; ctx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
    ctx.globalAlpha = L.on * 0.6; ctx.strokeStyle = ctx.fillStyle = '#1e0c0a'; ctx.lineCap = 'round';
    for (j = 0; j < T.length; j++) {
      ctx.lineWidth = T[j].r * 1.9; ctx.beginPath(); ctx.moveTo(T[j].x, T[j].y); ctx.lineTo(T[j].x - L.sx * T[j].l, T[j].y - L.sy * T[j].l); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = L.on; ctx.lineWidth = 2; ctx.strokeStyle = hc ? K.c : '#ffffff';
    ctx.beginPath(); ctx.arc(L.x, L.y, L.r, 0, 6.2832); ctx.stroke();
    if (L.f > 0.01) { ctx.lineWidth = 7; ctx.strokeStyle = K.c; ctx.beginPath(); ctx.arc(L.x, L.y, L.r, -1.5708, -1.5708 + 6.2832 * L.f); ctx.stroke(); }
    var v = Math.sqrt(L.vx * L.vx + L.vy * L.vy);
    if (v > 20) { var a = Math.atan2(L.vy, L.vx); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(L.x, L.y, L.r + 6, a - 0.35, a + 0.35); ctx.stroke(); }
  }
  ctx.restore();
};

(function () {
  var X = Forest.V, V4 = function (n) { for (var o = [], i = 0; i < n; i++) o.push(new THREE.Vector4()); return o; };

  X.alU = function () {
    var U = this.BU;
    U.uAl = { value: 0 }; U.uAlL = { value: V4(3) }; U.uAlD = { value: V4(3) }; U.uAlT = { value: V4(12) };
    U.uAlR = { value: new THREE.Vector2(0, 1) }; U.uBioH = { value: 0 };
    this.alX = { uAlL: U.uAlL, uAlD: U.uAlD, uAlT: U.uAlT, uAlV: { value: V4(3) }, uN: { value: 0 }, uPx: { value: 1 } };
  };
  X.ALG = ['uniform vec4 uAlL[3];', 'uniform vec4 uAlD[3];', 'uniform vec4 uAlT[12];',
    'float alEdge(vec2 q, int i) {',
    ' float m = 1000.0; vec2 s = uAlD[i].xy;',
    ' for (int j = 0; j < 4; j++) { vec4 T = uAlT[i * 4 + j]; if (T.z <= 0.0) continue; vec2 v = q - T.xy;',
    '  m = min(m, min(length(v) - T.z - ' + Forest.K.alert.pad.toFixed(1) + ', length(v + s * clamp(-dot(v, s), 0.0, T.w)) - T.z * 0.95)); }',
    ' return m; }',
    'float alLight(vec2 q) {',
    ' float o = 0.0;',
    ' for (int i = 0; i < 3; i++) { vec4 L = uAlL[i]; if (L.w <= 0.0) continue; float d = distance(q, L.xy) / L.z;',
    '  if (d < 1.0) o += L.w * (1.0 - smoothstep(0.9, 1.0, d)) * (1.0 - 0.55 * d * d) * smoothstep(-5.0, 7.0, alEdge(q, i)); }',
    ' return min(o, 1.5); }',
    'vec3 alLit(vec3 c) { c = mix(c, vec3(dot(c, vec3(0.34))), 0.4); return (c * 1.6 + 0.05) / (1.0 + 2.6 * dot(c, vec3(0.34))) * vec3(1.0, 0.94, 0.8); }\n'].join('\n');
  X.ALF = ['vec3 alLeaf(float h, vec4 k) {',
    ' h = clamp(h - 0.34 * k.a + 0.24 * k.b, 0.0, 1.0);',
    ' vec3 c = mix(vec3(0.17, 0.006, 0.016), vec3(0.47, 0.016, 0.014), smoothstep(0.0, 0.35, h));',
    ' c = mix(c, vec3(0.78, 0.1, 0.012), smoothstep(0.35, 0.66, h));',
    ' c = mix(c, vec3(0.95, 0.36, 0.03), smoothstep(0.66, 1.0, h));',
    ' c = mix(c, mix(vec3(0.12, 0.004, 0.05), vec3(0.6, 0.014, 0.1), h), k.r);',
    ' return mix(c, mix(vec3(0.3, 0.075, 0.035), vec3(0.66, 0.26, 0.08), h), k.g); }\n'].join('\n');
  X.alHead = function (s, kind, flat) {
    var pt = flat || kind === 'drift' || kind === 'trunk' || kind === 'maple' || kind === 'jungle', h = 'uniform float uAl;\n' + this.ALF;
    if (kind === 'rim') return h + this.ALW;
    if (pt) h += this.ALG;
    if (!flat) {
      h += 'varying vec2 vAl;\n';
      s.vertexShader = 'uniform float uAl;\nvarying vec2 vAl;\n' + (pt ? '' : this.ALG) + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vAl = vec2(' + (pt ? '0.0' : 'uAl > 0.0 ? alLight(bIp) : 0.0') + ', fract(sin(dot(floor(bIp), vec2(12.9898, 78.233))) * 43758.5453));\n');
    }
    return h;
  };
  X.ALC = {
    ground: [
      '  vec3 aN = texture2D(uBioN, bQ * 0.00052 + 0.43).rgb; float aM = texture2D(uBioN, bR * 0.00023 + 0.11).r;',
      '  float aP = clamp(0.5 + 1.7 * (aM - 0.5), 0.0, 1.0) * 0.6, aT = smoothstep(aP, aP + 0.4, uAl), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
      '  vec3 g = mix(lu * vec3(0.66, 0.25, 0.17), lu * vec3(1.42, 0.5, 0.15), smoothstep(0.36, 0.66, aN.r));',
      '  g = mix(g, lu * vec3(0.7, 0.56, 0.2), smoothstep(0.55, 0.8, aN.g) * 0.55);',
      '  vec3 t = g * max(0.0, 1.0 - dot(bK, vec4(1.0)));',
      '  t += lu * mix(vec3(0.62, 0.27, 0.62), vec3(1.0, 0.3, 0.42), aN.r) * bK.r;',
      '  t += lu * mix(vec3(0.76, 0.38, 0.28), vec3(1.14, 0.72, 0.48), aN.r) * bK.g;',
      '  t += lu * mix(vec3(0.8, 0.3, 0.14), vec3(1.75, 0.66, 0.13), aN.r) * bK.b;',
      '  t += diffuseColor.rgb * vec3(0.94, 0.8, 0.82) * bK.a;',
      '  if (bK.g > 0.01) { float du = texture2D(uBioN, bQ * vec2(0.0004, 0.0008) - vec2(uBioT * 0.035, 0.0)).g; t = mix(t, vec3(0.72, 0.44, 0.31), smoothstep(0.32, 0.82, du) * 0.5 * bK.g); }',
      '  float sp = smoothstep(0.22, 0.78, texture2D(uBioN, bQ * vec2(0.0007, 0.001) + 0.71).r); t *= mix(mix(vec3(0.56, 0.5, 0.68), vec3(0.6, 0.62, 0.86), bK.a), vec3(1.16, 1.04, 0.94), sp);',
      '  diffuseColor.rgb = mix(diffuseColor.rgb, t, aT);',
      '  vec4 aL = texture2D(uBioL_winter, bR / 270.0 + 0.37); float aW = aT * (0.06 + 0.6 * smoothstep(0.42, 0.78, aN.r * 0.7 + aN.g * 0.3)) * (1.0 - 0.9 * bK.g) * (1.0 - 0.45 * bK.a);',
      '  diffuseColor.rgb = mix(diffuseColor.rgb, aL.rgb * diffuse * vec3(1.2, 0.85, 0.75), smoothstep(1.0 - aW, 1.06 - aW, aL.a) * 0.94);',
      '  totalEmissiveRadiance += alLit(diffuseColor.rgb) * alLight(bQ);'
    ].join('\n'),
    road: ' diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(1.75, 0.66, 0.2), uAl * smoothstep(0.0, 0.05, diffuseColor.g - diffuseColor.r)); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.76, 0.7), uAl); totalEmissiveRadiance += alLit(diffuseColor.rgb) * alLight(bQ);',
    drift: ' totalEmissiveRadiance += alLit(diffuseColor.rgb) * alLight(vBioW.xz);',
    thing: [
      '  float aN = texture2D(uBioN, bQ * 0.0014 + 0.31).g, aM = texture2D(uBioN, bQ * 0.0005 + 0.7).r;',
      '  float aP = clamp(0.5 + 1.5 * (aM - 0.5) + 0.6 * (vAl.y - 0.5), 0.0, 1.0) * 0.6, aT = smoothstep(aP, aP + 0.4, uAl), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
      '  float gw = GW * (1.0 - smoothstep(0.42, 0.62, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)))) * aT;',
      '  vec3 lc = alLeaf(0.5 + 1.2 * (aN - 0.5) + 0.75 * (vAl.y - 0.5), bK) * (0.4 + 3.2 * lu) * (0.45 + 0.55 * max(uBioG.r, uBioG.b));',
      '  diffuseColor.rgb = mix(diffuseColor.rgb, lc, gw * 0.95);',
      '  totalEmissiveRadiance += lc * gw * bK.b * 0.4;',
      '  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.94, 0.8) * vAl.x * 1.5;'
    ].join('\n'),
    trunk: [
      '  float aT = smoothstep(0.1 + 0.4 * vAl.y, 0.6 + 0.4 * vAl.y, uAl), lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
      '  float gw = smoothstep(0.0, 0.07, diffuseColor.g - diffuseColor.r) * aT;',
      '  diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(1.0), vec3(1.1, 0.82, 0.76), aT), alLeaf(0.25 + 0.5 * vAl.y, bK) * (0.35 + 2.6 * lu), gw * 0.9);',
      '  if (vBioW.y < 260.0) for (int i = 0; i < 3; i++) { vec4 L = uAlL[i]; if (L.w <= 0.0) continue; float d = distance(vBioW.xz, L.xy) / L.z;',
      '   if (d < 1.15) totalEmissiveRadiance += (diffuseColor.rgb * 1.5 + 0.02) * vec3(1.0, 0.92, 0.76) * L.w * (1.0 - smoothstep(0.75, 1.15, d)) * max(0.0, dot(bN, normalize(vec3(uAlD[i].x, 0.7, uAlD[i].y)))) * exp(-vBioW.y / 90.0); }'
    ].join('\n'),
    rim: ' diffuseColor.rgb = alWat(diffuseColor.rgb, uAl);'
  };
  X.ALW = 'vec3 alWat(vec3 c, float k) { float lu = dot(c, vec3(0.3, 0.59, 0.11)); return mix(c, mix(c * vec3(1.0, 0.74, 0.68), lu * mix(vec3(0.62, 0.25, 0.36), vec3(1.0, 0.74, 0.86), smoothstep(0.35, 0.75, lu)), smoothstep(0.0, 0.08, max(c.g, c.b) - c.r)), k); }\n';
  X.alWater = function (m) {
    var U1 = this.BU, W = this.ALW, was = m.onBeforeCompile;
    m.onBeforeCompile = function (s) {
      if (was) was.call(m, s);
      s.uniforms.uAl = U1.uAl;
      s.fragmentShader = 'uniform float uAl;\n' + W + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (uAl > 0.0) diffuseColor.rgb = alWat(diffuseColor.rgb, uAl);');
    };
    return m;
  };
  X.ALC.maple = X.ALC.jungle = X.ALC.trunk;
  X.alCode = function (kind) {
    var c = this.ALC[kind === 'bloom' ? 'thing' : kind]; if (!c) return '';
    return ' if (uAl > 0.0005) {\n' + c.replace('GW', kind === 'bloom' ? '0.9' : 'smoothstep(0.0, 0.07, vColor.g - vColor.r)') + '\n }\n';
  };

  X.ALA = {
    mix: [{ sky: '#a2708c', bounce: '#5c2238', hemi: 1.02, sun: '#ffa050', sunI: 3.3, fog: '#c2603a', ground: '#ffe6da' }, { sky: '#5b3f74', bounce: '#3a1226', hemi: 1.0, sun: '#e0663e', sunI: 1.15, fog: '#34101e', ground: '#a88a98' }],
    spring: [{ sky: '#5d5c92', bounce: '#3e1440', hemi: 1.0, sun: '#ff7e6a', sunI: 2.1, fog: '#5e2348', ground: '#d6bccc' }, { sky: '#433a72', bounce: '#24082a', hemi: 0.85, sun: '#c0485a', sunI: 0.75, fog: '#200a26', ground: '#8478a0' }],
    summer: [{ sky: '#8a7296', bounce: '#5e2c28', hemi: 1.0, sun: '#ff8a44', sunI: 3.0, fog: '#b0603c', ground: '#ffe0cc' }, { sky: '#5a4478', bounce: '#3c1a20', hemi: 1.0, sun: '#dc6a40', sunI: 1.1, fog: '#3a1a1c', ground: '#a48c98' }],
    autumn: [{ sky: '#8e6486', bounce: '#5a1e20', hemi: 1.0, sun: '#ffa248', sunI: 3.5, fog: '#b8542a', ground: '#ffe2cc' }, { sky: '#54407a', bounce: '#3a1218', hemi: 1.0, sun: '#ea6a34', sunI: 1.2, fog: '#361216', ground: '#a88e9c' }],
    winter: [{ sky: '#5b62a8', bounce: '#5e2c48', hemi: 0.78, sun: '#ff6038', sunI: 3.0, fog: '#94484e', ground: '#ecdcdc' }, { sky: '#4a5296', bounce: '#4a2048', hemi: 0.9, sun: '#d84a48', sunI: 1.0, fog: '#3a1a34', ground: '#a498bc' }]
  };
  X.alAir = function (V, dark) {
    var al = Game.running && !Game.fit ? Forest.al : 0, k = al * (2 - al), A = this.ALA, w = this.wC, b, i, C = this._alc || (this._alc = { c: new THREE.Color(), sky: new THREE.Color(), bounce: new THREE.Color(), sun: new THREE.Color(), fog: new THREE.Color(), ground: new THREE.Color(), d: new THREE.Vector3() }), F = ['sky', 'bounce', 'sun', 'fog', 'ground'], hi = 0, si = 0, sum = 0;
    if (al <= 0) return 0;
    for (i = 0; i < 5; i++) C[F[i]].setRGB(0, 0, 0);
    for (b in A) {
      if (!(w[b] > 0)) continue;
      sum += w[b];
      for (var n = 0; n < 2; n++) {
        var K = A[b][n], q = w[b] * (n ? dark : 1 - dark);
        if (!K.on) { K.on = 1; for (i = 0; i < 5; i++) K[F[i]] = new THREE.Color(K[F[i]]); }
        hi += K.hemi * q; si += K.sunI * q;
        for (i = 0; i < 5; i++) { C[F[i]].r += K[F[i]].r * q; C[F[i]].g += K[F[i]].g * q; C[F[i]].b += K[F[i]].b * q; }
      }
    }
    if (sum <= 0) return 0;
    V.hemi.color.lerp(C.sky, k); V.hemi.groundColor.lerp(C.bounce, k); V.sun.color.lerp(C.sun, k); V._fog.lerp(C.fog, k); V.ground.material.color.lerp(C.ground, k);
    V.hemi.intensity = U.lerp(V.hemi.intensity, hi, k); V.sun.intensity = U.lerp(V.sun.intensity, si, k);
    V.sunDir.lerp(C.d.set(-0.98, 0.62, 0.3).normalize(), 0.75 * k * (1 - dark)).normalize();
    V.scene.fog.color.copy(V._fog); V.renderer.setClearColor(V._fog, 1);
    return 0.42 * k;
  };
  X.alHide = function () { if (this.alDisc) this.alDisc.visible = this.alBeam.visible = this.alLeafP.visible = false; };
  X.alNear = function (V) {
    this.alHide();
    var U1 = this.BU, al = window.Game && Game.running && !Game.fit ? Forest.al : 0, t = Game.time || 0;
    U1.uAl.value = al;
    U1.uAlR.value.set(al * al * (3 - 2 * al), 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 3.1), 2));
    U1.uBioH.value = Math.max(V.dark || 0, 0.7 * al);
  };
  X.alLamp = function (C) {
    if (Forest.al <= 0) return C;
    var k = this.BU.uAlR.value, o = this._all || (this._all = C.map(function () { return new THREE.Color(); }));
    for (var i = 0; i < C.length; i++) { o[i].copy(C[i]).multiplyScalar(1 - k.x); o[i].r += 1.0 * k.x * k.y; o[i].g += 0.05 * k.x * k.y; o[i].b += 0.03 * k.x * k.y; }
    return o;
  };

  X.alBatches = function (V) {
    var pre = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, U1 = this.alX, self = this;
    var quads = function () {
      var g = new THREE.BufferGeometry(), P = [], i, Q = [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1];
      for (i = 0; i < 3; i++) for (var j = 0; j < 6; j++) P.push(Q[j * 2], Q[j * 2 + 1], i);
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      return g;
    };
    var mk = function (g, vs, fs, order, un, pts) {
      var m = new THREE.ShaderMaterial(Object.assign({ uniforms: un, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide }, pre)), o = pts ? new THREE.Points(g, m) : new THREE.Mesh(g, m);
      o.frustumCulled = false; o.renderOrder = order; o.visible = false; V.scene.add(o);
      return o;
    };
    this.alDisc = mk(quads(), 'uniform vec4 uAlL[3];\nvarying vec2 vP;\nvarying float vI;\nvoid main() { int i = int(position.z + 0.5); vec4 L = uAlL[i]; vP = position.xy * 1.3; vI = position.z; gl_Position = L.w > 0.0 ? projectionMatrix * modelViewMatrix * vec4(L.x + vP.x * L.z, 1.62, L.y + vP.y * L.z, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }',
      this.ALG + [
        'uniform vec4 uAlV[3];\nuniform float uN;\nvarying vec2 vP;\nvarying float vI;',
        'void main() {',
        ' int i = int(vI + 0.5); vec4 L = uAlL[i], D = uAlD[i], M = uAlV[i];',
        ' float d = length(vP), e = alEdge(L.xy + vP * L.z, i), sh = smoothstep(-5.0, 7.0, e), px = fwidth(d), on = min(1.0, L.w), hot = D.w;',
        ' vec3 col = vec3(0.0); float a = 0.0;',
        ' if (d < 1.0) {',
        '  float in1 = 1.0 - smoothstep(1.0 - px * 2.0, 1.0, d), c = 1.0 - d;',
        '  col += mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.5, 0.34), hot * 0.5) * (0.1 + 0.36 * c * c + 0.05 * uN) * M.z * sh * in1;',
        '  float la = (1.0 - smoothstep(px * 0.7, px * 2.0, abs(e) / L.z)) * 0.4 * in1; col += vec3(1.0, 0.95, 0.85) * la * (1.0 - a); a += la * (1.0 - a);',
        ' }',
        ' float rw = 1.25 + 0.35 * hot, r1 = 1.0 - smoothstep(rw * px, (rw + 1.2) * px, abs(d - 0.985)); r1 *= 0.12 + 0.88 * sh;',
        ' vec3 rc = mix(vec3(1.0), vec3(1.0, 0.16, 0.16), hot);',
        ' float an = fract(atan(vP.x, -vP.y) / 6.28318 + 1.0), f = step(an, D.z) * step(0.004, D.z);',
        ' float r2 = f * (1.0 - smoothstep(0.042, 0.042 + px * 1.4, abs(d - 0.985)));',
        ' if (d < 1.0) { float fi = f * 0.16; col = mix(col, vec3(1.0, 0.1, 0.12), fi); a = mix(a, 1.0, fi); }',
        ' vec2 u = M.xy; float sp = length(u);',
        ' if (sp > 0.05 && d > 1.0) { u /= sp; float al2 = dot(vP, u), ac = abs(dot(vP, vec2(-u.y, u.x)));',
        '  for (int k = 0; k < 2; k++) { float q = al2 - 1.085 - 0.085 * float(k) + ac * 0.55, cv = (1.0 - smoothstep(0.014, 0.014 + px * 1.3, abs(q))) * (1.0 - smoothstep(0.13, 0.13 + px, ac)) * smoothstep(0.05, 0.35, sp) * (0.95 - 0.35 * float(k)); col = mix(col, rc, cv); a = mix(a, 1.0, cv); } }',
        ' col = mix(col, rc, r1 * 0.95); a = mix(a, 1.0, r1 * 0.95);',
        ' col = mix(col, vec3(1.0, 0.13, 0.17), r2); a = mix(a, 1.0, r2);',
        ' if (a <= 0.002 && col.r <= 0.002) discard;',
        ' gl_FragColor = vec4(col, a) * on;',
        '}'].join('\n'), 2.5, U1);
    this.alBeam = mk(quads(), ['uniform vec4 uAlL[3];', 'uniform vec4 uAlD[3];', 'varying vec3 vB;', 'varying float vH;',
      'void main() { int i = int(position.z + 0.5); vec4 L = uAlL[i], D = uAlD[i]; float t = position.y * 0.5 + 0.5; vB = vec3(position.x, t, L.w); vH = D.w;',
      ' vec3 b = vec3(L.x, 2.0, L.y), dr = normalize(vec3(D.x * 0.5, 0.86, D.y * 0.5)), sd = normalize(cross(dr, cameraPosition - b));',
      ' gl_Position = L.w > 0.0 ? projectionMatrix * viewMatrix * vec4(b + dr * t * 760.0 + sd * position.x * L.z * mix(0.97, 0.3, t), 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }'].join('\n'),
      ['uniform float uN;', 'varying vec3 vB;', 'varying float vH;',
        'void main() { float s = 1.0 - vB.x * vB.x; float a = s * sqrt(s) * smoothstep(0.0, 0.12, vB.y) * (1.0 - smoothstep(0.2, 1.0, vB.y)) * vB.z * mix(0.24, 0.32, uN);',
        ' gl_FragColor = vec4(mix(vec3(1.0, 0.88, 0.62), vec3(1.0, 0.4, 0.3), vH * 0.7) * a, 0.0); }'].join('\n'), 6, U1);
    var N = 1200, r = World.rng(17, 5), P = new Float32Array(N * 3), R = new Float32Array(N), g = new THREE.BufferGeometry(), i;
    for (i = 0; i < N * 3; i++) P[i] = r();
    for (i = 0; i < N; i++) R[i] = r();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 1));
    this.alLeafP = mk(g, ['uniform vec4 uAlL[3];', 'uniform float uT;', 'uniform float uJ;', 'uniform float uOn;', 'uniform float uPx;', 'uniform float uN;', 'uniform vec3 uC;', 'uniform vec4 uK;', 'attribute float aR;', 'varying vec4 vC;', 'varying vec3 vR;',
      'void main() {',
      ' float b = fract(aR * 17.31), c = fract(aR * 5.77), dust = uK.y;',
      ' vec3 box = vec3(2000.0, 430.0, 1700.0), o = uC - box * 0.5; o.y = 0.0;',
      ' float ph = uT * (1.1 + 0.9 * aR) + aR * 40.0;',
      ' vec3 d = vec3(sin(ph) * 26.0 + uT * mix(34.0, 210.0, dust), -uT * (34.0 + 30.0 * b) * mix(1.0, 0.35, dust), cos(ph * 0.8) * 20.0 + uT * 9.0);',
      ' vec3 w = mod(position * box + d - o, box) + o;',
      ' w.y += uJ * (6.0 + 16.0 * b) * sin(uJ * 9.0 + aR * 6.0);',
      ' vec4 mv = modelViewMatrix * vec4(w, 1.0);',
      ' gl_PointSize = uPx * mix(9.0 + 11.0 * b * b, 5.0 + 6.0 * b, dust) * (1100.0 / max(1.0, -mv.z));',
      ' vR = vec3(ph * 0.55 + aR * 90.0, cos(ph * 1.6), dust);',
      ' vec3 l = c < 0.3 ? vec3(0.72, 0.09, 0.09) : (c < 0.62 ? vec3(0.93, 0.27, 0.1) : (c < 0.86 ? vec3(1.0, 0.52, 0.14) : vec3(1.0, 0.78, 0.3)));',
      ' l = mix(l, c < 0.5 ? vec3(0.78, 0.08, 0.3) : vec3(0.95, 0.24, 0.42), uK.x * 0.85); l = mix(l, vec3(0.9, 0.56, 0.32), dust * 0.8); l = mix(l, c < 0.6 ? vec3(0.8, 0.07, 0.09) : vec3(0.95, 0.24, 0.14), uK.w);',
      ' float lt = 0.0; for (int i = 0; i < 3; i++) if (uAlL[i].w > 0.0) lt = max(lt, uAlL[i].w * (1.0 - smoothstep(0.6, 1.1, distance(w.xz, uAlL[i].xy) / uAlL[i].z)));',
      ' l *= mix(1.0, 0.62, uN) * (0.86 + 0.24 * vR.y) + 0.55 * lt;',
      ' vC = vec4(l + 0.25 * lt, uOn * smoothstep(0.0, 24.0, w.y) * smoothstep(430.0, 330.0, w.y) * mix(1.0, 0.5, dust));',
      ' gl_Position = projectionMatrix * mv; }'].join('\n'),
      ['varying vec4 vC;', 'varying vec3 vR;',
        'void main() { vec2 q = gl_PointCoord - 0.5; float c = cos(vR.x), s = sin(vR.x); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y); q.x /= 0.32 + 0.68 * abs(vR.y);',
        ' float w = 0.27 * (1.0 - 5.2 * q.y * q.y) + 0.035 * sin(abs(q.y) * 46.0) * (1.0 - vR.z), a = vC.a * smoothstep(0.0, 0.06, w - abs(q.x)) * step(abs(q.y), 0.46);',
        ' if (a <= 0.01) discard;',
        ' vec3 l = vC.rgb * (1.0 - 0.28 * smoothstep(0.045, 0.0, abs(q.x)) * (1.0 - vR.z));',
        ' gl_FragColor = vec4(l * a, a); }'].join('\n'), 8,
      { uAlL: U1.uAlL, uN: U1.uN, uT: { value: 0 }, uJ: { value: 0 }, uOn: { value: 0 }, uPx: { value: 1 }, uC: { value: new THREE.Vector3() }, uK: { value: new THREE.Vector4() } }, true);
    this.alWarm = 3;
  };

  X.alSync = function (V, cx, cy) {
    var run = Game.running && !Game.fit, S = run ? Forest.alS : null, al = run ? Forest.al : 0, B = this.BU, X1 = this.alX, i, j, any = 0, D = this.alDisc, lv = Quality.level();
    if (!D) return;
    for (i = 0; i < 3; i++) {
      var L = S && S.L[i], on = L ? L.on : 0, u = B.uAlL.value[i], d = B.uAlD.value[i], m = X1.uAlV.value[i];
      if (!(on > 0)) { u.w = 0; continue; }
      any = 1;
      if (L.st === 3 || L.st === 2) on *= 0.55 + 0.45 * Math.sin(Game.time * 55 + i);
      var h = L.see ? 1 : Math.min(1, L.f * 3); L.hot += (h - L.hot) * 0.2;
      u.set(L.x, L.y, L.r, on * (1 + 0.25 * (V.dark || 0))); d.set(L.sx, L.sy, L.f, L.hot); m.set(L.vx / L.r, L.vy / L.r, 1 - (0.62 * this.wC.winter + 0.4 * this.wC.summer) * (1 - 0.4 * (V.dark || 0)), 0);
      for (j = 0; j < 4; j++) { var T = L.T[j], q = B.uAlT.value[i * 4 + j]; if (T) q.set(T.x, T.y, T.r, T.l); else q.set(0, 0, 0, 0); }
    }
    X1.uN.value = V.dark || 0;
    var warm = this.alWarm > 0 && this.alWarm--;
    if (warm && this.hyb) this.hyb.dome.put(0, -9000, 0, 0, 1, 1, 1);
    D.visible = this.alBeam.visible = !!any || !!warm;
    var P = this.alLeafP, U2 = P.material.uniforms, n = Math.round((lv >= 2 ? 1200 : (lv >= 1 ? 650 : 240)) * (Save.data.set.low ? 0.4 : 1) * U.clamp(al * 1.15, 0, 1) * (1 - 0.45 * this.wC.winter));
    P.visible = n > 0 || !!warm;
    if (P.visible) {
      P.geometry.setDrawRange(0, Math.max(1, n));
      U2.uT.value = S ? S.lt % 5000 : 0; U2.uJ.value = S ? S.jolt : 0; U2.uOn.value = Math.min(1, al * 4) * 0.95;
      U2.uC.value.set(V.camera.position.x - V.off.x, 0, V.camera.position.z - V.off.z);
      U2.uPx.value = V.renderer.getPixelRatio() * Math.min(1.4, Math.max(0.6, V.h / 900 || 1));
      U2.uK.value.set(this.wC.spring, this.wC.summer, this.wC.autumn, this.wC.winter);
    }
    if (al > 0 || this.alWas) {
      var c = this._alw || (this._alw = new THREE.Color());
      c.set(0xfff4c0).lerp(this._als || (this._als = new THREE.Color('#ff8a3c')), al); for (i = 0; i < this.shafts.length; i++) this.shafts[i].material.color.copy(c);
      this.alWas = al > 0;
    }
  };
})();

(function () {
  var W = {
    ru: { alertName: 'ТРЕВОГА', alertSoon: 'ТРЕВОГА через {t}', alertLeft: 'ТРЕВОГА, держись {t}', alertHint: 'Уходи из света. Под деревом не видно', alertHid: 'не видят' },
    en: { alertName: 'ALERT', alertSoon: 'ALERT in {t}', alertLeft: 'ALERT, hold on {t}', alertHint: 'Get out of the light. Trees hide you', alertHid: 'unseen' },
    tr: { alertName: 'ALARM', alertSoon: 'ALARM {t} sonra', alertLeft: 'ALARM, dayan {t}', alertHint: 'Işıktan çık. Ağaç altında görünmezsin', alertHid: 'görmüyorlar' },
    de: { alertName: 'ALARM', alertSoon: 'ALARM in {t}', alertLeft: 'ALARM, halte durch {t}', alertHint: 'Raus aus dem Licht. Bäume verbergen dich', alertHid: 'ungesehen' },
    es: { alertName: 'ALERTA', alertSoon: 'ALERTA en {t}', alertLeft: 'ALERTA, aguanta {t}', alertHint: 'Sal de la luz. Bajo un árbol no te ven', alertHid: 'no te ven' },
    pt: { alertName: 'ALERTA', alertSoon: 'ALERTA em {t}', alertLeft: 'ALERTA, aguente {t}', alertHint: 'Saia da luz. Sob a árvore não te veem', alertHid: 'não te veem' }
  };
  for (var l in W) { if (!I18N[l]) continue; for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k]; }
})();
