var Fest = {
  id: '',
  list: {
    newyear: { from: [12, 20], to: [1, 15] }
  },

  init: function (search, now) {
    this.id = '';
    var m = /[?&]event=([a-z0-9]+)/.exec(search === undefined ? location.search : search);
    if (m) { if (this.list[m[1]]) this.id = m[1]; return this.id; }
    if (typeof CFG !== 'undefined' && CFG.fest === false) return this.id;
    var d = now || new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
    for (var k in this.list) {
      var e = this.list[k], a = e.from[0] * 100 + e.from[1], b = e.to[0] * 100 + e.to[1];
      if (a <= b ? md >= a && md <= b : md >= a || md <= b) { this.id = k; break; }
    }
    return this.id;
  },

  on: function (id) { return this.id === id; }
};
Fest.init();
