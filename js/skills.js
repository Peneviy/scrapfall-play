var Skills = {
  list: [
    {
      id: 'split', max: 4, w: 10, rar: 'rare', ic: '⟩⟩', col: '#ffd27d',
      syn: ['rapid', 'triple'],
      ru: { n: 'Расщепитель', d: 'Пушка выпускает на 1 пулю больше, пули летят веером' },
      en: { n: 'Splitter', d: 'The gun fires 1 more bullet, bullets fan out' },
      apply: function (p) { p.st.count += 1; p.st.spread += 0.06; },
      nums: function (L, p) { return [['n', (p ? p.gun.count : 1) + L, 'bul']]; },
    },
    {
      id: 'triple', max: 2, w: 7, rar: 'rare', ic: '✵', col: '#ffd27d',
      syn: ['split', 'rapid'],
      ru: { n: 'Веер во все стороны', d: 'Пушка стреляет ещё и назад, со 2-го уровня и вбок' },
      en: { n: 'All directions', d: 'The gun also fires backwards, from level 2 sideways too' },
      apply: function (p) { p.st.arcs += 1; },
      nums: function (L) { return [['n', L > 1 ? 4 : 2, 'dirs'], ['dmgB', CFG.aim.arcDamage * 100, 'side']]; },
    },
    {
      id: 'splash', max: 3, w: 9, rar: 'rare', ic: '◉', col: '#f0a24a',
      syn: ['nova', 'burn', 'flak'],
      ru: { n: 'Осколки', d: 'В каждом 3-м залпе одна пуля взрывается и ранит всех врагов рядом' },
      en: { n: 'Frag rounds', d: 'In every 3rd volley one bullet explodes and damages all enemies nearby' },
      apply: function (p) { p.st.splash += 1; },
      nums: function (L) { return [['dmgB', CFG.frag.dmg * 100, 'boomDmg'], ['r', CFG.frag.r0 + CFG.frag.rPer * L, 'boomR']]; },
    },
    {
      id: 'pierce', max: 3, w: 9, rar: 'common', ic: '→', col: '#ffd27d',
      syn: ['ricochet', 'crit'],
      ru: { n: 'Сердечник', d: 'Пуля пробивает врага насквозь и летит в следующего' },
      en: { n: 'Hard core', d: 'The bullet goes through an enemy and hits the next one' },
      apply: function (p) { p.st.pierce += 1; },
      nums: function (L, p) { return [['n', (p ? p.gun.pierce : 0) + L, 'pierce']]; },
    },
    {
      id: 'ricochet', max: 2, w: 7, rar: 'rare', ic: '↻', col: '#ffd27d',
      syn: ['pierce', 'chain'],
      ru: { n: 'Рикошет', d: 'Пуля ранит врага и отскакивает в соседнего' },
      en: { n: 'Ricochet', d: 'The bullet damages an enemy and bounces to the next one' },
      apply: function (p) { p.st.ricochet += 1; },
      nums: function (L) { return [['n', L, 'bounce']]; },
    },
    {
      id: 'rapid', max: 5, w: 12, rar: 'common', ic: '▶▶', col: '#ffd27d',
      syn: ['split', 'crit'],
      ru: { n: 'Смазка', d: 'Пушка стреляет чаще' },
      en: { n: 'Grease', d: 'The gun fires faster' },
      apply: function (p) { p.st.rate *= 0.85; },
      nums: function (L) { return [['rate', Math.round((1 / Math.pow(0.85, L) - 1) * 100)]]; },
    },
    {
      id: 'heavy', max: 5, w: 12, rar: 'common', ic: '■', col: '#ffd27d',
      syn: ['crit', 'rapid'],
      ru: { n: 'Тяжёлые пули', d: 'Пушки, способности и трофеи машины бьют сильнее' },
      en: { n: 'Heavy slugs', d: 'The car\'s guns, abilities and trophies hit harder' },
      apply: function (p) { p.st.dmg *= 1.26; },
      nums: function (L) { return [['dmgP', Math.round((Math.pow(1.26, L) - 1) * 100)]]; },
    },
    {
      id: 'crit', max: 4, w: 9, rar: 'common', ic: '✖', col: '#ffd27d',
      syn: ['heavy', 'pierce'],
      ru: { n: 'Слабое место', d: 'Пуля чаще попадает в слабое место и ранит врага вдвое сильнее' },
      en: { n: 'Weak spot', d: 'Bullets hit the weak spot more often and deal double damage' },
      apply: function (p) { p.st.crit += 0.1; },
      nums: function (L) { return [['crit', 5 + L * 10], ['x', 2, 'critX']]; },
    },
    {
      id: 'orbit', kind: 'spell', max: 5, w: 8, rar: 'epic', ic: '●', col: '#b07ef5',
      syn: ['turret', 'chain', 'burn'],
      ru: { n: 'Спутник', d: 'Сгустки энергии кружат вокруг машины и ранят врагов, которых задели. С уровнем их больше' },
      en: { n: 'Satellite', d: 'Energy orbs circle the car and damage enemies they touch. Each level adds an orb' },
      apply: function (p) { p.st.orbit += 1; },
      nums: function (L) { var S = Player.SK.orbit; return [['n', L, 'orbs'], ['dmg', S.dmg], ['r', S.r]]; },
    },
    {
      id: 'turret', kind: 'spell', max: 5, w: 8, rar: 'epic', ic: '▣', col: '#b07ef5',
      syn: ['orbit', 'chain'],
      ru: { n: 'Турель', d: 'Раз в 10 секунд машина ставит турель: она стреляет по врагам и подбирает опыт. С уровнем турели учатся новому' },
      en: { n: 'Turret', d: 'Every 10 seconds the car sets up a turret: it shoots enemies and picks up XP. With levels turrets learn new tricks' },
      sea: { tid: 'drone', ic: '⛴',
        ru: { n: 'Дрон-катер', d: 'За машиной ходит катер: стреляет по врагам и подбирает опыт. На острове машина ставит турель. С уровнем катеров больше' },
        en: { n: 'Drone boat', d: 'A gunboat follows the car, shoots enemies and picks up XP. On an island the car sets up a turret. With levels there are more boats' } },
      apply: function (p, l) { if (l <= 3) p.st.turret += 1; else p.st.turretLife += 18; },
      nums: function (L, p) {
        var D = Spells.N.drone, tech = p && p.char.turret ? 1 : 0, tl = Math.min(L, 3) + tech, dr = ['!', 0, 'dr' + Math.min(L + tech, 5)];
        if (World.sea) return [['n', Math.min(D.max, tl + (L >= 4 ? 1 : 0)), 'boats'], ['dmg', D.dmg], dr];
        return [['n', tl + 1, 'tur'], ['dmg', D.dmg], ['t', (tech ? D.lifeTech : D.life) + Math.max(0, L - 3) * 18, 'life'], dr];
      },
    },
    {
      id: 'chain', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⌁', col: '#b07ef5',
      syn: ['turret', 'orbit', 'tether'],
      ru: { n: 'Разряд', d: 'Пуля попадает во врага и бьёт молнией его соседей. С уровнем молния достаёт больше врагов' },
      en: { n: 'Arc', d: 'The bullet hits an enemy and zaps its neighbours. With levels the lightning reaches more enemies' },
      sea: { tid: 'chain_sea', ic: '⌁',
        ru: { n: 'Разряд', d: 'Пуля попадает во врага и бьёт молнией его соседей. На воде со 2-го уровня между ними висит сеть и замедляет врагов' },
        en: { n: 'Arc', d: 'The bullet hits an enemy and zaps its neighbours. On water from level 2 a net hangs between them and slows enemies' } },
      apply: function (p) { p.st.chain += 1; },
      nums: function (L) {
        var a = [['n', L, 'hops'], ['dmgB', Player.SK.chain.k * 100]];
        if (World.sea && L >= 2) a.push(['t', Spells.N.net.life(L), 'netT'], ['slow', Player.SK.frost.slow]);
        return a;
      },
    },
    {
      id: 'boots', def: true, max: 4, w: 11, rar: 'common', ic: '▲', col: '#6fe3c3',
      ru: { n: 'Подошвы', d: 'Машина едет быстрее' },
      en: { n: 'Soles', d: 'The car drives faster' },
      sea: { tid: 'boots_sea', ic: '▲',
        ru: { n: 'Винты', d: 'Машина плывёт быстрее' },
        en: { n: 'Propellers', d: 'The car sails faster' } },
      apply: function (p) { p.st.speed *= 1.08; },
      nums: function (L) { return [['sp', Math.round((Math.pow(1.08, L) - 1) * 100)]]; },
    },
    {
      id: 'plate', def: true, max: 5, w: 11, rar: 'common', ic: '⬟', col: '#7ee08a',
      syn: ['regen', 'thorns'],
      ru: { n: 'Броневставка', d: 'Здоровья у машины больше, и она сразу чинится на столько же' },
      en: { n: 'Armor insert', d: 'The car has more health and is repaired by as much right away' },
      apply: function (p) { p.st.maxHp += 28; p.heal(28); },
      nums: function (L) { return [['hp', L * 28]]; },
    },
    {
      id: 'regen', def: true, max: 3, w: 8, rar: 'rare', ic: '✚', col: '#7ee08a',
      syn: ['vamp', 'plate'],
      ru: { n: 'Нанопаста', d: 'Машина понемногу чинится сама' },
      en: { n: 'Nanopaste', d: 'The car slowly repairs itself' },
      apply: function (p) { p.st.regen += 0.45; },
      nums: function (L) { return [['healS', L * 0.45]]; },
    },
    {
      id: 'magnet', def: true, max: 3, w: 9, rar: 'common', ic: '⌘', col: '#6fe3c3',
      ru: { n: 'Улов', d: 'Машина подбирает всё издалека и получает больше опыта. Лом и усилители с земли сами летят к ней' },
      en: { n: 'Haul', d: 'The car picks things up from afar and gains more XP. Scrap and power-ups on the ground fly to it' },
      apply: function (p, l) { p.st.pickup *= 1.4; p.st.xp *= 1.12; if (l !== 2) p.st.grab += 1; },
      nums: function (L) { return [['pick', Math.round((Math.pow(1.4, L) - 1) * 100)], ['grab', 70 + (L >= 3 ? 2 : 1) * 80], ['xp', Math.round((Math.pow(1.12, L) - 1) * 100)]]; },
    },
    {
      id: 'frost', def: true, max: 2, w: 6, rar: 'rare', ic: '❄', col: '#7ec8ff',
      syn: ['burn', 'thorns', 'nova'],
      ru: { n: 'Морозильник', d: 'Враги рядом с машиной двигаются медленнее' },
      en: { n: 'Chiller', d: 'Enemies near the car move slower' },
      apply: function (p) { p.st.frost += 1; },
      nums: function (L) { var S = Player.SK.frost; return [['slow', S.slow], ['r', S.r(L)]]; },
    },
    {
      id: 'thorns', def: true, max: 2, w: 6, rar: 'rare', ic: '✹', col: '#f0a24a',
      syn: ['plate', 'frost'],
      ru: { n: 'Отдача', d: 'Удар по машине ранит и отбрасывает всех врагов рядом' },
      en: { n: 'Kickback', d: 'A hit on the car damages and knocks back all enemies nearby' },
      apply: function (p) { p.st.thorns += 1; },
      nums: function (L) { var T = Player.TH; return [['dmg', T.dmg * L], ['r', T.r0 + L * T.rL]]; },
    },
    {
      id: 'vamp', def: true, max: 3, w: 6, rar: 'epic', ic: '♥', col: '#7ee08a',
      syn: ['regen', 'plate'],
      ru: { n: 'Падальщик', d: 'Убитый враг иногда роняет аптечку, она лечит машину' },
      en: { n: 'Scavenger', d: 'A killed enemy sometimes drops a medkit that heals the car' },
      vampK: [0.02, 0.035, 0.05],
      apply: function (p, l) { var K = this.vampK; p.st.vamp += K[l - 1] - (l > 1 ? K[l - 2] : 0); },
      nums: function (L) { return [['ch', this.vampK[Math.min(L, 3) - 1] * 100], ['heal', Game.healP * 100]]; },
    },
    {
      id: 'siphon', kind: 'spell', def: true, max: 3, w: 3, rar: 'leg', ic: '♡', col: '#b07ef5',
      syn: ['vamp', 'regen'],
      ru: { n: 'ОТБОР', d: 'Каждое 20-е убийство лечит машину' },
      en: { n: 'SIPHON', d: 'Every 20th kill heals the car' },
      healP: [0.02, 0.03, 0.04],
      apply: function (p) { p.st.siphon += 1; },
      nums: function (L) { return [['heal', this.healP[Math.min(L, 3) - 1] * 100]]; },
    },
    {
      id: 'dash', def: true, max: 2, w: 7, rar: 'common', ic: '↯', col: '#6fe3c3',
      ru: { n: 'Рывок', d: 'Рывок перезаряжается быстрее' },
      en: { n: 'Dash tune', d: 'The dash recharges faster' },
      apply: function (p) { p.st.dashCd *= 0.65; },
      nums: function (L) { return [['cdP', Math.round((1 - Math.pow(0.65, L)) * 100)]]; },
    },
    {
      id: 'nova', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '◎', col: '#ffd27d',
      syn: ['burn', 'splash', 'frost'],
      ru: { n: 'КОЛЬЦО', d: 'От машины расходится ударное кольцо, оно ранит и отбрасывает всех врагов вокруг' },
      en: { n: 'RING', d: 'A shock ring spreads from the car, it damages and knocks back all enemies around' },
      apply: function (p) { p.st.nova += 1; },
      nums: function (L) { var S = Player.SK.nova; return [['dmg', S.dmg(L)], ['r', S.r(L)], ['cd', S.cd]]; },
    },
    {
      id: 'tether', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '⌇', col: '#b07ef5',
      syn: ['chain', 'frost'],
      ru: { n: 'ЛЕНТА', d: 'Луч цепляется за ближайшего врага, жжёт и замедляет его' },
      en: { n: 'TETHER', d: 'A beam latches onto the nearest enemy, burns and slows it' },
      apply: function (p) { p.st.tether += 1; },
      nums: function (L) { var S = Player.SK.tether; return [['dps', S.dps(L)], ['rng', S.R(L)], ['slow', Player.SK.frost.slow]]; },
    },
    {
      id: 'spore', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '☁', col: '#7ee08a',
      ru: { n: 'СПОРЫ', d: 'Ядовитое облако падает в гущу врагов, ранит и замедляет всех внутри' },
      en: { n: 'SPORES', d: 'A poison cloud drops into the thick of enemies, damages and slows everyone inside' },
      apply: function (p) { p.st.spore += 1; },
      nums: function (L) { var S = Player.SK.spore; return [['dps', S.dmg(L) / S.tick], ['r', S.r(L)], ['slow', Player.SK.frost.slow], ['cd', S.cd]]; },
    },
    {
      id: 'burn', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '♨', col: '#ff7a5c',
      syn: ['nova', 'frost', 'thorns'],
      ru: { n: 'ГОРН', d: 'Машина жжёт всех врагов вокруг себя' },
      en: { n: 'FORGE', d: 'The car burns all enemies around it' },
      sea: { tid: 'ghosts', ic: '◈', col: '#7fe7ff',
        ru: { n: 'ИЛЛЮЗИИ', d: 'Рядом плывёт копия машины: стреляет слабее и уводит врагов на себя. Разбитая копия возвращается. С 3-го уровня копий две' },
        en: { n: 'ILLUSIONS', d: 'A copy of the car sails nearby: it shoots weaker and draws enemies away. A destroyed copy comes back. From level 3 there are two' } },
      apply: function (p) { p.st.burn += 1; },
      nums: function (L) {
        if (World.sea) { var G = Spells.N.ghost; return [['n', G.n(L), 'copies'], ['dmgG', Math.round(G.dmgK(L) * 100), 'copyDmg'], ['t', G.back(L), 'fix']]; }
        var S = Player.SK.burn; return [['dps', S.dmg(L) / S.tick], ['r', S.r(L)]];
      },
    },
    {
      id: 'disc', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⊚', col: '#ffb35c',
      syn: ['ricochet', 'orbit'],
      ru: { n: 'ДИСК', d: 'Пила летит в ближайшего врага, отскакивает от врагов и стен и ранит всех на пути. С уровнем пил больше' },
      en: { n: 'DISC', d: 'A saw flies at the nearest enemy, bounces off enemies and walls and damages everyone in its path. With levels there are more saws' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.disc; return [['n', N.n(L), 'saws'], ['dmg', N.dmg(L)], ['n', N.hops, 'bounce'], ['cd', N.cd(L)]]; },
    },
    {
      id: 'rocket', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⇮', col: '#ffb35c',
      syn: ['splash', 'turret'],
      ru: { n: 'РАКЕТЫ', d: 'Ракеты сами летят в самого крепкого врага, взрыв ранит всех рядом с ним. С уровнем ракет больше' },
      en: { n: 'ROCKETS', d: 'Rockets home in on the toughest enemy, the blast damages everyone near it. With levels there are more rockets' },
      sea: { tid: 'mortar', ic: '⌓',
        ru: { n: 'МОРТИРА', d: 'Снаряды летят навесом в самого крепкого врага и ранят всех рядом с ним. Место падения видно заранее' },
        en: { n: 'MORTAR', d: 'Shells are lobbed at the toughest enemy and damage everyone near it. The landing spot shows in advance' } },
      apply: function () {},
      nums: function (L) { var N = Spells.N.rocket; return [['n', N.n(L), World.sea ? 'shells' : 'rk'], ['dmg', N.dmg(L)], ['r', N.blast(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'ram', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '⇛', col: '#ffb35c',
      syn: ['dash', 'plate', 'thorns'],
      ru: { n: 'ТАРАН', d: 'Рывок ранит и отбрасывает всех врагов на пути и перезаряжается быстрее' },
      en: { n: 'RAM', d: 'The dash damages and knocks back all enemies in its path and recharges faster' },
      apply: function (p) { p.st.dashCd *= Spells.N.ram.cdK; },
      nums: function (L) { var N = Spells.N.ram; return [['dmg', N.dmg(L)], ['cdP', Math.round((1 - Math.pow(N.cdK, L)) * 100)]]; },
    },
    {
      id: 'dome', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '◓', col: '#7ee0ff',
      syn: ['plate', 'regen', 'thorns'],
      ru: { n: 'КУПОЛ', d: 'Вокруг машины раскрывается купол: ранит и отталкивает врагов и гасит их пули' },
      en: { n: 'DOME', d: 'A dome opens around the car: it damages and pushes enemies away and stops their bullets' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.dome; return [['dmg', N.dmg(L)], ['r', N.r(L)], ['t', N.dur(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'shove', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '≈', col: '#8fdcff',
      syn: ['dome', 'frost', 'ram'],
      ru: { n: 'ТОЛЧОК', d: 'От машины расходится волна: ранит и отбрасывает врагов и разворачивает их пули' },
      en: { n: 'SHOVE', d: 'A wave spreads from the car: it damages and knocks back enemies and turns their bullets away' },
      sea: { tid: 'shove_sea', ic: '≈',
        ru: { n: 'ТОЛЧОК', d: 'От машины расходится волна: ранит и отбрасывает врагов, разворачивает их пули и толкает мины' },
        en: { n: 'SHOVE', d: 'A wave spreads from the car: it damages and knocks back enemies, turns their bullets away and pushes mines' } },
      apply: function () {},
      nums: function (L) { var N = Spells.N.shove; return [['dmg', N.dmg(L)], ['r', N.r(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'torpedo', kind: 'spell', only: 'sea', max: 5, w: 7, rar: 'epic', ic: '⇝', col: '#7fe7ff',
      syn: ['rocket', 'chain', 'shove'],
      ru: { n: 'ТОРПЕДЫ', d: 'Торпеда идёт под водой к ближайшему врагу и взрывается под ним: ранит всех рядом, мелочь глушит. С уровнем торпед больше' },
      en: { n: 'TORPEDOES', d: 'A torpedo runs underwater to the nearest enemy and explodes under it: damages everyone nearby and stuns small ones. Each level adds a torpedo' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.torp; return [['n', N.n(L), 'torp'], ['dmg', N.dmg(L)], ['r', N.R(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'boom', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '✸', col: '#ff8a3c',
      syn: ['splash', 'rocket', 'nova'],
      ru: { n: 'БЕНЗОБАК', d: 'Убитый враг иногда взрывается и оставляет лужу огня: взрыв и огонь ранят врагов рядом' },
      en: { n: 'FUEL TANK', d: 'A killed enemy sometimes explodes and leaves a pool of fire: the blast and the fire damage enemies nearby' },
      sea: { tid: 'boom_sea', ic: '✸', col: '#cfeeff',
        ru: { n: 'КОТЁЛ', d: 'У потопленного врага иногда рвётся котёл: столб пара и кипящая вода ранят врагов рядом' },
        en: { n: 'BOILER', d: 'The boiler of a sunk enemy sometimes bursts: the steam blast and boiling water damage enemies nearby' } },
      apply: function () {},
      nums: function (L) {
        var N = Spells.N.boom, F = Spells.N.fire; return [['ch', Math.round(N.ch(L) * 100)], ['dmg', N.dmg(L), 'boomDmg'], ['r', N.R(L), 'boomR'], ['dps', F.dmg(L) / F.tick, World.sea ? 'boil' : 'fire']];
      },
    },
    {
      id: 'bullbar', def: true, only: 'scrap', max: 3, w: 8, rar: 'rare', ic: '≣', col: '#ffd27d',
      syn: ['ram', 'thorns', 'plate'],
      ru: { n: 'Кенгурятник', d: 'Враг, который врезался в машину, сам получает урон, а машине достаётся меньше' },
      en: { n: 'Bull bar', d: 'An enemy that rams the car takes damage itself, and the car takes less' },
      apply: function (p) { p.st.parry += Spells.N.bull.parry; },
      nums: function (L) { var N = Spells.N.bull; return [['dmg', N.dmg(L), 'foeDmg'], ['armM', Math.round(N.parry * L * 100), 'crash']]; },
    },
    {
      id: 'turbo', only: 'scrap', max: 3, w: 8, rar: 'rare', ic: '⇶', col: '#5fd0ff',
      syn: ['dash', 'ram', 'rapid'],
      ru: { n: 'Нитро', d: 'После рывка машина стреляет и едет быстрее' },
      en: { n: 'Nitro', d: 'After a dash the car shoots and drives faster' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.turbo; return [['rate', Math.round(N.rate(L) * 100)], ['sp', Math.round(N.sp(L) * 100)], ['t', N.t]]; },
    },
    {
      id: 'sail', only: 'sea', max: 3, w: 8, rar: 'rare', ic: '◭', col: '#bff4ff',
      syn: ['boots', 'heavy', 'torpedo'],
      ru: { n: 'Парус', d: 'Пока машина маневрирует, её урон и ход растут. Остановка всё сбрасывает' },
      en: { n: 'Sail', d: 'While the car keeps turning, its damage and speed grow. Stopping resets them' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.sail; return [['dmgP', Math.round(N.dmg(L) * 100), 'dmgMax'], ['sp', Math.round(N.sp(L) * 100), 'spMax']]; },
    },
    {
      id: 'bilge', def: true, only: 'sea', max: 3, w: 8, rar: 'rare', ic: '≋', col: '#7fe7ff',
      syn: ['thorns', 'siphon', 'plate'],
      ru: { n: 'Помпа', d: 'Щит машины больше. Удар в щит пускает струю в ближайшего врага: она ранит и отбрасывает всех на пути' },
      en: { n: 'Pump', d: 'The car has more shield. A hit on it shoots a jet at the nearest enemy: it damages and knocks back everyone in its path' },
      apply: function (p) { var n = Spells.N.jet.sh; p.st.shMax += n; Player.shAdd(p, n); },
      nums: function (L) { var N = Spells.N.jet; return [['sh', N.sh * L], ['dmg', N.dmg(L), 'jet'], ['rng', N.len, 'jetL'], ['cd', N.cd(L)]]; },
    },
    {
      id: 'stash', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '⛃', col: '#f2c46a',
      syn: ['boom', 'nova', 'chain'],
      ru: { n: 'ЗАНАЧКА', d: 'Убийства копят заряд. Набрался - узел лома летит в гущу врагов, ранит и отбрасывает всех рядом' },
      en: { n: 'STASH', d: 'Kills fill a charge. When it is full, a bundle of scrap flies into the thick of enemies, damages and knocks back everyone nearby' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.stash; return [['n', N.need(L), 'need'], ['dmg', N.dmg(L)], ['r', N.R(L)]]; },
    },
    {
      id: 'tire', kind: 'spell', only: 'scrap', max: 5, w: 6, rar: 'epic', ic: '◍', col: '#ffb04a',
      syn: ['boom', 'ram', 'shove'],
      ru: { n: 'ПОКРЫШКИ', d: 'По ходу машины катится покрышка: ранит и толкает всех на пути и отскакивает от стен. С уровнем покрышек больше' },
      en: { n: 'TIRES', d: 'A tire rolls ahead of the car: it damages and shoves everyone in its path and bounces off walls. With levels there are more tires' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.tire; return [['n', N.n(L), 'tires'], ['dmg', N.dmg(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'gaff', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '↩', col: '#b6f06a',
      syn: ['shove', 'ram', 'dome'],
      ru: { n: 'КРЮК', d: 'Трос хватает самого крепкого врага рядом, подтаскивает к машине и глушит, а всех на пути ранит. Босса только ранит' },
      en: { n: 'HOOK', d: 'A cable grabs the toughest enemy nearby, drags it to the car and stuns it, and damages everyone in the way. Bosses only take damage' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.gaff; return [['n', N.n1(L), 'cables'], ['dmg', N.dmg(L)], ['stun', N.stun], ['cd', N.cd(L)]]; },
    },
    {
      id: 'anchor', kind: 'spell', only: 'sea', max: 5, w: 6, rar: 'epic', ic: '⚓', col: '#9fd0e6',
      syn: ['torpedo', 'shove', 'gaff'],
      ru: { n: 'ЯКОРЬ', d: 'Якорь на цепи делает круг вокруг машины, ранит и отбрасывает всех врагов. Босса только ранит' },
      en: { n: 'ANCHOR', d: 'An anchor on a chain swings a full circle around the car, damages and knocks back all enemies. Bosses only take damage' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.anchor; return [['dmg', N.dmg(L)], ['r', N.R(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'buddy', kind: 'spell', only: 'scrap', max: 5, w: 6, rar: 'epic', ic: '⛟', col: '#f5821f',
      syn: ['ram', 'turret', 'shove'],
      ru: { n: 'БРАТАН', d: 'Рядом ездит маленькая тачка и таранит врагов: ранит и отбрасывает. Враги бьют и её, разбитая чинится и возвращается' },
      en: { n: 'BRO', d: 'A small car drives alongside and rams enemies: damages and knocks them back. Enemies attack it too, once wrecked it gets repaired and returns' },
      apply: function () {},
      nums: function (L) { var N = Spells.N.buddy; return [['dmg', N.dmg(L), 'hitDmg'], ['hpC', Math.round(N.hpK(L) * 100)], ['t', N.back(L), 'fix']]; },
    },
    {
      id: 'snare', kind: 'spell', only: 'forest', max: 5, w: 6, rar: 'epic', ic: '⬡', col: '#ffd27d',
      syn: ['splash', 'spore', 'boom'],
      ru: { n: 'КАПКАН', d: 'Капкан захлопывается под густой толпой, держит и ранит всех, кто внутри и кто заехал. Босса только ранит. С уровнем капканов больше' },
      en: { n: 'SNARE', d: 'A snare snaps shut under the thickest crowd, holds and damages everyone inside and everyone who drives in. Bosses only take damage. With levels there are more snares' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.snare; return [['n', N.n(L), 'traps'], ['dmg', N.dmg(L)], ['hold', N.hold], ['cd', N.cd(L)]]; },
    },
    {
      id: 'liftoff', kind: 'spell', only: 'forest', max: 5, w: 6, rar: 'epic', ic: '⇧', col: '#7fe6ff',
      syn: ['heavy', 'rapid', 'crit'],
      ru: { n: 'ВЗЛЁТ', d: 'Машина оставляет плиту. Кто заехал, взлетает и падает с уроном, а волна вокруг ранит всех и раскидывает мелочь. Летящего вторая пушка бьёт вдвое сильнее' },
      en: { n: 'LIFTOFF', d: 'The car leaves a pad. Whoever drives onto it flies up and takes damage on landing, and the wave damages everyone around and blows small fry aside. In the air the second gun hits twice as hard' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.liftoff, W = N.blast; return [['n', N.n(L), 'pads'], ['dmg', N.dmg(L), 'land'], W ? ['dmg', Math.round(N.dmg(L) * W.k), 'waveDmg'] : ['r', N.R(L)], ['cd', N.cd(L)]]; },
    },
    {
      id: 'plasma', kind: 'spell', only: 'forest', max: 5, w: 6, rar: 'epic', ic: '☄', col: '#a78bff',
      syn: ['heavy', 'chain', 'snare'],
      ru: { n: 'ПЛАЗМА', d: 'Медленный шар летит сквозь стволы и бьёт током ближайших врагов, на земле и в воздухе' },
      en: { n: 'PLASMA', d: 'A slow orb floats through tree trunks and zaps the nearest enemies, on the ground and in the air' },
      apply: function () {},
      nums: function (L) {
        var N = Forest.skN.plasma; return [['dps', Math.round(N.dmg(L) / N.tick)], ['n', N.n, 'targets'], ['rng', N.reach(L)], ['cd', N.cd(L)]];
      },
    },
    {
      id: 'stealth', kind: 'spell', only: 'forest', max: 5, w: 6, rar: 'epic', ic: '◌', col: '#7fe7ff',
      syn: ['heavy', 'crit', 'twin'],
      ru: { n: 'СТЕЛС', d: 'Машина пропадает из виду, враги едут и стреляют туда, где видели её в последний раз. Первый залп обеих пушек сильнее' },
      en: { n: 'STEALTH', d: 'The car vanishes, enemies drive and shoot where they last saw it. The first volley of both guns hits harder' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.stealth; return [['t', N.t(L), 'hide'], ['x', N.k(L), 'first'], ['cd', N.cd(L)]]; },
    },
    {
      id: 'zenit', kind: 'spell', only: 'forest', g2: true, max: 5, w: 6, rar: 'epic', ic: '❈', col: '#ff9d3c',
      syn: ['rapid', 'heavy', 'liftoff', 'twin', 'locator'],
      ru: { n: 'ЗЕНИТКА', d: 'Вторая пушка то и дело пускает зенитный снаряд: он лопается в воздухе, ранит летящих рядом и сыплет искры на врагов внизу' },
      en: { n: 'FLAK', d: 'The second gun regularly fires a flak shell: it bursts in the air, damages flyers nearby and rains sparks on enemies below' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.zenit; return [['dmg', N.air(L), 'air'], ['n', N.n(L), 'sparks'], ['dmg', N.dmg(L), 'spark'], ['cd', Math.round(N.every * Content.guns2[0].cd * 10) / 10]]; },
    },
    {
      id: 'twin', only: 'forest', g2: true, max: 3, w: 8, rar: 'rare', ic: '⇈', col: '#ffd27d',
      syn: ['heavy', 'zenit', 'locator', 'wreck'],
      ru: { n: 'Спарка', d: 'Второй пушке +1 ствол. Все стволы бьют одинаково, вместе сильнее' },
      en: { n: 'Multi-barrel', d: 'The second gun gets +1 barrel. All barrels hit equally hard, together they deal more' },
      apply: function () {},
      nums: function (L) { return [['n', L, 'barrels'], ['dmgP', Math.round(Forest.skN.twin.k(L) * 100), 'gun2all']]; },
    },
    {
      id: 'locator', only: 'forest', g2: true, max: 3, w: 8, rar: 'rare', ic: '⌖', col: '#5aa8ff',
      syn: ['rapid', 'twin', 'zenit', 'wreck'],
      ru: { n: 'Локатор', d: 'Вторая пушка достаёт дальше и стреляет чаще' },
      en: { n: 'Locator', d: 'The second gun reaches farther and fires faster' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.locator; return [['rngP', Math.round(N.rng(L) * 100)], ['rate', Math.round(N.rate(L) * 100)]]; },
    },
    {
      id: 'wreck', only: 'forest', g2: true, max: 3, w: 8, rar: 'rare', ic: '⤓', col: '#8fd8ff',
      syn: ['twin', 'locator', 'zenit', 'liftoff'],
      ru: { n: 'Обломки', d: 'Сбитый летящий враг падает с громом: бьёт и оглушает всех вокруг' },
      en: { n: 'Wreckage', d: 'A flyer you shoot down crashes with thunder, hitting and stunning everyone around' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.wreck; return [['dmg', N.dmg(L)], ['r', N.R(L)], ['t', Math.round(N.stun(L) * 10) / 10, 'stun']]; },
    },
    {
      id: 'cover', def: true, only: 'forest', max: 3, w: 8, rar: 'rare', ic: '♣', col: '#9be38a',
      syn: ['plate', 'regen', 'thorns'],
      ru: { n: 'Укрытие', d: 'Рядом с деревом, скалой или бревном машина получает меньше урона' },
      en: { n: 'Cover', d: 'Next to a tree, a rock or a log the car takes less damage' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.cover; return [['armM', Math.round(N.k(L) * 100)], ['r', N.R, 'near']]; },
    },
    {
      id: 'rover', def: true, only: 'forest', max: 3, w: 8, rar: 'rare', ic: '⇌', col: '#d6f26a',
      syn: ['boots', 'turbo', 'dash'],
      ru: { n: 'Вездеход', d: 'При съезде с суши в воду и обратно машина ускоряется на 4 секунды' },
      en: { n: 'Rover', d: 'When the car drives from land into water or back, it speeds up for 4 seconds' },
      apply: function () {},
      nums: function (L) { var N = Forest.skN.rover; return [['sp', Math.round(N.k(L) * 100)], ['t', N.t]]; },
    },
  ],

  look: function (sea) {
    for (var i = 0; i < this.list.length; i++) {
      var s = this.list[i], v = s.sea;
      if (!v) continue;
      if (!s.land) s.land = { tid: s.tid, ic: s.ic, ru: s.ru, en: s.en, col: s.col };
      var o = sea ? v : s.land;
      s.tid = o.tid; s.ic = o.ic; s.ru = o.ru; s.en = o.en;
      if (s.col) s.col = o.col || s.land.col;
    }
  },

  byId: function (id) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i];
    return null;
  },

  slots: { spell: 5, part: 7 },

  tiers: { pierce: 1, ricochet: 1, splash: 1, bullbar: 1, cover: 1, rover: 1,
    split: 2, triple: 2, frost: 2, thorns: 2, turbo: 2, sail: 2, bilge: 2, twin: 2, locator: 1, wreck: 2 },
  tier: function (s, ev) {
    if (ev || s.rar === 'leg') return 4;
    return s.kind === 'spell' || s.rar === 'epic' ? 3 : this.tiers[s.id] || 0;
  },
  kindOf: function (s) { return s.kind === 'spell' ? 'spell' : 'part'; },
  cap: function (player, kind) { return this.slots[kind] + Perk.slots(player, kind); },

  taken: function (player) {
    var out = { spell: [], part: [] };
    for (var id in player.skills) {
      var s = this.byId(id);
      if (s && player.skills[id] > 0) out[this.kindOf(s)].push(s);
    }
    return out;
  },

  offer: function (player, s, tk) {
    var lvl = player.skills[s.id] || 0;
    if (lvl >= s.max) return false;
    if (!lvl && tk[this.kindOf(s)].length >= this.cap(player, this.kindOf(s))) return false;
    if (s.req && !player.skills[s.req]) return false;
    if (!Maps.fits(s.only)) return false;
    if (s.rar === 'leg' && Game.time < 180) return false;
    return true;
  },
  full: function (player) {
    var tk = this.taken(player);
    for (var i = 0; i < this.list.length; i++) if (this.offer(player, this.list[i], tk)) return false;
    return true;
  },

  roll: function (player, count) {
    var pool = [], tk = this.taken(player);
    for (var i = 0; i < this.list.length; i++) {
      var s = this.list[i];
      if (!this.offer(player, s, tk)) continue;
      var lvl = player.skills[s.id] || 0;
      var w = s.w;
      if (s.rar === 'epic' && Game.time < 45) w *= 0.25;
      if (lvl > 0) w *= 1.35;
      if (s.g2) w *= 1.6;
      if (s.id === 'turret' && player.char.turret) w *= 1.6;
      if (player.char.gcd && /^(nova|disc|rocket|dome|shove|torpedo)$/.test(s.id)) w *= 1.3;
      if (s.syn) {
        for (var q = 0; q < s.syn.length; q++) {
          if (player.skills[s.syn[q]]) { w *= 1.55; break; }
        }
      }
      pool.push({ w: w, s: s });
    }
    var out = [];
    count = count || 3;
    while (out.length < count && pool.length) {
      var picked = U.weighted(pool);
      out.push(picked.s);
      pool.splice(pool.indexOf(picked), 1);
    }
    if (out.length >= 2 && pool.length) {
      var side = !!out[0].def, same = true, j;
      for (j = 1; j < out.length; j++) if (!!out[j].def !== side) { same = false; break; }
      if (same) {
        var other = [];
        for (j = 0; j < pool.length; j++) if (!!pool[j].s.def !== side) other.push(pool[j]);
        if (other.length) out[out.length - 1] = U.weighted(other).s;
      }
    }
    if (World.forest) {
      var g2 = function (s) { return !!s.g2; }, has = out.some(g2);
      player.g2miss = has ? 0 : (player.g2miss | 0) + 1;
      if (player.g2miss >= 3 && !tk.part.some(g2) && !tk.spell.some(g2)) {
        var gs = pool.filter(function (o) { return o.s.g2; });
        if (gs.length) { out[out.length - 1] = U.weighted(gs).s; player.g2miss = 0; }
      }
    }
    return out;
  }
};
