var Burst = {
  on: /[?&]burst=1(&|$)/.test(location.search),
  N: { cap: 0.2, rate: 0.12, win: 1, tick: 0.1 },

  of: function (p) { return p.bl || (p.bl = { pool: 0, t: 0, hits: [] }); },
  spent: function (b, t) {
    var s = 0, H = b.hits;
    while (H.length && H[0][0] <= t - this.N.win) H.shift();
    for (var i = 0; i < H.length; i++) s += H[i][1];
    return s;
  },

  hurt: function (hurt0, p, dmg, dot) {
    if (dot || !(dmg > 0) || !p.alive || Game.fit) { hurt0.call(Player, p, dmg, dot); return; }
    var b = this.of(p), t = Game.time, h0 = p.hp, sh = Math.max(0, p.sh || 0);
    var k = Game.easeK() * (World.forest ? Forest.coverK(p) : 1) * (1 - p.st.armor);
    var loss = dmg * k - sh, can = Math.max(0.5, this.N.cap * p.st.maxHp - this.spent(b, t)), over = loss - can;
    hurt0.call(Player, p, over > 0 ? (can + sh) / k : dmg);
    if (p.hp >= h0) return;
    b.hits.push([t, h0 - p.hp]);
    if (over > 0) b.pool += over;
  },

  step: function (p, dt) {
    var b = p.bl;
    if (!b || !(b.pool > 0) || p.dashT > 0 || (b.t -= dt) > 0) return;
    b.t = this.N.tick;
    var n = Math.min(b.pool, this.N.rate * p.st.maxHp * this.N.tick);
    b.pool -= n;
    if (b.pool < 0.01) b.pool = 0;
    Player.hurt(p, n / (Game.easeK() * (World.forest ? Forest.coverK(p) : 1) * (1 - p.st.armor)), true);
  },

  bar: function (p) {
    var f = UI.el('hpFill'), e = this.el, w = p && p.bl && p.hp > 0 ? Math.min(1, p.bl.pool / p.hp) : 0;
    if (!e) {
      e = this.el = document.createElement('b');
      e.style.cssText = 'position:absolute;right:0;top:0;bottom:0;background:#ffe2a0;opacity:.85';
      f.style.position = 'relative'; f.appendChild(e);
    }
    e.style.width = (w * 100).toFixed(1) + '%';
  },

  init: function () {
    if (!this.on) return;
    var hurt0 = Player.hurt, upd0 = Player.update, hud0 = UI.updateHud;
    Player.hurt = function (p, dmg, dot) { Burst.hurt(hurt0, p, dmg, dot); };
    Player.update = function (p, dt) { upd0.call(this, p, dt); if (p.alive) Burst.step(p, dt); };
    UI.updateHud = function () { hud0.apply(this, arguments); Burst.bar(Game.player); };
  }
};
Burst.init();
