var Evo = {
  max: 6,
  list: [
    { id: 'evo_orbit', skill: 'orbit', ic: '●',
      ru: { n: 'ЖЕРНОВА', d: 'Сгустки разлетаются далеко и возвращаются, по пути ранят врагов вдвое сильнее' },
      en: { n: 'MILLSTONES', d: 'Orbs fly far out and come back, damaging enemies twice as hard on the way' },
      nums: function () { var S = Player.SK.orbit; return [['dmg', S.dmg * S.millK, 'throwDmg'], ['rng', S.r + S.out, 'throwR'], ['cd', S.millT + S.fly]]; } },
    { id: 'evo_turret', skill: 'turret', ic: '▣',
      ru: { n: 'БАТАРЕЯ', d: 'Турели встают парами, стреляют ракетами со взрывом и живут вдвое дольше' },
      en: { n: 'BATTERY', d: 'Turrets come in pairs, fire explosive rockets and last twice as long' },
      sea: { tid: 'evo_turret_sea', ic: '⛴',
        ru: { n: 'БАТАРЕЯ', d: 'Катеров вдвое больше, они стреляют ракетами со взрывом' },
        en: { n: 'BATTERY', d: 'Twice as many boats, and they fire explosive rockets' } },
      nums: function (L, p) {
        var D = Spells.N.drone, tech = p && p.char.turret ? 1 : 0, tl = Math.min(L, 3) + tech;
        if (World.sea) return [['n', Math.min(D.max, tl + (L >= 4 ? 1 : 0)) * 2, 'boats'], ['dmg', D.rk], ['r', D.rkR, 'boomR']];
        return [['n', (tl + 1) * 2, 'tur'], ['dmg', D.rk], ['r', D.rkR, 'boomR'], ['t', ((tech ? D.lifeTech : D.life) + Math.max(0, L - 3) * 18) * 2, 'life']];
      } },
    { id: 'evo_chain', skill: 'chain', ic: '⌁',
      ru: { n: 'ГРОЗА', d: 'Молнии с неба бьют врагов рядом, первыми элиту и босса' },
      en: { n: 'STORM', d: 'Lightning from the sky strikes enemies nearby, elites and the boss first' },
      nums: function (L) { var S = Player.SK.storm; return [['n', S.n, 'foes'], ['dmg', S.dmg(L), 'bolt'], ['cd', S.cd]]; } },
    { id: 'evo_nova', skill: 'nova', ic: '֍', swap: true,
      ru: { n: 'ВОРОНКА', d: 'Вместо кольца в гущу врагов летит воронка: тянет всех к центру, ранит и в конце взрывается' },
      en: { n: 'VORTEX', d: 'Instead of a ring a vortex flies into the thick of enemies: it pulls everyone in, damages them and explodes at the end' },
      sea: { tid: 'evo_nova_sea', ic: '֍',
        ru: { n: 'БУРЯ', d: 'Вместо кольца в гущу врагов летит буря: тянет всех к центру, ранит и в конце взрывается' },
        en: { n: 'CYCLONE', d: 'Instead of a ring a storm flies into the thick of enemies: it pulls everyone in, damages them and explodes at the end' } },
      nums: function (L) { var N = Spells.N.swirl; return [['dps', N.tick * L / N.tickT], ['dmg', N.boom * L, 'boomDmg'], ['r', N.R], ['cd', N.cd]]; } },
    { id: 'evo_tether', skill: 'tether', ic: '⌇',
      ru: { n: 'СЕТЬ', d: 'Лучей четыре, каждый жжёт своего врага. Враг погиб - луч сразу цепляет следующего' },
      en: { n: 'WEB', d: 'Four beams, each burns its own enemy. When it dies, the beam jumps to the next one at once' },
      nums: function () { return [['n', Player.SK.tether.n, 'beams']]; } },
    { id: 'evo_burn', skill: 'burn', ic: '♨',
      ru: { n: 'ВЫХЛОП', d: 'Машина оставляет за собой горящую колею, она жжёт всех врагов на ней' },
      en: { n: 'EXHAUST', d: 'The car leaves a burning track that burns all enemies on it' },
      sea: { tid: 'evo_burn_sea', ic: '◈',
        ru: { n: 'МИРАЖ', d: 'Погибшая копия взрывается и ранит всех врагов рядом' },
        en: { n: 'MIRAGE', d: 'A destroyed copy explodes and damages all enemies nearby' } },
      nums: function () {
        if (World.sea) { var G = Spells.N.ghost; return [['n', G.nEvo, 'copies'], ['dmg', G.boom, 'boomDmg'], ['r', G.boomR, 'boomR']]; }
        return [['t', Player.SK.burn.trail, 'trackT']];
      } },
    { id: 'evo_spore', skill: 'spore', ic: '☁',
      ru: { n: 'ЭПИДЕМИЯ', d: 'Враг, погибший у края облака, оставляет новое, вдвое слабее. Сама способность бросает облака реже' },
      en: { n: 'EPIDEMIC', d: 'An enemy that dies at the edge of a cloud leaves a new one, half as strong. The ability itself drops clouds less often' },
      nums: function () { return [['cd', Player.SK.spore.evoCd]]; } },
    { id: 'evo_disc', skill: 'disc', ic: '⊚', swap: true,
      ru: { n: 'ЦИРКУЛЯРКА', d: 'Пилы больше не исчезают: носятся вокруг машины и ранят всех врагов на пути' },
      en: { n: 'BUZZSAW', d: 'Saws never vanish: they race around the car and damage all enemies in their path' },
      nums: function (L) { var N = Spells.N.disc; return [['n', N.circN(L), 'saws'], ['dmg', N.dmg(L)]]; } },
    { id: 'evo_rocket', skill: 'rocket', ic: '⇮', swap: true,
      ru: { n: 'ГРАД', d: 'Ракеты летят веером, каждая в своего крепкого врага, и бьют сильнее' },
      en: { n: 'HAIL', d: 'Rockets fan out, each at its own tough enemy, and hit harder' },
      sea: { tid: 'evo_rocket_sea', ic: '⌓',
        ru: { n: 'ГРАД', d: 'Снаряды летят навесом, каждый в своего крепкого врага, и бьют сильнее' },
        en: { n: 'HAIL', d: 'Shells are lobbed, each at its own tough enemy, and hit harder' } },
      nums: function (L) {
        var N = Spells.N.rocket; return [['n', N.hailN, World.sea ? 'shells' : 'rk'], ['dmg', Math.round(N.dmg(L) * N.hailK)], ['r', N.blast(L)], ['cd', N.hailCd]];
      } },
    { id: 'evo_ram', skill: 'ram', ic: '⇛',
      ru: { n: 'БУЛЬДОЗЕР', d: 'Рывок кончается ударной волной, она ранит и отбрасывает врагов вокруг. Зарядов рывка два' },
      en: { n: 'BULLDOZER', d: 'The dash ends with a shockwave that damages and knocks back enemies around. The dash has two charges' },
      nums: function (L) { var N = Spells.N.ram; return [['n', 2, 'dashQ'], ['dmg', N.waveDmg(L), 'waveDmg'], ['r', N.waveR(L), 'waveR']]; } },
    { id: 'evo_dome', skill: 'dome', ic: '◓',
      ru: { n: 'ЗЕРКАЛО', d: 'Купол отбивает пули обратно во врагов. Отбитая пуля бьёт втрое сильнее пули машины' },
      en: { n: 'MIRROR', d: 'The dome sends bullets back at enemies. A returned bullet hits three times harder than the car\'s own' },
      nums: function () { return [['x', Spells.N.dome.mirK, 'back']]; } },
    { id: 'evo_torpedo', skill: 'torpedo', ic: '↠',
      ru: { n: 'БАРРАКУДЫ', d: 'Торпеда кусает трёх врагов подряд и взрывается на последнем' },
      en: { n: 'BARRACUDAS', d: 'The torpedo bites three enemies in a row and explodes on the last one' },
      nums: function (L) { var N = Spells.N.torp, B = Spells.N.barra; return [['n', B.bites, 'bites'], ['dmg', Math.round(N.dmg(L) * B.bite), 'biteDmg']]; } },
    { id: 'evo_shove', skill: 'shove', ic: '⚄',
      ru: { n: 'ДОМИНО', d: 'Отброшенный враг врезается в соседа: ранены оба, и толчок идёт дальше по цепи' },
      en: { n: 'DOMINO', d: 'A knocked back enemy crashes into its neighbour: both are damaged, and the push travels on' },
      nums: function (L) { var N = Spells.N.dom; return [['dmg', N.dmg(L), 'domDmg'], ['n', N.links, 'links']]; } },
    { id: 'evo_siphon', skill: 'siphon', ic: '❂',
      ru: { n: 'ЧЕРЕЗ КРАЙ', d: 'Лишнее лечение становится щитом. Сбитый щит взрывается и ранит врагов: чем больше урона он взял, тем сильнее' },
      en: { n: 'OVERFLOW', d: 'Extra healing becomes a shield. A broken shield explodes and damages enemies: the more it absorbed, the harder' },
      nums: function (L) { var N = Spells.N.ovf; L = Math.min(L, 3); return [['shP', N.shK * 100, 'shMax'], ['dmg', N.dmg(L), 'boomDmg'], ['r', N.R(L), 'boomR'], ['t', N.brk, 'shPause']]; } },
    { id: 'evo_boom', skill: 'boom', ic: '❉',
      ru: { n: 'ПОЖАР', d: 'Огонь поджигает врагов, а они поджигают соседей. С каждой передачей огонь вдвое слабее и скоро гаснет' },
      en: { n: 'WILDFIRE', d: 'Fire sets enemies ablaze, and they set their neighbours ablaze. Each pass is half as strong and soon burns out' },
      sea: { tid: 'evo_boom_sea', ic: '❉',
        ru: { n: 'ПЕРЕГРЕВ', d: 'Кипяток перегревает врагов, а они перегревают соседей. С каждой передачей жар вдвое слабее и скоро спадает' },
        en: { n: 'OVERHEAT', d: 'Boiling water overheats enemies, and they overheat their neighbours. Each pass is half as strong and soon cools down' } },
      nums: function (L) { var N = Spells.N.wild; return [['dps', Math.round(N.dmg(L) / N.tick), World.sea ? 'hotE' : 'wild'], ['t', N.life, World.sea ? 'hotT' : 'wildT'], ['n', N.gen, World.sea ? 'hotN' : 'pass']]; } },
    { id: 'evo_gaff', skill: 'gaff', ic: '↬',
      ru: { n: 'ЛЕБЁДКА', d: 'Тросов три, каждый хватает своего врага. Притянутый бьётся о землю, волна ранит и раскидывает всех вокруг' },
      en: { n: 'WINCH', d: 'Three cables, each grabs its own enemy. The dragged one slams into the ground, the wave damages and scatters everyone around' },
      nums: function (L) { var N = Spells.N.gaff; return [['n', N.n, 'cables'], ['dmg', N.slam(L), 'land'], ['r', N.slamR(L), 'waveR']]; } },
    { id: 'evo_tire', skill: 'tire', ic: '◉',
      ru: { n: 'ЖЖЁНАЯ РЕЗИНА', d: 'Покрышки горят: бьют сильнее и оставляют полосу огня, она жжёт врагов' },
      en: { n: 'BURNOUT', d: 'Tires are on fire: they hit harder and leave a strip of fire that burns enemies' },
      nums: function (L) { var N = Spells.N.tire; return [['dmg', Math.round(N.dmg(L) * N.evoK)], ['dps', N.fire(L) / Spells.N.fire.tick, 'fire'], ['t', N.fT, 'trailT']]; } },
    { id: 'evo_stash', skill: 'stash', ic: '⛁',
      ru: { n: 'КУБЫШКА', d: 'Заначка копит до трёх зарядов, каждый бьёт сильнее. В босса летят все сразу, элите достаётся сколько нужно, остальные в толпу' },
      en: { n: 'NEST EGG', d: 'The stash holds up to three charges, each hits harder. All of them fly at a boss at once, an elite gets as many as it needs, the rest go into the crowd' },
      nums: function (L) { var N = Spells.N.stash; return [['n', N.n, 'charges'], ['n', Math.round(N.need(L) * N.need2), 'need'], ['dmg', Math.round(N.dmg(L) * N.evoK)]]; } },
    { id: 'evo_anchor', skill: 'anchor', ic: '⛓',
      ru: { n: 'МЁРТВЫЙ ХВАТ', d: 'После круга якорь падает в гущу врагов, ранит всех рядом и подтягивает их к себе' },
      en: { n: 'DEATH GRIP', d: 'After the swing the anchor drops into the thick of enemies, damages everyone nearby and drags them in' },
      nums: function (L) { var N = Spells.N.anchor; return [['dmg', N.land(L), 'land'], ['r', N.gripR, 'pull']]; } },
    { id: 'evo_buddy', skill: 'buddy', ic: '⛐',
      ru: { n: 'БРАТВА', d: 'Братанов двое. Каждый 3-й таран пускает ударную волну, она ранит и раскидывает врагов вокруг' },
      en: { n: 'CREW', d: 'Now there are two bros. Every 3rd ram sends out a shockwave that damages and scatters enemies around' },
      nums: function (L) { var N = Spells.N.buddy; return [['n', N.nEvo, 'bros'], ['dmg', N.waveDmg(L), 'waveDmg'], ['r', N.waveR(L), 'waveR']]; } },
    { id: 'evo_snare', skill: 'snare', ic: '✳',
      ru: { n: 'КОЛЮЧКА', d: 'Враг, погибший в капкане, оставляет колючую проволоку: она ранит и держит других врагов' },
      en: { n: 'BARBWIRE', d: 'An enemy that dies in a snare leaves barbed wire that damages and holds other enemies' },
      nums: function (L) { var N = Forest.skN.snare.barb; return [['dmg', N.dmg(L), 'wire'], ['t', N.life, 'wireT']]; } },
    { id: 'evo_liftoff', skill: 'liftoff', ic: '⇪',
      ru: { n: 'ПЕРЕГРУЗКА', d: 'Плита срабатывает трижды, а упавший враг бьёт соседей ударной волной' },
      en: { n: 'OVERLOAD', d: 'The pad works three times, and a fallen enemy hits its neighbours with a shockwave' },
      nums: function (L) { var N = Forest.skN.liftoff.over; return [['n', N.n, 'times'], ['dmg', N.wave(L), 'fallWave'], ['r', N.r, 'waveR']]; } },
    { id: 'evo_plasma', skill: 'plasma', ic: '⚛',
      ru: { n: 'СИНТЕЗ', d: 'Шары сливаются в один большой: он бьёт сильнее, достаёт больше врагов и живёт дольше' },
      en: { n: 'FUSION', d: 'Orbs merge into one big orb: it hits harder, reaches more enemies and lasts longer' },
      nums: function (L) {
        var N = Forest.skN.plasma, F = N.fuse; return [['dps', Math.round(N.dmg(L) * Math.pow(F.kD, F.max) / N.tick), 'bigDps'], ['n', N.n + F.max, 'targets']];
      } },
    { id: 'evo_stealth', skill: 'stealth', ic: '◑',
      ru: { n: 'ЗАСАДА', d: 'Каждый враг, убитый из невидимости, продлевает её на 0.3 секунды' },
      en: { n: 'AMBUSH', d: 'Every enemy killed from stealth extends it by 0.3 seconds' },
      nums: function () { var N = Forest.skN.stealth.amb; return [['t', N.max, 'hideMax']]; } },
    { id: 'evo_zenit', skill: 'zenit', ic: '❊',
      ru: { n: 'ОБСТРЕЛ', d: 'Искр в каждом хлопке шесть, и они сами находят врагов на земле и в воздухе' },
      en: { n: 'BARRAGE', d: 'Each burst throws six sparks, they find enemies on the ground and in the air by themselves' },
      nums: function () { return [['n', Forest.skN.zenit.rain.n, 'sparks']]; } },
    { id: 'evo_pistol', gun: 'pistol', ic: '⇉',
      ru: { n: 'ДВУСТВОЛ', d: 'Пушка стреляет парой пуль. Каждый 4-й залп пробивает всех врагов на линии' },
      en: { n: 'DOUBLE BARREL', d: 'The gun fires bullets in pairs. Every 4th volley goes through all enemies in line' },
      nums: function (L, p) { return [['n', (p ? p.gun.count + p.st.count : 1) * 2, 'bul']]; } },
    { id: 'evo_smg', gun: 'smg', ic: '≋',
      ru: { n: 'ШКВАЛ', d: 'Каждая пуля ещё раз отскакивает в соседнего врага' },
      en: { n: 'SQUALL', d: 'Every bullet bounces once more to an enemy nearby' },
      nums: function (L, p) { return [['n', (p ? p.st.ricochet : 0) + 1, 'bounce']]; } },
    { id: 'evo_scatter', gun: 'scatter', ic: '✺',
      ru: { n: 'ВИХРЬ', d: 'Каждый 3-й выстрел выпускает ещё и кольцо дробин во все стороны' },
      en: { n: 'WHIRL', d: 'Every 3rd shot also releases a ring of pellets in all directions' },
      nums: function () { return [['n', Player.SK.whirl.n, 'pellets']]; } },
    { id: 'evo_rail', gun: 'rail', ic: '⟶',
      ru: { n: 'РЕЛЬСА', d: 'Пуля пробивает всех врагов на линии, а её след горит и жжёт их' },
      en: { n: 'RAIL', d: 'The bullet goes through all enemies in line, and its trail burns them' },
      nums: function () { var S = Player.SK.rail; return [['dmgB', Math.round(S.k / S.tick * 100), 'trace'], ['t', S.life, 'traceT']]; } },
    { id: 'evo_flak', gun: 'flak', ic: '❋',
      ru: { n: 'КАССЕТА', d: 'Взрыв раскидывает мини-заряды, они взрываются рядом и ранят врагов' },
      en: { n: 'CLUSTER', d: 'The blast scatters mini-charges that explode nearby and damage enemies' },
      nums: function () { var S = Player.SK.cluster; return [['n', S.n, 'charges'], ['dmgB', S.k * 100, 'boomDmg'], ['r', S.r, 'boomR']]; } }
  ],

  key: function (ev) { return ev.skill || ev.gun; },

  look: function (sea) { Skills.look.call({ list: this.list }, sea); },

  of: function (key) {
    for (var i = 0; i < this.list.length; i++) if (this.key(this.list[i]) === key) return this.list[i];
    return null;
  },

  level: function (p, id) { return id === 'turret' ? p.st.turret : (p.skills[id] || 0); },

  offer: function (p, count, free) {
    var pool = [];
    if (!free && p.evoN >= this.max + (p.evoX | 0)) return pool;
    for (var i = 0; i < this.list.length; i++) {
      var ev = this.list[i], k = this.key(ev);
      if (p.evo[k]) continue;
      if (ev.skill && this.level(p, ev.skill) < 2) continue;
      if (ev.gun && ev.gun !== p.gun.id) continue;
      pool.push(ev);
    }
    var out = [];
    count = count || 3;
    while (out.length < count && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  },

  take: function (p, ev) {
    var k = this.key(ev);
    if (p.evo[k]) return;
    p.evo[k] = 1;
    p.evoN++;
    if (k === 'turret') for (var i = 0; i < Game.turrets.length; i++) Game.turrets[i].life *= 2;
    if (k === 'siphon') { p.st.shK = Spells.N.ovf.shK; p.sh = Player.shCap(p); }
    if (k === 'ram') p.dashQ = 1;
    FX.ring(p.x, p.y, 20, 260, '#f2c46a', 0.7, 6);
    FX.burst(p.x, p.y, 24, '#f2c46a', 240, 0.6, 4);
  },

  base: function (p, ev) {
    if (ev.gun) return I18N.name(p.gun);
    var s = Skills.byId(ev.skill);
    return I18N.name(s) + ' ' + Math.min(this.level(p, ev.skill), s.max) + '/' + s.max;
  },

  none: function (p, n) { return window.Trophy ? Trophy.offer(p, n === undefined ? 3 : n) : []; },

  cards: function (p, opt) {
    opt = opt || {};
    var c = opt.noEvo ? [] : this.offer(p, 3);
    if (c.length < 3 && !opt.noTrophy) c = c.concat(this.none(p, 3 - c.length));
    return c;
  },

  pick: function (p, card) {
    if (card.boss) Trophy.take(p, card);
    else this.take(p, card);
  }
};

Bosses.on('kill', function () { if (Game.running && !Game.over) Game.pendingEvo++; });
