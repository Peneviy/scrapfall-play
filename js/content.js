var Content = {

  chars: [
    {
      id: 'scav', cost: 0,
      ru: { n: 'СКАВ', d: 'Обычный мусорщик: ровный во всем, зато находит на 15% больше лома.' },
      en: { n: 'SCAV', d: 'Plain scavenger: even at everything, but finds 15% more scrap.' },
      hp: 1, speed: 1, dmg: 1, rate: 1, pickup: 1, loot: 1.15, armor: 0,
      pk: { on: 'heal' }, nk: ['xp', 0.12]
    },
    {
      id: 'brute', cost: 2500,
      ru: { n: 'КРУШИТЕЛЬ', d: 'Медленный, но крепкий: толстая броня, урона получает на 20% меньше и держит больше всех.' },
      en: { n: 'BRUTE', d: 'Slow but tough: thick plating, takes 20% less damage and soaks more than anyone.' },
      hp: 1.6, speed: 0.9, dmg: 1, rate: 0.95, pickup: 1, loot: 1, armor: 0.2,
      pk: { on: 'low', dbf: { slow: 2, net: 2, frz: 2, fire: 0.6 } }, nk: ['hp', 0.12]
    },
    {
      id: 'hound', cost: 4000,
      ru: { n: 'ГОНЧАЯ', d: 'Быстрая, но хрупкая: ходит заметно быстрее и чаще делает рывок, зато здоровья мало.' },
      en: { n: 'HOUND', d: 'Fast but fragile: moves much faster and dashes more often, but has little health.' },
      hp: 0.85, speed: 1.2, dmg: 1, rate: 1, pickup: 1.1, loot: 1, armor: 0, dash: 0.7,
      pk: { on: 'dash', dbf: { slow: 0.6, net: 0.6 } }, nk: ['dash', 0.12]
    },
    {
      id: 'ranger', cost: 6000,
      ru: { n: 'СТРЕЛОК', d: 'Дальний бой: бьёт сильнее, и пули летят на 30% дальше. Здоровья мало, промахов не прощают.' },
      en: { n: 'RANGER', d: 'Long range: hits harder and bullets fly 30% farther. Paper thin, mistakes are expensive.' },
      hp: 0.75, speed: 1.05, dmg: 1.35, rate: 0.9, pickup: 1.15, loot: 1, armor: 0, range: 1.3,
      pk: { dbf: { jam: 2, acid: 2, mute: 0.6 } }, nk: ['dmg', 0.1]
    },
    {
      id: 'blade', cost: 0, ach: 'queen1',
      ru: { n: 'РУБАКА', d: 'Ближний бой: клинки на бортах режут каждого, кто коснётся машины, а удары вплотную по ней на 30% слабее.' },
      en: { n: 'SLASHER', d: 'Close combat: blades on the hull cut anyone who touches the machine, and contact hits on it are 30% weaker.' },
      hp: 1.1, speed: 1.05, dmg: 1, rate: 1, pickup: 1, loot: 1, armor: 0, blade: true, parry: 0.3,
      pk: { on: 'hit', dbf: { acid: 0.6 } }, nk: ['blade', 0.25]
    },
    {
      id: 'rigger', cost: 12000,
      ru: { n: 'ТЕХНИК', d: 'Турели и дроны: стартует с турелью, турели служат дольше, а ветка Турелей учит новое на уровень раньше. Сам стреляет слабее.' },
      en: { n: 'RIGGER', d: 'Turrets and drones: starts with a turret, turrets last longer, and the Turret branch learns its tricks a level earlier. Own shots are weaker.' },
      hp: 1, speed: 1, dmg: 0.85, rate: 1.1, pickup: 1.2, loot: 1, armor: 0, turret: true,
      pk: { dbf: { zap: 2, jam: 2, mute: 0.6 } }, nk: ['tech', 0.1]
    },
    {
      id: 'tinker', cost: 0, ach: 'nakal2',
      ru: { n: 'МАСТЕР', d: 'Примочки: КОЛЬЦО, ДИСК, РАКЕТЫ, МОРТИРА, ТОЛЧОК, ТОРПЕДЫ и другие умения перезаряжаются на 30% быстрее. Сам стреляет чуть слабее.' },
      en: { n: 'TINKER', d: 'Gadgets: RING, DISC, ROCKETS, MORTAR, SHOVE, TORPEDOES and other skills recharge 30% faster. Own shots are a bit weaker.' },
      hp: 1, speed: 1, dmg: 0.95, rate: 1, pickup: 1, loot: 1, armor: 0, gcd: 0.7,
      pk: { dbf: { mute: 2, fire: 2, zap: 0.6 } }, nk: ['gcd', 0.06]
    },
    {
      id: 'aegis', cost: 15000, need: 'sea',
      ru: { n: 'СФЕРА', d: 'Радиусные умения: взрывы, кольца и ауры на 20% шире, со старта щит 25 поверх здоровья.' },
      en: { n: 'SPHERE', d: 'Area skills: blasts, rings and auras are 20% wider, and it starts with 25 shield over its health.' },
      hp: 1, speed: 0.95, dmg: 1, rate: 1, pickup: 1, loot: 1, armor: 0, radius: 1.2, shield: 25,
      pk: { on: 'shield', dbf: { jam: 0.6 } }, nk: ['sh', 12]
    }
  ],

  guns: [
    {
      id: 'pistol', cost: 0,
      ru: { n: 'Резак', d: 'Одиночные, средний темп. Надежно как лом.' },
      en: { n: 'Cutter', d: 'Single shots, steady rate. Reliable as a crowbar.' },
      dmg: 14, cd: 0.3, speed: 620, count: 1, spread: 0.05, pierce: 0, range: 520, size: 4, sfx: 'shot'
    },
    {
      id: 'smg', cost: 1500,
      ru: { n: 'Трещотка', d: 'Очень быстро, но слабо и разброс большой.' },
      en: { n: 'Rattler', d: 'Very fast, weak per shot, wide spread.' },
      dmg: 6, cd: 0.13, speed: 700, count: 1, spread: 0.23, pierce: 0, range: 470, size: 3, sfx: 'shot'
    },
    {
      id: 'scatter', cost: 3500,
      ru: { n: 'Веер', d: 'Пять дробин в конус. В упор рвёт, издалека бесполезен.' },
      en: { n: 'Fan', d: 'Five pellets in a cone. Brutal up close, useless at range.' },
      dmg: 7, cd: 0.62, speed: 560, count: 5, spread: 0.42, pierce: 0, range: 330, size: 3.4, sfx: 'shotBig', tag: 'tag_scatter'
    },
    {
      id: 'rail', cost: 7000,
      ru: { n: 'Шило', d: 'Медленный прошивающий выстрел. Пробивает три цели насквозь.' },
      en: { n: 'Awl', d: 'Slow piercing shot. Punches through three targets.' },
      dmg: 26, cd: 0.78, speed: 1150, count: 1, spread: 0, pierce: 3, range: 760, size: 5, sfx: 'shotBig', tag: 'tag_rail'
    },
    {
      id: 'flak', cost: 0, ach: 'bosses5',
      ru: { n: 'Хлопушка', d: 'Осколочный заряд, взрывается при попадании.' },
      en: { n: 'Popper', d: 'Frag charge, explodes on contact.' },
      dmg: 13, cd: 0.7, speed: 470, count: 1, spread: 0.06, pierce: 0, range: 500, size: 6, splash: 78, sfx: 'shotBig', tag: 'tag_flak'
    }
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
    { id: 'dmg', ru: { n: 'Бронебой', d: '+5% ко всему урону за каждый уровень' }, en: { n: 'Piercer', d: '+5% to all your damage per level' } },
    { id: 'hp', ru: { n: 'Пластины', d: '+6% здоровья за уровень' }, en: { n: 'Plating', d: '+6% health per level' } },
    { id: 'spd', ru: { n: 'Привод', d: '+1.8% скорости хода за уровень' }, en: { n: 'Drive', d: '+1.8% move speed per level' } },
    { id: 'xp', ru: { n: 'Сканер', d: '+5% опыта: в рейде он копится быстрее' }, en: { n: 'Scanner', d: '+5% XP: it builds up faster in a raid' } },
    { id: 'loot', ru: { n: 'Магнит', d: '+6% лома за рейд' }, en: { n: 'Magnet', d: '+6% scrap per raid' } },
    { id: 'cd', ru: { n: 'Затвор', d: '-3% времени между выстрелами' }, en: { n: 'Bolt', d: '-3% time between shots' } },
    { id: 'radius', ru: { n: 'Резонатор', d: '+4% радиуса взрывов, колец и аур' }, en: { n: 'Resonator', d: '+4% radius of blasts, rings and auras' } },
    { id: 'tech', ru: { n: 'Балласт', d: '+5% урона турелей, спутников, разряда и ленты' }, en: { n: 'Ballast', d: '+5% damage from turrets, shards, arcs and tether' } },
    { id: 'regen', tid: 'up_regen', need: 'sea', ru: { n: 'Ремкомплект', d: '+0.25 здоровья в секунду за уровень: машина чинится сама' }, en: { n: 'Repair kit', d: '+0.25 health per second per level: your machine repairs itself' } },
    { id: 'scoop', tid: 'up_scoop', need: 'sea',
      ru: { n: 'Невод', d: 'Аптечка сама летит к машине, когда ты совсем рядом: +6 к дальности за уровень' },
      en: { n: 'Seine', d: 'Medkits fly to you when you are close: +6 reach per level' } },
    { id: 'shield', tid: 'up_shield', need: 'sea',
      ru: { n: 'Щит', d: '+4 щита за уровень: берёт удары раньше здоровья и копится вне боя' },
      en: { n: 'Shield', d: '+4 shield per level: takes hits before your health and refills out of combat' } },
    { id: 'charge', tid: 'up_charge', need: 'sea',
      ru: { n: 'Заряд', d: 'ЯРОСТЬ и РАЗГОН из ящиков горят на 4% дольше и бьют сильнее за уровень, ЩИТ держит +1 удар раз в 5 уровней' },
      en: { n: 'Charge', d: 'RAGE and HASTE from crates last 4% longer and hit harder per level, SHIELD blocks +1 hit every 5 levels' } },
    { id: 'helm', tid: 'up_helm', need: 'sea',
      ru: { n: 'Манёвр', d: 'На ЗАТОНЕ: +1.2% хода и -2% отката рывка за уровень' },
      en: { n: 'Helm', d: 'On the BACKWATER: +1.2% speed and -2% dash cooldown per level' } },
    { id: 'hold', tid: 'up_hold', need: 'sea',
      ru: { n: 'Трюм', d: 'Каждый кусок лома из клада лагеря и морского сундука с шансом 3% за уровень удваивается' },
      en: { n: 'Hold', d: 'Each piece of scrap from a camp stash or a sea chest has a 3% chance per level to be doubled' } }
  ],

  char: function (id) {
    for (var i = 0; i < this.chars.length; i++) if (this.chars[i].id === id) return this.chars[i];
    return this.chars[0];
  },
  gun: function (id) {
    for (var i = 0; i < this.guns.length; i++) if (this.guns[i].id === id) return this.guns[i];
    return this.guns[0];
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
