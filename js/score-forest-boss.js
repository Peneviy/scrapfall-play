Score.boss = {
  url: 'js/snd/hybrid.mp3',
  vol: { alert: 0.8, hybrid: 0.54 },
  AHEAD: 0.35,
  NAME: { alert: ['SEARCHLIGHTS', 150], hybrid: ['HEARTWOOD', 90] },
  map: {
    pf: [[0.1, 2.4, 36.708, 1], [2.6, 2.4, 48.999, 1], [5.1, 2.4, 65.406, 1], [7.6, 2.4, 87.307, 1], [10.1, 2.4, 116.541, 1], [12.6, 2, 164.814, 1], [14.7, 2, 233.082, 1], [16.8, 2, 329.628, 1], [18.9, 2, 466.164, 1], [21, 2, 659.255, 1], [23.1, 2, 932.328, 1]],
    tb: [[25.2, 3.4, 87.307, 1], [28.7, 3.4, 116.541, 1], [32.2, 3.4, 146.832, 1], [35.7, 3.4, 195.998, 1], [39.2, 3.4, 261.626, 1]],
    bd: [[42.7, 1.35, 55, 1], [44.15, 1.35, 110, 1]],
    sn: [[45.6, 0.42, 220, 1], [46.12, 0.42, 440, 1]],
    tk: [[46.64, 1, 65.406, 1]],
    tm: [[47.74, 0.62, 110, 1], [48.46, 0.62, 164.814, 1]],
    rm: [[49.18, 0.16, 440, 1]],
    vc: [[49.44, 2.8, 97.999, 1], [52.34, 2.8, 123.471, 1], [55.24, 2.8, 146.832, 1], [58.14, 2.8, 174.614, 1], [61.04, 2.8, 220, 1], [63.94, 2.8, 261.626, 1], [66.84, 2.8, 329.628, 1]],
    hl: [[69.74, 2.8, 116.541, 1], [72.64, 2.8, 146.832, 1], [75.54, 2.8, 174.614, 1], [78.44, 2.8, 220, 1]],
    tl: [[81.34, 2.8, 87.307, 1], [84.24, 2.8, 116.541, 1], [87.14, 2.8, 146.832, 1], [90.04, 2.8, 174.614, 1]],
    tu: [[92.94, 2.3, 58.27, 1], [95.34, 2.3, 77.782, 1], [97.74, 2.3, 87.307, 1], [100.14, 2.3, 116.541, 1]],
    bz: [[102.54, 1.2, 97.999, 1], [103.84, 1.2, 110, 1], [105.14, 1.2, 116.541, 1], [106.44, 1.2, 174.614, 1]],
    pc: [[107.74, 0.7, 65.406, 1], [108.54, 0.7, 73.416, 1], [109.34, 0.7, 82.407, 1], [110.14, 0.7, 97.999, 1], [110.94, 0.7, 123.471, 1]],
    ti: [[111.74, 0.85, 87.307, 1], [112.69, 0.85, 110, 1], [113.64, 0.85, 146.832, 1]],
    tr: [[114.59, 2.9, 110, 1]],
    gd: [[117.59, 0.6, 65.406, 1], [118.29, 0.6, 69.296, 1]],
    bb: [[118.99, 1.1, 55, 1]],
    tn: [[120.19, 0.5, 110, 1], [120.79, 0.5, 116.541, 1]],
    br: [[121.39, 0.8, 220, 1]],
    ld: [[122.29, 0.36, 110, 1], [122.75, 0.36, 146.832, 1]],
    gr: [[123.21, 2.6, 55, 1], [125.91, 2.6, 58.27, 1]],
    gg: [[128.61, 3.6, 110, 1]],
    cx: [[132.31, 2.4, 220, 1]],
    cs: [[134.81, 2.4, 220, 1]]
  },
  sec: {}
};

