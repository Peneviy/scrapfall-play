var CFG = {
  version: '3.51',
  platform: 'pikabu',
  debug: false,
  xmas: true,
  fest: true,
  metrics: { url: 'https://scrapfall-metrics.peneviy.workers.dev/e', dev: '' },

  view: { targetH: 760, targetW: 560, minScale: 0.42, maxScale: 1.35, camLerp: 6, zoomMin: 0.7, zoomMax: 1.2, touchK: 0.86 },
  view3d: { fov: 34, pitch: 56, zoom: 0.92, fog: '#dcb98f', ground: '#c9a06c', day: 420 },
  grid: 96,

  player: {
    hp: 120,
    speed: 205,
    radius: 13,
    pickup: 105,
    iframes: 0.7,
    shieldT: 30,
    dashCd: 2.2,
    dashTime: 0.16,
    dashSpeed: 780,
    regen: 0
  },

  aim: { arcDamage: 0.6, mouseDefault: false },

  frag: { every: 3, r0: 45, rPer: 20, dmg: 1.8 },

  xp: { base: 9, growth: 1.4, flat: 8, soft: { from: 10, growth: 1.12 }, late: { from: 30, growth: 1.18 } },

  scale: {
    hpPerMin: 0.5,
    hpLate: 0.3, lateFrom: 4,
    dmgPerMin: 0.16,
    ease: 0.85,
    easy: { all: [0.925, 0.95, 0.975], newbie: 0.125, fade: 300 },
    speedPerMin: 0.045,
    spawnPerMin: 0.62,
    capBase: 90,
    capPerMin: 26,
    capHard: 340
  },
  spawn: { interval: 1.35, distMin: 520, distMax: 760, packChance: 0.18,
           batchPerMin: 0.7, batchMax: 5, minInterval: 0.3,
           opening: { grunt: 11, runner: 4, swarm: 8 }, plateau: 1.15, rampT: 10,
           lvlPace: 16, adaptUntil: 210, adaptPerLvl: 0.15, adaptMax: 0.6 },
  walls: { patience: 1.2, slide: 0.45 },
  boss: { first: 150, every: 130, grace: 60, graceMax: 90, leash: 1500, engage: 900, regen: 0.05, hint: 340,
    auto: { tiers: [0.15, 0.15, 0.10, 0.10, 0.05], queen: 0.05, full: 40 },
    aim: { share: 0.33, cyc: 3 },
    floor: { f: 0.45, max: 8, queen: 90, ft: 0.5, up: 3, lo: 0.4, min: 0.85, ea: 0.1, rMin: 0.2, rMax: 5, drift: 2,
      el: { scrap: [[30, 60], [90, 25], [150, 55], [210, 80], [270, 120], [330, 160], [390, 205], [450, 245], [510, 285], [570, 320], [900, 340]],
            sea: [[30, 50], [90, 55], [150, 25], [270, 60], [390, 80], [450, 105], [570, 110], [630, 115], [690, 190], [900, 210]] },
      nom: { crusher: 45, driller: 45, sapper: 38, weaver: 60, frostmaw: 60, lancer: 60, warden: 64, hive: 83, titan: 138, phantom: 114,
             flagship: 50, crane: 45, leviathan: 45, beacon: 60, murena: 75,
             cachalot: 60, hermit: 82, squall: 68, tanker: 138, stormer: 114,
             kraken: 100,
             barricade: 44, altitude: 52, sluice: 52, convoy: 72, teleport: 66, hybrid: 90 },
      solo: { crane: 3 } },
    took: { scrap: { crusher: 0.99, driller: 0.85, sapper: 0.7, weaver: 1.05, frostmaw: 1, lancer: 0.85, hive: 1.3, warden: 0.92, phantom: 0.83 },
            sea: { flagship: 0.83, hive: 1.6, warden: 1.3 } },
    hit: { scrap: { crusher: 1.4, driller: 1.4, sapper: 1.4, weaver: 1.5, frostmaw: 1.25, lancer: 1.2, hive: 1.5, warden: 0.6 },
           sea: { flagship: 2, leviathan: 1.5, hive: 1.3, warden: 1.3 } },
    lair: { dMin: 650, dMax: 900, r: 320, rise: 1.5, sleepMax: 2,
            hpPerMin: 0.12, hpMax: 0.6, dmgPerMin: 0.06, dmgMax: 0.3, step: 0.05,
            far: 1500, farT: 5, move: 700, moveMax: 900, hunt: 1.25 },
    arena: { shut: 300, late: 90, lateK: 1.25, lateMax: 1.5, lateRamp: 240, immGap: 1.2 } },
  stage: { first: [{ at: 45, elites: 2, escort: 8 }, { at: 100, elites: 3, escort: 12 }], mid: 0.5 },
  elite: { after: 90, chance: 0.06 },

  coins: { timeBonus: 1, lvlBonus: 10, waveBonus: 12, mob: 0.03, boss: 0.45 },
  score: { perKill: 12, perSec: 8, perLvl: 70, bossBonus: 400, winBonus: 5000 },

  finale: { tiers: [['crusher', 'driller', 'sapper'], ['weaver', 'frostmaw', 'lancer'], ['warden', 'hive'], ['titan'], ['phantom']],
    queenTiers: [1, 1, 3],
    delay: 5, frenzy: 150, spawnK: 2, batch: 8, eliteEvery: 12, heavies: 2, xp: 2,
    queen: { hpMul: 1.6, dmgMul: 0.85, dist: 620 }, winLoot: 2,
    hot: { hp: 1.5, dmg: 1.25 },
    chaos: { ring: 30, elites: 3, every: 12, hp: 0.1, dmg: 0.04 } },

  r2: { xp: 20000, xpK: 0.012, gap: 20, gapK: 0.012, kush: [10, 20, 30], slot: [5, 15, 25], white: 30, dubl: 5, vysl: 2,
    kip: { r: 900, inv: 3, haste: 10 }, klad: { loot: 0.15, score: 0.1 }, armorCap: 0.5, gcdMin: 0.5 },

  nakal: {
    max: 2, coin: 0.2, startLevel: 0, hp: 0.12, at: { phase: 1, elite: 2 },
    score: [1, 1.2, 1.4, 1.6, 1.8, 2, 2.3, 2.6],
    phase2: 0.67, lairK: 2, sleepMax: 1, heal: 0.5,
    eliteK: 2, frenzy: 210, repeats: 2, repAt: [30, 110], repGap: 15, repHp: 0.7, repCoin: 0.5,
    queen4: 0.2
  },

  maps: {
    list: [
      { id: 'scrap', theme: 'scrap', hp: 1, dmg: 1, coin: 1, score: 1, oneLair: 1 },
      { id: 'sea', theme: 'sea', need: 'scrap', hp: 1.25, dmg: 1.25, coin: 1.25, score: 1.25,
        sp: { from: 0.5, fromBoss: 1, plateau: 1.7, opening: { grunt: 5, runner: 3, spitter: 3, brute: 1 },
          ban: ['swarm', 'shellback', 'splitter'], w: { grunt: 0.3, runner: 0.5 }, cnt: 0.67,
          sea: { hp: 1.35, dmg: 1.35, loot: 1.55 },
          add: { diver: 2.5, mortar: 1.5, scope: 1.6, sentry: 1.4, pump: 0.8 },
          bosses: { 0: 'flagship', 1: 'crane', 2: 'leviathan', 3: 'beacon', 4: 'murena', 5: 'cachalot', 6: 'hermit', 7: 'squall', 8: 'tanker', 9: 'stormer' } } },
      { id: 'forest', theme: 'forest', need: 'sea', hp: 1.6, dmg: 1.2, bossHp: 0.94, bossDmg: 1.17, coin: 1.5, score: 1.5,
        sp: { from: 0.6, fromBoss: 1, plateau: 1.5, opening: { grunt: 4, runner: 5, spitter: 2, patrol: 2 },
          ban: ['swarm', 'splitter'], w: { grunt: 0.25, runner: 0.4, spitter: 0.55, brute: 0.42, charger: 0.55, shellback: 0.4 }, cnt: 0.6,
          add: { probe: 1.9, patrol: 1.3, bunker: 1.8, howitzer: 1.8, recon: 1.7, barrier: 1.2, amphibian: 2, pontoon: 1.2, courier: 1.7, spotter: 1.3, bayonet: 1.6, airdrop: 1, jelly: 1.8, flock: 1.6, manta: 1.5 },
          bosses: { 0: 'barricade', 1: 'altitude', 2: 'sluice', 3: 'convoy', 4: 'teleport' } } }
    ],
    soon: ['canyon', 'arena']
  },

  shop: {
    packs: [
      { id: 'scrap_1', name: 'pack1', coins: 10000, bonus: 0 },
      { id: 'scrap_2', name: 'pack2', coins: 25000, bonus: 10 },
      { id: 'scrap_3', name: 'pack3', coins: 50000, bonus: 20 },
      { id: 'scrap_4', name: 'pack4', coins: 100000, bonus: 30 },
      { id: 'scrap_5', name: 'pack5', coins: 500000, bonus: 50 }
    ],
    noAds: 'no_ads',
    cos: ['cos_aura_sun', 'cos_tail_stars', 'cos_shape_tear', 'cos_tint_rainbow', 'cos_bang_choir']
  },

  cos: {
    rar: ['#9aa3ad', '#6fd36a', '#5aa9ff', '#b06bff', '#ff5a4d', '#ffc83a']
  },

  ads: {
    fullscreenGap: 120,
    rewardQuiet: 30,
    firstFullscreenAfter: 90,
    levelEvery: 3,
    rerollPerRun: 5,
    skipFree: 3,
    revivePerRun: 1,
    reviveMax: 4,
    timeout: 12,
    rewardTimeout: 60,
    freeCoinsGap: 90,
    freeCoins: 200,
    lootX: 3
  },

  col: {
    ally: '#ffd27d',
    allyGlow: 'rgba(255,210,125,.45)',
    tech: '#b07ef5',
    techGlow: 'rgba(176,126,245,.5)',
    shield: '#8fe3ff',
    buff: { rage: '#ffa726', haste: '#7ec8ff', shield: '#b07ef5' },
    debuff: '#ff4d6d',
    debuffs: { mute: '#c58bff', frz: '#a8ecff', slow: '#6aa8ff', hook: '#ffd84a', fire: '#ff8a3c', net: '#e8d9a8', harp: '#ffd84a', zap: '#46f0ff', jam: '#ff2a8a', acid: '#c8ff3a', oil: '#c9a06a', grab: '#ff3b5c' },
    enemyShot: '#ff4d8d',
    enemyShotGlow: 'rgba(255,77,141,.35)',
    spit: '#b6e07a',
    shock: '#ff2e74',
    gem: '#6fe3c3',
    heal: '#7ee08a'
  },

  lb: { name: 'raidScore', top: 10, season: 1, tier: 0 }
};
