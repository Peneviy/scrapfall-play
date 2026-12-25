var Content = {

  chars: [
    {
      id: 'scav', cost: 0,
      ru: { n: 'СКАВ', d: 'Обычный мусорщик: ровный во всём и находит больше лома' },
      en: { n: 'SCAV', d: 'A plain scavenger: even at everything and finds more scrap' },
      hp: 1, speed: 1, dmg: 1, rate: 1, pickup: 1, loot: 1.15, armor: 0,
      pk: { on: 'heal' }, nk: ['xp', 0.12]
    },
    {
      id: 'brute', cost: 2500,
      ru: { n: 'КРУШИТЕЛЬ', d: 'Медленный, но крепкий: толстая броня и больше всех здоровья' },
      en: { n: 'BRUTE', d: 'Slow but tough: thick armor and the most health of all' },
      hp: 1.6, speed: 0.9, dmg: 1, rate: 0.95, pickup: 1, loot: 1, armor: 0.2,
      pk: { on: 'low', dbf: { slow: 2, net: 2, frz: 2, fire: 0.6 } }, nk: ['hp', 0.12]
    },
    {
      id: 'hound', cost: 4000,
      ru: { n: 'ГОНЧАЯ', d: 'Быстрая, но хрупкая: рывок перезаряжается быстрее, зато здоровья мало' },
      en: { n: 'HOUND', d: 'Fast but fragile: the dash recharges faster, but health is low' },
      hp: 0.85, speed: 1.2, dmg: 1, rate: 1, pickup: 1.1, loot: 1, armor: 0, dash: 0.7,
      pk: { on: 'dash', dbf: { slow: 0.6, net: 0.6 } }, nk: ['dash', 0.12]
    },
    {
      id: 'ranger', cost: 6000,
      ru: { n: 'СТРЕЛОК', d: 'Дальний бой: бьёт сильнее и дальше, но здоровья мало' },
      en: { n: 'RANGER', d: 'Long range: hits harder and farther, but health is low' },
      hp: 0.75, speed: 1.05, dmg: 1.35, rate: 0.9, pickup: 1.15, loot: 1, armor: 0, range: 1.3,
      pk: { dbf: { jam: 2, acid: 2, mute: 0.6 } }, nk: ['dmg', 0.1]
    },
    {
      id: 'blade', cost: 0, ach: 'queen1',
      ru: { n: 'РУБАКА', d: 'Ближний бой: клинки на бортах ранят каждого, кто коснулся машины, а удары вплотную ранят её на 30% слабее' },
      en: { n: 'SLASHER', d: 'Close combat: blades on the hull damage everyone who touches the car, and contact hits on it are 30% weaker' },
      hp: 1.1, speed: 1.05, dmg: 1, rate: 1, pickup: 1, loot: 1, armor: 0, blade: true, parry: 0.3,
      pk: { on: 'hit', dbf: { acid: 0.6 } }, nk: ['blade', 0.25]
    },
    {
      id: 'rigger', cost: 12000,
      ru: { n: 'ТЕХНИК', d: 'Турели и дроны: рейд начинается с турелью, турели живут дольше и учатся новому на уровень раньше. Урон машины ниже' },
      en: { n: 'RIGGER', d: 'Turrets and drones: a raid starts with a turret, turrets last longer and learn new tricks a level earlier. The car deals less damage' },
      hp: 1, speed: 1, dmg: 0.85, rate: 1.1, pickup: 1.2, loot: 1, armor: 0, turret: true,
      pk: { dbf: { zap: 2, jam: 2, mute: 0.6 } }, nk: ['tech', 0.1]
    },
    {
      id: 'tinker', cost: 0, ach: 'nakal2',
      ru: { n: 'МАСТЕР', d: 'КОЛЬЦО, ДИСК, РАКЕТЫ, КРЮК и большинство других способностей перезаряжаются быстрее. Урон машины чуть ниже' },
      en: { n: 'TINKER', d: 'RING, DISC, ROCKETS, GAFF and most other abilities recharge faster. The car deals slightly less damage' },
      hp: 1, speed: 1, dmg: 0.95, rate: 1, pickup: 1, loot: 1, armor: 0, gcd: 0.7,
      pk: { dbf: { mute: 2, fire: 2, zap: 0.6 } }, nk: ['gcd', 0.06]
    },
    {
      id: 'aegis', cost: 15000, need: 'sea',
      ru: { n: 'СФЕРА', d: 'Взрывы, кольца и ауры шире, рейд начинается со щитом поверх здоровья' },
      en: { n: 'SPHERE', d: 'Blasts, rings and auras are wider, and a raid starts with a shield over health' },
      hp: 1, speed: 0.95, dmg: 1, rate: 1, pickup: 1, loot: 1, armor: 0, radius: 1.2, shield: 25,
      pk: { on: 'shield', dbf: { jam: 0.6 } }, nk: ['sh', 12]
    }
  ],

  guns: [
    {
      id: 'pistol', cost: 0,
      ru: { n: 'Резак', d: 'Одиночные выстрелы, средний темп. Надёжно, как лом' },
      en: { n: 'Cutter', d: 'Single shots, medium rate. Reliable as a crowbar' },
      dmg: 14, cd: 0.3, speed: 620, count: 1, spread: 0.05, pierce: 0, range: 520, size: 4, sfx: 'shot'
    },
    {
      id: 'smg', cost: 1500,
      ru: { n: 'Трещотка', d: 'Стреляет очень часто, но слабо и с большим разбросом' },
      en: { n: 'Rattler', d: 'Fires very fast, but weakly and with a wide spread' },
      dmg: 6, cd: 0.13, speed: 700, count: 1, spread: 0.23, pierce: 0, range: 470, size: 3, sfx: 'shot'
    },
    {
      id: 'scatter', cost: 3500,
      ru: { n: 'Веер', d: 'Выпускает дробь конусом: в упор рвёт, издалека бесполезен' },
      en: { n: 'Fan', d: 'Fires pellets in a cone: brutal up close, useless at range' },
      dmg: 7, cd: 0.62, speed: 560, count: 5, spread: 0.42, pierce: 0, range: 330, size: 3.4, sfx: 'shotBig'
    },
    {
      id: 'rail', cost: 7000,
      ru: { n: 'Шило', d: 'Выстрел медленный, но пробивает врагов насквозь' },
      en: { n: 'Awl', d: 'A slow shot, but it goes through enemies' },
      dmg: 26, cd: 0.78, speed: 1150, count: 1, spread: 0, pierce: 3, range: 760, size: 5, sfx: 'shotBig'
    },
    {
      id: 'flak', cost: 0, ach: 'bosses5',
      ru: { n: 'Хлопушка', d: 'Заряд взрывается при попадании и ранит всех врагов рядом' },
      en: { n: 'Popper', d: 'The charge explodes on impact and damages all enemies nearby' },
      dmg: 13, cd: 0.7, speed: 470, count: 1, spread: 0.06, pierce: 0, range: 500, size: 6, splash: 78, sfx: 'shotBig'
    }
  ],

  guns2: [
    { id: 'proto', tid: 'g2_proto', cost: 0,
      ru: { n: 'Прототип', d: 'Две пульки, ничего лишнего. Стоит на корме с завода' },
      en: { n: 'Prototype', d: 'Two small bullets, nothing extra. Fitted on the stern at the factory' },
      dmg: 4, cd: 0.33, range: 400, speed: 900, turn: 14, cone: 0.3, ground: 0.7, n: 2, side: 4 },
    { id: 'burst', tid: 'g2_burst', cost: 12000,
      ru: { n: 'Очередь', d: 'Стреляет часто, но с разбросом и недалеко' },
      en: { n: 'Burst', d: 'Fires fast, but spreads and has a short reach' },
      dmg: 2.2, cd: 0.14, range: 300, speed: 950, turn: 16, cone: 0.35, ground: 0.7, n: 1, spread: 0.1 },
    { id: 'shrapnel', tid: 'g2_shrapnel', cost: 20000,
      ru: { n: 'Шрапнель', d: 'Снаряд взрывается в воздухе и ранит всех врагов рядом с целью' },
      en: { n: 'Shrapnel', d: 'The shell bursts in the air and damages all enemies near the target' },
      dmg: 15, cd: 1.1, range: 400, speed: 640, turn: 10, cone: 0.25, ground: 0.7, n: 1, splash: 60 },
    { id: 'radar', tid: 'g2_radar', cost: 30000,
      ru: { n: 'Радар', d: 'Ракета сама находит цель и облетает стволы деревьев' },
      en: { n: 'Radar', d: 'The rocket finds its target by itself and flies around tree trunks' },
      dmg: 16, cd: 1.2, range: 450, speed: 430, turn: 10, cone: 1.2, ground: 0.7, n: 1, home: 6 },
    { id: 'emitter', tid: 'g2_emitter', cost: 45000,
      ru: { n: 'Излучатель', d: 'Луч жжёт цель: чем дольше держит её, тем сильнее, до x1.25 за 2 секунды' },
      en: { n: 'Emitter', d: 'A beam burns the target: the longer it holds it, the stronger, up to x1.25 in 2 seconds' },
      dmg: 1.45, cd: 0.1, range: 340, turn: 9, cone: 0.15, ground: 0.7, beam: 1, heat: 1.25, heatT: 2 },
    { id: 'intercept', tid: 'g2_intercept', cost: 0, ach: 'forest5',
      ru: { n: 'Перехват', d: 'Сеть сажает дрон на землю на 2.5 секунды, там его бьёт и основная пушка' },
      en: { n: 'Intercept', d: 'A net pins a drone to the ground for 2.5 seconds, where the main gun hits it too' },
      dmg: 12, cd: 1.5, range: 400, speed: 580, turn: 10, cone: 0.25, ground: 0.7, n: 1, net: 2.5 }
  ],

  skins: [
    { id: 'rust', rar: 0, cost: 0, ru: { n: 'Ржавчина', d: 'Заводской окрас.' }, en: { n: 'Rust', d: 'Factory paint.' }, body: '#c9713a', trim: '#ffd27d', trail: '#f0a24a' },
    { id: 'reef', rar: 1, cost: 800, ru: { n: 'Риф', d: 'Бирюза и соль.' }, en: { n: 'Reef', d: 'Teal and salt.' }, body: '#3fa38f', trim: '#a9f2dd', trail: '#6fe3c3' },
    { id: 'void', rar: 1, cost: 2200, ru: { n: 'Пустота', d: 'Фиолетовый, как элитные машины.' }, en: { n: 'Void', d: 'Purple, like the elites.' }, body: '#8b4bd6', trim: '#e0b3ff', trail: '#a24bd6' },
    { id: 'ash', rar: 2, cost: 4500, ru: { n: 'Пепел', d: 'Чёрный с золотой окантовкой.' }, en: { n: 'Ash', d: 'Black with gold trim.' }, body: '#2b3138', trim: '#ffd27d', trail: '#ffe6a8' },
    { id: 'chalk', rar: 2, cost: 10000, ru: { n: 'Мел', d: 'Белый, как кость пустыни.' }, en: { n: 'Chalk', d: 'White as desert bone.' }, body: '#e9e5dc', trim: '#7fa6c8', trail: '#ffffff' },
    { id: 'flamingo', rar: 3, cost: 25000, ru: { n: 'Фламинго', d: 'Розовый, чтобы видели издалека.' }, en: { n: 'Flamingo', d: 'Pink, so they see you from afar.' }, body: '#e2629f', trim: '#ffd3e8', trail: '#ff8ac4' },
    { id: 'ingot', rar: 4, cost: 50000, ru: { n: 'Слиток', d: 'Чистое золото. Отдано полсвалки.' }, en: { n: 'Ingot', d: 'Pure gold. Paid with half the scrapyard.' }, body: '#dca22a', trim: '#fff2b8', trail: '#ffd65a' },
    { id: 'eclipse', rar: 5, cost: 100000, ru: { n: 'Затмение', d: 'Чёрный корпус, розовый борт светится, как корона.' }, en: { n: 'Eclipse', d: 'A black hull with a pink side that glows like a corona.' }, body: '#17141f', trim: '#ff5ad1', trail: '#ff8fe6', rim: '#ff5ad1', rimK: 0.85 }
  ],

  upgrades: [
    { id: 'dmg', ru: { n: 'Бронебой', d: 'Машина наносит больше урона' }, en: { n: 'Piercer', d: 'The car deals more damage' } },
    { id: 'hp', ru: { n: 'Пластины', d: 'У машины больше здоровья' }, en: { n: 'Plating', d: 'The car has more health' } },
    { id: 'spd', ru: { n: 'Привод', d: 'Машина едет быстрее' }, en: { n: 'Drive', d: 'The car drives faster' } },
    { id: 'xp', ru: { n: 'Сканер', d: 'Машина получает больше опыта' }, en: { n: 'Scanner', d: 'The car gains more XP' } },
    { id: 'loot', ru: { n: 'Магнит', d: 'За рейд выходит больше лома' }, en: { n: 'Magnet', d: 'A raid pays more scrap' } },
    { id: 'cd', ru: { n: 'Затвор', d: 'Пушка стреляет чаще' }, en: { n: 'Bolt', d: 'The gun fires faster' } },
    { id: 'radius', ru: { n: 'Резонатор', d: 'Взрывы, кольца и ауры шире' }, en: { n: 'Resonator', d: 'Blasts, rings and auras are wider' } },
    { id: 'tech', ru: { n: 'Балласт', d: 'Турели, способности и трофеи наносят больше урона' }, en: { n: 'Ballast', d: 'Turrets, abilities and trophies deal more damage' } },
    { id: 'regen', tid: 'up_regen', need: 'sea', ru: { n: 'Ремкомплект', d: 'Машина понемногу чинится сама' }, en: { n: 'Repair kit', d: 'The car slowly repairs itself' } },
    { id: 'scoop', tid: 'up_scoop', need: 'sea',
      ru: { n: 'Невод', d: 'Машина притягивает аптечки с большего расстояния' },
      en: { n: 'Seine', d: 'The car pulls in medkits from farther away' } },
    { id: 'shield', tid: 'up_shield', need: 'sea',
      ru: { n: 'Щит', d: 'Щит поверх здоровья берёт удары первым и копится вне боя' },
      en: { n: 'Shield', d: 'A shield over health takes hits first and refills out of combat' } },
    { id: 'charge', tid: 'up_charge', need: 'sea',
      ru: { n: 'Заряд', d: 'ЯРОСТЬ и РАЗГОН из ящиков действуют сильнее и дольше, ЩИТ из ящика держит больше ударов' },
      en: { n: 'Charge', d: 'RAGE and HASTE from crates are stronger and last longer, SHIELD from a crate blocks more hits' } },
    { id: 'helm', tid: 'up_helm', need: 'sea',
      ru: { n: 'Манёвр', d: 'На ЗАТОНЕ машина плывёт быстрее и рывок перезаряжается быстрее' },
      en: { n: 'Helm', d: 'On the BACKWATER the car sails faster and the dash recharges faster' } },
    { id: 'hold', tid: 'up_hold', need: 'sea',
      ru: { n: 'Трюм', d: 'Каждый кусок лома из клада лагеря и морского сундука может удвоиться' },
      en: { n: 'Hold', d: 'Each piece of scrap from a camp stash or a sea chest may be doubled' } },
    { id: 'g2dmg', tid: 'up_g2dmg', need: 'forest',
      ru: { n: 'Порох', d: 'Вторая пушка бьёт сильнее' },
      en: { n: 'Powder', d: 'The second gun hits harder' } },
    { id: 'g2cd', tid: 'up_g2cd', need: 'forest',
      ru: { n: 'Подача', d: 'Вторая пушка стреляет чаще' },
      en: { n: 'Feed', d: 'The second gun fires faster' } },
    { id: 'g2rng', tid: 'up_g2rng', need: 'forest',
      ru: { n: 'Дальномер', d: 'Вторая пушка достаёт дальше и быстрее наводится' },
      en: { n: 'Rangefinder', d: 'The second gun reaches farther and aims faster' } },
    { id: 'g2susp', tid: 'up_g2susp', need: 'forest',
      ru: { n: 'Подвеска', d: 'В ЛЕСУ машина едет быстрее' },
      en: { n: 'Suspension', d: 'In the FOREST the car drives faster' } },
    { id: 'g2stash', tid: 'up_g2stash', need: 'forest',
      ru: { n: 'Схрон', d: 'Сундук базы в ЛЕСУ иногда даёт вторую карту на выбор' },
      en: { n: 'Stash', d: 'A base chest in the FOREST sometimes gives a second card to pick' } }
  ],

  UPN: { dmg: ['dmgP'], hp: ['hpP'], spd: ['sp'], xp: ['xp'], loot: ['loot', 'lootRun'], cd: ['cdP', 'cdGun'], radius: ['rP'], tech: ['dmgP', 'tech'], regen: ['healS'],
    scoop: ['grab', 'medR'], shield: ['sh'], hold: ['ch', 'dbl'], g2dmg: ['dmgP', 'g2'], g2cd: ['cdP', 'cdG2'], g2rng: ['rngP'], g2susp: ['sp'], g2stash: ['ch', 'card2'] },
  upNums: function (id, l) {
    var K = Save.upK, U1 = this.UPN[id], pc = function (v) { return Math.round(v * l * 1000) / 10; };
    if (id === 'charge') { var B = Save.bf(l); return [['dmgP', Math.round(B.rage * 100), 'buffR'], ['sp', Math.round((B.t - 1) * 100), 'buffT'], ['n', B.hits, 'shHits']]; }
    if (id === 'helm') return [['sp', pc(K.helmSpd)], ['cdP', pc(K.helmDash)]];
    if (!U1) return [];
    return [[U1[0], id === 'scoop' || id === 'shield' || id === 'regen' ? K[id] * l : pc(K[id]), U1[1]]];
  },

  char: function (id) {
    for (var i = 0; i < this.chars.length; i++) if (this.chars[i].id === id) return this.chars[i];
    return this.chars[0];
  },
  gun: function (id) {
    for (var i = 0; i < this.guns.length; i++) if (this.guns[i].id === id) return this.guns[i];
    return this.guns[0];
  },
  gun2: function (id) {
    for (var i = 0; i < this.guns2.length; i++) if (this.guns2[i].id === id) return this.guns2[i];
    return this.guns2[0];
  },
  skin: function (id) {
    for (var i = 0; i < this.skins.length; i++) if (this.skins[i].id === id) return this.skins[i];
    return this.skins[0];
  },

  drawChar: function (ctx, x, y, r, charId, skinId, ang, dashing) {
    var sk = this.skin(skinId);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);

    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.35, r * 1.05, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (charId === 'blade') {
      ctx.strokeStyle = '#ff5a7a';
      ctx.lineWidth = Math.max(2, r * 0.2);
      ctx.lineCap = 'round';
      ctx.shadowColor = '#ff5a7a';
      ctx.shadowBlur = r * 0.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.85); ctx.lineTo(r * 1.35, -r * 1.4);
      ctx.moveTo(-r * 0.1, r * 0.85); ctx.lineTo(r * 1.35, r * 1.4);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = '#243840';
    if (charId === 'brute') ctx.fillRect(r * 0.2, -r * 0.55, r * 1.25, r * 1.1);
    else if (charId === 'ranger') ctx.fillRect(r * 0.2, -r * 0.2, r * 1.9, r * 0.4);
    else ctx.fillRect(r * 0.2, -r * 0.26, r * 1.45, r * 0.52);

    ctx.fillStyle = sk.body;
    ctx.strokeStyle = sk.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (charId === 'brute') {
      ctx.moveTo(-r * 0.9, -r);
      ctx.lineTo(r * 0.85, -r * 0.8);
      ctx.lineTo(r * 0.85, r * 0.8);
      ctx.lineTo(-r * 0.9, r);
      ctx.closePath();
    } else if (charId === 'ranger') {
      ctx.moveTo(r, 0);
      ctx.lineTo(-r * 0.75, -r * 0.85);
      ctx.lineTo(-r * 0.35, 0);
      ctx.lineTo(-r * 0.75, r * 0.85);
      ctx.closePath();
    } else if (charId === 'rigger') {
      var i;
      for (i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2;
        var px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (charId === 'hound') {
      ctx.moveTo(r * 1.3, 0);
      ctx.lineTo(r * 0.3, -r * 0.62);
      ctx.lineTo(-r * 1.15, -r * 0.55);
      ctx.lineTo(-r * 1.15, r * 0.55);
      ctx.lineTo(r * 0.3, r * 0.62);
      ctx.closePath();
    } else if (charId === 'blade') {
      ctx.moveTo(r * 1.1, 0);
      ctx.lineTo(r * 0.1, -r * 0.9);
      ctx.lineTo(-r * 0.85, -r * 0.7);
      ctx.lineTo(-r * 0.85, r * 0.7);
      ctx.lineTo(r * 0.1, r * 0.9);
      ctx.closePath();
    } else if (charId === 'tinker') {
      ctx.rect(-r * 0.95, -r * 0.8, r * 1.85, r * 1.6);
    } else {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    if (sk.rim) {
      ctx.strokeStyle = sk.rim;
      ctx.lineWidth = Math.max(2.5, r * 0.16);
      ctx.shadowColor = sk.rim;
      ctx.shadowBlur = r * 0.6 * (sk.rimK || 1);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    if (charId === 'tinker') {
      ctx.fillStyle = '#7a5a32';
      ctx.fillRect(-r * 0.85, -r * 0.7, r * 0.5, r * 0.5);
      ctx.fillStyle = '#4c5a63';
      ctx.fillRect(-r * 0.85, r * 0.2, r * 0.5, r * 0.5);
      ctx.fillStyle = '#ffd27d';
      ctx.fillRect(-r * 0.67, -r * 0.52, r * 0.14, r * 0.14);
      ctx.fillStyle = '#7ee0ff';
      ctx.fillRect(-r * 0.67, r * 0.38, r * 0.14, r * 0.14);
    } else if (charId === 'aegis') {
      ctx.strokeStyle = '#7ee0ff';
      ctx.lineWidth = Math.max(1.5, r * 0.12);
      ctx.shadowColor = '#7ee0ff';
      ctx.shadowBlur = r * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = dashing ? '#ffffff' : sk.trim;
    ctx.beginPath();
    ctx.arc(r * 0.25, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  kitGun: ['split', 'pierce', 'ricochet', 'heavy', 'rapid', 'splash', 'crit', 'triple'],
  kitArmor: ['plate', 'thorns', 'boots', 'dash', 'magnet', 'ram'],
  drawKit: function (ctx, x, y, r, ang, skills, evo, gunId) {
    if (!skills) return;
    evo = evo || {};
    var ev = function (id) { return evo.indexOf ? evo.indexOf(id) >= 0 : !!evo[id]; };
    var L = function (id) { return skills[id] | 0; };
    var GOLD = '#ffd27d', TEAL = '#6fe3c3', i, n, sg, id;
    var guns = 0, mods = [];
    for (id in skills) {
      if (!(skills[id] > 0)) continue;
      if (this.kitGun.indexOf(id) >= 0) guns++;
      else if (this.kitArmor.indexOf(id) < 0) mods.push(id);
    }
    if (!guns && !mods.length && !this.kitArmor.some(L) && !ev(gunId)) return;
    var lw = Math.max(1, r * 0.09);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#1b1712';

    if (L('triple')) {
      ctx.fillStyle = '#243840';
      ctx.fillRect(-r * 1.35, -r * 0.16, r * 0.6, r * 0.32);
      ctx.fillStyle = GOLD;
      ctx.fillRect(-r * 1.4, -r * 0.16, r * 0.12, r * 0.32);
    }
    ctx.fillStyle = GOLD;
    for (i = 0; i < guns; i++) ctx.fillRect(r * (0.62 + i * 0.13), -r * 0.27, lw, r * 0.54);
    if (ev(gunId)) {
      ctx.strokeStyle = GOLD;
      ctx.beginPath(); ctx.arc(r * 1.62, 0, r * 0.22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#1b1712';
    }

    n = L('plate');
    if (n) {
      ctx.fillStyle = '#8d939a';
      for (sg = -1; sg <= 1; sg += 2) {
        ctx.fillRect(-r * 0.7, sg * r * 1.02 - r * 0.1, r * 1.3, r * 0.2);
        ctx.strokeRect(-r * 0.7, sg * r * 1.02 - r * 0.1, r * 1.3, r * 0.2);
      }
    }
    n = L('thorns');
    if (n) {
      var cnt = n >= 2 ? 5 : 3;
      ctx.fillStyle = '#e8963f';
      ctx.beginPath();
      for (i = 0; i < cnt; i++) for (sg = -1; sg <= 1; sg += 2) {
        var tx = (i - (cnt - 1) / 2) * (1.5 / cnt) * r;
        ctx.moveTo(tx - r * 0.12, sg * r * 1.08);
        ctx.lineTo(tx, sg * r * 1.45);
        ctx.lineTo(tx + r * 0.12, sg * r * 1.08);
      }
      ctx.fill();
    }
    n = L('boots');
    ctx.fillStyle = TEAL;
    for (i = 0; i < n; i++) {
      ctx.beginPath(); ctx.arc(-r * 1.08, (i - (n - 1) / 2) * r * 0.28, r * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (L('dash')) for (sg = -1; sg <= 1; sg += 2) {
      ctx.fillStyle = '#4b5a5e';
      ctx.fillRect(-r * 1.15, sg * r * 0.72 - r * 0.14, r * 0.42, r * 0.28);
      ctx.fillStyle = TEAL;
      ctx.fillRect(-r * 1.22, sg * r * 0.72 - r * 0.1, r * 0.1, r * 0.2);
    }
    n = L('magnet');
    if (n) {
      ctx.strokeStyle = '#c8473c';
      ctx.lineWidth = lw * 2;
      ctx.beginPath(); ctx.arc(r * 0.72, 0, r * (0.3 + n * 0.03), -Math.PI * 0.6, Math.PI * 0.6, true); ctx.stroke();
      ctx.lineWidth = lw;
      ctx.strokeStyle = '#1b1712';
    }
    if (L('ram')) {
      ctx.fillStyle = '#d9dcdf';
      ctx.beginPath();
      for (sg = -1; sg <= 1; sg += 2) {
        ctx.moveTo(r * 0.85, sg * r * 0.3); ctx.lineTo(r * 1.35, sg * r * 0.5); ctx.lineTo(r * 0.85, sg * r * 0.7);
      }
      ctx.fill();
    }

    var per = Math.max(3, Math.ceil(mods.length / 2));
    for (i = 0; i < mods.length; i++) {
      var s = Skills.byId(mods[i]), k = i >> 1, lv = L(mods[i]);
      var mx = r * (-0.55 + k * 1.15 / Math.max(1, per - 1)), my = (i % 2 ? -1 : 1) * r * 0.66;
      var mr = r * (0.15 + lv * 0.015);
      ctx.fillStyle = (s && s.col) || GOLD;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ev(mods[i])) {
        ctx.strokeStyle = GOLD;
        ctx.beginPath(); ctx.arc(mx, my, mr + lw * 1.2, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#1b1712';
      }
    }
    ctx.restore();
  },

  kitOf: function (p) {
    var s = {}, e = [], id;
    for (id in p.skills) if (p.skills[id] > 0) s[id] = p.skills[id];
    for (id in p.evo) if (p.evo[id]) e.push(id);
    return { s: s, e: e };
  }
};
