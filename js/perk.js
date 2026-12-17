var Perk = {
  blue: [
    { id: 'zakalka', ic: '■', max: 10, atk: 1, fx: [['dmg', 0.04]],
      ru: { n: 'ЗАКАЛКА', d: 'Урон всего оружия +4%' }, en: { n: 'TEMPER', d: 'All weapon damage +4%' } },
    { id: 'razgon', ic: '▶▶', max: 10, atk: 1, fx: [['rate', -0.03, 'x']],
      ru: { n: 'РАЗГОН', d: 'Пауза между выстрелами пушки -3%' }, en: { n: 'SPIN-UP', d: 'Time between gun shots -3%' } },
    { id: 'navodka', ic: '✖', max: 10, atk: 1, fx: [['range', 0.06], ['crit', 0.01, '+']],
      ru: { n: 'НАВОДКА', d: 'Дальность пуль и прицела +6%, шанс крита +1%' }, en: { n: 'TIP-OFF', d: 'Bullet and aim range +6%, crit chance +1%' } },
    { id: 'razmah', ic: '◎', max: 10, atk: 1, fx: [['radius', 0.04]],
      ru: { n: 'РАЗМАХ', d: 'Радиус взрывов, колец, аур и облаков +4%' }, en: { n: 'SWEEP', d: 'Radius of blasts, rings, auras and clouds +4%' } },
    { id: 'proshivka', ic: '▣', max: 10, atk: 1, fx: [['tech', 0.05]],
      ru: { n: 'ПРОШИВКА', d: 'Урон турелей и умений +5%' }, en: { n: 'FIRMWARE', d: 'Turret and ability damage +5%' } },
    { id: 'hvatka', ic: '⊚', max: 10, atk: 1, fx: [['gcd', -0.03, 'gcd']],
      ru: { n: 'ХВАТКА', d: 'Откат примочек -3% (не меньше половины)' }, en: { n: 'GRIP', d: 'Gadget cooldowns -3% (down to half)' } },
    { id: 'zhest', ic: '⬟', max: 10, fx: [['maxHp', 0.05, 'hp']],
      ru: { n: 'ЖЕСТЬ', d: 'Здоровье +5%, и сразу чинит на столько же' }, en: { n: 'TIN', d: 'Health +5%, repaired by as much right away' } },
    { id: 'shkura', ic: '⛉', max: 8, fx: [['armor', 0.025, 'arm']],
      ru: { n: 'ШКУРА', d: 'Урон по машине -2.5% (броня всего до 50%)' }, en: { n: 'HIDE', d: 'Damage taken -2.5% (armor up to 50% in total)' } },
    { id: 'zaplatki', ic: '✚', max: 10, fx: [['regen', 0.2, '+']],
      ru: { n: 'ЗАПЛАТКИ', d: 'Машина чинится на ходу: +0.2 здоровья в секунду' }, en: { n: 'PATCHES', d: 'Repairs on the move: +0.2 health per second' } },
    { id: 'krysha', ic: '◓', max: 10, fx: [['shMax', 6, 'sh']],
      ru: { n: 'КРЫША', d: 'Щит +6 поверх здоровья, копится вне боя' }, en: { n: 'PROTECTION', d: 'Shield +6 over health, refills out of combat' } },
    { id: 'forsazh', ic: '▲', max: 8, fx: [['speed', 0.025], ['dashCd', -0.03, 'x']],
      ru: { n: 'ФОРСАЖ', d: 'Ход +2.5%, пауза между рывками -3%' }, en: { n: 'NITRO', d: 'Speed +2.5%, time between dashes -3%' } },
    { id: 'navar', ic: '⌘', max: 10, fx: [['lootK', 0.05], ['pickup', 0.06]],
      ru: { n: 'НАВАР', d: 'Лом с врагов +5%, радиус подбора +6%' }, en: { n: 'PROFIT', d: 'Scrap from enemies +5%, pickup radius +6%' } },
    { id: 'bespredel', ic: '✹', max: 5, atk: 1, fx: [['dmg', 0.08], ['maxHp', -0.03, 'hp']],
      ru: { n: 'БЕСПРЕДЕЛ', d: 'Урон +8%, но здоровье -3%' }, en: { n: 'MAYHEM', d: 'Damage +8%, but health -3%' } }
  ],
  white: [
    { id: 'w_dmg', ic: '■', atk: 1, fx: [['dmg', 0.02]], ru: { n: 'УРОН', d: 'Урон всего оружия +2%' }, en: { n: 'DAMAGE', d: 'All weapon damage +2%' } },
    { id: 'w_hp', ic: '⬟', fx: [['maxHp', 0.02, 'hp']], ru: { n: 'ЗДОРОВЬЕ', d: 'Здоровье +2%' }, en: { n: 'HEALTH', d: 'Health +2%' } },
    { id: 'w_rad', ic: '◎', atk: 1, fx: [['radius', 0.01]], ru: { n: 'РАДИУС', d: 'Радиус взрывов, колец, аур и облаков +1%' }, en: { n: 'RADIUS', d: 'Radius of blasts, rings, auras and clouds +1%' } },
    { id: 'w_tech', ic: '▣', atk: 1, fx: [['tech', 0.02]], ru: { n: 'УМЕНИЯ', d: 'Урон турелей и умений +2%' }, en: { n: 'ABILITIES', d: 'Turret and ability damage +2%' } },
    { id: 'w_loot', ic: '⌘', fx: [['lootK', 0.02]], ru: { n: 'ЛОМ', d: 'Лом с врагов +2%' }, en: { n: 'SCRAP', d: 'Scrap from enemies +2%' } },
    { id: 'w_xp', ic: '✦', fx: [['xp', 0.02]], ru: { n: 'ОПЫТ', d: 'Опыт +2%' }, en: { n: 'XP', d: 'XP +2%' } }
  ],
  kush: [
    { id: 'k_tr', ic: '♛', once: 1, ru: { n: 'ТРОФЕЙ', d: 'Трофей босса этого рейда сверх лимита' }, en: { n: 'TROPHY', d: 'A trophy of a boss from this run, over the limit' } },
    { id: 'k_evo', ic: '★', once: 1, ru: { n: 'ЭВОЛЮЦИЯ', d: 'Эволюция сверх лимита' }, en: { n: 'EVOLUTION', d: 'An evolution over the limit' } },
    { id: 'k_vysl', ic: '♜', ru: { n: 'ВЫСЛУГА', d: 'Пассив машины за медаль еще на шаг' }, en: { n: 'SENIORITY', d: 'Your machine\'s medal perk one step further' } },
    { id: 'k_dubl', ic: '⧉', ru: { n: 'ДУБЛЬ', d: 'Следующие 5 мини-уровней: берешь две фишки из трех' }, en: { n: 'DOUBLE', d: 'Next 5 mini-levels: take two chips out of three' } },
    { id: 'k_kip', ic: '✺', ru: { n: 'КИПИШ', d: 'Взрыв на весь экран, мелочь гибнет. 3 с неуязвимости и 10 с стрельба вдвое чаще' }, en: { n: 'RUMBLE', d: 'A blast across the screen kills small fry. 3 s of invulnerability and 10 s of double fire rate' } },
    { id: 'k_klad', ic: '◆', ru: { n: 'КЛАД', d: 'Лом за рейд +15% и +2000 очков' }, en: { n: 'HOARD', d: 'Run scrap +15% and +2000 score' } }
  ],
  slot: [
    { id: 's_spell', kind: 'spell', ic: '✚', ru: { n: '+СЛОТ УМЕНИЯ', d: 'Еще одно умение в билд. Следующие уровни дают карты, пока слот не собран' }, en: { n: '+ABILITY SLOT', d: 'One more ability in your build. Next levels give cards until the slot is filled' } },
    { id: 's_part', kind: 'part', ic: '✚', ru: { n: '+СЛОТ ДЕТАЛИ', d: 'Еще одна деталь в билд. Следующие уровни дают карты, пока слот не собран' }, en: { n: '+PART SLOT', d: 'One more part in your build. Next levels give cards until the slot is filled' } }
  ],
  col: { fish: '#8fc8f0', white: '#ece4d4', kush: '#ffa64a', slot: '#8fc8f0' },

  byId: function (id) {
    var L = [this.blue, this.white, this.kush, this.slot];
    for (var i = 0; i < L.length; i++) for (var j = 0; j < L[i].length; j++) if (L[i][j].id === id) return L[i][j];
    return null;
  },
  isWhite: function (c) { return c.id.indexOf('w_') === 0; },

  on: function (p) { return !!(p && p.built); },
  ready: function (p) { return !p || !p.built || Game.time - p.lvAt >= CFG.r2.gap; },

  check: function (p) {
    if (p.built || Game.fit || !Skills.full(p)) return;
    p.built = true; p.builtLv = p.level; p.mini = 0; p.fish = {}; p.fishN = 0; p.kush = [];
    p.slotX = { spell: 0, part: 0 }; p.dubl = 0; p.lvAt = Game.time;
    p.xpNeed = CFG.r2.xp;
  },
  slots: function (p, kind) { return p && p.slotX ? p.slotX[kind] | 0 : 0; },

  next: function (p) {
    var R = CFG.r2, n = ++p.mini, c;
    p.lvAt = Game.time;
    if (R.kush.indexOf(n) >= 0 && (c = this.kushRoll(p)).length) return { k: 'kush', n: n, c: c };
    if (R.slot.indexOf(n) >= 0 && (c = this.slotRoll(p)).length) return { k: 'slot', n: n, c: c };
    c = Skills.roll(p, 3);
    if (c.length) return { k: 'card', n: n, c: c };
    var w = n > R.white, two = p.dubl > 0;
    if (two) p.dubl--;
    return { k: w ? 'white' : 'fish', n: n, c: this.roll(p, 3, w), two: two };
  },

  roll: function (p, count, white) {
    var L = white ? this.white : this.blue, pool = [], out = [], i;
    for (i = 0; i < L.length; i++) {
      var f = L[i], n = p.fish[f.id] | 0;
      if (f.max && n >= f.max) continue;
      pool.push({ w: n ? 1.3 : 1, s: f });
    }
    if (!pool.length && !white) return this.roll(p, count, true);
    while (out.length < count && pool.length) {
      var pk = U.weighted(pool);
      out.push(pk.s);
      pool.splice(pool.indexOf(pk), 1);
    }
    var all = out.length > 1;
    for (i = 0; i < out.length; i++) if (!out[i].atk) all = false;
    if (all) {
      var def = [];
      for (i = 0; i < pool.length; i++) if (!pool[i].s.atk) def.push(pool[i]);
      if (def.length) out[out.length - 1] = U.weighted(def).s;
    }
    return out;
  },

  kushRoll: function (p) {
    var pool = [], i, K = this.kush, has = function (id) { return p.kush.indexOf(id) >= 0; };
    for (i = 0; i < K.length; i++) {
      var k = K[i], it = null;
      if (k.once && has(k.id)) continue;
      if (k.id === 'k_tr') { it = Trophy.offer(p, 1, true)[0]; if (!it) continue; }
      if (k.id === 'k_evo') { it = Evo.offer(p, 1, true)[0]; if (!it) continue; }
      if (k.id === 'k_vysl' && (!p.char.nk || (p.vysl | 0) >= CFG.r2.vysl)) continue;
      pool.push({ w: k.id === 'k_kip' && Game.endless ? 2 : 1, s: it ? { id: k.id, ic: k.ic, ru: k.ru, en: k.en, it: it, kushOf: k } : k });
    }
    var out = [];
    while (out.length < 3 && pool.length) {
      var pk = U.weighted(pool);
      out.push(pk.s);
      pool.splice(pool.indexOf(pk), 1);
    }
    return out;
  },

  slotRoll: function (p) {
    var out = [];
    for (var i = 0; i < this.slot.length; i++) {
      var sl = this.slot[i], ok = false;
      for (var j = 0; j < Skills.list.length && !ok; j++) {
        var s = Skills.list[j];
        if (Skills.kindOf(s) !== sl.kind || p.skills[s.id]) continue;
        if (s.only === 'sea' && !World.sea) continue;
        if (s.only === 'land' && World.sea) continue;
        if (s.req && !p.skills[s.req]) continue;
        ok = true;
      }
      if (ok) out.push(sl);
    }
    return out;
  },

  take: function (p, c) {
    if (c.kind) { p.slotX[c.kind]++; this.log(p, c.id); return; }
    if (c.id.indexOf('k_') === 0) { this.takeKush(p, c); return; }
    var n = p.fish[c.id] = (p.fish[c.id] | 0) + 1;
    p.fishN++;
    for (var i = 0; i < c.fx.length; i++) this.apply(p, c.fx[i], n);
    this.log(p, c.id);
  },
  apply: function (p, e, n) {
    var st = p.st, s = e[0], k = e[1], v = e[2] || '', R = CFG.r2;
    var add = (1 + k * n) / (1 + k * (n - 1));
    if (v === 'x') st[s] *= 1 + k;
    else if (v === '+') st[s] = (st[s] || 0) + k;
    else if (v === 'arm') st.armor = Math.max(st.armor, Math.min(R.armorCap, st.armor + k));
    else if (v === 'gcd') st.gcd = Math.max(R.gcdMin, st.gcd * (1 + k));
    else if (v === 'sh') { st.shMax += k; Player.shAdd(p, k); }
    else if (v === 'hp') {
      var was = st.maxHp;
      st.maxHp = was * add;
      if (st.maxHp > was) p.heal((st.maxHp - was) / p.healK);
      p.hp = Math.min(p.hp, st.maxHp);
    } else st[s] = (st[s] === undefined ? 1 : st[s]) * add;
  },

  takeKush: function (p, c) {
    var R = CFG.r2, id = c.id;
    p.kush.push(id);
    if (id === 'k_tr') { p.trX = (p.trX | 0) + 1; Trophy.take(p, c.it); }
    else if (id === 'k_evo') { p.evoX = (p.evoX | 0) + 1; Evo.take(p, c.it); }
    else if (id === 'k_vysl') { p.vysl = (p.vysl | 0) + 1; this.vysl(p); }
    else if (id === 'k_dubl') p.dubl += R.dubl;
    else if (id === 'k_kip') this.kipish(p);
    else if (id === 'k_klad') {
      p.klad = (p.klad | 0) + 1;
      Game.score += R.klad.score;
      Game.scoreParts.levels += R.klad.score;
    }
    this.log(p, id);
  },
  vysl: function (p) {
    var k = p.char.nk, st = p.st;
    if (!k) return;
    if (k[0] === 'blade') st.bladeK = (st.bladeK || 1) + k[1];
    else if (k[0] === 'hp') { var was = st.maxHp; Player.nkPerk(p, 1); p.heal((st.maxHp - was) / p.healK); }
    else if (k[0] === 'sh') { Player.nkPerk(p, 1); Player.shAdd(p, k[1]); }
    else Player.nkPerk(p, 1);
  },
  kipish: function (p) {
    var K = CFG.r2.kip, r2 = K.r * K.r;
    for (var i = 0; i < Game.enemies.length; i++) {
      var e = Game.enemies[i];
      if (e.dead || e.boss || e.elite || e.mini || e.def.heavy || e.def.dummy) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) < r2) Enemies.kill(e);
    }
    p.inv = Math.max(p.inv, K.inv);
    p.kipT = K.haste;
    FX.ring(p.x, p.y, 20, K.r, this.col.kush, 0.8, 8);
    FX.shake(12);
    Snd.play('boom');
  },

  log: function (p, id) { (p.perkLog || (p.perkLog = [])).push(Math.round(Game.time) + ':' + id); },

  botW: { zakalka: 3, bespredel: 2.6, razgon: 3, navodka: 2.2, razmah: 2, proshivka: 2.2, hvatka: 2, zhest: 2.6, shkura: 2.5,
    zaplatki: 1.5, krysha: 1.6, forsazh: 1.2, navar: 0.6, w_dmg: 3, w_hp: 2.6, w_tech: 2.4, w_rad: 1.5, w_loot: 0.5, w_xp: 0.4,
    k_evo: 6, k_tr: 5, k_dubl: 4, k_vysl: 3.5, k_kip: 2, k_klad: 1, s_spell: 2, s_part: 1 },
  botPick: function (p, nx) {
    var W = this.botW, c = nx.c.slice().sort(function (a, b) { return (W[b.id] || 0) - (W[a.id] || 0); });
    this.take(p, c[0]);
    if (nx.two && c[1]) this.take(p, c[1]);
  },
  stat: function (p) {
    return { built: p.builtLv, mini: p.mini, gained: p.level - p.builtLv, fishN: p.fishN, fish: p.fish, kush: p.kush.join(' '),
      slotX: p.slotX, log: (p.perkLog || []).join(' ') };
  },

  cls: function (c) {
    if (c.kind) return 'slot';
    if (c.id.indexOf('k_') === 0) return 'kush';
    return this.isWhite(c) ? 'fish white' : 'fish';
  },
  icCol: function (c) {
    return c.kind ? this.col.slot : c.id.indexOf('k_') === 0 ? this.col.kush : this.isWhite(c) ? this.col.white : this.col.fish;
  },
  tot: function (e, n) {
    var k = e[1], v = e[2] || '';
    if (v === 'x' || v === 'gcd') return '-' + Math.round((1 - Math.pow(1 + k, n)) * 100) + '%';
    if (e[0] === 'regen') return '+' + Math.round(k * n * 10) / 10 + I18N.t('perSecU');
    if (v === 'sh') return '+' + Math.round(k * n);
    var pc = Math.round(k * n * 1000) / 10;
    return (pc >= 0 ? '+' : '') + pc + '%';
  },
  card: function (p, c, i) {
    var col = this.icCol(c), html = '<div class="key">' + (i + 1) + '</div>' +
      '<div class="ic" style="color:' + col + '">' + Glyph.html(c.ic) + '</div><h3>' + I18N.name(c) + '</h3>';
    if (c.it) {
      var it = c.it, base = it.boss ? I18N.t('trophyOf', { n: Trophy.bossName(it) }) : Evo.base(p, it);
      return html + '<p><b class="kit">' + I18N.name(it) + '</b>' + I18N.desc(it) + '</p><div class="stack">' + base + ', ' + I18N.t('kushOver') + '</div>';
    }
    if (c.id === 'k_vysl') return html + '<p>' + I18N.desc(c) + ': ' + Player.nkText(p.char, 1) + '</p><div class="stack">' + I18N.name(p.char) + ' ' + ((p.vysl | 0) + 1) + '/' + CFG.r2.vysl + '</div>';
    html += '<p>' + I18N.desc(c) + '</p>';
    if (!c.fx) return html;
    var n = p.fish[c.id] | 0;
    return html + '<div class="stack">' + (c.max ? n + '/' + c.max : I18N.t('fishNoCap') + (n ? ', ' + n : '')) + '</div>' +
      (n ? '<div class="next">' + this.tot(c.fx[0], n) + ' -> ' + this.tot(c.fx[0], n + 1) + '</div>' : '');
  },
  tip: function (p, id) {
    var c = this.byId(id);
    if (!c) return '';
    var html = '<h3 style="color:' + this.icCol(c) + '">' + Glyph.html(c.ic, this.icCol(c)) + ' ' + I18N.name(c) + '</h3><p>' + I18N.desc(c) + '</p>';
    if (c.fx) {
      var n = p.fish[c.id] | 0, t = [];
      for (var i = 0; i < c.fx.length; i++) t.push(this.tot(c.fx[i], n));
      html += '<div class="stack">' + (c.max ? n + '/' + c.max : I18N.t('fishTook', { n: n })) + '</div><div class="next">' + t.join(', ') + '</div>';
    }
    return html;
  },
  pause: function (p) {
    if (!this.on(p)) return '';
    var h = '', L = this.blue.concat(this.white), i, cnt = {};
    for (i = 0; i < p.kush.length; i++) cnt[p.kush[i]] = (cnt[p.kush[i]] | 0) + 1;
    for (i = 0; i < this.kush.length; i++) {
      var k = this.kush[i];
      if (cnt[k.id]) h += '<i class="pk kush" data-tip="f:' + k.id + '">' + Glyph.html(k.ic, this.col.kush) + (cnt[k.id] > 1 ? '<b>' + cnt[k.id] + '</b>' : '') + '</i>';
    }
    for (i = 0; i < L.length; i++) {
      var f = L[i], n = p.fish[f.id] | 0;
      if (n) h += '<i class="pk' + (this.isWhite(f) ? ' white' : '') + '" data-tip="f:' + f.id + '">' + Glyph.html(f.ic, this.icCol(f)) + '<b>' + n + '</b></i>';
    }
    return h ? '<div class="ps-perk">' + h + '</div>' : '';
  },
  bar: function (p) {
    if (!this.on(p)) return null;
    var R = CFG.r2, g = p.level - p.builtLv, last = R.kush[R.kush.length - 1], f = p.xp / p.xpNeed;
    if (g >= last) return { cls: 'white', k: f, xs: 100, txt: I18N.t('fishBarW', { n: g }) };
    var m = g % 10;
    return { cls: m === 9 ? 'gold' : 'fish', k: (m + f) / 10, xs: 10, txt: I18N.t('fishBar', { n: m }) };
  },

  show: function (p) {
    FX.ring(p.x, p.y, 20, 900, '#ffcf4a', 1.1, 10);
    FX.burst(p.x, p.y, 30, '#ffa64a', 300, 0.8, 4);
    FX.shake(10);
    this.sound();
  },
  sound: function () {
    var S = window.Snd;
    if (!S || !S.on || !S.ctx || S.muted || !S.osc) return;
    try {
      var now = S.ctx.currentTime;
      [[261.6, 0], [329.6, 0.11], [392, 0.22], [523.3, 0.36]].forEach(function (q) {
        S.osc({ t: now + q[1], type: 'sawtooth', f0: q[0], dur: q[1] > 0.3 ? 0.9 : 0.3, vol: 0.09, atk: 0.03, lp: 1100, lp1: 2400, verb: 0.5 });
        S.osc({ t: now + q[1], type: 'triangle', f0: q[0] * 2, dur: 0.4, vol: 0.04, lp: 3000 });
      });
      [1568, 2093, 2637].forEach(function (f, i) { S.osc({ t: now + 0.45 + i * 0.07, type: 'sine', f0: f, dur: 0.8, vol: 0.05, atk: 0.005, verb: 0.6 }); });
    } catch (e) {}
  }
};