(function (F, B) {
  var I = F.inst, sec = B.sec;
  I.po = { as: 'pn', v: 1, send: 0.24, pan: -0.08, lp: [700, 5200] };
  I.pf = { v: 0.8, send: 0.2, pan: -0.06, lp: [900, 7000] };
  I.tb = { v: 0.62, send: 0.42, pan: 0.34, long: 1 };
  I.bd = { v: 1.75, send: 0.16, pan: 0 };
  I.sn = { v: 0.74, send: 0.26, pan: -0.12 };
  I.tk = { v: 2.1, send: 0.16, pan: 0.05 };
  I.tm = { v: 1.1, send: 0.2, pan: 0.2 };
  I.rm = { v: 0.42, send: 0.2, pan: 0.38 };
  I.vc = { v: 0.72, send: 0.34, pan: -0.12, long: 1 };
  I.hl = { v: 0.66, send: 0.46, pan: 0.28, long: 1 };
  I.tl = { v: 0.6, send: 0.4, pan: 0.34, long: 1 };
  I.tu = { v: 0.62, send: 0.26, pan: 0.1, long: 1 };
  I.bz = { v: 0.72, send: 0.3, pan: 0.3 };
  I.pc = { v: 1, send: 0.18, pan: -0.15 };
  I.ti = { v: 1, send: 0.3, pan: -0.2 };
  I.tr = { v: 0.7, send: 0.3, pan: -0.2, long: 1 };
  I.gd = { v: 1.25, send: 0.22, pan: 0 };
  I.bb = { v: 1.2, send: 0.16, pan: 0 };
  I.tn = { v: 1.5, send: 0.24, pan: 0.15 };
  I.br = { v: 1, send: 0.34, pan: -0.35 };
  I.ld = { v: 1.5, send: 0.3, pan: 0.42 };
  I.gr = { v: 0.8, send: 0.4, pan: 0 };
  I.gg = { v: 0.6, send: 0.3, pan: 0.1 };
  I.cx = { v: 0.66, send: 0.3, pan: -0.2 };
  I.cs = { v: 0.34, send: 0.2, pan: 0.1 };
  var LEAD = { leg: 0.12, a: 0.07, e: 0.3, two: 1 };
  var HORN = { leg: 0.1, a: 0.08, e: 0.35 };
  function opt(o, m) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in m) r[k] = m[k]; return r; }

  function dr(S, r, m, bar, n, pat, v) {
    var P = pat.replace(/[ |]/g, ''), i, ch;
    for (i = 0; i < n * 16; i++) {
      ch = P.charAt(i % P.length);
      if (ch !== '.') S.add(bar * 4 + i / 4, r, m, 3, v * ch / 9);
    }
  }
  function roll(S, r, m, b, n, st, a, z) { for (var i = 0; i < n; i++) S.add(b + i * st, r, m + (r === 'sn' && i % 2 ? 12 : 0), 2, a + (z - a) * i / Math.max(1, n - 1)); }
  function bass(S, r, bar, L, P, v, up) {
    L.forEach(function (c, i) {
      P.forEach(function (x) {
        var q = x[1] % 12 === 7 && c[2] ? x[1] - 7 + c[2] : x[1];
        S.add((bar + i) * S.mt + x[0], r, c[0] + q + (up || 0), x[3] || 0.42, v * x[2]);
      });
    });
  }
  function pick(S, r, bar, L, P, v, d, up) {
    L.forEach(function (c, i) {
      P.forEach(function (x) { S.add((bar + i) * S.mt + x[0], r, (x[1] > 2 ? c[1][x[1] - 3] + 12 : c[1][x[1]]) + (up || 0), Math.min(d, S.mt - x[0] + 0.05), v * x[2]); });
    });
  }
  function low(S, r, bar, L, v, o, up) { L.forEach(function (c, i) { S.add((bar + i) * S.mt, r, c[0] + (up || 0), S.mt, v, o); }); }
  function pads(S, bar, L, v, w) { S.pad(L.map(function (c, i) { return [(bar + i) * S.mt, S.mt, c[1]]; }), v, { a: 0.4, e: 0.5, w: w || 0.5 }); }
  function up(L, n) { return L.map(function (c) { return [c[0] + n, c[1].map(function (m) { return m + n; }), c[2]]; }); }

  var RUN = [[0, 0, 1], [0.5, 12, 0.5], [1, 0, 0.62], [1.5, 7, 0.92], [2, 0, 0.6], [2.5, 12, 0.5], [3, 7, 0.9], [3.5, 12, 0.56]];
  var RUN2 = [[0, 0, 1], [0.5, 0, 0.6], [1, 12, 0.7], [1.5, 7, 0.95], [2, 0, 0.7], [2.5, 12, 0.6], [3, 7, 0.95], [3.5, 0, 0.66]];
  var RUNZ = [[0, 0, 1], [1, 12, 0.7], [1.5, 7, 0.95], [2.5, 12, 0.6], [3, 7, 0.95]];
  var STAB = [[0, 0, 1], [1.5, 1, 0.8], [3, 2, 0.86]];
  var WAVE = [[0, 0, 0.8], [0.5, 1, 0.6], [1, 2, 0.7], [1.5, 3, 0.8], [2, 2, 0.62], [2.5, 1, 0.56], [3, 3, 0.76], [3.5, 2, 0.6]];

  var TA = 'D4:1 A4:1.5 Bb4:0.5 A4:1 | G4:1 F4:0.5 G4:0.5 E4:2 | F4:1 C5:1.5 D5:0.5 C5:1 | Bb4:1 A4:0.5 Bb4:0.5 G4:2 | ' +
    'D5:1.5 C5:0.5 Bb4:1 F4:1 | A4:1.5 G4:0.5 F4:1 C5:1 | Bb4:1 A4:0.5 G4:0.5 D5:1 Bb4:1 | C#5:3 A4:1';
  var CA = [[38, [53, 57, 62]], [36, [55, 60, 64]], [41, [53, 57, 60]], [31, [55, 58, 62]], [34, [53, 58, 62]], [33, [53, 57, 60], 8], [31, [55, 58, 62]], [33, [52, 57, 61]]];
  var TB = 'F4:1 Bb4:1 D5:1.5 C5:0.5 | C5:1 Bb4:0.5 C5:0.5 G4:2 | A4:1 C5:1 E5:1.5 D5:0.5 | D5:1 C5:0.5 A4:0.5 F4:2 | ' +
    'G4:1 Bb4:1 Eb5:1.5 D5:0.5 | D5:1 C5:0.5 Bb4:0.5 F4:2 | G4:1 A4:1 Bb4:1 D5:1 | E5:2 C#5:1 A4:1';
  var CB = [[34, [53, 58, 62]], [36, [55, 60, 64]], [33, [55, 60, 64]], [38, [53, 57, 62]], [39, [55, 58, 63]], [38, [53, 58, 62], 8], [31, [55, 58, 62]], [33, [55, 57, 61]]];
  var CM = 'F5:3 D5:1 | E5:1 D5:1 C5:2 | A4:2 F5:2 | D5:2 Bb4:2 | F5:2 D5:2 | C5:2 A4:2 | D5:2 Bb4:1 D5:1 | E5:3 C#5:1';
  var CN = 'D4:2 F4:2 | E4:3 C4:1 | C4:2 A3:2 | F3:2 A3:2 | Bb3:2 G3:2 | Bb3:3 D4:1 | Bb3:4 | A3:3 G3:1';

  function kit(S, k, bars) {
    var e = k ? 9 : 8;
    dr(S, 'tk', 36, 0, bars, '9.....7.....8...', [0.62, 0.72, 0.8][k]);
    dr(S, 'bd', 33, 0, bars, k ? '9.........6.....|8.....6...6.....' : '9...............|7.........6.....', [0.5, 0.56, 0.62][k]);
    dr(S, 'tm', 45, 0, bars, ['....5.....6...4.|....5.....6.4.6.', '..4.6.4...6.4.6.|..4.6.4...6.6.75', '..4.6.445.6.4.66|..4.6.445.6.6.77'][k], 0.62);
    dr(S, 'tm', 52, 0, bars, ['................|..............5.', '.......5........|.......5......5.', '...4...5.....4..|...4...5...4..5.'][k], 0.56);
    dr(S, 'sn', 57, 0, bars, ['....6.......7...', '....8.......8..3', '....9..3....9.33'][k], [0.42, 0.6, 0.7][k]);
    if (k === 1) dr(S, 'sn', 69, 0, bars, '..2...2...2...2.', 0.5);
    if (k) dr(S, 'mt', 57, 0, bars, k > 1 ? '....7.......8...' : '............7...', 0.6);
    dr(S, 'rm', 69, 0, bars, k > 1 ? '..5...5...5...5.' : '3.5.3.5.3.5.3.5.', 0.5);
    for (var i = 3; i < bars; i += 4) { roll(S, 'tm', 52, i * 4 + 3, 2, 0.25, 0.4, 0.5); roll(S, 'tm', 45, i * 4 + 3.5, 2, 0.25, 0.5, 0.6); if (k) roll(S, 'sn', 57, i * 4 + 2, 8, 0.25, 0.16, 0.26 + e * 0.02); }
  }

  var AC = [[38, [57, 62, 65]], [38, [57, 62, 65]], [34, [58, 62, 65]], [34, [58, 62, 65]], [31, [58, 62, 67]], [31, [58, 62, 67]], [33, [57, 62, 64]], [33, [57, 61, 64]]];
  var BEAT = [[0, 0, 1, 0.9], [0.5, 0, 0.5, 0.8], [2, 0, 0.8, 0.9], [2.5, 0, 0.44, 0.8]];
  function tick(S, bar, L, v) { pick(S, 'pz', bar, L, [[1, 0, 0.9], [1.5, 1, 0.7], [3, 2, 0.8], [3.5, 1, 0.6]], v, 0.5, -12); }
  function ten(Y, bars) {
    for (var i = 0; i < bars * 16; i++) {
      Y.add(i / 4, 'pz', i % 2 ? 70 : 69, 0.24, (i % 4 ? 0.42 : 0.62));
      if (i % 2 === 0) Y.add(i / 4, 'rm', 69, 1, i % 4 ? 0.3 : 0.5);
      if (i % 4 === 0) Y.add(i / 4, 'pf', 45 + (i % 8 ? 1 : 0), 0.45, 0.5);
    }
  }
  var HINT = 'D4:2 A4:2 | Bb4:1 A4:3 | -:4 | -:4 | G4:2 D5:2 | Eb5:1 D5:3 | -:4 | -:4';
  var SONG = 'A4:3 G4:1 | F4:2 E4:1 D4:1 | D5:3 C5:1 | Bb4:2 A4:1 F4:1 | G4:1 Bb4:1 D5:2 | Eb5:1.5 D5:0.5 Bb4:2 | A4:2 D5:2 | C#5:4';
  var SOFTKIT = '7.....5.....6...';

  sec.a0 = { bpm: 96, mt: 4, v: 1.25, make: function (S) {
    S.bars = 4;
    for (var i = 0; i < 4; i++) { S.add(i * 4, 'po', 38, 2, 0.4 + i * 0.03); S.add(i * 4 + 0.5, 'po', 38, 1.6, 0.2 + i * 0.03); if (i > 1) { S.add(i * 4 + 2, 'po', 38, 1.4, 0.32); S.add(i * 4 + 2.5, 'po', 38, 1.3, 0.18); } }
    S.mel('pz', 2, '-:3 A3:0.5 D4:0.5 | -:1 F3:0.5 A3:0.5 -:1 E3:0.5 D3:0.5', 0.4);
    S.add(4, 'st', 50, 12, 0.2, { a: 1.6, e: 0.6, two: 1 });
  } };
  sec.a1 = { bpm: 96, mt: 4, v: 1.25, make: function (S, Y) {
    S.bars = 8;
    bass(S, 'po', 0, AC, BEAT, 0.5);
    tick(S, 0, AC, 0.46);
    S.mel('po', 0, HINT, 0.58, { nb: 1, leg: 0.8 });
    low(S, 'st', 4, AC.slice(4), 0.24, { a: 0.8, e: 0.8 }, 12);
    ten(Y, 8);
  } };
  sec.a1b = { bpm: 96, mt: 4, v: 1.1, make: function (S, Y) {
    S.bars = 8;
    bass(S, 'po', 0, AC, BEAT, 0.54);
    tick(S, 0, AC, 0.5);
    S.mel('st', 0, 'D3:2 A3:2 | Bb3:1 A3:3 | F3:2 D4:2 | C4:1 Bb3:3 | G3:2 D4:2 | Eb4:1 D4:3 | E4:2 D4:2 | C#4:4', 0.56, { leg: 0.2, a: 0.25, e: 0.5, two: 1 });
    S.mel('po', 0, '-:4 | -:2 F5:1 E5:1 | -:4 | -:2 D5:1 F5:1 | -:4 | -:2 G5:1 F5:1 | -:4 | -:1 E5:1 C#5:1 A4:1', 0.42, { nb: 1, leg: 0.8 });
    dr(S, 'tm', 45, 4, 4, '5.......4.....3.', 0.4);
    ten(Y, 8);
  } };
  sec.a2 = { bpm: 100, mt: 4, make: function (S, Y, k) {
    S.bars = 8;
    bass(S, 'po', 0, AC, BEAT, 0.56);
    pick(S, 'hp', 0, AC, WAVE, 0.34, 1.2);
    tick(S, 0, AC, 0.42);
    dr(S, 'tk', 36, 0, 8, SOFTKIT, 0.3);
    dr(S, 'tm', 45, 0, 8, '....3.....4...3.', 0.4);
    if (k % 2) {
      S.mel('st', 0, SONG, 0.6, { leg: 0.15, a: 0.16, e: 0.4, two: 1 });
      S.mel('hn', 0, 'D3:2 A3:2 | Bb3:1 A3:3 | -:4 | -:4 | G3:2 D4:2 | Eb4:1 D4:3 | -:4 | -:4', 0.42, { leg: 0.15, a: 0.16, e: 0.5 });
    } else {
      S.mel('po', 0, SONG, 0.72, { nb: 1, leg: 0.4 });
      low(S, 'st', 0, AC, 0.26, { a: 0.5, e: 0.6 }, 12);
      pads(S, 4, AC.slice(4), 0.13);
    }
    ten(Y, 8);
  } };
  sec.aL = { bpm: 100, mt: 4, v: 0.92, make: function (S, Y) {
    var L = [[41, [57, 60, 65]], [31, [58, 62, 65]], [33, [55, 60, 64]], [34, [58, 62, 65]], [31, [55, 58, 62]], [36, [55, 58, 64]], [38, [57, 62, 65]], [33, [55, 57, 61]]];
    S.bars = 8;
    bass(S, 'po', 0, L, BEAT, 0.46);
    pick(S, 'hp', 0, L, WAVE, 0.4, 1.4);
    pads(S, 0, L, 0.15);
    low(S, 'st', 0, L, 0.28, { a: 0.5, e: 0.6 }, 12);
    var T = 'F4:1 C5:1.5 D5:0.5 C5:1 | Bb4:1 A4:0.5 Bb4:0.5 G4:2 | A4:1 E5:1.5 F5:0.5 E5:1 | D5:1 C5:0.5 D5:0.5 Bb4:2 | G4:1 D5:1.5 E5:0.5 D5:1 | C5:1 Bb4:0.5 C5:0.5 G4:2 | F4:1 A4:1 D5:2 | C#5:3 A4:1';
    S.mel('po', 0, T, 0.78, { nb: 1, leg: 0.4 });
    S.mel('ce', 0, T.split('|').slice(0, 6).join('|'), 0.26, { nb: 1, up: 12, leg: 0.3 });
    S.mel('hn', 2, 'C4:4 | Bb3:2 D4:2 | Bb3:4 | C4:2 Bb3:2 | A3:4 | A3:4', 0.34, { a: 0.4, e: 0.6 });
    dr(S, 'tk', 36, 4, 4, SOFTKIT, 0.26);
    ten(Y, 8);
  } };
  var AD = [[38, [53, 57, 62]], [36, [55, 60, 64]], [38, [53, 57, 62]], [36, [55, 60, 64]], [34, [53, 58, 62]], [36, [55, 60, 64]], [31, [55, 58, 62]], [33, [55, 57, 61]]];
  sec.a3 = { bpm: 106, mt: 4, v: 1.08, make: function (S, Y, k) {
    S.bars = 8;
    bass(S, 'pf', 0, AD, RUN, 0.4);
    pick(S, 'pz', 0, AD, STAB, 0.5, 0.6);
    dr(S, 'tk', 36, 0, 8, '8.....6.....7...', 0.42);
    dr(S, 'bd', 33, 0, 8, '8...............', 0.4);
    dr(S, 'tm', 45, 0, 8, '....4.....5...4.', 0.5);
    dr(S, 'rm', 69, 0, 8, '..4...4...4...4.', 0.4);
    var H = 'D4:1 A4:1.5 Bb4:0.5 A4:1 | G4:1 F4:0.5 G4:0.5 E4:2 | -:4 | -:4 | F4:1 Bb4:1.5 C5:0.5 Bb4:1 | G4:1 C5:1 E4:2 | -:4 | -:4';
    var P = '-:4 | -:4 | -:0.5 A4:0.5 D5:1 F5:1 D5:1 | E5:1.5 D5:0.5 C5:2 | -:4 | -:4 | -:0.5 G4:0.5 Bb4:1 D5:1 G5:1 | E5:2 C#5:2';
    S.mel(k % 2 ? 'st' : 'hn', 0, H, 0.62, k % 2 ? LEAD : opt(HORN, { up: -12 }));
    S.mel('po', 0, P, 0.74, { nb: 1, leg: 0.4 });
    low(S, 'st', 0, AD, 0.34, { a: 0.3, e: 0.5 }, 12);
    ten(Y, 8);
  } };
  sec.a4 = { bpm: 112, mt: 4, v: 1.1, make: function (S, Y, k) {
    var L = CA.slice(0, 4).concat([[34, [53, 58, 62]], [36, [55, 60, 64]], [39, [55, 58, 63]], [33, [55, 57, 61]]]);
    S.bars = 8;
    bass(S, 'pf', 0, L, RUN, 0.48);
    bass(S, 'pz', 0, L, RUN, 0.44, 12);
    dr(S, 'tk', 36, 0, 8, '9.....7.....8...', 0.54);
    dr(S, 'bd', 33, 0, 8, '8...............|7.........6.....', 0.46);
    dr(S, 'tm', 45, 0, 8, '....5.....6...5.|..4.5.....6.5.6.', 0.54);
    dr(S, 'sn', 57, 0, 8, '....3.......4...', 0.4);
    dr(S, 'sn', 69, 0, 8, '..2...2...2...2.', 0.34);
    var T = 'D4:1 A4:1.5 Bb4:0.5 A4:1 | G4:1 F4:0.5 G4:0.5 E4:2 | F4:1 C5:1.5 D5:0.5 C5:1 | Bb4:1 A4:0.5 Bb4:0.5 G4:2 | F4:1 Bb4:1 D5:2 | G4:1 C5:1 E5:2 | G4:1 Bb4:1 Eb5:2 | E5:1 C#5:1 A4:2';
    S.mel('st', 0, T, 0.66, opt(LEAD, k % 2 ? { up: -12 } : {}));
    if (k % 2) S.mel('po', 0, T, 0.62, { nb: 1, leg: 0.3 });
    else S.mel('hn', 0, T.split('|').slice(0, 4).join('|'), 0.44, opt(HORN, { up: -12 }));
    [34, 36, 39, 33].forEach(function (m, i) { S.add(16 + i * 4, 'tb', m + 12, 3.6, 0.3 + i * 0.05, { a: 0.7, e: 0.3 }); });
    roll(S, 'sn', 57, 30, 8, 0.25, 0.1, 0.3);
    ten(Y, 8);
  } };
  sec.stop = { bpm: 112, mt: 4, make: function (S) {
    S.bars = 1;
    [26, 33, 38].forEach(function (m) { S.add(0, 'pf', m, 3, 0.7); });
    S.add(0, 'bd', 33, 3, 0.8); S.add(0, 'tk', 36, 3, 0.7);
    S.add(0, 'tb', 45, 1.2, 0.4, { a: 0.03, e: 0.7 });
  } };

  var RA = 'D2 D2 D2 Eb2 D2 D2 F2 Eb2 | D2 D2 D2 Eb2 D2 D2 C2 B1 | Bb1 Bb1 Bb1 B1 Bb1 Bb1 C2 C#2 | D2 D2 D2 Eb2 D2 D2 F2 Eb2 | ' +
    'D2 D2 D2 Eb2 D2 D2 C2 D2 | Eb2 Eb2 Eb2 F2 Eb2 Eb2 D2 Eb2 | E2 E2 E2 F2 E2 E2 B1 Bb1 | A1 A1 A1 Bb1 A1 A1 C#2 E2';
  var RB = 'G2 G2 G2 Ab2 G2 G2 Bb2 Ab2 | G2 G2 G2 Ab2 G2 G2 F2 E2 | Eb2 Eb2 Eb2 F2 Eb2 Eb2 Eb2 C#2 | D2 D2 D2 Eb2 D2 D2 C2 B1 | ' +
    'Bb1 Bb1 Bb1 C2 Bb1 Bb1 Db2 C2 | B1 B1 B1 D2 B1 B1 F2 Ab2 | G2 G2 G2 Ab2 G2 G2 Bb2 Bb1 | A1 A1 A1 Bb1 A1 A1 C#2 E2';
  var HA = 'D3:1.5 A3:1.5 Bb3:1 | A3:2.5 G#3:0.5 A3:1 | F3:1.5 Db4:1.5 C4:1 | A3:3 F3:1 | D3:1.5 A3:1.5 D4:1 | Eb4:2.5 D4:0.5 Bb3:1 | G3:1.5 Bb3:1.5 D4:1 | C#4:3 E4:1';
  var HB = 'D4:1.5 Bb3:1.5 G3:1 | A3:1 Bb3:0.5 C4:0.5 D4:2 | Eb4:1.5 Bb3:1.5 Gb3:1 | F3:3 D3:1 | F3:1.5 Bb3:1.5 Db4:1 | D4:1.5 B3:1.5 Ab3:1 | G3:1 Bb3:1 Eb4:2 | E4:2 C#4:1 A3:1';
  var KA = 'F4:3 G4:1 | A4:2 F4:2 | F4:4 | A4:2 G4:1 F4:1 | D5:3 C5:1 | Bb4:2 G4:2 | Bb4:3 A4:1 | A4:2 G4:1 A4:1';
  var KB = 'G4:3 F4:1 | G4:3 Bb4:1 | Bb4:3 Ab4:1 | A4:1 G4:0.5 F4:0.5 A4:2 | Bb4:3 Db5:1 | D5:2 B4:2 | Bb4:3 G4:1 | A4:2 G4:1 E4:1';
  var FA = [7, 0, 7, 7, 0, 7, 7, 0, 7, 7, 0, 7, 7, 0, 7, 7, 0, 0, 6, 0, 0, 7, 0, 0], FB = [7, 0, 7, 7, 0, 7, 7, 0, 0, 7, 0, 7, 7, 0, 7, 6, 0, 0, 7, 0, 7, 7, 0, 0];
  var ACC = [1, 0.5, 0.62, 0.95, 0.58, 0.5, 0.92, 0.66], ON = [0, 3, 6];
  function notes(R) { return R.split('|').map(function (b) { return b.trim().split(/\s+/).map(function (s) { return F.midi(s); }); }); }
  RA = notes(RA); RB = notes(RB);
  function motor(S, R, v) {
    R.forEach(function (b, i) { b.forEach(function (m, j) { S.add(i * 4 + j / 2, 'pc', m, 0.46, v * ACC[j]); if (j % 3) return; S.add(i * 4 + j / 2, 'pf', m, 0.5, v * ACC[j]); S.add(i * 4 + j / 2, 'tu', m, j < 6 ? 1.4 : 0.92, v * ACC[j] * 0.62, { a: 0.04, e: 0.16 }); }); });
  }
  function blows(S, R, K, L) {
    R.forEach(function (b, i) {
      ON.forEach(function (j, q) {
        L.forEach(function (x) {
          var f = K[i * 3 + q];
          if (x[3] && !f) return;
          S.add(i * 4 + j / 2, x[0], b[j] + x[1] + (x[3] ? f : 0), [1.25, 1.1, 0.8][q], x[2] * [1, 0.84, 0.92][q], { a: 0.03, e: 0.22 });
        });
      });
    });
  }
  function timp(S, R, K, v, run) {
    R.forEach(function (b, i) {
      var m = b[0] + (b[0] < 40 ? 12 : 0);
      S.add(i * 4, 'ti', m, 2, v); S.add(i * 4 + 1.5, 'ti', m - (K[i * 3] ? 12 - K[i * 3] : 0), 1.4, v * 0.72); S.add(i * 4 + 3, 'ti', m, 1, v * 0.84);
      if (run) { S.add(i * 4 + 2.5, 'ti', m, 0.5, v * 0.5); S.add(i * 4 + 2.75, 'ti', m, 0.5, v * 0.6); }
    });
  }
  function hits(S, r, L, bar, n, pat, v) {
    var P = pat.replace(/[ |]/g, ''), i, ch, q = 0;
    for (i = 0; i < n * 16; i++) { ch = P.charAt(i % P.length); if (ch !== '.') S.add(bar * 4 + i / 4, r, L[q++ % L.length], 3, v * ch / 9); }
  }
  function war(S, Y, c) {
    var i, b, v = [0.8, 0.86, 0.9, 0.9][c];
    hits(S, 'gd', [36, 37], 0, 8, ['9.....8.....7...|9.....8.....7.6.', '9..6..8..6..7...|9..6..8..6..7.6.', '9.66..8.66..7.6.|9.66..8.66..7.76', '9.77..9.77..8.7.|9.77..9.77..8.88'][c], v);
    hits(S, 'bb', [33], 0, 8, ['9...............|9...........6...', '9.....6.........|9.....6.....6...', '9.....7.....6...', '9.....8.....7...'][c], v);
    hits(S, 'ld', [50, 45, 50], 0, 8, '5.34..5.34..5.4.', v);
    hits(Y, 'br', [57], 0, 8, ['........5.......', '........8.......|........8.....5.', '....8.......9...|....8.......9..6', '....9.....6.9..7'][c], v);
    if (c) hits(Y, 'tn', [45, 46], 0, 8, ['', '........8.......|........8...4.5.', '....8.......8.45|....8.......8.66', '....9..5....9.55|....9..5..5.9.77'][c], v);
    if (c > 1) hits(Y, 'sn', [57], 0, 8, c > 2 ? '3.338.3.33..8.44|3.338.3.33.48.66' : '2.227.2.22..7.33', 1);
    for (i = 3; i < 8; i += 4) for (b = c ? 0 : 2; b < 6; b++) S.add(i * 4 + 2.5 + b / 4, b % 2 ? 'gd' : 'ti', b % 2 ? 37 : b < 3 ? 50 : 45, 1, (0.42 + b * 0.07) * v);
  }
  function round(c, p) {
    var R = p ? RB : RA, K = p ? FB : FA, H = p ? HB : HA, C = p ? KB : KA;
    return { bpm: [122, 125, 128, 130][c], mt: 4, v: [1, 1, 1, 0.93][c], make: function (S, Y) {
      S.bars = 8;
      motor(S, R, [0.8, 0.86, 0.92, 0.96][c]);
      timp(S, R, K, [0.62, 0.7, 0.78, 0.82][c], c);
      war(S, Y, c);
      Y.mel('vc', 0, H, [1.1, 1, 1, 1.1][c], { leg: 0.12, a: 0.06, e: 0.25, two: 1 });
      Y.mel('hl', 0, H, [0.82, 0.76, 0.86, 1][c], { leg: 0.1, a: 0.06, e: 0.3 });
      if (c) Y.mel('tb', 0, H, [0, 0.54, 0.66, 0.8][c], { leg: 0.06, a: 0.04, e: 0.22 });
      if (c === 1) Y.mel('st', 0, C, 0.62, { leg: 0.15, a: 0.12, e: 0.35, two: 1 });
      if (c > 1) Y.mel('st', 0, H, c > 2 ? 0.94 : 0.84, { up: 12, leg: 0.12, a: 0.07, e: 0.3, two: 1 });
      blows(Y, R, K, c > 1 ? [['bz', 12, 1], ['tl', 12, 0.86, 1]] : c ? [['bz', 12, 0.8], ['tl', 12, 0.68, 1]] : [['bz', 12, 0.5], ['tl', 12, 0.62], ['tl', 12, 0.56, 1]]);
      if (c) [['bz', 0, 1], ['tl', 0, 0.8], ['tl', 7, 0.7]].forEach(function (x) { Y.add(0, x[0], R[0][0] + x[1], 1.45, x[2], { a: 0.02, e: 0.4 }); });
      Y.add(0, 'cx', 57, 9, [0.6, 0.7, 0.8, 0.8][c]);
      if (c) Y.add(16, 'cx', 57, 9, [0, 0.4, 0.6, 0.66][c]);
    } };
  }
  [0, 1, 2].forEach(function (c) { sec['r' + c + 'a'] = round(c, 0); sec['r' + c + 'b'] = round(c, 1); });
  sec.za = round(3, 1); sec.zb = round(3, 0);

  function lift(S, n, L, k) {
    var i, d = Math.min(4, n) / L.length, a = -Math.min(4, n);
    L.forEach(function (m, j) {
      S.add(a + j * d, 'st', m, d + 0.1, k * (0.4 + 0.5 * j / L.length), { a: 0.08, e: 0.2, two: 1 });
      S.add(a + j * d, 'vc', m - 12, d + 0.06, k * (0.4 + 0.45 * j / L.length), { a: 0.06, e: 0.2 });
    });
    [[33, 'tu', 0.6], [45, 'tl', 0.62], [52, 'tl', 0.5], [57, 'hl', 0.5]].forEach(function (x) { S.add(-n, x[1], x[0], n - 0.1, k * x[2], { a: n * 0.42, e: 0.12 }); });
    for (i = 0; i < n * 4; i++) S.add(-n + i / 4, 'sn', i % 2 ? 69 : 57, 1, k * (0.06 + 0.5 * Math.pow(i / (n * 4), 1.6)));
    for (i = 0; i < 8; i++) S.add(-2 + i / 4, i % 2 ? 'gd' : 'ti', i % 2 ? 36 + (i >> 1) % 2 : 45, 1, k * (0.36 + 0.07 * i));
    S.add(-n, 'tr', 45, n - 0.05, k * 0.7);
  }
  B.lift = lift;
  B.dom = RA[7];
  sec['in'] = { bpm: 125, mt: 5, make: function (S) {
    var X = F.sec(5, 1, S.rnd), i;
    S.bars = 1;
    lift(X, 5, [57, 60, 62, 64, 65, 67, 69, 70], 0.8);
    X.ev.forEach(function (e) { S.add(e.b + 5, e.r, e.m, e.d, e.v, e.o); });
    for (i = 0; i < 10; i++) S.add(i / 2, 'pf', i % 2 ? 45 : 33, 0.45, 0.46 + 0.03 * i);
    S.add(0, 'bb', 33, 3, 0.9); S.add(0, 'gd', 36, 3, 0.9); S.add(2.5, 'bb', 33, 3, 0.8); S.add(2.5, 'gd', 37, 3, 0.8);
    S.add(0, 'gg', 45, 9, 0.7); S.add(0, 'gr', 33, 5, 0.7);
    S.add(5 - 2.28 * 125 / 60, 'cs', 57, 9, 0.7);
  } };
  sec.h = { bpm: 122, mt: 4, make: function (S) { S.bars = 1; motor(S, [RA[7]], 0.6); hits(S, 'gd', [36, 37], 0, 1, '9.....7.....8...', 0.6); } };

  sec.win = { bpm: 112, mt: 4, v: 1.15, make: function (S) {
    S.bars = 3;
    var T = 'D4:1.5 A4:1.5 B4:1 | A4:1 G4:0.5 E4:0.5 F#4:2 | -:4';
    S.mel('st', 0, T, 0.86, { leg: 0.12, a: 0.07, e: 0.5, two: 1 });
    S.mel('vc', 0, T, 0.9, { up: -12, leg: 0.12, a: 0.06, e: 0.5, two: 1 });
    S.mel('hl', 0, T, 0.8, { up: -12, leg: 0.1, a: 0.06, e: 0.5 });
    [[0, 38, 1.5], [1.5, 38, 1.5], [3, 43, 1], [4, 45, 2], [6, 38, 5]].forEach(function (x) {
      S.add(x[0], 'tu', x[1], x[2], 0.7, { a: 0.05, e: 0.6 }); S.add(x[0], 'tl', x[1] + 12, x[2], 0.62, { a: 0.05, e: 0.6 }); S.add(x[0], 'pf', x[1] - 12, x[2], 0.7);
      S.add(x[0], 'ti', x[1] < 40 ? 50 : x[1], 2, 0.7);
    });
    [0, 6].forEach(function (b) { S.add(b, 'gd', 36, 3, 1); S.add(b, 'bb', 33, 3, 1); S.add(b, 'cx', 57, 9, b ? 0.8 : 0.6); });
    [57, 62, 66].forEach(function (m, j) { S.add(6, 'st', m, 4, 0.42, { a: 0.1, e: 1.6, p: (j - 1) * 0.5 }); });
    S.add(6, 'gg', 45, 9, 0.6);
    S.add(4, 'tr', 45, 2, 0.6);
    [62, 66, 69, 74, 78, 81, 86].forEach(function (m, j) { S.add(6 + j * 0.25, 'hp', m, 5, 0.5 - j * 0.02); });
  } };
})(Score, Score.boss);

