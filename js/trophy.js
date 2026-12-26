var Trophy = {
  max: 4,
  col: '#d77bff',
  list: [
    { id: 'tr_crusher', boss: 'crusher', ic: '✹',
      ru: { n: 'ЗАЛП', d: 'От машины во все стороны расходится кольцо её пуль' },
      en: { n: 'SALVO', d: 'A ring of the car\'s bullets spreads in all directions' } },
    { id: 'tr_driller', boss: 'driller', ic: '➤',
      ru: { n: 'БУР', d: 'Бур на носу ранит врагов, в которых упёрлась машина. Удары в бур её не ранят' },
      en: { n: 'DRILL', d: 'A drill on the nose damages enemies the car pushes into. Hits on the drill do not hurt the car' } },
    { id: 'tr_sapper', boss: 'sapper', ic: '⊛',
      ru: { n: 'МИНЁР', d: 'Машина оставляет за кормой мину. Враг подъехал - мина взрывается и ранит всех вокруг' },
      en: { n: 'MINER', d: 'The car drops a mine behind. When an enemy comes close, it explodes and damages everyone around' } },
    { id: 'tr_weaver', boss: 'weaver', ic: '⋈',
      ru: { n: 'ОПОРЫ', d: 'По бокам машины встают две опоры, нить между ними ранит врагов' },
      en: { n: 'PYLONS', d: 'Two pylons rise at the car\'s sides, the thread between them damages enemies' } },
    { id: 'tr_frostmaw', boss: 'frostmaw', ic: '✻',
      ru: { n: 'СТУЖА', d: 'От машины идёт волна холода: ранит и замораживает врагов вокруг, крупных только замедляет' },
      en: { n: 'CHILL', d: 'A wave of cold spreads from the car: it damages and freezes enemies around, big ones are only slowed' } },
    { id: 'tr_lancer', boss: 'lancer', ic: '↟',
      ru: { n: 'КОПЬЁ', d: 'Копьё летит в самого крепкого врага, ранит всех на пути и встаёт стеной, она не пускает врагов' },
      en: { n: 'SPEAR', d: 'A spear flies at the toughest enemy, damages everyone in its path and stands as a wall that blocks enemies' } },
    { id: 'tr_warden', boss: 'warden', ic: '⊹',
      ru: { n: 'ЛУЧ', d: 'Вокруг машины медленно крутится луч и ранит врагов' },
      en: { n: 'BEAM', d: 'A beam slowly sweeps around the car and damages enemies' } },
    { id: 'tr_hive', boss: 'hive', ic: '⁂',
      ru: { n: 'РОЙ', d: 'Дроны-осы летают за машиной и жалят ближайших врагов' },
      en: { n: 'SWARM', d: 'Wasp drones follow the car and sting the nearest enemies' } },
    { id: 'tr_titan', boss: 'titan', ic: '◉',
      ru: { n: 'УДАР', d: 'Каждый 3-й рывок кончается ударной волной, она ранит и отбрасывает врагов вокруг' },
      en: { n: 'SLAM', d: 'Every 3rd dash ends with a shockwave that damages and knocks back enemies around' } },
    { id: 'tr_phantom', boss: 'phantom', ic: '◐',
      ru: { n: 'ТЕНЬ', d: 'Рывок длиннее. В конце машина выпускает веер пуль и на миг становится неуязвимой' },
      en: { n: 'SHADOW', d: 'The dash is longer. At its end the car fires a fan of bullets and is invulnerable for a moment' } },
    { id: 'tr_crane', boss: 'crane', ic: '▣',
      ru: { n: 'ГРУЗ', d: 'На самого крепкого врага рядом падает контейнер, ранит и отбрасывает всех вокруг' },
      en: { n: 'CARGO', d: 'A container drops on the toughest enemy nearby, damages and knocks back everyone around' } },
    { id: 'tr_beacon', boss: 'beacon', ic: '✦',
      ru: { n: 'СТОРОЖ', d: 'Рядом с машиной встаёт столб-прожектор и крутит цепи, они ранят врагов вокруг' },
      en: { n: 'WATCHMAN', d: 'A searchlight post rises by the car and spins chains that damage enemies around' } },
    { id: 'tr_flagship', boss: 'flagship', ic: '✷',
      ru: { n: 'КАНОНАДА', d: 'Машина бьёт ядрами по случайным врагам рядом, ядро взрывается и ранит всех вокруг' },
      en: { n: 'CANNONADE', d: 'The car fires cannonballs at random enemies nearby, each explodes and damages everyone around' } },
    { id: 'tr_leviathan', boss: 'leviathan', ic: '⇑',
      ru: { n: 'ПУЧИНА', d: 'Под гущей врагов бьёт столб воды: ранит всех, мелочь глушит, крупных замедляет' },
      en: { n: 'ABYSS', d: 'A column of water erupts under the thick of enemies: damages everyone, stuns small ones, slows big ones' } },
    { id: 'tr_murena', boss: 'murena', ic: '§',
      ru: { n: 'УГОРЬ', d: 'Железный угорь плывёт рядом с машиной, бросается на ближайшего врага и кусает всех на пути' },
      en: { n: 'EEL', d: 'An iron eel swims by the car, lunges at the nearest enemy and bites everyone on its way' } },
    { id: 'tr_cachalot', boss: 'cachalot', ic: '◎',
      ru: { n: 'СОНАР', d: 'От машины расходится волна сонара и метит врагов. Меченый враг получает больше урона' },
      en: { n: 'SONAR', d: 'A sonar wave spreads from the car and marks enemies. A marked enemy takes more damage' } },
    { id: 'tr_hermit', boss: 'hermit', ic: '◈',
      ru: { n: 'ПАНЦИРЬ', d: 'Панцирь берёт на себя один удар по машине и разлетается осколками, они ранят врагов рядом. Потом нарастает снова' },
      en: { n: 'SHELL', d: 'A shell takes one hit for the car and bursts into shards that damage enemies nearby. Then it grows back' } },
    { id: 'tr_squall', boss: 'squall', ic: '⇶',
      ru: { n: 'ПОПУТНЫЙ', d: 'Пока машина на воде, её пули летят дальше и быстрее' },
      en: { n: 'TAILWIND', d: 'While the car is on water, its bullets fly farther and faster' } },
    { id: 'tr_tanker', boss: 'tanker', ic: '♨',
      ru: { n: 'ФАКЕЛ', d: 'Машина оставляет горючий след. Её взрывы поджигают его, огонь бежит по следу и жжёт врагов' },
      en: { n: 'FLARE', d: 'The car leaves a trail of fuel. Its explosions ignite it, the fire runs along the trail and burns enemies' } },
    { id: 'tr_stormer', boss: 'stormer', ic: '⚡',
      ru: { n: 'ГРОМООТВОД', d: 'Машина постояла секунду на месте - она заряжена и бьёт разрядом всех врагов вокруг, пока не тронется' },
      en: { n: 'LIGHTNING ROD', d: 'After a second of standing still the car charges up and zaps all enemies around until it moves' } },
    { id: 'tr_kraken', boss: 'kraken', ic: '∿',
      ru: { n: 'ЩУПАЛЬЦЕ', d: 'Рядом с машиной встаёт щупальце и хлещет врагов вокруг: ранит и отбрасывает' },
      en: { n: 'TENTACLE', d: 'A tentacle rises by the car and lashes enemies around: damages and knocks them back' } },
    { id: 'tr_queen', boss: 'queen', ic: '⛆',
      ru: { n: 'ЛОМОПАД', d: 'На самую густую толпу рядом сыплются куски лома, каждый ранит и отбрасывает всех под ним' },
      en: { n: 'SCRAPFALL', d: 'Chunks of scrap rain on the thickest crowd nearby, each damages and knocks back everyone under it' } },
    { id: 'tr_barricade', boss: 'barricade', ic: '⊟',
      ru: { n: 'ШЛАГБАУМ', d: 'На самую густую толпу рядом падает ствол, ранит и отбрасывает всех на полосе' },
      en: { n: 'CHECKPOINT', d: 'A tree trunk falls on the thickest crowd nearby, damages and knocks back everyone in the strip' } },
    { id: 'tr_altitude', boss: 'altitude', ic: 'ψ',
      ru: { n: 'ТРИАДА', d: 'Каждый 6-й выстрел второй пушки бросает перья в разных врагов, сначала в летящих' },
      en: { n: 'TRIAD', d: 'Every 6th shot of the second gun throws feathers at different enemies, flyers first' } },
    { id: 'tr_sluice', boss: 'sluice', ic: '≈',
      ru: { n: 'НАТИСК', d: 'Рывок пускает волну: она бьёт всех врагов на пути, и они вязнут' },
      en: { n: 'SURGE', d: 'The dash sends out a wave that hits all enemies in its path and slows them' } },
    { id: 'tr_convoy', boss: 'convoy', ic: '⊞',
      ru: { n: 'ЭШЕЛОН', d: 'За машиной едет вагон и пускает дорожку ракет по самой густой толпе: ракеты ранят и отбрасывают врагов' },
      en: { n: 'ECHELON', d: 'A wagon follows the car and fires a track of rockets at the thickest crowd: they damage and knock back enemies' } },
    { id: 'tr_teleport', boss: 'teleport', ic: '∞',
      ru: { n: 'ПАРАДОКС', d: 'Рывок ставит ворота: они тянут врагов, ранят и уносят подальше. Два рывка - пара: вошёл в одни, вышел из других, и ты тоже' },
      en: { n: 'PARADOX', d: 'The dash leaves a gate that pulls enemies in, hurts them and throws them far away. Two dashes make a pair: in through one, out of the other, and you can use it too' } },
    { id: 'tr_hybrid', boss: 'hybrid', ic: '♣',
      ru: { n: 'ПРИМАНКА', d: 'Рядом с толпой вырастает дерево с маячком: враги бьют его, а не машину' },
      en: { n: 'DECOY', d: 'A tree with a beacon grows next to a crowd: enemies attack it instead of the car' } }
  ],

  N: {
    decoy: { cd: 20, first: 6, life: 5, range: 480, near: 170, min: 3, off: 70, pull: 440, r: 26 },
    salvo: { cd: 8, n: 12, pow: 1 },
    drill: { dmg: 70, tick: 0.2, len: 40, w: 17, knock: 10, boss: 0.5 },
    mine: { cd: 4, arm: 0.5, life: 8, trig: 46, r: 105, dmg: 80, cap: 6 },
    post: { cd: 15, life: 10, off: 150, tick: 0.25, dmg: 22, w: 12 },
    chill: { cd: 7, r: 340, t: 0.6, frz: 1, dmg: 18 },
    spear: { cd: 6, range: 620, sp: 1100, dmg: 110, wall: 5, len: 150, cap: 3 },
    beam: { len: 230, spin: 1.1, tick: 0.15, dmg: 12, w: 12 },
    drone: { n: 6, range: 340, sp: 560, cd: 0.55, dmg: 10, orbit: 46 },
    slam: { every: 3, r: 230, dmg: 100, knock: 60 },
    shade: { dash: 1.35, n: 11, fan: 0.9, pow: 0.9, inv: 0.6 },
    cargo: { cd: 7, range: 560, tell: 0.7, r: 85, dmg: 120, knock: 40 },
    watch: { cd: 12, life: 8, off: 90, r: 120, spin: 5, tick: 0.25, dmg: 26, cap: 2 },
    cannon: { cd: 7, n: 6, gap: 0.14, range: 560, sp: 820, r: 50, dmg: 32 },
    abyss: { cd: 8, range: 520, r: 110, tell: 0.6, dmg: 70, frz: 1.2, up: 0.7 },
    eel: { cd: 1.3, range: 340, over: 70, sp: 950, back: 560, swim: 420, w: 14, dmg: 55, orbit: 70, segs: 7, gap: 10 },
    sonar: { cd: 6, r: 750, t: 1.8, k: 1.3, sp: 650, n: 2, gap: 0.4, a2: 0.55 },
    shell: { cd: 20, r: 140, dmg: 60 },
    tail: { k: 1.25 },
    torch: { every: 0.12, step: 18, r: 22, life: 2, burn: 1.5, dmg: 16, max: 20 },
    rod: { still: 1, cd: 3, r: 150, dmg: 80, v: 30 },
    tent: { cd: 10, life: 5, off: 80, len: 240, w: 46, rise: 0.4, tell: 0.35, gap: 0.5, dmg: 90, boss: 0.6, knock: 24, first: 3 },
    rain: { cd: 9, first: 2.5, n: 5, range: 430, cand: 22, tell: 0.7, step: 0.12, r: 85, dmg: 85, knock: 24, lie: 0.7 },
    bar: { cd: 9, first: 3, range: 480, cand: 18, len: 420, w: 70, tell: 0.7, dmg: 150, boss: 0.6, knock: 30, lie: 1.4 },
    triad: { every: 6, n: 3, range: 420, dmg: 14 },
    surge: { sp: 520, len: 460, half: 70, band: 40, dmg: 115, boss: 0.6, slow: 2.5 },
    echelon: { cd: 6, first: 3, n: 4, step: 85, range: 480, cand: 18, gap: 0.2, tell: 0.75, r: 60, dmg: 80, boss: 0.6, knock: 20, lag: 62, wr: 15 },
    paradox: { t: 10, pair: 7, car: 30, r: 44, dmg: 60, boss: 0.6, far: [430, 560], max: 40, pull: 250, v: 230 }
  },

  mines: [], posts: [], spears: [], drones: [], chills: [], drops: [], watch: [], shells: [], pits: [], eels: [], sonars: [], zaps: [], tents: [], scraps: [],
  chillN: 0,
  rainN: 0,
  reset: function () {
    this.mines.length = 0; this.posts.length = 0; this.spears.length = 0;
    this.drones.length = 0; this.chills.length = 0; this.drops.length = 0; this.watch.length = 0;
    this.shells.length = 0; this.pits.length = 0; this.eels.length = 0; this.sonars.length = 0; this.zaps.length = 0; this.tents.length = 0; this.scraps.length = 0;
  },

  byBoss: function (b) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].boss === b) return this.list[i];
    return null;
  },
  of: function (id) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i];
    return null;
  },
  bossName: function (t) { return I18N.name(Bosses.byId(t.boss)); },

  ST: {
    crusher: function (N) { N = N.salvo; return [['n', N.n, 'shots2'], ['cd', N.cd]]; },
    driller: function (N) { N = N.drill; return [['dps', N.dmg / N.tick]]; },
    sapper: function (N) { N = N.mine; return [['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    weaver: function (N) { N = N.post; return [['dps', N.dmg / N.tick], ['t', N.life, 'postT'], ['cd', N.cd]]; },
    frostmaw: function (N) { N = N.chill; return [['dmg', N.dmg], ['hold', N.frz, 'frz'], ['r', N.r], ['cd', N.cd]]; },
    lancer: function (N) { N = N.spear; return [['dmg', N.dmg], ['t', N.wall, 'wallT'], ['cd', N.cd]]; },
    warden: function (N) { N = N.beam; return [['dps', N.dmg / N.tick], ['len', N.len]]; },
    hive: function (N) { N = N.drone; return [['n', N.n, 'wasps'], ['dmg', N.dmg], ['rng', N.range]]; },
    titan: function (N) { N = N.slam; return [['dmg', N.dmg], ['r', N.r]]; },
    phantom: function (N) { N = N.shade; return [['sp', (N.dash - 1) * 100, 'dashL'], ['n', N.n, 'shots2'], ['t', N.inv, 'inv']]; },
    crane: function (N) { N = N.cargo; return [['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    beacon: function (N) { N = N.watch; return [['dps', N.dmg / N.tick], ['r', N.r], ['t', N.life, 'postT'], ['cd', N.cd]]; },
    flagship: function (N) { N = N.cannon; return [['n', N.n, 'balls'], ['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    leviathan: function (N) { N = N.abyss; return [['dmg', N.dmg], ['stun', N.frz], ['r', N.r], ['cd', N.cd]]; },
    murena: function (N) { N = N.eel; return [['dmg', N.dmg], ['rng', N.range], ['cd', N.cd]]; },
    cachalot: function (N) { N = N.sonar; return [['dmgP', (N.k - 1) * 100, 'mark'], ['t', N.t, 'markT'], ['r', N.r], ['cd', N.cd]]; },
    hermit: function (N) { N = N.shell; return [['dmg', N.dmg, 'boomDmg'], ['r', N.r, 'boomR'], ['cd', N.cd]]; },
    squall: function (N) { return [['rngP', (N.tail.k - 1) * 100, 'flyP']]; },
    tanker: function (N) { N = N.torch; return [['dps', Math.round(N.dmg / Bosses.K.tanker.tick)], ['t', N.life, 'trailT']]; },
    stormer: function (N) { N = N.rod; return [['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    kraken: function (N) { N = N.tent; return [['dmg', N.dmg], ['len', N.len], ['t', N.life, 'postT'], ['cd', N.cd]]; },
    queen: function (N) { N = N.rain; return [['n', N.n, 'chunks'], ['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    barricade: function (N) { N = N.bar; return [['dmg', N.dmg], ['len', N.len], ['cd', N.cd]]; },
    altitude: function (N) { N = N.triad; return [['n', N.n, 'feathers'], ['dmg', N.dmg]]; },
    sluice: function (N) { N = N.surge; return [['dmg', N.dmg], ['slow', 40], ['len', N.len]]; },
    convoy: function (N) { N = N.echelon; return [['n', N.n, 'rk'], ['dmg', N.dmg], ['r', N.r], ['cd', N.cd]]; },
    teleport: function (N) { N = N.paradox; return [['dmg', N.dmg], ['t', N.t, 'gateT']]; },
    hybrid: function (N) { N = N.decoy; return [['t', N.life, 'treeT'], ['r', N.pull, 'lure'], ['cd', N.cd]]; }
  },
  nums: function (t) {
    var f = t && this.ST[t.boss], N = this.N;
    if (!f) return [];
    if (typeof f === 'function') return f(N);
    return f.map(function (e) { var q = N[e[1]] || {}; return [e[0], e[0] === 'dps' ? q.dmg / q.tick : q[e[0]], e[2]]; })
      .filter(function (e) { return typeof e[1] === 'number'; });
  },

  offer: function (p, count, free) {
    var pool = [], out = [];
    if (!free && p.trN >= this.max + (p.trX | 0)) return out;
    for (var i = 0; i < this.list.length; i++) {
      var t = this.list[i];
      if (p.trKill[t.boss] && !p.tr[t.boss]) pool.push(t);
    }
    while (out.length < count && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  },

  take: function (p, t) {
    if (p.tr[t.boss]) return;
    p.tr[t.boss] = 1;
    p.trN++;
    var s = this.state(p);
    if (t.boss === 'hive') {
      for (var i = 0; i < this.N.drone.n; i++) {
        this.drones.push({ x: p.x, y: p.y, a: i / this.N.drone.n * Math.PI * 2, tg: null, cd: i * 0.08, look: i * 0.07 });
      }
    }
    if (t.boss === 'murena') {
      var sg = [];
      for (var j = 0; j < this.N.eel.segs; j++) sg.push({ x: p.x, y: p.y });
      this.eels.push({ x: p.x, y: p.y, a: 0, ph: 0, mode: 0, tx: 0, ty: 0, cd: 1, hit: [], seg: sg });
    }
    s.dashN = 0;
    FX.ring(p.x, p.y, 20, 260, this.col, 0.7, 6);
    FX.burst(p.x, p.y, 24, this.col, 240, 0.6, 4);
  },

  state: function (p) {
    return p.trs || (p.trs = { salvo: 2, mine: 1, post: 1.5, chill: 2, spear: 1.5, beamA: 0, beamT: 0, cargo: 2, watch: 1.5,
      cannon: 2, can: 0, canT: 0, abyss: 2.5, sonar: 2, hsh: 0,
      dashN: 0, dashing: false, hit: [], hx: 1, hy: 0, da: 0, drT: 0, drHit: 0 });
  },

  update: function (p, dt) {
    if (!p.trN || !p.alive) return;
    var s = p.trs, N = this.N, k = p.st.dmg * p.st.tech, tr = p.tr;
    var mv = Input.move;
    if (mv.x || mv.y) { var ml = Math.sqrt(mv.x * mv.x + mv.y * mv.y); s.hx = mv.x / ml; s.hy = mv.y / ml; }

    var dashing = p.dashT > 0;
    if (dashing && !s.dashing) {
      s.dashN++;
      s.hit.length = 0;
      if (tr.phantom) p.dashT *= N.shade.dash;
    }
    if (tr.driller) this.drill(p, s, dt, k);
    if (!dashing && s.dashing) this.dashEnd(p, s, k);
    s.dashing = dashing;

    if (tr.crusher && (s.salvo -= dt) <= 0) { s.salvo = N.salvo.cd; this.salvo(p); }
    if (tr.sapper && (s.mine -= dt) <= 0) {
      s.mine = N.mine.cd;
      if (this.mines.length < N.mine.cap) {
        var mx = p.x - s.hx * 26, my = p.y - s.hy * 26, wet = World.sea && !World.land(mx, my);
        this.mines.push({ x: mx, y: my, arm: N.mine.arm, life: N.mine.life, wet: wet, bob: Math.abs(mx * 0.05 + my * 0.03) % 6.28 });
        if (wet) FX.ring(mx, my, 4, 22, '#e8fbff', 0.4, 2, true);
      }
    }
    if (tr.weaver && (s.post -= dt) <= 0) { s.post = N.post.cd; this.plant(p, s); }
    if (tr.frostmaw && (s.chill -= dt) <= 0) {
      s.chill = N.chill.cd;
      this.chills.push({ x: p.x, y: p.y, r: 0, t: 0, n: ++this.chillN });
      Snd.play('hurt');
    }
    if (tr.lancer && (s.spear -= dt) <= 0) { s.spear = this.throwSpear(p) ? N.spear.cd : 1; }
    if (tr.warden) this.beam(p, s, dt, k);
    if (tr.cachalot && (s.sonar = (s.sonar === undefined ? 2 : s.sonar) - dt) <= 0) { s.sonar = N.sonar.cd; this.sonar(p); }
    if (this.sonars.length) this.stepSonar(dt, p);
    if (tr.tanker) this.torchTrail(p, s, dt);
    if (tr.stormer) this.rodStep(p, s, dt, k);
    if (this.zaps.length) this.stepZaps(dt);
    if (tr.kraken && (s.tent = (s.tent === undefined ? N.tent.first : s.tent) - dt) <= 0) { s.tent = N.tent.cd; this.raiseTent(p, s); }
    if (this.tents.length) this.stepTents(dt, k);
    if (tr.queen && (s.rain = (s.rain === undefined ? N.rain.first : s.rain) - dt) <= 0) s.rain = this.scrapRain(p) ? N.rain.cd : 0.5;
    if (this.scraps.length) this.stepScraps(dt, k);
    if (tr.barricade && World.forest && (s.bar = (s.bar === undefined ? N.bar.first : s.bar) - dt) <= 0) s.bar = Forest.trFell(p) ? N.bar.cd : 0.5;
    if (tr.altitude && World.forest && p.g2) { if (s.tri === undefined) s.tri = p.g2.n; if (p.g2.n - s.tri >= N.triad.every) { s.tri += N.triad.every; Forest.trTriad(p); } }
    if (tr.sluice && World.forest) { if (p.dashT > 0) { if (!s.srg) { s.srg = 1; Forest.trSurge(p); } } else s.srg = 0; }
    if (tr.teleport && World.forest) { if (p.dashT > 0) { if (!s.pdx) { s.pdx = 1; Forest.trPx(p); } } else s.pdx = 0; }
    if (tr.hybrid && World.forest && (s.dcy = (s.dcy === undefined ? N.decoy.first : s.dcy) - dt) <= 0) s.dcy = Forest.trDecoy(p) ? N.decoy.cd : 0.5;
    if (World.forest) Forest.moTrStep(p, s, dt, k); if (tr.convoy && World.forest) Forest.trEch(p, s, dt);
    if (tr.hermit && s.hsh > 0) s.hsh -= dt;
    if (tr.crane && (s.cargo -= dt) <= 0) s.cargo = this.dropCargo(p) ? N.cargo.cd : 1;
    if (tr.beacon && (s.watch -= dt) <= 0) { s.watch = N.watch.cd; this.plantWatch(p, s); }
    if (this.drops.length) this.stepDrops(dt, k);
    if (this.watch.length) this.stepWatch(dt, k);
    if (tr.flagship) this.cannonade(p, s, dt);
    if (tr.leviathan && (s.abyss -= dt) <= 0) s.abyss = this.openAbyss(p) ? N.abyss.cd : 1;
    if (this.shells.length) this.stepShells(dt, k);
    if (this.pits.length) this.stepPits(dt, k);
    if (this.eels.length) this.stepEels(p, dt, k);

    if (this.mines.length) this.stepMines(dt, k);
    if (this.posts.length) this.stepPosts(dt, k);
    if (this.chills.length) this.stepChills(p, dt, k);
    if (this.spears.length) this.stepSpears(dt, k);
    if (this.drones.length) this.stepDrones(p, dt, k);
  },

  salvo: function (p) {
    var n = this.N.salvo.n, off = Math.random() * 6.28;
    for (var i = 0; i < n; i++) Player.bullet(p, off + i / n * Math.PI * 2, this.N.salvo.pow, 0, false);
    FX.ring(p.x, p.y, p.r, p.r + 70, Bosses.byId('crusher').trim, 0.35, 3);
    Snd.play('shotBig', true);
  },

  drill: function (p, s, dt, k) {
    var N = this.N.drill;
    s.da = U.turn(s.da, p.dashT > 0 ? p.dashAng : Math.atan2(s.hy, s.hx), 10 * dt);
    if (s.drHit > 0) s.drHit -= dt;
    if ((s.drT -= dt) > 0) return;
    s.drT = N.tick;
    var near = this._near || (this._near = []), ca = Math.cos(s.da), sa = Math.sin(s.da);
    var bx = p.x + ca * p.r * 0.85, by = p.y + sa * p.r * 0.85, n = 0;
    Game.grid.query(bx + ca * N.len / 2, by + sa * N.len / 2, N.len + 70, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz) continue;
      var px = e.x - bx, py = e.y - by, al = px * ca + py * sa;
      if (al < -e.r || al > N.len + e.r) continue;
      if (Math.abs(px * -sa + py * ca) > N.w * (1 - U.clamp(al / N.len, 0, 1)) + e.r + 3) continue;
      Enemies.damage(e, N.dmg * k * (e.boss ? N.boss : 1), false, bx - ca * 40, by - sa * 40, e.boss ? 0 : N.knock);
      e.drAt = Game.time; e.drA = s.da;
      n++;
    }
    var tx = bx + ca * N.len * 0.7, ty = by + sa * N.len * 0.7;
    World.damageArea(tx, ty, N.w, N.dmg * k);
    if (n) {
      s.drHit = N.tick + 0.05;
      FX.spray(tx, ty, s.da + Math.PI, 3, Bosses.byId('driller').trim, 220);
    }
  },

  dashEnd: function (p, s, k) {
    var tr = p.tr;
    if (tr.titan && s.dashN % this.N.slam.every === 0 && !(p.skills.ram && p.evo.ram)) {
      var N = this.N.slam, R = N.r * p.st.radius, near = this._near || (this._near = []);
      Game.grid.query(p.x, p.y, R, near);
      for (var i = 0; i < near.length; i++) {
        var e = near[i];
        if (e.dead || e.zz) continue;
        if (U.dist2(p.x, p.y, e.x, e.y) < R * R) Enemies.damage(e, N.dmg * k, false, p.x, p.y, e.boss ? 0 : N.knock);
      }
      World.damageArea(p.x, p.y, R, N.dmg * k);
      FX.ring(p.x, p.y, 20, R, Bosses.byId('titan').trim, 0.45, 9);
      FX.ring(p.x, p.y, 10, R * 0.7, '#ffffff', 0.3, 3, true);
      FX.shake(8);
      Snd.play('boom');
    }
    if (tr.phantom) {
      var S = this.N.shade, tg = Game.nearestEnemy(p.x, p.y, 420);
      var a0 = tg ? U.angleTo(p.x, p.y, tg.x, tg.y) : p.dashAng;
      for (var j = 0; j < S.n; j++) Player.bullet(p, a0 + (j / (S.n - 1) - 0.5) * S.fan, S.pow, 0, false).ten = Bosses.byId('phantom').trim;
      p.inv = Math.max(p.inv, S.inv);
      FX.burst(p.x, p.y, 14, Bosses.byId('phantom').trim, 200, 0.4, 3);
    }
  },

  plant: function (p, s) {
    var N = this.N.post, nx = -s.hy, ny = s.hx;
    if (this.posts.length >= 2) this.posts.shift();
    this.posts.push({ x1: p.x + nx * N.off, y1: p.y + ny * N.off, x2: p.x - nx * N.off, y2: p.y - ny * N.off,
      life: N.life, tick: 0 });
    var c = Bosses.byId('weaver').trim;
    FX.ring(p.x + nx * N.off, p.y + ny * N.off, 6, 46, c, 0.35, 3);
    FX.ring(p.x - nx * N.off, p.y - ny * N.off, 6, 46, c, 0.35, 3);
  },

  stepPosts: function (dt, k) {
    var N = this.N.post, near = this._near || (this._near = []);
    for (var i = this.posts.length - 1; i >= 0; i--) {
      var o = this.posts[i];
      if ((o.life -= dt) <= 0) { this.posts.splice(i, 1); continue; }
      if ((o.tick -= dt) > 0) continue;
      o.tick = N.tick;
      var dx = o.x2 - o.x1, dy = o.y2 - o.y1, len2 = dx * dx + dy * dy || 1;
      Game.grid.query((o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2, N.off + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz) continue;
        var q = U.clamp(((e.x - o.x1) * dx + (e.y - o.y1) * dy) / len2, 0, 1);
        var qx = o.x1 + dx * q - e.x, qy = o.y1 + dy * q - e.y, rr = e.r + N.w;
        if (qx * qx + qy * qy < rr * rr) { e.slowT = 0.3; Enemies.damage(e, N.dmg * k, false, e.x, e.y, 0); }
      }
    }
  },

  stepMines: function (dt, k) {
    var N = this.N.mine, near = this._near || (this._near = []);
    for (var i = this.mines.length - 1; i >= 0; i--) {
      var m = this.mines[i], go = (m.life -= dt) <= 0;
      if (m.arm > 0) { m.arm -= dt; if (!go) continue; }
      if (!go) {
        Game.grid.query(m.x, m.y, N.trig + 30, near);
        for (var j = 0; j < near.length; j++) {
          var e = near[j], rr = N.trig + e.r;
          if (!e.dead && !e.zz && U.dist2(m.x, m.y, e.x, e.y) < rr * rr) { go = true; break; }
        }
      }
      if (!go) continue;
      this.mines.splice(i, 1);
      var R = N.r * Game.player.st.radius;
      Player.blast(m.x, m.y, R, N.dmg * k);
      FX.blast(m.x, m.y, R * 0.8, Bosses.byId('sapper').trim);
      if (m.wet) FX.burst(m.x, m.y, 12, '#e8fbff', 220, 0.5, 4);
    }
  },

  stepChills: function (p, dt, k) {
    var N = this.N.chill, list = Game.enemies, R = N.r * p.st.radius;
    for (var i = this.chills.length - 1; i >= 0; i--) {
      var c = this.chills[i], r0 = c.r;
      c.t += dt;
      c.r = Math.min(R, R * c.t / N.t);
      if (p.alive) { r0 = Math.max(0, r0 - U.dist(c.x, c.y, p.x, p.y)); c.x = p.x; c.y = p.y; }
      r0 = Math.max(0, r0 - 40);
      for (var j = 0; j < list.length; j++) {
        var e = list[j];
        if (e.dead || e.zz || e.chl === c.n) continue;
        var d2 = U.dist2(c.x, c.y, e.x, e.y);
        if (d2 <= r0 * r0 || d2 > c.r * c.r) continue;
        e.chl = c.n;
        e.chillAt = Game.time;
        if (e.boss || e.elite || e.def.heavy || e.def.nest) e.slowT = Math.max(e.slowT, 1.5);
        else e.frz = N.frz;
        Enemies.damage(e, N.dmg * k, false, c.x, c.y, 0);
      }
      if (c.t >= N.t + 0.35) this.chills.splice(i, 1);
    }
  },

  throwSpear: function (p) {
    var N = this.N.spear, list = Game.enemies, best = null, bh = 0, R2 = N.range * N.range;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || e.hp <= bh) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) < R2) { bh = e.hp; best = e; }
    }
    if (!best) return false;
    var a = U.angleTo(p.x, p.y, best.x, best.y), d = U.dist(p.x, p.y, best.x, best.y) + 30;
    this.spears.push({ x: p.x, y: p.y, a: a, left: d, fly: true, life: N.wall, hits: [] });
    Snd.play('dash');
    return true;
  },

  dropCargo: function (p) {
    var N = this.N.cargo, list = Game.enemies, best = null, bh = 0, R2 = N.range * N.range;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || e.sub || e.hp <= bh) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) < R2) { bh = e.hp; best = e; }
    }
    if (!best) return false;
    var bx = best.x, by = best.y;
    if (best.boss && (World.forest || !best.speed)) { var ba = U.angleTo(bx, by, p.x, p.y), bd = best.r + 42; bx += Math.cos(ba) * bd; by += Math.sin(ba) * bd; }
    this.drops.push({ x: bx, y: by, t: N.tell });
    Snd.play('rockThrow');
    return true;
  },
  stepDrops: function (dt, k) {
    var N = this.N.cargo, near = this._near || (this._near = []), c = Bosses.byId('crane').trim;
    for (var i = this.drops.length - 1; i >= 0; i--) {
      var o = this.drops[i];
      if ((o.t -= dt) > 0) continue;
      this.drops.splice(i, 1);
      Game.grid.query(o.x, o.y, N.r + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j], rr = N.r + e.r;
        if (e.dead || e.zz || U.dist2(o.x, o.y, e.x, e.y) > rr * rr) continue;
        Enemies.damage(e, N.dmg * k, true, o.x, o.y, e.boss ? 0 : N.knock);
      }
      World.damageArea(o.x, o.y, N.r, N.dmg * k);
      FX.ring(o.x, o.y, 10, N.r + 20, c, 0.35, 4);
      FX.burst(o.x, o.y, 14, '#c9b08a', 200, 0.6, 5);
      FX.shake(3);
      Snd.play('rockLand');
    }
  },
  scrapRain: function (p) {
    var N = this.N.rain, list = Game.enemies, pool = this._rp || (this._rp = []), near = this._near || (this._near = []), i, j, q;
    pool.length = 0;
    for (i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || e.sub || e.calm || U.dist2(p.x, p.y, e.x, e.y) > N.range * N.range) continue;
      pool.push(e);
    }
    if (!pool.length) return false;
    var st = Math.max(1, pool.length / N.cand), id = ++this.rainN;
    var cut = this.scraps.length, sep = N.r * 1.1;
    for (q = 0; q < N.n; q++) {
      var best = null, bs = -1;
      for (i = 0; i < pool.length; i += st) {
        var c = pool[Math.floor(i)], sc = 0;
        for (j = cut; j < this.scraps.length; j++) if (U.dist2(c.x, c.y, this.scraps[j].x, this.scraps[j].y) < sep * sep) break;
        if (j < this.scraps.length) continue;
        Game.grid.query(c.x, c.y, N.r, near);
        for (j = 0; j < near.length; j++) {
          var o = near[j];
          if (o.dead || o.zz || U.dist2(c.x, c.y, o.x, o.y) > N.r * N.r) continue;
          sc += (o.boss ? 3 : 1) * (o.rnN === id ? 0.5 : 1);
        }
        if (sc > bs) { bs = sc; best = c; }
      }
      var ra = Math.random() * 6.28, x = best ? best.x + U.rand(-14, 14) : p.x + Math.cos(ra) * 180, y = best ? best.y + U.rand(-14, 14) : p.y + Math.sin(ra) * 180;
      Game.grid.query(x, y, N.r, near);
      for (j = 0; j < near.length; j++) if (U.dist2(x, y, near[j].x, near[j].y) < N.r * N.r) near[j].rnN = id;
      this.scraps.push({ x: x, y: y, t: N.tell + q * N.step, T: N.tell + q * N.step, st: 0, i: q });
    }
    Snd.play('rockThrow');
    return true;
  },
  stepScraps: function (dt, k) {
    var N = this.N.rain, near = this._near || (this._near = []);
    for (var i = this.scraps.length - 1; i >= 0; i--) {
      var o = this.scraps[i];
      if ((o.t -= dt) > 0) continue;
      if (o.st) { this.scraps.splice(i, 1); continue; }
      o.st = 1; o.t = N.lie;
      Game.grid.query(o.x, o.y, N.r + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j], rr = N.r + e.r * 0.6;
        if (e.dead || e.zz || U.dist2(o.x, o.y, e.x, e.y) > rr * rr) continue;
        Enemies.damage(e, N.dmg * k, false, o.x, o.y, e.boss ? 0 : N.knock);
      }
      World.damageArea(o.x, o.y, N.r, N.dmg * k);
      FX.ring(o.x, o.y, 10, N.r, '#ffcf4a', 0.35, 5);
      FX.burst(o.x, o.y, 10, '#b8a88c', 230, 0.5, 5);
      if (!o.i) FX.shake(3);
      Snd.play('rockLand');
    }
  },
  plantWatch: function (p, s) {
    var N = this.N.watch;
    if (this.watch.length >= N.cap) this.watch.shift();
    var x = p.x - s.hx * N.off, y = p.y - s.hy * N.off;
    this.watch.push({ x: x, y: y, life: N.life, spin: Math.random() * 6.28, tick: 0 });
    FX.ring(x, y, 6, 50, Bosses.byId('beacon').trim, 0.35, 3);
  },
  stepWatch: function (dt, k) {
    var N = this.N.watch, near = this._near || (this._near = []);
    for (var i = this.watch.length - 1; i >= 0; i--) {
      var o = this.watch[i];
      if ((o.life -= dt) <= 0) { this.watch.splice(i, 1); continue; }
      o.spin += N.spin * dt;
      if ((o.tick -= dt) > 0) continue;
      o.tick = N.tick;
      Game.grid.query(o.x, o.y, N.r + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz) continue;
        var px = e.x - o.x, py = e.y - o.y, rr = e.r + 10;
        for (var c = 0; c < 2; c++) {
          var a = o.spin + c * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
          var al = U.clamp(px * ca + py * sa, 0, N.r), qx = px - ca * al, qy = py - sa * al;
          if (qx * qx + qy * qy > rr * rr) continue;
          Enemies.damage(e, N.dmg * k, false, o.x, o.y, e.boss ? 0 : 12);
          break;
        }
      }
    }
  },

  cannonade: function (p, s, dt) {
    var N = this.N.cannon, tg;
    if (s.can > 0) {
      if ((s.canT -= dt) > 0) return;
      tg = this.randFoe(p, N.range);
      if (!tg) { s.can = 0; return; }
      s.can--; s.canT = N.gap;
      this.fireShell(p, tg);
      return;
    }
    if ((s.cannon -= dt) > 0) return;
    if (!this.randFoe(p, N.range)) { s.cannon = 0.5; return; }
    s.cannon = N.cd; s.can = N.n; s.canT = 0;
  },
  randFoe: function (p, range) {
    var list = Game.enemies, best = null, n = 0, R2 = range * range;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || e.sub || U.dist2(p.x, p.y, e.x, e.y) > R2) continue;
      if (Math.random() * ++n < 1) best = e;
    }
    return best;
  },
  fireShell: function (p, tg) {
    var N = this.N.cannon, a = U.angleTo(p.x, p.y, tg.x, tg.y), sd = Math.random() < 0.5 ? 1 : -1;
    var ox = p.x - Math.sin(a) * sd * p.r * 0.7, oy = p.y + Math.cos(a) * sd * p.r * 0.7;
    var T = U.dist(ox, oy, tg.x, tg.y) / N.sp;
    var tx = tg.x + (tg.vx || 0) * T, ty = tg.y + (tg.vy || 0) * T;
    T = Math.max(0.15, U.dist(ox, oy, tx, ty) / N.sp);
    this.shells.push({ x0: ox, y0: oy, x: ox, y: oy, tx: tx, ty: ty, t: 0, T: T });
    FX.burst(ox, oy, 5, Bosses.byId('flagship').trim, 170, 0.25, 3);
    Snd.play('shot', true);
  },
  stepShells: function (dt, k) {
    var N = this.N.cannon, near = this._near || (this._near = []), R = N.r * Game.player.st.radius;
    for (var i = this.shells.length - 1; i >= 0; i--) {
      var o = this.shells[i], q = Math.min(1, (o.t += dt) / o.T);
      o.x = o.x0 + (o.tx - o.x0) * q; o.y = o.y0 + (o.ty - o.y0) * q;
      if (q < 1) continue;
      this.shells.splice(i, 1);
      Game.grid.query(o.tx, o.ty, R + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j], rr = R + e.r;
        if (e.dead || e.zz || U.dist2(o.tx, o.ty, e.x, e.y) > rr * rr) continue;
        Enemies.damage(e, N.dmg * k, false, o.tx, o.ty, e.boss ? 0 : 14);
      }
      World.damageArea(o.tx, o.ty, R, N.dmg * k);
      FX.blast(o.tx, o.ty, R * 0.8, Bosses.byId('flagship').trim);
      Snd.play('splash');
    }
  },

  openAbyss: function (p) {
    var N = this.N.abyss, list = Game.enemies, near = this._near || (this._near = []);
    var best = null, bn = 0, R2 = N.range * N.range, tries = 0, L = list.length, off = Math.floor(Math.random() * (L || 1));
    for (var i = 0; i < L && tries < 40; i++) {
      var e = list[(i + off) % L];
      if (e.dead || e.zz || e.inv || e.sub || U.dist2(p.x, p.y, e.x, e.y) > R2) continue;
      tries++;
      Game.grid.query(e.x, e.y, N.r, near);
      var n = near.length + (e.boss ? 3 : 0);
      if (n > bn) { bn = n; best = e; }
    }
    if (!best) return false;
    this.pits.push({ x: best.x, y: best.y, t: N.tell, up: 0 });
    Snd.play('bubble');
    return true;
  },
  stepPits: function (dt, k) {
    var N = this.N.abyss, near = this._near || (this._near = []), R = N.r * Game.player.st.radius;
    for (var i = this.pits.length - 1; i >= 0; i--) {
      var o = this.pits[i];
      if (o.up > 0) { if ((o.up -= dt) <= 0) this.pits.splice(i, 1); continue; }
      if ((o.t -= dt) > 0) continue;
      o.up = N.up;
      Game.grid.query(o.x, o.y, R + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j], rr = R + e.r;
        if (e.dead || e.zz || U.dist2(o.x, o.y, e.x, e.y) > rr * rr) continue;
        Enemies.damage(e, N.dmg * k, true, o.x, o.y, 0);
        if (e.dead) continue;
        if (e.boss || e.elite || e.def.heavy || e.def.nest) e.slowT = Math.max(e.slowT, 1);
        else { e.frz = Math.max(e.frz, N.frz); e.dazeT = Game.time + N.frz; }
      }
      World.damageArea(o.x, o.y, R, N.dmg * k);
      FX.ring(o.x, o.y, 10, R + 20, Bosses.byId('leviathan').trim, 0.4, 5);
      FX.burst(o.x, o.y, 18, '#e8fbff', 260, 0.7, 4);
      FX.shake(3);
      Snd.play('splash');
    }
  },

  torchTrail: function (p, s, dt) {
    var N = this.N.torch;
    if ((s.tt = (s.tt || 0) - dt) > 0 || p.dashT > 0) return;
    s.tt = N.every;
    var bx = p.x - s.hx * p.r * 0.9, by = p.y - s.hy * p.r * 0.9;
    if (s.tx !== undefined && U.dist2(bx, by, s.tx, s.ty) < N.step * N.step) return;
    s.tx = bx; s.ty = by;
    var o = Bosses.oilAdd(null, bx, by, N.r, Math.atan2(s.hy, s.hx), true);
    o.g0 = 0.7; o.gT = 0.35; o.creep = 0.1; o.r = o.R * o.g0;
  },

  sonar: function (p) {
    var N = this.N.sonar;
    this.sonars.push({ x: p.x, y: p.y, r: 0, a: 1, d: 0 });
    for (var i = 1; i < (N.n || 1); i++) this.sonars.push({ x: p.x, y: p.y, r: 0, a: N.a2, d: N.gap * i });
    Snd.play('sonar');
  },
  stepSonar: function (dt, p) {
    var N = this.N.sonar, list = Game.enemies;
    for (var i = this.sonars.length - 1; i >= 0; i--) {
      var w = this.sonars[i], r0 = w.r;
      if (w.d > 0) { if ((w.d -= dt) <= 0 && p) { w.x = p.x; w.y = p.y; } continue; }
      w.r = Math.min(N.r, w.r + N.sp * dt);
      for (var j = 0; j < list.length; j++) {
        var o = list[j];
        if (o.dead || o.sub) continue;
        var d2 = U.dist2(w.x, w.y, o.x, o.y);
        if (d2 >= r0 * r0 && d2 < w.r * w.r) { o.sonU = Game.time + N.t; o.sonA = Game.time; }
      }
      if (w.r >= N.r) this.sonars.splice(i, 1);
    }
  },

  rodStep: function (p, s, dt, k) {
    var N = this.N.rod, dx = p.x - (s.rx === undefined ? p.x : s.rx), dy = p.y - (s.ry === undefined ? p.y : s.ry);
    s.rx = p.x; s.ry = p.y;
    if (dx * dx + dy * dy > N.v * N.v * dt * dt || p.dashT > 0) { s.rodS = 0; s.rodT = 0; return; }
    s.rodS = (s.rodS || 0) + dt;
    if (s.rodS < N.still || (s.rodT = (s.rodT || 0) - dt) > 0) return;
    s.rodT = N.cd;
    var near = this._near || (this._near = []), n = 0;
    Game.grid.query(p.x, p.y, N.r + 40, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz || U.dist2(p.x, p.y, e.x, e.y) > (N.r + e.r) * (N.r + e.r)) continue;
      Enemies.damage(e, N.dmg * k, false, p.x, p.y, 30);
      if (n++ < 8) this.zaps.push({ x0: p.x, y0: p.y, x1: e.x, y1: e.y, t: 0.22, sd: Math.random() * 1000 });
    }
    FX.ring(p.x, p.y, p.r, p.r + N.r, '#9a84ff', 0.3, 4);
    FX.burst(p.x, p.y, 14, '#efe8ff', 260, 0.4, 3);
    Snd.play('rodZap');
  },
  stepZaps: function (dt) {
    for (var i = this.zaps.length - 1; i >= 0; i--) if ((this.zaps[i].t -= dt) <= 0) this.zaps.splice(i, 1);
  },
  raiseTent: function (p, s) {
    var N = this.N.tent, sd = Math.random() < 0.5 ? -1 : 1, x = p.x - s.hy * N.off * sd, y = p.y + s.hx * N.off * sd;
    this.tents.push({ x: x, y: y, a: Math.atan2(s.hy, s.hx), l: 0, h: 0, t: N.life, st: 0, kt: N.rise, sa: 0, wv: Math.random() * 6.28 });
    FX.ring(x, y, 6, 70, '#e8fbff', 0.5, 3, true);
    FX.burst(x, y, 12, '#e8fbff', 200, 0.5, 3);
    Snd.play('krTent');
  },
  stepTents: function (dt, k) {
    var N = this.N.tent, list = Game.enemies, i, j;
    for (i = this.tents.length - 1; i >= 0; i--) {
      var c = this.tents[i], want = N.len, hw = 0.15;
      if ((c.t -= dt) <= 0) { FX.burst(c.x, c.y, 10, '#e8fbff', 180, 0.4, 3); this.tents.splice(i, 1); continue; }
      c.kt -= dt;
      if (c.st === 0) { want = N.len * 0.7; if (c.kt <= 0) c.st = 1; }
      else if (c.st === 1) {
        var best = null, bd = (N.len + 30) * (N.len + 30);
        for (j = 0; j < list.length; j++) {
          var o = list[j];
          if (o.dead || o.zz || o.sub || o.inv) continue;
          var q = U.dist2(c.x, c.y, o.x, o.y);
          if (q < bd) { bd = q; best = o; }
        }
        want = N.len * 0.8;
        c.a = U.turn(c.a, c.a + 0.6 * Math.sin(Game.time * 1.4 + c.wv) * dt * 3, 3 * dt);
        if (best) { c.st = 2; c.kt = N.tell; c.sa = U.angleTo(c.x, c.y, best.x, best.y); }
      } else if (c.st === 2) {
        c.a = U.turn(c.a, c.sa, 12 * dt); hw = 1;
        if (c.kt <= 0) {
          var ca = Math.cos(c.sa), sa = Math.sin(c.sa);
          for (j = 0; j < list.length; j++) {
            var e = list[j];
            if (e.dead || e.zz || e.sub) continue;
            var dx = e.x - c.x, dy = e.y - c.y, al = dx * ca + dy * sa, pp = -dx * sa + dy * ca;
            if (al < -e.r || al > N.len + e.r || Math.abs(pp) > N.w / 2 + e.r) continue;
            Enemies.damage(e, N.dmg * k * (e.boss ? N.boss : 1), false, c.x, c.y, N.knock);
          }
          for (j = 0; j < 3; j++) FX.ring(c.x + ca * N.len * (0.35 + j * 0.3), c.y + sa * N.len * (0.35 + j * 0.3), 6, 40, '#e8fbff', 0.35, 3, true);
          FX.shake(3);
          Snd.play('krSlam');
          c.a = c.sa; c.h = 0; c.st = 3; c.kt = N.gap;
        }
      } else if (c.kt <= 0) c.st = 1;
      if (c.st === 3) hw = 0;
      if (c.t < 0.4) want = N.len * c.t / 0.4;
      c.l += (want - c.l) * Math.min(1, dt * (c.st === 0 ? 8 : 6));
      c.h += (hw - c.h) * Math.min(1, dt * (c.st === 2 ? 14 : 6));
    }
  },
  rodK: function (p) { var s = p.trs; return s && s.rodS ? Math.min(1, s.rodS / this.N.rod.still) : 0; },

  shellHit: function (p) {
    var s = this.state(p), N = this.N.shell, near = this._near || (this._near = []), k = p.st.dmg * p.st.tech;
    if (s.hsh > 0) return false;
    s.hsh = N.cd;
    p.inv = CFG.player.iframes;
    Game.grid.query(p.x, p.y, N.r + 40, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz || U.dist2(p.x, p.y, e.x, e.y) > (N.r + e.r) * (N.r + e.r)) continue;
      Enemies.damage(e, N.dmg * k, false, p.x, p.y, 20);
    }
    FX.burst(p.x, p.y, 22, '#9fd8ff', 300, 0.6, 5);
    FX.burst(p.x, p.y, 10, '#c0562e', 240, 0.5, 4);
    FX.ring(p.x, p.y, p.r, p.r + N.r, '#9fd8ff', 0.35, 4);
    FX.shake(5);
    Snd.play('crack');
    return true;
  },

  stepEels: function (p, dt, k) {
    var N = this.N.eel, near = this._near || (this._near = []);
    for (var i = 0; i < this.eels.length; i++) {
      var o = this.eels[i], wx, wy, sp, j, e;
      if (o.mode === 0) {
        o.ph += dt * 1.8;
        wx = p.x + Math.cos(o.ph) * N.orbit; wy = p.y + Math.sin(o.ph) * N.orbit; sp = N.swim;
        if ((o.cd -= dt) <= 0) {
          var tg = Game.nearestEnemy(o.x, o.y, N.range);
          if (tg && !tg.sub) {
            var a = U.angleTo(o.x, o.y, tg.x, tg.y), d = U.dist(o.x, o.y, tg.x, tg.y) + N.over;
            o.tx = o.x + Math.cos(a) * d; o.ty = o.y + Math.sin(a) * d;
            o.mode = 1; o.hit.length = 0;
            wx = o.tx; wy = o.ty; sp = N.sp;
            Snd.play('dash', true);
          } else o.cd = 0.3;
        }
      } else if (o.mode === 1) { wx = o.tx; wy = o.ty; sp = N.sp; }
      else { wx = p.x; wy = p.y; sp = N.back; }
      var dx = wx - o.x, dy = wy - o.y, dl = Math.sqrt(dx * dx + dy * dy), st = sp * dt;
      if (dl > 0.5) o.a = U.turn(o.a, Math.atan2(dy, dx), (o.mode ? 14 : 6) * dt);
      if (dl > st) { o.x += dx / dl * st; o.y += dy / dl * st; } else { o.x = wx; o.y = wy; }
      if (o.mode === 1 && dl <= st) o.mode = 2;
      else if (o.mode === 2 && U.dist2(o.x, o.y, p.x, p.y) < N.orbit * N.orbit) { o.mode = 0; o.cd = N.cd; o.ph = U.angleTo(p.x, p.y, o.x, o.y); }
      if (o.mode) {
        Game.grid.query(o.x, o.y, N.w + 50, near);
        for (j = 0; j < near.length; j++) {
          e = near[j];
          if (e.dead || e.zz || e.sub || o.hit.indexOf(e) >= 0) continue;
          var rr = e.r + N.w;
          if (U.dist2(o.x, o.y, e.x, e.y) > rr * rr) continue;
          o.hit.push(e);
          Enemies.damage(e, N.dmg * k, false, o.x, o.y, e.boss ? 0 : 24);
          FX.spray(o.x, o.y, o.a + Math.PI, 3, Bosses.byId('murena').trim, 200);
        }
      }
      var hx = o.x, hy = o.y;
      for (j = 0; j < o.seg.length; j++) {
        var sg = o.seg[j], sx = sg.x - hx, sy = sg.y - hy, sl = Math.sqrt(sx * sx + sy * sy);
        if (sl > N.gap) { sg.x = hx + sx / sl * N.gap; sg.y = hy + sy / sl * N.gap; }
        hx = sg.x; hy = sg.y;
      }
    }
  },

  stepSpears: function (dt, k) {
    var N = this.N.spear, near = this._near || (this._near = []);
    var stuck = 0;
    for (var i = this.spears.length - 1; i >= 0; i--) {
      var s = this.spears[i], j, e;
      if (s.fly) {
        var step = Math.min(s.left, N.sp * dt), ca = Math.cos(s.a), sa = Math.sin(s.a);
        s.x += ca * step; s.y += sa * step; s.left -= step;
        Game.grid.query(s.x, s.y, 50, near);
        for (j = 0; j < near.length; j++) {
          e = near[j];
          if (e.dead || e.zz || s.hits.indexOf(e) >= 0) continue;
          var rr = e.r + 10;
          if (U.dist2(s.x, s.y, e.x, e.y) < rr * rr) { s.hits.push(e); Enemies.damage(e, N.dmg * k, true, s.x, s.y, e.boss ? 0 : 18); }
        }
        if (s.left <= 0) {
          s.fly = false; s.hits = null;
          FX.ring(s.x, s.y, 8, 50, Bosses.byId('lancer').trim, 0.3, 3);
          FX.shake(3);
        }
        continue;
      }
      if ((s.life -= dt) <= 0 || ++stuck > N.cap) { this.spears.splice(i, 1); continue; }
      var nx = -Math.sin(s.a), ny = Math.cos(s.a), h = N.len / 2;
      var x1 = s.x - nx * h, y1 = s.y - ny * h, dx = nx * N.len, dy = ny * N.len, len2 = N.len * N.len;
      Game.grid.query(s.x, s.y, h + 30, near);
      for (j = 0; j < near.length; j++) {
        e = near[j];
        if (e.dead || e.boss || e.def.nest) continue;
        var q = U.clamp(((e.x - x1) * dx + (e.y - y1) * dy) / len2, 0, 1);
        var qx = e.x - (x1 + dx * q), qy = e.y - (y1 + dy * q), d2 = qx * qx + qy * qy, rr2 = e.r + 7;
        if (d2 >= rr2 * rr2) continue;
        var dd = Math.sqrt(d2) || 1;
        if (d2 < 0.01) { qx = Math.cos(s.a); qy = Math.sin(s.a); dd = 1; }
        e.x += qx / dd * (rr2 - dd);
        e.y += qy / dd * (rr2 - dd);
      }
    }
  },

  beam: function (p, s, dt, k) {
    var N = this.N.beam;
    s.beamA += N.spin * dt;
    if ((s.beamT -= dt) > 0) return;
    s.beamT = N.tick;
    var near = this._near || (this._near = []), bx = Math.cos(s.beamA), by = Math.sin(s.beamA);
    Game.grid.query(p.x + bx * N.len / 2, p.y + by * N.len / 2, N.len / 2 + 30, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz) continue;
      var px = e.x - p.x, py = e.y - p.y, proj = px * bx + py * by;
      if (proj < 0 || proj > N.len + e.r) continue;
      if (Math.abs(px * by - py * bx) < N.w + e.r) Enemies.damage(e, N.dmg * k, false, p.x, p.y, 0);
    }
  },

  stepDrones: function (p, dt, k) {
    var N = this.N.drone, ds = this.drones, R2 = N.range * N.range, claimed = this._cl || (this._cl = []);
    claimed.length = 0;
    for (var i = 0; i < ds.length; i++) if (ds[i].tg && !ds[i].tg.dead) claimed.push(ds[i].tg);
    for (i = 0; i < ds.length; i++) {
      var d = ds[i], tg = d.tg;
      d.a += dt * 2.4;
      if (tg && (tg.dead || tg.zz || tg.inv || U.dist2(p.x, p.y, tg.x, tg.y) > R2 * 1.4)) tg = d.tg = null;
      if ((d.look -= dt) <= 0) {
        d.look = 0.4;
        if (!tg) {
          tg = d.tg = Game.nearestEnemy(p.x, p.y, N.range, claimed);
          if (!tg) tg = d.tg = Game.nearestEnemy(p.x, p.y, N.range);
          if (tg) claimed.push(tg);
        }
      }
      var wx, wy;
      if (tg) { wx = tg.x + Math.cos(d.a * 2) * tg.r * 0.6; wy = tg.y + Math.sin(d.a * 2) * tg.r * 0.6; }
      else { wx = p.x + Math.cos(d.a) * N.orbit; wy = p.y + Math.sin(d.a) * N.orbit; }
      var dx = wx - d.x, dy = wy - d.y, dl = Math.sqrt(dx * dx + dy * dy), st = N.sp * dt;
      if (dl > st) { d.x += dx / dl * st; d.y += dy / dl * st; } else { d.x = wx; d.y = wy; }
      if ((d.cd -= dt) <= 0 && tg) {
        var rr = tg.r + 10;
        if (U.dist2(d.x, d.y, tg.x, tg.y) < rr * rr) { d.cd = N.cd; Enemies.damage(tg, N.dmg * k, false, d.x, d.y, 0); }
      }
    }
  },

  draw: function (ctx) {
    var p = Game.player, i, N = this.N;
    if (!p || !p.trN) return;
    ctx.save();
    if (p.tr.hermit && p.trs && !(p.trs.hsh > 0)) {
      ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.75 + 0.2 * Math.sin(Game.time * 5);
      ctx.beginPath();
      for (i = 0; i <= 6; i++) { var ha = i / 6 * Math.PI * 2, hr = p.r + 12; if (i) ctx.lineTo(p.x + Math.cos(ha) * hr, p.y + Math.sin(ha) * hr); else ctx.moveTo(p.x + hr, p.y); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (p.tr.stormer && p.alive) {
      var rk = this.rodK(p);
      if (rk > 0) {
        ctx.strokeStyle = '#9a84ff'; ctx.lineWidth = 3; ctx.globalAlpha = rk < 1 ? 0.6 : 0.6 + 0.35 * (Math.sin(Game.time * 31) > 0 ? 1 : 0);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rk); ctx.stroke();
      }
    }
    for (i = 0; i < this.tents.length; i++) {
      var tc2 = this.tents[i], tpx = tc2.x, tpy = tc2.y;
      ctx.strokeStyle = this.col; ctx.lineWidth = 3; ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(tc2.x, tc2.y, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineCap = 'round';
      for (var tj = 1; tj <= 8; tj++) {
        var tf = tj / 8, twb = 0.08 * tc2.l * Math.sin(tf * 5 - Game.time * 2.2 + tc2.wv) * tf;
        var tx = tc2.x + Math.cos(tc2.a) * tc2.l * tf - Math.sin(tc2.a) * twb, ty = tc2.y + Math.sin(tc2.a) * tc2.l * tf + Math.cos(tc2.a) * twb - tc2.h * 50 * Math.sin(tf * Math.PI * 0.6);
        ctx.strokeStyle = tc2.st === 2 ? '#f0b8ff' : '#8a4fa8'; ctx.lineWidth = 24 * (1 - 0.7 * tf) + 2;
        ctx.beginPath(); ctx.moveTo(tpx, tpy); ctx.lineTo(tx, ty); ctx.stroke();
        if (tj % 2 === 0) { ctx.fillStyle = this.col; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill(); }
        tpx = tx; tpy = ty;
      }
    }
    if (this.zaps.length) {
      ctx.strokeStyle = '#efe8ff'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      for (i = 0; i < this.zaps.length; i++) {
        var zp = this.zaps[i], zo = Bosses.boltPath(zp.x0, zp.y0, zp.x1, zp.y1, zp.sd + Math.floor(Game.time / 0.05), 0.08, 0).p;
        ctx.globalAlpha = Math.min(1, zp.t / 0.12);
        ctx.beginPath();
        for (var zj = 0; zj < zo.length; zj += 3) { if (zj) ctx.lineTo(zo[zj], zo[zj + 1]); else ctx.moveTo(zo[zj], zo[zj + 1]); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (p.tr.squall && World.sea && p.alive && !World.land(p.x, p.y, 0)) {
      var tc = Math.cos(p.ang), ts = Math.sin(p.ang);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      for (i = 0; i < 3; i++) {
        var tf = (Game.time * 1.6 + i / 3) % 1, to = (i - 1) * p.r * 0.9, td = p.r * 0.4 + tf * p.r * 2.4;
        ctx.globalAlpha = 0.6 * Math.sin(tf * Math.PI);
        ctx.beginPath();
        ctx.moveTo(p.x + tc * td - ts * to, p.y + ts * td + tc * to);
        ctx.lineTo(p.x + tc * (td + 18) - ts * to, p.y + ts * (td + 18) + tc * to);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (p.tr.cachalot) {
      for (i = 0; i < this.sonars.length; i++) {
        var sw = this.sonars[i], swk = Math.min(1, (1 - sw.r / N.sonar.r) * 2) * sw.a;
        if (sw.d > 0 || sw.r < 8) continue;
        ctx.strokeStyle = '#ff5ad1'; ctx.lineWidth = 4; ctx.globalAlpha = 0.55 * swk;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.35 * swk;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, Math.max(1, sw.r - 4), 0, Math.PI * 2); ctx.stroke();
        if (sw.r > 60) {
          ctx.strokeStyle = '#ff5ad1'; ctx.lineWidth = 3; ctx.globalAlpha = 0.16 * swk;
          ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r - 30, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.strokeStyle = '#ff5ad1'; ctx.lineWidth = 2;
      for (i = 0; i < Game.enemies.length; i++) {
        var so = Game.enemies[i];
        if (so.dead || !(so.sonU > Game.time)) continue;
        var spop = 1 - Math.min(1, (Game.time - (so.sonA || 0)) / 0.25);
        ctx.globalAlpha = 0.85 + 0.15 * spop;
        ctx.beginPath(); ctx.arc(so.x, so.y, (so.r + 7) * (1 + 0.7 * spop), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (p.tr.driller && p.trs) {
      var dc = Math.cos(p.trs.da), dsn = Math.sin(p.trs.da), bx = p.x + dc * p.r * 0.85, by = p.y + dsn * p.r * 0.85;
      ctx.fillStyle = p.trs.drHit > 0 ? '#ffe0c0' : '#aab2ba';
      ctx.beginPath();
      ctx.moveTo(bx + dc * N.drill.len, by + dsn * N.drill.len);
      ctx.lineTo(bx - dsn * N.drill.w, by + dc * N.drill.w);
      ctx.lineTo(bx + dsn * N.drill.w, by - dc * N.drill.w);
      ctx.closePath(); ctx.fill();
      var den = Game.enemies;
      ctx.lineCap = 'round';
      for (i = 0; i < den.length; i++) {
        var de = den[i], dq = (Game.time - (de.drAt || -9)) / 0.22;
        if (dq < 0 || dq > 1 || de.dead) continue;
        var cx = de.x - Math.cos(de.drA) * de.r, cy = de.y - Math.sin(de.drA) * de.r;
        ctx.strokeStyle = '#ffd890'; ctx.lineWidth = 2.5; ctx.globalAlpha = 1 - dq;
        ctx.beginPath();
        for (var dj = 0; dj < 6; dj++) {
          var dsa = de.drA + Math.PI + (dj % 2 ? 1 : -1) * (0.9 + (dj >> 1) * 0.35), d0 = 4 + dq * (22 + (dj >> 1) * 8);
          ctx.moveTo(cx + Math.cos(dsa) * d0, cy + Math.sin(dsa) * d0);
          ctx.lineTo(cx + Math.cos(dsa) * (d0 + 10), cy + Math.sin(dsa) * (d0 + 10));
        }
        ctx.stroke();
        if (dq < 0.55) { ctx.beginPath(); ctx.arc(cx, cy, 5 + dq * 30, 0, Math.PI * 2); ctx.stroke(); }
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    for (i = 0; i < this.mines.length; i++) {
      var m = this.mines[i];
      if (m.wet) {
        var mb = Math.sin(Game.time * 2.2 + m.bob) * 1.5;
        ctx.strokeStyle = 'rgba(232,251,255,.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(m.x, m.y, 12 + 2 * Math.sin(Game.time * 3 + m.bob), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#c9ccd0'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (var h = 0; h < 5; h++) {
          var ha = h / 5 * Math.PI * 2 + 0.3;
          ctx.moveTo(m.x + Math.cos(ha) * 6, m.y + mb + Math.sin(ha) * 6);
          ctx.lineTo(m.x + Math.cos(ha) * 10, m.y + mb + Math.sin(ha) * 10);
        }
        ctx.stroke();
        ctx.fillStyle = '#30353b';
        ctx.beginPath(); ctx.arc(m.x, m.y + mb, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = m.arm > 0 ? '#7a6a40' : (Math.floor(Game.time * 6) % 2 ? '#ffd27d' : '#fff4d6');
        ctx.beginPath(); ctx.arc(m.x, m.y + mb, 2.5, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      ctx.fillStyle = m.arm > 0 ? '#7a6a40' : (Math.floor(Game.time * 6) % 2 ? '#ffd27d' : '#fff4d6');
      ctx.beginPath(); ctx.arc(m.x, m.y, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#b6e07a'; ctx.lineWidth = 3;
    for (i = 0; i < this.posts.length; i++) {
      var o = this.posts[i];
      ctx.globalAlpha = Math.min(1, o.life);
      ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke();
      ctx.fillStyle = '#3f5c3a';
      ctx.fillRect(o.x1 - 7, o.y1 - 7, 14, 14); ctx.fillRect(o.x2 - 7, o.y2 - 7, 14, 14);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#7ec8ff';
    for (i = 0; i < this.chills.length; i++) {
      var c = this.chills[i];
      ctx.globalAlpha = U.clamp(1 - c.t / (N.chill.t + 0.35), 0, 1);
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(1, c.r), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#c0a8ff';
    for (i = 0; i < this.spears.length; i++) {
      var s = this.spears[i], ca = Math.cos(s.a), sa = Math.sin(s.a);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s.x - ca * 26, s.y - sa * 26); ctx.lineTo(s.x + ca * 8, s.y + sa * 8); ctx.stroke();
      if (!s.fly) {
        ctx.lineWidth = 6; ctx.globalAlpha = Math.min(1, s.life);
        ctx.beginPath(); ctx.moveTo(s.x + sa * N.spear.len / 2, s.y - ca * N.spear.len / 2);
        ctx.lineTo(s.x - sa * N.spear.len / 2, s.y + ca * N.spear.len / 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    if (p.tr.warden) {
      var bx = Math.cos(p.trs.beamA), by = Math.sin(p.trs.beamA);
      ctx.strokeStyle = '#ff4d8d'; ctx.lineWidth = N.beam.w * 1.4; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(p.x + bx * 20, p.y + by * 20); ctx.lineTo(p.x + bx * N.beam.len, p.y + by * N.beam.len); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < this.drops.length; i++) {
      var dr = this.drops[i], dk = 1 - dr.t / N.cargo.tell;
      ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 3; ctx.globalAlpha = 0.4 + 0.4 * dk;
      ctx.beginPath(); ctx.arc(dr.x, dr.y, N.cargo.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.globalAlpha = 0.2 + 0.3 * dk;
      ctx.fillRect(dr.x - 30 * dk, dr.y - 14 * dk, 60 * dk, 28 * dk);
    }
    for (i = 0; i < this.scraps.length; i++) {
      var sp = this.scraps[i], sk = sp.st ? 1 : 1 - sp.t / sp.T, sz = sp.st ? 13 : 5 + 10 * sk;
      if (!sp.st) {
        ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.35 + 0.5 * sk;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, N.rain.r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(sp.x, sp.y, N.rain.r * (1 - sk), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = sp.st ? Math.min(1, sp.t / 0.3) : 1;
      ctx.save(); ctx.translate(sp.x, sp.y - (sp.st ? 0 : 120 * (1 - sk))); ctx.rotate(sp.i * 1.3 + (sp.st ? 0 : Game.time * 6));
      ctx.fillStyle = sp.i % 2 ? '#9a8a70' : '#8a5a3a'; ctx.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < this.watch.length; i++) {
      var w = this.watch[i];
      ctx.globalAlpha = Math.min(1, w.life);
      ctx.strokeStyle = '#2a3038'; ctx.lineWidth = 4;
      for (var wc = 0; wc < 2; wc++) {
        var wa = w.spin + wc * Math.PI, wx = w.x + Math.cos(wa) * N.watch.r, wy = w.y + Math.sin(wa) * N.watch.r;
        ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(wx, wy); ctx.stroke();
        ctx.fillStyle = '#ffe36a';
        ctx.beginPath(); ctx.arc(wx, wy, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#3a3a40';
      ctx.fillRect(w.x - 8, w.y - 8, 16, 16);
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2;
    for (i = 0; i < this.shells.length; i++) {
      var sh = this.shells[i];
      ctx.fillStyle = '#2a2e34'; ctx.strokeStyle = '#ff6a3a';
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (i = 0; i < this.pits.length; i++) {
      var pt = this.pits[i], pr = N.abyss.r * p.st.radius;
      if (pt.up > 0) {
        ctx.fillStyle = '#e8fbff'; ctx.globalAlpha = pt.up / N.abyss.up * 0.6;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pr, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      var pk = 1 - pt.t / N.abyss.tell;
      ctx.strokeStyle = '#5ad8ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.35 + 0.5 * pk;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8fbff';
      for (var pb = 0; pb < 6; pb++) {
        var pa = pb * 2.4 + Game.time * 3, pd = pr * 0.7 * ((pb * 0.37 + Game.time) % 1);
        ctx.beginPath(); ctx.arc(pt.x + Math.cos(pa) * pd, pt.y + Math.sin(pa) * pd, 3 + 2 * pk, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    for (i = 0; i < this.eels.length; i++) {
      var el = this.eels[i], ex0 = el.x, ey0 = el.y, en = el.seg.length;
      ctx.strokeStyle = '#36443f';
      for (var ej = 0; ej < en; ej++) {
        ctx.lineWidth = 13 - 7 * ej / en;
        ctx.beginPath(); ctx.moveTo(ex0, ey0); ctx.lineTo(el.seg[ej].x, el.seg[ej].y); ctx.stroke();
        ex0 = el.seg[ej].x; ey0 = el.seg[ej].y;
      }
      var eca = Math.cos(el.a), esa = Math.sin(el.a);
      ctx.fillStyle = '#4a5a54';
      ctx.beginPath(); ctx.arc(el.x, el.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#62ffb4';
      ctx.beginPath(); ctx.arc(el.x + eca * 4 - esa * 4, el.y + esa * 4 + eca * 4, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(el.x + eca * 4 + esa * 4, el.y + esa * 4 - eca * 4, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd24a';
    for (i = 0; i < this.drones.length; i++) {
      var d = this.drones[i];
      ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
};

Bosses.on('kill', function (e) { var p = Game.player; if (p && e.bd) p.trKill[e.bd.id] = 1; });
Forest.moTrophies();
