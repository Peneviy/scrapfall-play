var Nums = {
  max: 4,
  langs: ['ru', 'en', 'tr', 'de', 'es', 'pt'],

  K: {
    dmg: ['dmg'], dmgP: ['dmg', 'pc', '+'], dmgB: ['dmg', 'bul'], dmgG: ['dmg', 'pc'], x: ['dmg', 'x'], dps: ['dps'],
    r: ['r'], rP: ['r', 'pc', '+'], len: ['len'], rng: ['rng'], rngP: ['rng', 'pc', '+'],
    t: ['t', 's'], hold: ['hold', 's'], stun: ['stun', 's'], cd: ['cd', 's'], cdP: ['cd', 'pc', '-'],
    n: ['n'], ch: ['ch', 'pc'], crit: ['crit', 'pc'], critP: ['crit', 'pc', '+'], slow: ['slow', 'pc'],
    heal: ['heal', 'pc'], healS: ['heal', 'ps'], healP: ['heal', 'pps'], hp: ['hp', '', '+'], hpP: ['hp', 'pc', '+'], hpC: ['hp', 'car'],
    sh: ['sh', '', '+'], shP: ['sh', 'pc'], arm: ['arm', 'pc'], armM: ['arm', 'pc', '-'],
    rate: ['rate', 'pc', '+'], rateX: ['rate', 'x'], rateS: ['rate', 'ps'], sp: ['sp', 'pc', '+'],
    xp: ['xp', 'pc', '+'], loot: ['loot', 'pc', '+'], pts: ['pts', 'pc', '+'], pick: ['pick', 'pc', '+'], grab: ['pick']
  },
  D: { dmgP: 'dmg', dmgB: 'dmg', dmgG: 'dmg', x: 'dmg', rP: 'r', rngP: 'rng', cdP: 'cdDash', critP: 'crit', healS: 'heal', healP: 'heal',
    hpP: 'hp', hpC: 'hp', shP: 'sh', armM: 'hitBy', rateX: 'rate', rateS: 'rate' },

  U: {
    pc: '{n}%|{n}%|%{n}|{n}%|{n}%|{n}%',
    s: '{n} с|{n} s|{n} sn|{n} s|{n} s|{n} s',
    ps: '{n}/с|{n}/s|{n}/sn|{n}/s|{n}/s|{n}/s',
    pps: '{n}%/с|{n}%/s|%{n}/sn|{n}%/s|{n}%/s|{n}%/s',
    x: 'x{n}|x{n}|x{n}|x{n}|x{n}|x{n}',
    bul: '{n}% пули|{n}% of a shot|merminin %{n}|{n}% der Kugel|{n}% de la bala|{n}% da bala',
    car: '{n}% машины|{n}% of yours|aracın %{n}|{n}% von deinem|{n}% del tuyo|{n}% do seu'
  },

  W: {
    dmg: 'урон|damage|hasar|Schaden|daño|dano',
    dps: 'урон/с|damage/s|hasar/sn|Schaden/s|daño/s|dano/s',
    r: 'радиус|radius|yarıçap|Radius|radio|raio',
    len: 'длина|length|uzunluk|Länge|largo|comprimento',
    rng: 'дальность|range|menzil|Reichweite|alcance|alcance',
    t: 'длится|lasts|süre|Dauer|dura|dura',
    hold: 'держит|holds|tutar|hält fest|sujeta|prende',
    stun: 'глушит|stuns|sersemletir|betäubt|aturde|atordoa',
    cd: 'раз в|every|her|alle|cada|a cada',
    slow: 'медленнее на|slower by|yavaşlatır|langsamer um|más lento|mais lento',
    heal: 'лечит|heals|iyileştirir|heilt|cura|cura',
    hp: 'здоровье|health|can|Leben|vida|vida',
    sh: 'щит|shield|kalkan|Schild|escudo|escudo',
    arm: 'броня|armor|zırh|Panzerung|blindaje|blindagem',
    hitBy: 'урон по машине|damage taken|alınan hasar|erlittener Schaden|daño recibido|dano recebido',
    rate: 'темп стрельбы|fire rate|atış hızı|Feuerrate|cadencia|cadência',
    sp: 'ход|speed|hız|Tempo|velocidad|velocidade',
    crit: 'шанс крита|crit chance|kritik şansı|Kritchance|prob. de crítico|chance de crítico',
    critX: 'урон крита|crit damage|kritik hasarı|Kritschaden|daño crítico|dano crítico',
    ch: 'шанс|chance|şans|Chance|probabilidad|chance',
    xp: 'опыт|XP|tecrübe|XP|XP|XP',
    loot: 'лом|scrap|hurda|Schrott|chatarra|sucata',
    lootE: 'лом с врагов|scrap from enemies|düşman hurdası|Schrott von Gegnern|chatarra enemiga|sucata dos inimigos',
    pts: 'очки|score|puan|Punkte|puntos|pontos',
    pick: 'радиус подбора|pickup radius|toplama alanı|Sammelradius|radio de recogida|raio de coleta',
    grab: 'лом летит с|scrap flies from|hurda çekimi|Schrott fliegt ab|chatarra desde|sucata a partir de',
    bul: 'пуль в залпе|bullets per shot|atışta mermi|Kugeln pro Schuss|balas por disparo|balas por tiro',
    dirs: 'сторон стрельбы|fire directions|atış yönü|Schussrichtungen|direcciones|direções',
    pierce: 'пробивает врагов|enemies pierced|deldiği düşman|Durchschläge|enemigos por bala|inimigos por bala',
    bounce: 'отскоков|bounces|sekme|Abpraller|rebotes|ricochetes',
    boomDmg: 'урон взрыва|blast damage|patlama hasarı|Explosion|daño explosivo|dano da explosão',
    boomR: 'радиус взрыва|blast radius|patlama alanı|Explosionsradius|radio explosivo|raio da explosão',
    pellets: 'дробин|pellets|saçma|Schrotkugeln|perdigones|chumbos',
    charges: 'зарядов|charges|yük|Ladungen|cargas|cargas',
    trace: 'след жжёт/с|trace burn/s|iz yakar/sn|Spur brennt/s|rastro quema/s|rastro queima/s',
    traceT: 'след горит|trace burns|iz süresi|Spur brennt|rastro arde|rastro arde',
    gun2: 'урон второй пушки|second gun damage|ikinci top hasarı|zweite Kanone|daño del 2.º cañón|dano do 2º canhão',
    gun2all: 'урон всех вместе|total damage|toplam hasar|Gesamtschaden|daño total|dano total',
    shPause: 'не копится после сбития|no regrowth after breaking|kırılınca dolmaz|Pause nach Bruch|pausa tras romperse|pausa após quebrar',
    tech: 'урон способностей|ability damage|yetenek hasarı|Fähigkeitsschaden|daño de habilidad|dano de habilidade',
    g2: 'урон второй пушки|second gun damage|ikinci top hasarı|zweite Kanone|segundo cañón|segundo canhão',
    orbs: 'сгустков|orbs|küre|Kugeln|orbes|orbes',
    throwR: 'улетают на|fly out to|uçuş|Flugweite|vuelan a|voam a',
    tur: 'турелей до|turrets up to|taret, en çok|Geschütze bis|torretas hasta|torretas até',
    boats: 'катеров|boats|bot|Boote|lanchas|lanchas',
    life: 'живёт|lives|ömrü|hält|dura|dura',
    hops: 'врагов в цепи|enemies in chain|zincirdeki düşman|Gegner in Kette|enemigos en cadena|inimigos na cadeia',
    netT: 'сеть висит|net lasts|ağ süresi|Netz hält|la red dura|a rede dura',
    foes: 'врагов|enemies|düşman|Gegner|enemigos|inimigos',
    beams: 'лучей|beams|ışın|Strahlen|rayos|raios',
    saws: 'пил|saws|testere|Sägen|sierras|serras',
    rk: 'ракет|rockets|roket|Raketen|cohetes|foguetes',
    shells: 'снарядов|shells|havan mermisi|Granaten|proyectiles|projéteis',
    dashQ: 'зарядов рывка|dash charges|atılma hakkı|Dash-Ladungen|cargas de impulso|cargas de impulso',
    cdDash: 'пауза рывка|dash pause|atılma beklemesi|Dash-Pause|pausa del impulso|pausa do impulso',
    cdGun: 'пауза пушки|gun pause|atış arası|Schusspause|pausa del cañón|pausa do canhão',
    cdGad: 'перезарядка способностей|ability cooldowns|yetenek beklemesi|Abklingzeit|recarga|recarga',
    waveDmg: 'урон волны|wave damage|dalga hasarı|Wellenschaden|daño de la onda|dano da onda',
    fallWave: 'волна упавшего|impact wave|düşüş dalgası|Aufprallwelle|onda de caída|onda da queda',
    waveR: 'радиус волны|wave radius|dalga alanı|Wellenradius|radio de la onda|raio da onda',
    back: 'отбитая пуля|returned bullet|geri dönen mermi|Rückkugel|bala devuelta|bala devolvida',
    links: 'ударов в цепи|hits in chain|zincirde vuruş|Stöße in Kette|golpes en cadena|golpes na cadeia',
    domDmg: 'урон удара|crash damage|çarpma hasarı|Aufprall|daño del choque|dano da batida',
    torp: 'торпед|torpedoes|torpido|Torpedos|torpedos|torpedos',
    bites: 'укусов|bites|ısırık|Bisse|mordiscos|mordidas',
    biteDmg: 'урон укуса|bite damage|ısırık hasarı|Biss|daño del mordisco|dano da mordida',
    fire: 'огонь/с|fire/s|ateş/sn|Feuer/s|fuego/s|fogo/s',
    boil: 'кипяток/с|boiling water/s|kaynar su/sn|kochendes Wasser/s|agua hirviendo/s|água fervente/s',
    hotE: 'перегретый враг/с|overheated enemy/s|ısınan düşman/sn|überhitzter Gegner/s|enemigo recalentado/s|inimigo superaquecido/s',
    hotT: 'держит жар|stays hot for|sıcak kalır|bleibt heiß|sigue caliente|fica quente',
    hotN: 'передач жара|heat passes|ısı sıçraması|Hitzesprünge|contagios de calor|contágios de calor',
    pass: 'передач огня|fire passes|ateş sıçraması|Feuersprünge|contagios|contágios',
    hitDmg: 'урон тарана|ram damage|çarpma hasarı|Rammschaden|daño de embestida|dano da batida',
    crash: 'урон от удара|crash damage taken|çarpma zararı|beim Rammen|daño al chocar|dano ao bater',
    foeDmg: 'урон врагу|damage to enemy|düşmana hasar|Schaden am Gegner|daño al enemigo|dano ao inimigo',
    jet: 'урон струи|jet damage|su hasarı|Wasserstrahl|daño del chorro|dano do jato',
    jetL: 'струя бьёт на|jet reach|su menzili|Strahl reicht|alcance del chorro|alcance do jato',
    need: 'убийств на заряд|kills per charge|yük için öldürme|Kills pro Ladung|bajas por carga|abates por carga',
    kills: 'убийств|kills|öldürme|Kills|bajas|abates',
    tires: 'покрышек|tires|lastik|Reifen|ruedas|pneus',
    cables: 'тросов|cables|halat|Seile|cables|cabos',
    path: 'урон по пути|damage on the way|yol hasarı|Schaden am Weg|daño al paso|dano no caminho',
    land: 'урон падения|impact damage|düşüş hasarı|Aufschlag|daño de caída|dano da queda',
    pull: 'тянет с|pulls from|çekme alanı|zieht ab|atrae desde|puxa de',
    bros: 'братанов|bros|kanka|Kumpel|compas|parceiros',
    fix: 'вернётся через|returns in|geri dönüş|kehrt zurück in|vuelve en|volta em',
    traps: 'капканов|snares|kapan|Fallen|trampas|armadilhas',
    wire: 'урон проволоки|wire damage|tel hasarı|Stacheldraht|daño del alambre|dano do arame',
    wireT: 'проволока лежит|wire lasts|tel süresi|Draht liegt|el alambre dura|o arame dura',
    pads: 'плит|pads|rampa|Platten|placas|placas',
    times: 'срабатываний|launches|tetiklenme|Auslösungen|activaciones|ativações',
    targets: 'целей|targets|hedef|Ziele|objetivos|alvos',
    bigDps: 'большой шар/с|big orb/s|büyük küre/sn|große Kugel/s|orbe grande/s|orbe grande/s',
    hide: 'невидимость|invisibility|görünmezlik|unsichtbar|invisible|invisível',
    hideMax: 'невидимость до|invisibility up to|en çok|unsichtbar bis|invisible hasta|invisível até',
    first: 'первый залп|first volley|ilk salvo|erste Salve|primera salva|primeira salva',
    air: 'урон по воздуху|damage to flyers|havaya hasar|Schaden an Fliegern|daño a voladores|dano a voadores',
    sparks: 'искр|sparks|kıvılcım|Funken|chispas|faíscas',
    barrels: 'доп. стволов|extra barrels|ek namlu|Zusatzrohre|tubos extra|canos extra',
    spark: 'урон искры|spark damage|kıvılcım hasarı|Funkenschaden|daño de chispa|dano da faísca',
    copies: 'копий|copies|kopya|Kopien|copias|cópias',
    copyDmg: 'урон копии|copy damage|kopya hasarı|Kopie-Schaden|daño de la copia|dano da cópia',
    trackT: 'колея горит|tracks burn|iz yanar|Spur brennt|la huella arde|o rastro arde',
    dr1: 'подбирают опыт рядом|pick up XP nearby|yakındaki tecrübeyi toplar|sammeln XP in der Nähe|recogen XP cerca|pegam XP por perto',
    dr2: 'каждый 3-й выстрел веером|every 3rd shot is a fan|her 3. atış yelpaze|jeder 3. Schuss im Fächer|cada 3.er disparo en abanico|cada 3º tiro em leque',
    dr3: 'стенка между ними держит пули|a wall between them stops bullets|aralarında mermi duvarı|Wand zwischen ihnen stoppt Kugeln|un muro entre ellas para balas|uma parede entre elas para balas',
    dr4: 'стреляют чаще|fire faster|daha sık ateş eder|feuern schneller|disparan más rápido|atiram mais rápido',
    dr5: 'пуля прошивает врага|bullets pierce an enemy|mermi düşmanı deler|Kugeln durchschlagen Gegner|la bala atraviesa al enemigo|a bala atravessa o inimigo',
    wasps: 'ос|wasps|arı|Wespen|avispas|vespas',
    balls: 'ядер|cannonballs|gülle|Kanonenkugeln|balas de cañón|balas de canhão',
    chunks: 'кусков лома|scrap chunks|hurda parçası|Schrottbrocken|trozos|pedaços',
    feathers: 'перьев|feathers|tüy|Federn|plumas|penas',
    mark: 'урон по меченым|damage to marked|işaretliye hasar|Schaden an Markierten|daño a marcados|dano a marcados',
    markT: 'метка висит|mark lasts|işaret süresi|Marke hält|la marca dura|a marca dura',
    frz: 'морозит|freezes|dondurur|friert ein|congela|congela',
    inv: 'неуязвимость|invulnerable|dokunulmazlık|unverwundbar|invulnerable|invulnerável',
    dashL: 'длина рывка|dash length|atılma mesafesi|Dash-Weite|largo del impulso|alcance do impulso',
    flyP: 'дальность и скорость пуль|bullet range and speed|menzil ve hız|Reichweite, Tempo|alcance y velocidad|alcance e velocidade',
    trailT: 'след держится|trail lasts|iz süresi|Spur hält|el rastro dura|o rastro dura',
    treeT: 'дерево стоит|tree stands|ağaç süresi|Baum steht|el árbol dura|a árvore dura',
    caps: 'грибов до|mushrooms up to|mantar, en çok|Pilze bis|setas hasta|cogumelos até',
    capT: 'гриб живёт|mushroom lasts|mantar süresi|Pilz hält|la seta dura|o cogumelo dura',
    lit: 'урон в свете|damage in the light|ışıkta hasar|Schaden im Licht|daño a la luz|dano na luz',
    per: 'способностей на повтор|casts per repeat|tekrar için yetenek|Einsätze pro Echo|usos por réplica|usos por réplica',
    repT: 'повтор через|repeats after|tekrar gecikmesi|Echo nach|se repite a los|repete após',
    probes: 'зондов|probes|sonda|Sonden|sondas|sondas',
    atkGo: 'урон или ход|damage or speed|hasar veya hız|Schaden oder Tempo|daño o velocidad|dano ou velocidade',
    orderT: 'приказ держится|order lasts|emir süresi|Befehl hält|la orden dura|a ordem dura',
    fixP: 'РЕМОНТ чинит|REPAIR heals|ONARIM iyileştirir|REPARATUR heilt|REPARACIÓN cura|REPARO cura',
    gateT: 'ворота стоят|gate stands|kapı süresi|Tor steht|la puerta dura|o portal dura',
    capArm: 'предел|limit|sınır|Grenze|límite|limite',
    mini: 'мини-уровней|mini-levels|mini seviye|Mini-Level|mininiveles|mininíveis',
    fishes: 'ФИШЕК за раз|chips at once|seferde fiş|Chips auf einmal|fichas a la vez|fichas por vez',
    hasteT: 'темп держится|rate lasts|hız süresi|Feuerrate hält|la cadencia dura|a cadência dura',
    blades: 'урон клинков|blade damage|bıçak hasarı|Klingenschaden|daño de cuchillas|dano das lâminas',
    gunDmg: 'урон пули|bullet damage|mermi hasarı|Kugelschaden|daño de bala|dano da bala',
    shots: 'выстрелов/с|shots/s|atış/sn|Schüsse/s|disparos/s|tiros/s',
    side: 'вбок и назад|side and back|yanlara ve geriye|Seite und hinten|lados y atrás|lados e trás',
    dmgMax: 'урон, до|damage up to|hasar, en çok|Schaden bis|daño hasta|dano até',
    spMax: 'ход, до|speed up to|hız, en çok|Tempo bis|velocidad hasta|velocidade até',
    near: 'не дальше|within|en fazla uzaklık|höchstens entfernt|a no más de|a no máximo',
    throwDmg: 'урон в броске|throw damage|fırlatma hasarı|Wurfschaden|daño al volar|dano no voo',
    bolt: 'урон молнии|bolt damage|yıldırım hasarı|Blitzschaden|daño del rayo|dano do raio',
    shMax: 'щит, до|shield up to|kalkan, en çok|Schild bis|escudo hasta|escudo até',
    wild: 'горящий враг/с|burning enemy/s|yanan düşman/sn|brennender Gegner/s|enemigo en llamas/s|inimigo em chamas/s',
    wildT: 'горит|burns for|yanar|brennt|arde|queima',
    shots2: 'пуль|bullets|mermi|Kugeln|balas|balas',
    postT: 'стоит|stands|durur|steht|dura|dura',
    wallT: 'стоит стеной|stands as a wall|duvar süresi|steht als Wand|hace de muro|vira parede',
    lure: 'манит с|lures from|çekme alanı|lockt ab|atrae desde|atrai de',
    buffT: 'усилители дольше|power-ups last|etki süresi|Verstärker länger|mejoras duran|reforços duram',
    buffR: 'ЯРОСТЬ, урон|RAGE damage|ÖFKE hasarı|WUT-Schaden|daño de FURIA|dano da FÚRIA',
    shHits: 'ударов у ЩИТА|SHIELD hits|KALKAN darbesi|SCHILD-Treffer|golpes de ESCUDO|golpes do ESCUDO',
    medR: 'тянет аптечку с|pulls medkits from|ilk yardım çekimi|zieht Medkits ab|atrae botiquines a|puxa kits a',
    dbl: 'шанс удвоить лом|chance to double scrap|hurda iki kat şansı|Chance auf doppelten Schrott|prob. de doble chatarra|chance de sucata em dobro',
    card2: 'шанс второй карты|second card chance|ikinci kart şansı|Chance auf zweite Karte|prob. de segunda carta|chance de segunda carta',
    cdG2: 'пауза второй пушки|second gun pause|ikinci top arası|Pause der zweiten Kanone|pausa del segundo cañón|pausa do segundo canhão',
    lootRun: 'лом за рейд|run scrap|baskın hurdası|Raid-Schrott|chatarra de la incursión|sucata da incursão',
    ptsRun: 'очки дальше|score from now|bundan sonra puan|Punkte ab jetzt|puntos desde ahora|pontos daqui em diante'
  },

  tr: function (s) {
    var a = s.split('|'), i = this.langs.indexOf(I18N.lang);
    return a[i] !== undefined ? a[i] : a[1];
  },
  word: function (e) {
    var w = e[2] || this.D[e[0]] || e[0];
    return this.W[w] ? this.tr(this.W[w]) : w;
  },
  num: function (v) { return typeof v === 'number' ? String(Math.round(v * 100) / 100) : v; },
  val: function (e, was) {
    var k = this.K[e[0]] || [], tpl = k[1] ? this.tr(this.U[k[1]]) : '{n}', q = tpl.split('{n}'), self = this;
    var one = function (v) { return (k[2] ? (v < 0 ? '-' : k[2]) : '') + (q[0].length < 2 ? q[0] : '') + self.num(typeof v === 'number' && k[2] ? Math.abs(v) : v); };
    return (q[0].length > 1 ? q[0] : '') + (was === undefined ? '' : '<s>' + one(was) + '</s><i>→</i>') + one(e[1]) + q[1];
  },
  same: function (a, b) { return a[0] === b[0] && (a[2] || '') === (b[2] || ''); },
  merge: function (a, b) {
    var out = [], i, j, hit;
    for (i = 0; i < a.length; i++) {
      hit = a[i];
      for (j = 0; j < b.length; j++) if (this.same(a[i], b[j])) hit = b[j];
      out.push(hit);
    }
    for (j = 0; j < b.length; j++) if (out.indexOf(b[j]) < 0) out.push(b[j]);
    return out;
  },

  html: function (now, was, cls, max) {
    if (!now || !now.length) return '';
    var L = [], i, j, up = 0, m = max || this.max;
    for (i = 0; i < now.length; i++) {
      var e = now[i], o = null;
      if (was) for (j = 0; j < was.length; j++) if (this.same(e, was[j])) o = was[j];
      var ch = !!was && (!o || this.num(o[1]) !== this.num(e[1]));
      if (ch) up++;
      L.push({ e: e, was: ch && o ? o[1] : undefined, up: ch });
    }
    if (L.length > m) {
      var free = Math.max(0, m - up), out = [];
      for (i = 0; i < L.length && out.length < m; i++) if (L[i].up || free-- > 0) out.push(L[i]);
      L = out;
    }
    var h = '';
    for (i = 0; i < L.length; i++) h += this.row(L[i].e, L[i].was, L[i].up);
    return '<div class="nums' + (cls ? ' ' + cls : '') + '">' + h + '</div>';
  },
  row: function (e, was, up) {
    var note = e[0] === '!', k = this.K[e[0]] || [], w = this.word(e), v = note ? '' : this.val(e, was);
    var len = w.length + v.replace(/<[^>]*>/g, '').length;
    return '<div class="nu nu-' + (note ? 'note' : k[0]) + (up ? ' up' : '') + (len > 16 ? ' w' : '') + '">' +
      Icons.svg('n_' + (note ? 'note' : k[0]), 14) + '<span>' + w + '</span>' + (note ? '' : '<b>' + v + '</b>') + '</div>';
  },

  of: function (p, s, L) {
    var ev = p && p.evo && p.evo[s.id] && Evo.of(s.id), a = s.nums ? s.nums(L, p) : [];
    if (!ev || !ev.nums) return a;
    return ev.swap ? ev.nums(L, p) : this.merge(a, ev.nums(L, p));
  }
};