(function (F, B) {
  var W = { k: '', c: 0, f: 0, see: 0, left: 0 };
  B.want = function (S) {
    if (S.sbWant) return S.sbWant();
    try {
      if (!World.forest || !S.musicOn || !Game.running || Game.over || Game.fit || (S.pc && S.pc.rep)) return null;
      var st = Finale.stage, A = Forest.alS, H = Forest.hy, i;
      W.k = ''; W.c = W.f = W.see = W.left = 0;
      if (st === 'wait') W.k = 'load';
      else if (st === 'frenzy' && A) {
        W.k = A.end > 0 ? 'end' : 'alert';
        W.f = (Game.time - A.t0) / Math.max(30, Finale.t - A.t0);
        for (i = 0; i < A.L.length; i++) if (A.L[i].see) W.see = Math.max(W.see, 0.55 + 0.45 * A.L[i].f);
      } else if (st === 'queen' && H && H.st !== 2) { W.k = H.s; W.c = H.c; W.left = H.sT; }
      else if (st === 'won' || (st === 'endless' && S.sb && S.sb.k === 'win' && !S.sb.done)) W.k = 'win';
      return W.k ? W : null;
    } catch (e) { return null; }
  };

  B.load = function (S) {
    var c = S.ctx, n = S.sb, OA = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    n.req = 1;
    if (!window.fetch || !window.Promise) return null;
    return fetch((S.scRoot || '') + B.url + '?v=' + ((window.CFG && CFG.version) || 0))
      .then(function (r) { if (!r.ok) throw new Error('score ' + r.status); return r.arrayBuffer(); })
      .then(function (a) {
        return new Promise(function (ok, no) {
          var d = c;
          try { if (OA) d = new OA(1, 1, 32000); } catch (e) {}
          var pr = d.decodeAudioData(a, ok, no);
          if (pr && pr.catch) pr.catch(function () {});
        });
      })
      .then(function (b) { n.at = B.fit(b); n.buf = b; }).catch(function () {});
  };
  B.fit = function (b) {
    var x = b.getChannelData(0), sr = b.sampleRate, n = Math.min(x.length, Math.floor(sr * 0.5)), i, mx = 0;
    for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(x[i]));
    for (i = 0; i < n; i++) if (Math.abs(x[i]) > mx * 0.05) break;
    return Math.max(-0.06, Math.min(0.1, i / sr - B.fitAt));
  };
  B.fitAt = 0.1;

  B.lane = function (S, v, lp) {
    var c = S.ctx, m = S.sc, L = { bus: {}, dry: c.createGain(), wet: c.createGain(), lp: [] };
    L.dry.gain.value = L.wet.gain.value = v;
    [[L.dry, m.bus], [L.wet, m.verb]].forEach(function (x) {
      if (!lp) { x[0].connect(x[1]); return; }
      var f = c.createBiquadFilter();
      f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = B.CLEAR;
      x[0].connect(f); f.connect(x[1]);
      L.lp.push(f);
    });
    L.f = { id: 'boss', set: F.sets.forest, buf: S.scBuf, at: S.scAt, bus: L.bus, dry: L.dry, wet: L.wet };
    L.h = { id: 'boss', set: B, buf: S.sb.buf, at: S.sb.at, bus: L.bus, dry: L.dry, wet: L.wet };
    return L;
  };
  B.gain = function (L, v, now, tc) { [L.dry.gain, L.wet.gain].forEach(function (p) { p.cancelScheduledValues(now); p.setTargetAtTime(v, now, tc); }); };

  B.open = function (S, name, now, t0, tc, fade) {
    var n = S.sb;
    B.cut(S, now, tc);
    if (!S.sc) { F.build(S); S.sc.bus.gain.setValueAtTime(F.sets.forest.vol, now); }
    n.g = B.vol[n.part] || B.vol.hybrid;
    var hy = n.part === 'hybrid' && name !== 'win';
    n.take = { a: B.lane(S, fade ? 0 : n.g, hy), t: B.lane(S, hy && !fade ? n.g : 0), h: hy ? B.lane(S, n.g) : null, tv: 0, t0: t0, len: 0, q: [], qi: 0, y: [], yi: 0, x: [], c: 0, cue: null, off: 1e9, on: 0, idle: false };
    if (fade) { B.gain(n.take.a, n.g, now, fade / 3); if (hy) B.gain(n.take.t, n.g, now, fade / 3); }
    B.section(S, n.take, name);
  };
  B.cut = function (S, now, tc) {
    var T = S.sb.take;
    if (!T) return;
    B.gain(T.a, 0, now, tc); B.gain(T.t, 0, now, tc); if (T.h) B.gain(T.h, 0, now, tc);
    T.end = now + tc * 8 + 0.1;
    S.sb.old.push(T);
    S.sb.take = null;
  };

  B.section = function (S, T, name) {
    var C = B.sec[name], n = S.sb, X = F.sec(C.mt, 0, S.sc.r), Y = F.sec(C.mt, 0, S.sc.r), k = n.cnt[name] = (n.cnt[name] === undefined ? -1 : n.cnt[name]) + 1;
    C.make(X, Y, k);
    var at = F.bars(C, X), tm = function (b) {
      var i = Math.max(0, Math.min(X.bars - 1, Math.floor(b / C.mt + 1e-6)));
      return at[i] + (b / C.mt - i) * (at[i + 1] - at[i]);
    }, cv = function (e) { return { t: tm(e.b), d: tm(e.b + e.d) - tm(e.b), r: e.r, m: e.m, v: e.v * (C.v || 1), o: e.o }; }, by = function (a, b) { return a.t - b.t; };
    T.q = X.ev.map(cv).sort(by); T.qi = 0;
    T.y = Y.ev.map(cv).sort(by); T.yi = 0;
    T.len = at[X.bars];
    T.beat = 60 / C.bpm;
    T.name = name;
    if (T.cue) B.trim(T);
    if (S.sbLog) S.sbLog.push([Math.round(T.t0 * 1000) / 1000, name, k, Math.round(T.len * 1000) / 1000]);
  };

  B.next = function (S, T, w) {
    var a = T.name, n = S.sb, x;
    if (w.k === 'alert') {
      if (w.f < 0.09 && a !== 'a0') return 'a0';
      if (w.f < 0.32) return a === 'a1' ? 'a1b' : 'a1';
      if (w.f < 0.52) return 'a2';
      if (!n.lit) { n.lit = 1; return 'aL'; }
      return w.f < 0.78 ? 'a3' : 'a4';
    }
    if (w.k === 'end' || w.k === 'win') return '';
    if (w.k === 'rise' && (a !== 'in' || w.left > 0.9)) return 'h';
    x = T.c > 2 ? 'z' : 'r' + T.c;
    return a === x + 'a' ? x + 'b' : x + 'a';
  };

  B.CLEAR = 15000; B.DULL = 420; B.LOW = 0.5;
  B.hush = function (S, T, now, t, on) {
    var g = S.sb.g, ramp = function (p, a, b, exp) { p.cancelScheduledValues(now); p.setValueAtTime(a, now); p[exp ? 'exponentialRampToValueAtTime' : 'linearRampToValueAtTime'](b, t); };
    T.a.lp.forEach(function (f) { ramp(f.frequency, on ? B.CLEAR : B.DULL, on ? B.DULL : B.CLEAR, 1); });
    ramp(T.a.dry.gain, on ? g : g * B.LOW, on ? g * B.LOW : g);
    ramp(T.a.wet.gain, on ? g : g * B.LOW, on ? g * B.LOW : g);
    [T.t.dry.gain, T.t.wet.gain].forEach(function (p) {
      p.cancelScheduledValues(now);
      if (on) p.setTargetAtTime(0, now, 0.06); else p.setValueAtTime(g, t - 0.03);
    });
    if (on) { T.off = now; T.on = 1e9; } else T.on = t - 0.03;
  };
  B.extra = function (T, t0, q, ev, now) {
    ev.forEach(function (e) { if (t0 + e.b * q > now) T.x.push({ t: t0 + e.b * q, d: e.d * q, r: e.r, m: e.m, v: e.v, o: e.o }); });
    T.x.sort(function (a, b) { return a.t - b.t; });
  };
  B.cue = function (T, t, name, c, bar) {
    var q = T.beat * (bar ? 4 : 1);
    T.cue = { t: T.t0 + Math.round((t - T.t0) / q) * q, name: name, c: c, a: 1e9 };
  };
  B.trim = function (T) {
    var C = T.cue, e = C.t - T.t0, a = C.a - T.t0, cut = function (L, i) { return L.filter(function (n, j) { return j < i || n.t < e - 0.03; }); };
    if (T.len > e - 0.03) { T.q = cut(T.q, T.qi); T.y = cut(T.y, T.yi); T.len = e; }
    T.q.forEach(function (n, j) {
      if (j < T.qi || n.t < a - 0.03) return;
      if (n.r === 'pc' || n.r === 'pf' || n.r === 'tu') n.m = B.dom[(800 - Math.round((e - n.t) / T.beat * 2)) % 8];
      else if (n.r === 'ti') n.m = 45;
    });
  };
  B.root = function (T, t) {
    var m = 38;
    T.q.forEach(function (n) { if (n.r === 'tu' && T.t0 + n.t < t + 0.03 && n.t / T.beat % 4 < 0.1) m = n.m; });
    return m;
  };
  B.climb = function (S, T, now, n, L, k) {
    var X = F.sec(4, 1, S.sc.r), q = T.beat, t = T.cue.t;
    B.lift(X, n, L, k);
    T.cue.a = t - n * q;
    B.trim(T);
    X.add(-2.28 / q, 'cs', 57, 9, 0.7 * k);
    B.extra(T, t, q, X.ev, now);
    B.hush(S, T, now, t, false);
  };
  B.fight = function (S, w, now) {
    var n = S.sb, T = n.take, k = w.k, X, q;
    if (!T || !T.h) {
      B.open(S, k === 'rise' ? 'in' : 'r' + w.c + 'a', now, now + 0.03, 0.05, k === 'rise' ? 0 : 0.4);
      T = n.take; T.c = w.c;
    }
    q = T.beat;
    if ((k === 'fall' || k === 'down') && T.on < 1e9) {
      X = F.sec(4, 1, S.sc.r);
      var hit = k === 'fall' ? w.left : 0.05, g = T.t0 + Math.max(1, Math.round((now + hit - T.t0) / (q / 4))) * q / 4, m = B.root(T, g);
      X.add(0, 'gd', 36, 3, 1); X.add(0, 'bb', 33, 3, 1); X.add(0, 'ti', m < 40 ? m + 12 : m, 3, 0.8); X.add(0, 'pf', m < 38 ? m : m - 12, 3, 0.8); X.add(0, 'gg', 45, 9, 0.6);
      B.extra(T, g, q, X.ev, now);
      B.extra(T, now + 0.04, q, [{ b: 0, r: 'gr', m: 34, d: 6, v: 0.9, o: {} }], now);
      T.cue = null;
      B.hush(S, T, now, now + Math.max(0.25, hit), true);
    }
    if (k === 'down' && w.c > 1) {
      B.cue(T, now + 8 * q, 'za', 3, true);
      B.climb(S, T, now, 4, [69, 70, 72, 73, 74, 75, 76, 76], 0.84);
    } else if (k === 'grow') {
      B.cue(T, now + w.left, 'r' + w.c + 'a', w.c);
      B.climb(S, T, now, Math.min(5, Math.floor((T.cue.t - now) / q)), w.c > 1 ? [67, 69, 70, 72, 73, 74, 75, 76] : [62, 64, 65, 67, 68, 69, 70, 73], w.c > 1 ? 0.84 : 0.76);
    } else if (k === 'walk' && T.on > now + 1e6) {
      B.cue(T, now + 2 * q, 'r' + w.c + 'a', w.c);
      B.trim(T);
      B.hush(S, T, now, T.cue.t, false);
    }
  };

  B.turn = function (S, w, now) {
    var n = S.sb, k = w ? w.k : '', T = n.take, t = now + 0.03;
    n.k = k; n.c = w ? w.c : 0;
    if (k !== 'win') n.done = false;
    if (!k || k === 'load') { B.cut(S, now, 0.35); n.part = ''; return; }
    if (k !== 'end' && k !== 'win') {
      var part = k === 'alert' ? 'alert' : 'hybrid';
      if (n.part !== part) { n.part = part; n.pt = now; n.cnt = {}; if (part === 'alert') n.lit = w.f > 0.7 ? 1 : 0; }
    }
    if (k === 'alert') { if (!T || T.idle) B.open(S, B.next(S, { name: '' }, w), now, now + (w.f < 0.02 ? 2.6 : 0.1), 0.3, w.f < 0.02 ? 0 : 1.5); }
    else if (k === 'end') B.open(S, 'stop', now, t, 0.09);
    else if (k === 'win') { if (T) B.open(S, 'win', now, t, 0.06); else n.done = true; }
    else B.fight(S, w, now);
  };

  B.play = function (S, T, now, w) {
    if (T.idle) return;
    var nx = T.qi < T.q.length ? T.q[T.qi].t : T.len, name, d;
    if (T.t0 + nx < now - 0.25) {
      d = now + 0.06 - nx - T.t0; T.t0 += d;
      if (T.cue) T.cue.t += d;
      if (T.on < 1e9) T.on += d;
      T.x.forEach(function (e) { e.t += d; });
    }
    for (;;) {
      while (T.qi < T.q.length && T.t0 + T.q[T.qi].t < now + B.AHEAD) B.note(S, T.a, T.q[T.qi], Math.max(now + 0.005, T.t0 + T.q[T.qi++].t));
      if (T.h) B.top(S, T, now); else B.tense(S, T, now, w);
      if (T.qi < T.q.length || T.t0 + T.len > now + B.AHEAD) return;
      T.t0 += T.len;
      name = '';
      if (T.cue && T.t0 > T.cue.t - 0.03) {
        if (w.k === 'grow' && w.left > 0.9) T.cue.t = T.t0 + Math.ceil(w.left / T.beat) * T.beat;
        else { name = T.cue.name; T.c = T.cue.c; T.cue = null; }
      }
      name = name || B.next(S, T, w);
      if (!name) { T.idle = true; T.fin = T.t0; return; }
      B.section(S, T, name);
    }
  };
  B.note = function (S, L, n, t) {
    var h = B.map[n.r];
    if (h && !F.inst[n.r].long) F.voice(S, L.h, n, t + (S.sc.r() - 0.5) * 0.006, n.v * (0.94 + 0.12 * S.sc.r()), F.inst[n.r].pan, n.r === 'pc' ? (S.sb.alt ^= 1) : 0, 0);
    else F.note(S, h ? L.h : L.f, n, t);
  };
  B.top = function (S, T, now) {
    var e, t;
    while (T.yi < T.y.length && T.t0 + T.y[T.yi].t < now + B.AHEAD) {
      e = T.y[T.yi++]; t = T.t0 + e.t;
      if (t < T.off || t >= T.on) B.note(S, T.t, e, Math.max(now + 0.005, t));
    }
    while (T.x.length && T.x[0].t < now + B.AHEAD) { e = T.x.shift(); B.note(S, T.h, e, Math.max(now + 0.005, e.t)); }
  };
  B.tense = function (S, T, now, w) {
    var v = w.k === 'alert' ? w.see : 0, on = v > 0;
    if (Math.abs(v - T.tv) > 0.04 || (on !== T.tv > 0)) {
      B.gain(T.t, v * S.sb.g, now, v > T.tv ? 0.05 : 0.22);
      if (on && !T.tv && now > (T.ts || 0)) { T.ts = now + 2; [64, 70].forEach(function (m, i) { F.note(S, T.t.f, { r: 'st', m: m, v: 0.5, d: 1.9, o: { a: 0.9, e: 0.4, p: i - 0.5 } }, now + 0.02); }); }
      T.tv = v;
    }
    while (T.yi < T.y.length && T.t0 + T.y[T.yi].t < now + (on ? B.AHEAD : 0)) {
      var e = T.y[T.yi++], t = T.t0 + e.t;
      if (on && t > now - 0.02) B.note(S, T.t, e, Math.max(now + 0.005, t));
    }
  };

  B.init = function (S) { return (S.sb = { buf: null, at: 0, req: 0, take: null, old: [], k: '', c: 0, cnt: {}, part: '', pt: 0, lit: 0, done: false }); };
  B.run = function (S, now) {
    var n = S.sb, w = B.want(S), T, i;
    if (!n) {
      if (!w) return;
      n = B.init(S);
    }
    if (w && !n.req) B.load(S);
    for (i = n.old.length - 1; i >= 0; i--) if (now > n.old[i].end) {
      T = n.old[i]; n.old.splice(i, 1);
      try { [T.a, T.t, T.h].forEach(function (L) { if (L) { L.dry.disconnect(); L.wet.disconnect(); L.lp.forEach(function (f) { f.disconnect(); }); } }); } catch (e) {}
    }
    if (w && w.k !== 'load' && !(n.buf && S.scBuf && S.scSet === 'forest')) w = null;
    if ((w ? w.k : '') !== n.k || (w && w.c !== n.c)) B.turn(S, w, now);
    T = n.take;
    if (T && w) {
      B.play(S, T, now, w);
      if (n.k === 'win' && T.idle && now > T.fin + 1.4) { B.cut(S, now, 0.5); n.done = true; n.part = ''; if (S.sc) S.sc.fT = now - F.HOLD; }
    }
    S.scB = n.take ? 1 : 0;
  };

  B.now = function (S) {
    var n = S.sb, N = n && n.part ? B.NAME[n.part] : null;
    if (!N) return null;
    return { id: n.part, name: N[0], t: Math.max(0, Math.min(N[1], (S.musPaused ? S.musHoldT || 0 : S.ctx.currentTime) - n.pt)), d: N[1] };
  };

  if (typeof Snd !== 'undefined') {
    var base = Snd.synth;
    Snd.synth = function (name, mine, r, now) {
      if (name !== 'win' || !this.scB) return base.apply(this, arguments);
      for (var i = 0; i < 4; i++) this.osc({ t: now + 0.9 + i * 0.09, type: 'sine', f0: [1174.7, 1480, 1760, 2349.3][i], dur: 1.2, vol: 0.06, atk: 0.005, verb: 0.7 });
      this.osc({ type: 'sine', f0: 60, f1: 40, dur: 0.6, vol: 0.4 });
    };
  }
})(Score, Score.boss);
