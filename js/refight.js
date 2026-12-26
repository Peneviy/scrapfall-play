var Refight = {
  log: [],
  last: null,
  want: null,
  deep: 0,

  begin: function () {
    var S = this.want;
    Game.refight = !!S; this.log = [];
    if (S) { Maps.run = S.map; Nakal.run = S.nk; } else this.last = null;
  },
  snap: function () {
    var p = Game.player;
    if (Game.refight || Game.fit || !p) return;
    if (!PF.profile) return;
    this.last = { map: Maps.cur(), nk: Nakal.run, time: Game.time, grow: Finale.growT(), log: this.log.slice(), level: p.level, xp: p.xp,
      kills: Game.kills, bk: Game.bossKills, bi: Game.bossIndex, st: Game.stageN, pace: Bosses.pace, eL: Bosses.eL, eAtB: Bosses.eAtB };
  },
  apply: function () {
    var S = this.want, p = Game.player, i;
    this.want = null;
    if (!S) return;
    this.deep++;
    for (i = 0; i < S.log.length; i++) S.log[i][0].take(p, S.log[i][1]);
    this.deep--;
    p.level = S.level; p.xpNeed = Player.need(p); p.xp = Math.min(S.xp, p.xpNeed * 0.9);
    p.hp = p.st.maxHp; p.sh = Player.shCap(p);
    Game.pendingLevels = 0; Game.pendingEvo = 0;
    Game.time = Game.stageT0 = S.time; Game.kills = S.kills; Game.bossKills = S.bk; Game.bossIndex = S.bi; Game.stageN = S.st;
    Bosses.pace = S.pace; Bosses.eL = S.eL; Bosses.eAtB = S.eAtB;
    Finale.frozenAt = S.grow;
    Game.enemies.length = 0; Enemies.clear();
    Finale.spawnFinal();
  },
  go: function () {
    if (!this.last) return;
    this.want = this.last;
    UI.again();
  }
};
[Player, Evo, Trophy, Perk].forEach(function (O) {
  var take = O.take;
  O.take = function (p, c) {
    if (p === Game.player && !Game.fit && !Refight.deep) Refight.log.push([O, c]);
    Refight.deep++;
    try { return take.call(O, p, c); } finally { Refight.deep--; }
  };
});
