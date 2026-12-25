Forest.more = {};
Forest.moreL = [];
Forest.reg = function (id, o) {
  var k, M = CFG.maps.list, i;
  o.id = id;
  this.more[id] = o; this.moreL.push(o);
  if (o.K) this.K[id] = o.K;
  if (o.foes) for (k in o.foes) { o.foes[k].mo = id; this.foes[k] = o.foes[k]; }
  o.def.id = id; o.def.map = 'forest'; o.def.mo = id;
  this.bossDefs.push(o.def);
  for (i = 0; i < M.length; i++) if (M[i].id === 'forest') M[i].sp.bosses[o.slot] = id;
  CFG.boss.floor.nom[id] = o.floor;
};
Forest.moTrophies = function () {
  this.moreL.forEach(function (o) {
    var t = o.tr, k;
    if (!t) return;
    var d = { id: 'tr_' + o.id, boss: o.id, ic: t.ic };
    I18N.langs.forEach(function (l) { if (t[l]) d[l] = t[l]; });
    Trophy.list.push(d);
    for (k in t.N) Trophy.N[k] = t.N[k];
    if (t.st) Trophy.ST[o.id] = t.st;
  });
};
Forest.moTrStep = function (p, s, dt, k) {
  for (var i = 0; i < this.moreL.length; i++) { var o = this.moreL[i]; if (o.tr && o.tr.step && p.tr[o.id]) o.tr.step(p, s, dt, Trophy.N, k); }
};
Forest.moClean = function () { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].clean) this.moreL[i].clean(); };
Forest.moTick = function (dt) { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].tick) this.moreL[i].tick(dt); };
Forest.moLair = function (pos, p, bd) { var o = bd && this.more[bd.id]; return o && o.lair ? o.lair(pos, p) : null; };
Forest.moHit = function (e, amount, x, y) { this.kGold = false; var o = this.more[e.def.mo || e.bd.mo]; return o && o.hit ? o.hit(e, amount, x, y) : amount; };
Forest.moSolid = function () { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].solid && this.moreL[i].solid()) return true; return false; };
Forest.moNear = function (N) { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].near) this.moreL[i].near(N); };
Forest.moDraw = function (ctx) { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].draw) this.moreL[i].draw(ctx); };
Forest.moDrawE = function (ctx, e, st) { var o = this.more[e.bd.id]; if (!o || !o.drawE) return false; o.drawE(ctx, e, st); return true; };
Forest.moMain = function (V, bd) { var o = this.more[bd.id]; return o && o.main ? o.main(V, bd) : null; };
Forest.moSync = function (V) { for (var i = 0; i < this.moreL.length; i++) if (this.moreL[i].sync) this.moreL[i].sync(V); };

Forest.moClear = function (x, y, R, far) {
  var b = World.block, V = window.View3D, M = R + 60, p = Game.player, n = 0;
  for (var cx = Math.floor((x - M) / b); cx <= Math.floor((x + M) / b); cx++) for (var cy = Math.floor((y - M) / b); cy <= Math.floor((y + M) / b); cy++) {
    var c = World.chunk(cx, cy), hit = false;
    for (var j = c.walls.length - 1; j >= 0; j--) {
      var w = c.walls[j], mx = w.x + w.w / 2, my = w.y + w.h / 2, rr = w.rw ? w.rw.m : Math.max(w.w, w.h) / 2;
      if (U.dist(mx, my, x, y) > R + rr) continue;
      if (w.kind !== 'trunk' && !(w.low && !w.bs && !w.fell)) continue;
      if (far && U.dist2(mx, my, p.x, p.y) < far * far) { n++; continue; }
      if (w.kind === 'trunk') this.felled[Math.round(w.tx) + ':' + Math.round(w.ty)] = 2;
      else this.broken[Math.round(w.x) + ':' + Math.round(w.y)] = 1;
      c.walls.splice(j, 1);
      var ni = World.near.indexOf(w);
      if (ni >= 0) World.near.splice(ni, 1);
      if (!far) FX.burst(mx, my, 8, '#8a7552', 200, 0.5, 4);
      hit = true;
    }
    if (hit && V && V.decoCache) { delete V.decoCache[cx + ':' + cy]; V.decoKey = null; }
  }
  return n;
};
