var Skills = {
  list: [
    {
      id: 'split', max: 4, w: 10, rar: 'rare', ic: '⟩⟩', col: '#ffd27d',
      syn: ['rapid', 'triple'],
      ru: { n: 'Расщепитель', d: 'В каждом выстреле на 1 пулю больше, пули летят веером' },
      en: { n: 'Splitter', d: 'Each shot fires 1 more bullet, spread in a fan' },
      apply: function (p) { p.st.count += 1; p.st.spread += 0.06; },
      at: function (l) { var p = Game.player; return I18N.t('at_split', { n: (p ? p.gun.count : 1) + l + 1 }); },
    },
    {
      id: 'triple', max: 2, w: 7, rar: 'rare', ic: '✵', col: '#ffd27d',
      syn: ['split', 'rapid'],
      ru: { n: 'Веер во все стороны', d: 'Пушка стреляет ещё и назад, а со 2-го уровня и в стороны' },
      en: { n: 'All directions', d: 'Your gun also fires backwards, and from level 2 to the sides too' },
      apply: function (p) { p.st.arcs += 1; },
      at: function (l) { return I18N.t(l ? 'at_triple1' : 'at_triple0'); },
    },
    {
      id: 'splash', max: 3, w: 9, rar: 'rare', ic: '◉', col: '#f0a24a',
      syn: ['nova', 'burn', 'flak'],
      ru: { n: 'Осколки', d: 'В каждом третьем залпе одна пуля рвётся осколками, с уровнем взрыв шире' },
      en: { n: 'Frag rounds', d: 'In every third volley one bullet bursts into shrapnel, the blast grows each level' },
      apply: function (p) { p.st.splash += 1; },
      at: function (l) { return I18N.t('at_splash', { n: CFG.frag.r0 + CFG.frag.rPer * (l + 1) }); },
    },
    {
      id: 'pierce', max: 3, w: 9, rar: 'common', ic: '→', col: '#ffd27d',
      syn: ['ricochet', 'crit'],
      ru: { n: 'Сердечник', d: 'Пуля пробивает насквозь ещё одного врага' },
      en: { n: 'Hard core', d: 'Bullets pierce one more enemy' },
      apply: function (p) { p.st.pierce += 1; },
      at: function (l) { var p = Game.player; return I18N.t('at_pierce', { n: (p ? p.gun.pierce : 0) + l + 1 }); },
    },
    {
      id: 'ricochet', max: 2, w: 7, rar: 'rare', ic: '↻', col: '#ffd27d',
      syn: ['pierce', 'chain'],
      ru: { n: 'Рикошет', d: 'Пуля отскакивает в другого врага рядом' },
      en: { n: 'Ricochet', d: 'Bullets bounce to another enemy nearby' },
      apply: function (p) { p.st.ricochet += 1; },
      at: function (l) { return I18N.t('at_ricochet', { n: l + 1 }); },
    },
    {
      id: 'rapid', max: 5, w: 12, rar: 'common', ic: '▶▶', col: '#ffd27d',
      syn: ['split', 'crit'],
      ru: { n: 'Смазка', d: 'Пушка стреляет чаще: пауза между выстрелами на 15% короче' },
      en: { n: 'Grease', d: 'Your gun fires faster: the pause between shots is 15% shorter' },
      apply: function (p) { p.st.rate *= 0.85; },
      at: function (l) { return I18N.t('at_rapid', { n: Math.round((1 / Math.pow(0.85, l + 1) - 1) * 100) }); },
    },
    {
      id: 'heavy', max: 5, w: 12, rar: 'common', ic: '■', col: '#ffd27d',
      syn: ['crit', 'rapid'],
      ru: { n: 'Тяжёлые пули', d: 'Всё твоё оружие бьёт на 26% сильнее' },
      en: { n: 'Heavy slugs', d: 'All your weapons hit 26% harder' },
      apply: function (p) { p.st.dmg *= 1.26; },
      at: function (l) { return I18N.t('at_heavy', { n: Math.round((Math.pow(1.26, l + 1) - 1) * 100) }); },
    },
    {
      id: 'crit', max: 4, w: 9, rar: 'common', ic: '✖', col: '#ffd27d',
      syn: ['heavy', 'pierce'],
      ru: { n: 'Слабое место', d: 'Шанс крита растёт на 10%, крит бьёт вдвое сильнее' },
      en: { n: 'Weak spot', d: 'Crit chance goes up by 10%, a crit hits twice as hard' },
      apply: function (p) { p.st.crit += 0.1; },
      at: function (l) { return I18N.t('at_crit', { n: Math.round(5 + (l + 1) * 10) }); },
    },
    {
      id: 'orbit', kind: 'spell', max: 5, w: 8, rar: 'epic', ic: '●', col: '#b07ef5',
      syn: ['turret', 'chain', 'burn'],
      ru: { n: 'Спутник', d: 'Вокруг машины крутится сгусток энергии и жжёт врагов, с каждым уровнем сгустков больше' },
      en: { n: 'Satellite', d: 'An energy orb circles your machine and burns enemies, each level adds one more' },
      apply: function (p) { p.st.orbit += 1; },
      at: function (l) { return I18N.t('at_orbit', { n: l + 1 }) + ', ' + I18N.t('ts_dmg', { n: 14 }); },
    },
    {
      id: 'turret', kind: 'spell', max: 5, w: 8, rar: 'epic', ic: '▣', col: '#b07ef5',
      syn: ['orbit', 'chain'],
      ru: { n: 'Турель', d: 'Раз в 10 секунд ставит автотурель, она подбирает опыт рядом. С каждым уровнем турели умеют больше' },
      en: { n: 'Turret', d: 'Every 10 seconds drops an auto turret that picks up XP nearby. Each level teaches turrets a new trick' },
      sea: { tid: 'drone', ic: '⛴',
        ru: { n: 'Дрон-катер', d: 'Катер с пушкой ходит за лодкой и подбирает опыт на воде, на острове ставится турель. С уровнями катеров больше, и они умеют больше' },
        en: { n: 'Drone boat', d: 'A gun boat follows your boat and picks up XP on the water; on an island you drop a turret. Levels add boats and new tricks' } },
      apply: function (p, l) { if (l <= 3) p.st.turret += 1; else p.st.turretLife += 18; },
      at: function (l) {
        var L = l + 1, D = Spells.N.drone, p = Game.player, t;
        var tech = p && p.char.turret ? 1 : 0, bat = p && p.evo.turret ? 2 : 1;
        if (World.sea) t = I18N.t('at_boats', { n: Math.min(D.max, Math.min(L, 3) + tech + (L >= 4 ? 1 : 0)) * bat });
        else {
          t = I18N.t('at_turret', { n: (Math.min(L, 3) + tech + 1) * bat });
          if (L >= 4 || tech || bat > 1) t += ', ' + I18N.t('at_reactor', { n: ((tech ? D.lifeTech : D.life) + Math.max(0, L - 3) * 18) * bat });
        }
        return t + ', ' + I18N.t('ts_dmg', { n: p && p.evo.turret ? D.rk : D.dmg }) + ', ' + I18N.t('at_dr' + Math.min(L + (p && p.char.turret ? 1 : 0), 5));
      },
    },
    {
      id: 'chain', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⌁', col: '#b07ef5',
      syn: ['turret', 'orbit', 'tether'],
      ru: { n: 'Разряд', d: 'Попавшая пуля бьёт молнией по врагам рядом' },
      en: { n: 'Arc', d: 'A bullet that hits zaps nearby enemies with lightning' },
      sea: { tid: 'chain_sea', ic: '⌁',
        ru: { n: 'Разряд', d: 'Попавшая пуля бьёт молнией по врагам рядом. Со 2-го уровня на воде между ними остаётся сеть, она замедляет врагов' },
        en: { n: 'Arc', d: 'A bullet that hits zaps nearby enemies with lightning. From level 2 a net stays between them on water and slows enemies down' } },
      apply: function (p) { p.st.chain += 1; },
      at: function (l) {
        var pc = ', ' + I18N.t('ts_pct', { n: 45 });
        if (World.sea && l >= 1) return I18N.t('at_chainNet', { n: l + 1, t: Spells.N.net.life(l + 1) }) + pc;
        return I18N.t('at_chain', { n: l + 1 }) + pc;
      },
    },
    {
      id: 'boots', def: true, max: 4, w: 11, rar: 'common', ic: '▲', col: '#6fe3c3',
      ru: { n: 'Подошвы', d: 'Машина едет на 8% быстрее' },
      en: { n: 'Soles', d: 'Your machine drives 8% faster' },
      sea: { tid: 'boots_sea', ic: '▲',
        ru: { n: 'Винты', d: 'Судно идёт на 8% быстрее' },
        en: { n: 'Propellers', d: 'Your boat runs 8% faster' } },
      apply: function (p) { p.st.speed *= 1.08; },
      at: function (l) { return I18N.t('at_boots', { n: Math.round((Math.pow(1.08, l + 1) - 1) * 100) }); },
    },
    {
      id: 'plate', def: true, max: 5, w: 11, rar: 'common', ic: '⬟', col: '#7ee08a',
      syn: ['regen', 'thorns'],
      ru: { n: 'Броневставка', d: 'Максимум здоровья растёт на 28, и машина сразу чинится на столько же' },
      en: { n: 'Armor insert', d: 'Max health goes up by 28, and you heal the same amount right away' },
      apply: function (p) { p.st.maxHp += 28; p.heal(28); },
      at: function (l) { return I18N.t('at_plate', { n: (l + 1) * 28 }); },
    },
    {
      id: 'regen', def: true, max: 3, w: 8, rar: 'rare', ic: '✚', col: '#7ee08a',
      syn: ['vamp', 'plate'],
      ru: { n: 'Нанопаста', d: 'Машина сама чинится на 0.45 здоровья в секунду' },
      en: { n: 'Nanopaste', d: 'Your machine repairs itself for 0.45 health per second' },
      apply: function (p) { p.st.regen += 0.45; },
      at: function (l) { return I18N.t('at_regen', { n: ((l + 1) * 0.45).toFixed(2) }); },
    },
    {
      id: 'magnet', def: true, max: 3, w: 9, rar: 'common', ic: '⌘', col: '#6fe3c3',
      ru: { n: 'Улов', d: 'Радиус подбора растёт на 40%, опыт на 12%, а лом и усилители с земли сами летят к тебе' },
      en: { n: 'Haul', d: 'Pickup radius grows 40%, XP 12%, and scrap and power-ups on the ground fly to you' },
      apply: function (p, l) { p.st.pickup *= 1.4; p.st.xp *= 1.12; if (l !== 2) p.st.grab += 1; },
      at: function (l) {
        return I18N.t('at_magnet', { n: Math.round((Math.pow(1.4, l + 1) - 1) * 100), x: Math.round((Math.pow(1.12, l + 1) - 1) * 100) }) +
          ', ' + I18N.t('at_grab', { n: 70 + (l >= 2 ? 2 : 1) * 80 });
      },
    },
    {
      id: 'frost', def: true, max: 2, w: 6, rar: 'rare', ic: '❄', col: '#7ec8ff',
      syn: ['burn', 'thorns', 'nova'],
      ru: { n: 'Морозильник', d: 'Враги рядом с машиной двигаются на 40% медленнее' },
      en: { n: 'Chiller', d: 'Enemies near your machine move 40% slower' },
      apply: function (p) { p.st.frost += 1; },
      at: function (l) { return I18N.t('at_frost', { n: 140 + (l + 1) * 60 }); },
    },
    {
      id: 'thorns', def: true, max: 2, w: 6, rar: 'rare', ic: '✹', col: '#f0a24a',
      syn: ['plate', 'frost'],
      ru: { n: 'Отдача', d: 'Удар по тебе отбрасывает и ранит всех рядом' },
      en: { n: 'Kickback', d: 'Taking a hit blasts everyone around you' },
      apply: function (p) { p.st.thorns += 1; },
      at: function (l) { var T = Player.TH; return I18N.t('at_thorns', { n: T.r0 + (l + 1) * T.rL, d: T.dmg * (l + 1) }); },
    },
    {
      id: 'vamp', def: true, max: 3, w: 6, rar: 'epic', ic: '♥', col: '#7ee08a',
      syn: ['regen', 'plate'],
      ru: { n: 'Падальщик', d: 'Убитые иногда роняют аптечку, она лечит 7% здоровья' },
      en: { n: 'Scavenger', d: 'Kills sometimes drop a medkit that heals 7% health' },
      vampK: [0.02, 0.035, 0.05],
      apply: function (p, l) { var K = this.vampK; p.st.vamp += K[l - 1] - (l > 1 ? K[l - 2] : 0); },
      at: function (l) {
        return I18N.t('at_vamp', { n: String(Math.round(this.vampK[Math.min(l, 2)] * 1000) / 10) });
      },
    },
    {
      id: 'siphon', kind: 'spell', def: true, max: 3, w: 3, rar: 'leg', ic: '♡', col: '#b07ef5',
      syn: ['vamp', 'regen'],
      ru: { n: 'ОТБОР', d: 'Каждое двадцатое убийство лечит 2% здоровья. Со 2-го уровня даёт щит поверх здоровья' },
      en: { n: 'SIPHON', d: 'Every twentieth kill heals 2% health. From level 2 it also gives a shield on top of health' },
      shK: [0, 0.15, 0.25], shGain: [0, 0.01, 0.02],
      apply: function (p, l) { p.st.siphon += 1; p.st.shK = this.shK[Math.min(l, 3) - 1]; },
      at: function (l) {
        var p = Game.player, O = Spells.N.ovf, L = Math.min(l + 1, 3);
        if (p && p.evo && p.evo.siphon) return I18N.t('at_ovf', { n: Math.round(O.thr * 100), d: O.dmg(L), r: O.R(L) });
        if (!l) return I18N.t('at_siphon', { n: 2 });
        return I18N.t('at_siphonSh', { s: Math.round(this.shK[l] * 100), n: Math.round(this.shGain[l] * 100) });
      },
    },
    {
      id: 'dash', def: true, max: 2, w: 7, rar: 'common', ic: '↯', col: '#6fe3c3',
      ru: { n: 'Рывок', d: 'Пауза между рывками становится на 35% короче' },
      en: { n: 'Dash tune', d: 'The pause between dashes is 35% shorter' },
      apply: function (p) { p.st.dashCd *= 0.65; },
      at: function (l) { return I18N.t('at_dash', { n: Math.round((1 - Math.pow(0.65, l + 1)) * 100) }); },
    },
    {
      id: 'nova', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '◎', col: '#ffd27d',
      syn: ['burn', 'splash', 'frost'],
      ru: { n: 'КОЛЬЦО', d: 'Раз в 6 секунд от тебя раскатывается ударное кольцо' },
      en: { n: 'RING', d: 'Every 6 seconds a shock ring rolls out from you' },
      apply: function (p) { p.st.nova += 1; },
      at: function (l) { return I18N.t('at_nova', { n: 180 + (l + 1) * 70 }) + ', ' + I18N.t('ts_dmg', { n: 34 * (l + 1) }); },
    },
    {
      id: 'tether', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '⌇', col: '#b07ef5',
      syn: ['chain', 'frost'],
      ru: { n: 'ЛЕНТА', d: 'Луч цепляется за ближайшего врага, жжёт и замедляет его' },
      en: { n: 'TETHER', d: 'A beam latches onto the nearest enemy, burns and slows it' },
      apply: function (p) { p.st.tether += 1; },
      at: function (l) { return I18N.t('ts_dps', { n: 26 * (l + 1) }); },
    },
    {
      id: 'spore', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '☁', col: '#7ee08a',
      ru: { n: 'СПОРЫ', d: 'Раз в 5 секунд ядовитое облако падает в самую гущу врагов' },
      en: { n: 'SPORES', d: 'Every 5 seconds a poison cloud drops into the thickest crowd' },
      apply: function (p) { p.st.spore += 1; },
      at: function (l) { return I18N.t('at_spore', { n: 120 + (l + 1) * 40 }) + ', ' + I18N.t('ts_dps', { n: 28 * (l + 1) }); },
    },
    {
      id: 'burn', kind: 'spell', max: 5, w: 4, rar: 'leg', ic: '♨', col: '#ff7a5c',
      syn: ['nova', 'frost', 'thorns'],
      ru: { n: 'ГОРН', d: 'Машина постоянно жжёт всех вокруг себя' },
      en: { n: 'FORGE', d: 'Your machine constantly burns everything around it' },
      sea: { tid: 'ghosts', ic: '◈', col: '#7fe7ff',
        ru: { n: 'ИЛЛЮЗИИ', d: 'Рядом плывёт энергетическая копия лодки: стреляет слабее, уводит врагов на себя и может погибнуть. С 3-го уровня копий две' },
        en: { n: 'ILLUSIONS', d: 'An energy copy of your boat sails nearby: it fires weaker shots, draws enemies away and can die. From level 3 there are two' } },
      apply: function (p) { p.st.burn += 1; },
      at: function (l) {
        if (World.sea) { var G = Spells.N.ghost; return I18N.t('at_ghost', { n: G.n(l + 1), k: Math.round(G.dmgK(l + 1) * 100) }); }
        return I18N.t('at_burn', { n: 130 + (l + 1) * 45 }) + ', ' + I18N.t('ts_dps', { n: 22 * (l + 1) });
      },
    },
    {
      id: 'disc', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⊚', col: '#ffb35c',
      syn: ['ricochet', 'orbit'],
      ru: { n: 'ДИСК', d: 'Пила летит в ближайшего врага и 5 раз отскакивает от врагов и стен' },
      en: { n: 'DISC', d: 'A saw flies at the nearest enemy and bounces 5 times off enemies and walls' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.disc, p = Game.player;
        if (p && p.evo && p.evo.disc) return I18N.t('at_circ', { n: N.circN(l + 1), d: N.dmg(l + 1) });
        return I18N.t('at_disc', { n: N.n(l + 1), d: N.dmg(l + 1) });
      },
    },
    {
      id: 'rocket', kind: 'spell', max: 5, w: 7, rar: 'epic', ic: '⇮', col: '#ffb35c',
      syn: ['splash', 'turret'],
      ru: { n: 'РАКЕТЫ', d: 'Раз в 3.5 секунды 2 самонаводящиеся ракеты летят в самого толстого врага' },
      en: { n: 'ROCKETS', d: 'Every 3.5 seconds 2 homing rockets fly at the toughest enemy' },
      sea: { tid: 'mortar', ic: '⌓',
        ru: { n: 'МОРТИРА', d: 'Раз в 3.5 секунды 2 снаряда летят навесом в самого толстого врага, место падения видно заранее' },
        en: { n: 'MORTAR', d: 'Every 3.5 seconds 2 shells arc onto the toughest enemy, the landing spot is marked in advance' } },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.rocket, p = Game.player, h = p && p.evo && p.evo.rocket;
        return I18N.t(World.sea ? 'at_mortar' : 'at_rocket', { n: h ? N.hailN : N.n(l + 1), t: (h ? N.hailCd : N.cd(l + 1)).toFixed(1), d: Math.round(N.dmg(l + 1) * (h ? N.hailK : 1)) });
      },
    },
    {
      id: 'ram', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '⇛', col: '#ffb35c',
      syn: ['dash', 'plate', 'thorns'],
      ru: { n: 'ТАРАН', d: 'Рывок бьёт и отбрасывает всех на пути, а пауза между рывками на 6% короче' },
      en: { n: 'RAM', d: 'Your dash hits and throws aside everyone in the way, and the pause between dashes is 6% shorter' },
      apply: function (p) { p.st.dashCd *= Spells.N.ram.cdK; },
      at: function (l) { return I18N.t('at_ram', { n: Spells.N.ram.dmg(l + 1) }); },
    },
    {
      id: 'dome', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '◓', col: '#7ee0ff',
      syn: ['plate', 'regen', 'thorns'],
      ru: { n: 'КУПОЛ', d: 'Раз в 9 секунд раскрывается купол: отталкивает врагов и 2 секунды гасит их пули' },
      en: { n: 'DOME', d: 'Every 9 seconds a dome opens: it pushes enemies back and stops their bullets for 2 seconds' },
      apply: function () {},
      at: function (l) { var N = Spells.N.dome; return I18N.t('at_dome', { n: String(Math.round(N.dur(l + 1) * 100) / 100), r: N.r(l + 1) }); },
    },
    {
      id: 'shove', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '≈', col: '#8fdcff',
      syn: ['dome', 'frost', 'ram'],
      ru: { n: 'ТОЛЧОК', d: 'Раз в 8 секунд от машины расходится волна: отбрасывает врагов и их пули' },
      en: { n: 'SHOVE', d: 'Every 8 seconds a wave rolls out from your machine: it throws back enemies and their bullets' },
      sea: { tid: 'shove_sea', ic: '≈',
        ru: { n: 'ТОЛЧОК', d: 'Раз в 8 секунд от машины расходится волна: отбрасывает врагов и их пули, на воде и мины' },
        en: { n: 'SHOVE', d: 'Every 8 seconds a wave rolls out from your machine: it throws back enemies and their bullets, on water mines too' } },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.shove, p = Game.player;
        if (p && p.evo && p.evo.shove) return I18N.t('at_domino', { t: N.cd(l + 1).toFixed(1), d: N.dmg(l + 1), n: Spells.N.dom.links, b: Spells.N.dom.dmg(l + 1) });
        return I18N.t('at_shove', { t: N.cd(l + 1).toFixed(1), r: N.r(l + 1), d: N.dmg(l + 1) });
      },
    },
    {
      id: 'torpedo', kind: 'spell', only: 'sea', max: 5, w: 7, rar: 'epic', ic: '⇝', col: '#7fe7ff',
      syn: ['rocket', 'chain', 'shove'],
      ru: { n: 'ТОРПЕДЫ', d: 'Раз в 3 секунды торпеда идёт под водой в ближайшего врага и рвётся под ним, мелочь глохнет. С уровнями торпед больше' },
      en: { n: 'TORPEDOES', d: 'Every 3 seconds a torpedo runs underwater at the nearest enemy and blows up under it, stunning small fry. Levels add torpedoes' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.torp, p = Game.player, B = Spells.N.barra;
        if (p && p.evo && p.evo.torpedo) return I18N.t('at_barra', { n: N.n(l + 1), t: N.cd(l + 1).toFixed(1), b: B.bites, k: Math.round(N.dmg(l + 1) * B.bite), d: N.dmg(l + 1) });
        return I18N.t('at_torp', { n: N.n(l + 1), d: N.dmg(l + 1), t: N.cd(l + 1).toFixed(1) });
      },
    },
    {
      id: 'boom', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '✸', col: '#ff8a3c',
      syn: ['splash', 'rocket', 'nova'],
      ru: { n: 'БЕНЗОБАК', d: 'У убитого врага иногда рвётся бак: взрыв ранит всех рядом. С уровнями чаще и шире' },
      en: { n: 'FUEL TANK', d: 'A killed enemy\'s tank sometimes blows: the blast hurts everyone nearby. Levels make it more frequent and wider' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.boom, p = Game.player, c = Math.round(N.ch(l + 1) * 100);
        if (p && p.evo && p.evo.boom) return I18N.t('at_salute', { c: c, d: N.dmg(l + 1), n: N.chain });
        return I18N.t('at_boom', { c: c, r: N.R(l + 1), d: N.dmg(l + 1) });
      },
    },
    {
      id: 'gaff', kind: 'spell', max: 5, w: 6, rar: 'epic', ic: '↩', col: '#b6f06a',
      syn: ['shove', 'ram', 'dome'],
      ru: { n: 'КРЮК', d: 'Раз в 6 секунд трос цепляет самого толстого врага рядом и рывком тащит к машине: всех на пути бьёт, сам он глохнет на секунду. Босса не тащит, но ранит и держит' },
      en: { n: 'HOOK', d: 'Every 6 seconds a cable grabs the toughest enemy nearby and yanks it to your machine: it hits everyone on the way, and the catch is stunned for a second. Bosses are not dragged, but get hurt and held' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.gaff, p = Game.player;
        if (p && p.evo && p.evo.gaff) return I18N.t('at_winch', { n: N.n, t: N.cd(l + 1).toFixed(1), d: N.dmg(l + 1), s: N.slam(l + 1) });
        return I18N.t('at_gaff', { t: N.cd(l + 1).toFixed(1), d: N.dmg(l + 1), w: N.path(l + 1) });
      },
    },
    {
      id: 'anchor', kind: 'spell', only: 'sea', max: 5, w: 6, rar: 'epic', ic: '⚓', col: '#9fd0e6',
      syn: ['torpedo', 'shove', 'gaff'],
      ru: { n: 'ЯКОРЬ', d: 'Раз в 5 секунд якорь на цепи делает полный круг вокруг корабля: бьёт тяжело и отбрасывает. Боссов ранит, но не сдвигает. С уровнями сильнее, шире и чаще' },
      en: { n: 'ANCHOR', d: 'Every 5 seconds an anchor on a chain swings a full circle around your ship: it hits hard and knocks enemies back. Bosses get hurt but not moved. Levels make it stronger, wider and more frequent' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.anchor, p = Game.player;
        if (p && p.evo && p.evo.anchor) return I18N.t('at_grip', { t: N.cd(l + 1).toFixed(1), d: N.dmg(l + 1), s: N.land(l + 1), g: N.gripR });
        return I18N.t('at_anchor', { t: N.cd(l + 1).toFixed(1), r: N.R(l + 1), d: N.dmg(l + 1) });
      },
    },
    {
      id: 'buddy', kind: 'spell', only: 'land', max: 5, w: 6, rar: 'epic', ic: '⛟', col: '#d98a4a',
      syn: ['ram', 'turret', 'shove'],
      ru: { n: 'БРАТАН', d: 'Рядом ездит маленькая ржавая тачка и с разгона таранит врагов: ранит и отбрасывает. Толпа бросается и на неё. Разбили - чинится у машины и возвращается' },
      en: { n: 'BRO', d: 'A small rusty car rides next to you and rams enemies at full speed: it hurts them and knocks them back. The crowd goes after it too. If it gets wrecked, it gets fixed at your machine and comes back' },
      apply: function () {},
      at: function (l) {
        var N = Spells.N.buddy, p = Game.player, hp = Math.round(N.hpK(l + 1) * 100);
        if (p && p.evo && p.evo.buddy) return I18N.t('at_crew', { n: N.nEvo, d: N.dmg(l + 1), k: N.every, w: N.waveDmg(l + 1) });
        return I18N.t('at_buddy', { d: N.dmg(l + 1), h: hp, t: N.back(l + 1).toFixed(1) });
      },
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
    if (s.only === 'sea' && !World.sea) return false;
    if (s.only === 'land' && World.sea) return false;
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
    return out;
  }
};
