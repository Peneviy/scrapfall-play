var Icons = {
  paths: {
    car: '<rect x="3" y="12" width="18" height="6" rx="2"/><path d="M6 12V9h7l2 3"/><path d="M13 10h8"/><circle cx="7" cy="18" r="1.4"/><circle cx="12" cy="18" r="1.4"/><circle cx="17" cy="18" r="1.4"/>',
    gun: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.4"/>',
    paint: '<rect x="7" y="9" width="10" height="12" rx="2"/><path d="M9 9V6h6v3"/><path d="M12 6V3"/><path d="M15 3h3M16 5.5l2 1"/>',
    module: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="10" y="10" width="4" height="4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    skull: '<path d="M12 3a7 7 0 0 0-7 7v4l2 2v3h10v-3l2-2v-4a7 7 0 0 0-7-7z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10 19v-2M14 19v-2"/>',
    hangar: '<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-8h10v8"/><path d="M7 16h10"/>',
    board: '<path d="M3 21h18"/><rect x="9" y="9" width="6" height="12"/><rect x="3" y="14" width="6" height="7"/><rect x="15" y="16" width="6" height="5"/><path d="M12 3l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 5.3 11 5z"/>',
    crate: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M3 11h18M8 7v13M16 7v13"/><path d="M7 7l2-3h6l2 3"/>',
    dmg: '<path d="M12 3c2 2 3 5 3 8v8H9v-8c0-3 1-6 3-8z"/><path d="M9 15h6"/>',
    hp: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 8v8M8 12h8"/>',
    spd: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4v5.5M12 14.5V20M4 12h5.5M14.5 12H20"/>',
    xp: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>',
    loot: '<path d="M5 3h4v9a3 3 0 0 0 6 0V3h4v9a7 7 0 0 1-14 0z"/><path d="M5 7h4M15 7h4"/>',
    cd: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    radius: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/>',
    tech: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9z"/><path d="M5 9H2M5 15H2M22 9h-3M22 15h-3"/>',
    regen: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/><path d="M12 10.5v6M9 13.5h6"/>',
    scoop: '<circle cx="14" cy="10" r="6.5"/><path d="M9.4 14.6L3 21"/><path d="M14 7.5v5M11.5 10h5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 7.5l4 1.5v3c0 2.6-2 4.2-4 4.8-2-.6-4-2.2-4-4.8V9z"/>',
    charge: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10.5v3"/><path d="M11.5 8.5l-3 4h4l-2 3"/>',
    helm: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4.5M12 17.5V22M2 12h4.5M17.5 12H22M4.9 4.9l3.2 3.2M15.9 15.9l3.2 3.2M4.9 19.1l3.2-3.2M15.9 8.1l3.2-3.2"/>',
    hold: '<path d="M3 11h18l-2.5 8h-13z"/><rect x="8" y="4" width="8" height="7"/><path d="M12 4v7"/>',
    ck_skins: '<path d="M14 4l6 6-8.5 8.5-6-6z"/><path d="M5.5 12.5L3 15c-.9.9-.9 2.6 0 3.5l2.5 2.5c.9.9 2.6.9 3.5 0l2.5-2.5"/><path d="M17 7l2.5-2.5"/>',
    ck_auras: '<ellipse cx="12" cy="16" rx="9.5" ry="4"/><ellipse cx="12" cy="16" rx="4.5" ry="1.7"/><path d="M6 10.5V8M12 9V4M18 10.5V8"/>',
    ck_shapes: '<path d="M12 2.5l2.8 6.7 6.7 2.8-6.7 2.8-2.8 6.7-2.8-6.7L2.5 12l6.7-2.8z"/>',
    ck_tints: '<path d="M12 3c3.6 4.6 6 7.9 6 11a6 6 0 0 1-12 0c0-3.1 2.4-6.4 6-11z"/><path d="M9.3 14.5a2.7 2.7 0 0 0 2.7 2.7"/>',
    ck_tails: '<circle cx="16.5" cy="7.5" r="3.5"/><path d="M13.5 10.5L4 20M12.5 7.5L7 13M16.5 11.5L11 17"/>',
    ck_bangs: '<path d="M4 9h3.5L12 5v14l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    th_scrap: '<path d="M2 20h20"/><path d="M3 20l2.5-6H9l1.5-4.5h4L16 13h3l2 7"/><path d="M13 9.5l3-4.5"/>',
    th_sea: '<circle cx="12" cy="4.5" r="2"/><path d="M12 6.5V21"/><path d="M8.5 10h7"/><path d="M4.5 13.5a7.5 7.5 0 0 0 15 0"/>',
    fit: '<path d="M9.7 6.2a2.3 2.3 0 1 1 3.5 2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 10l8.7 6.1c.8.6.4 1.9-.6 1.9H3.9c-1 0-1.4-1.3-.6-1.9z"/>',
    tod_day: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    tod_dusk: '<path d="M2.5 17.5h19"/><path d="M7 17.5a5 5 0 0 1 10 0"/><path d="M12 6v3M4.9 10.4L7 12.5M19.1 10.4L17 12.5"/><path d="M8 21h8"/>',
    tod_night: '<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.3"/><path d="M12 14.3V21M9.8 11.3L3.4 9.4M14.2 11.3l6.4-1.9"/>',
    best: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3"/><path d="M12 13v4M8 20h8M10 17h4"/>',
    nakal: '<path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.6-4.4 2.8-5.6.2 1.8 1 2.9 2.2 3.3C11 8.6 10.6 6 12 3z"/>',
    scrap: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
    st_hp: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    st_spd: '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4.5-5.5"/><path d="M6 17h1.5M16.5 17H18M12 8.5V10"/>',
    st_armor: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 3v18M4.5 11.5h15"/>',
    st_pickup: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><path d="M12 7.5l3.2 4.5-3.2 4.5-3.2-4.5z"/>',
    st_range: '<circle cx="8" cy="16" r="4.5"/><path d="M8 16L20 4M15 4h5v5"/>',
    st_blade: '<path d="M5 19L18.5 5.5l1-2-2 1L4 18"/><path d="M3.5 15.5l5 5M5 19l-2 2"/>',
    lb_scrap: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
    lb_sea: '<path d="M2.5 9c2.4-2.4 4.8 2.4 7.2 0s4.8 2.4 7.2 0 4.8 2.4 4.6 0"/><path d="M2.5 15c2.4-2.4 4.8 2.4 7.2 0s4.8 2.4 7.2 0 4.8 2.4 4.6 0"/>',
    lb_world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'
  },

  buffD: {
    rage: 'M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.6-4.4 2.8-5.6.2 1.8 1 2.9 2.2 3.3C11 8.6 10.6 6 12 3z',
    haste: 'M5 6l6 6-6 6M13 6l6 6-6 6',
    shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'
  },
  _p2d: {},
  buffPath: function (id) {
    if (this._p2d[id] !== undefined) return this._p2d[id];
    var p = null;
    try { if (window.Path2D && this.buffD[id]) p = new Path2D(this.buffD[id]); } catch (e) { p = null; }
    return (this._p2d[id] = p);
  },

  svg: function (name, size) {
    var p = this.paths[name] || (name.indexOf('b_') === 0 && this.buffD[name.slice(2)] ? '<path d="' + this.buffD[name.slice(2)] + '"/>' : '');
    if (!p) return '';
    size = size || 16;
    return '<svg class="ico" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  },

  apply: function () {
    var nodes = document.querySelectorAll('[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.querySelector('svg.ico')) continue;
      el.insertAdjacentHTML('afterbegin', this.svg(el.getAttribute('data-icon'), +(el.getAttribute('data-icon-size') || 16)));
      el.classList.add('with-ic');
    }
  }
};

var Glyph = {
  S: 64,
  B: 84,
  font: '"Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2","DejaVu Sans",sans-serif',
  cache: {},

  url: function (ch) {
    if (this.cache[ch] !== undefined) return this.cache[ch];
    var out = '';
    try {
      var B = this.B, S = this.S, c = this._c || (this._c = document.createElement('canvas'));
      c.width = c.height = B;
      var g = c.getContext('2d'), txt = '', i;
      for (i = 0; i < ch.length; i++) {
        var cc = ch.charCodeAt(i);
        txt += ch.charAt(i);
        if (cc >= 0xD800 && cc <= 0xDBFF && i + 1 < ch.length) txt += ch.charAt(++i);
        txt += '\uFE0E';
      }
      g.font = S + 'px ' + this.font;
      g.textBaseline = 'alphabetic';
      var m = g.measureText(txt);
      var l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
      if (!(l + r > 0 && a + d > 0)) { l = 0; r = m.width || S; a = S * 0.76; d = S * 0.14; }
      var w = l + r, h = a + d, k = Math.min(1, (B - 6) / w, (B - 6) / h);
      g.clearRect(0, 0, B, B);
      g.fillStyle = '#fff';
      g.setTransform(k, 0, 0, k, B / 2, B / 2);
      g.fillText(txt, l - w / 2, a - h / 2);
      g.setTransform(1, 0, 0, 1, 0, 0);
      out = c.toDataURL('image/png');
    } catch (e) { out = ''; }
    return (this.cache[ch] = out);
  },

  html: function (ch, col, cls) {
    var u = this.url(ch), st = col ? 'color:' + col + ';' : '';
    if (!u) return '<i' + (cls ? ' class="' + cls + '"' : '') + (st ? ' style="' + st + '"' : '') + '>' + ch + '</i>';
    return '<i class="gl' + (cls ? ' ' + cls : '') + '" style="' + st + '-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')"></i>';
  }
};
