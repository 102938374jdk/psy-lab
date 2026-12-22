/* 腦內福利社 — 角色美術系統（程式化 SVG）
   window.Art = { has(id), svg(id,opts), generic(seed), ink(seed), ids, groups, capsule(color) }
   所有角色共用：粗墨線、平塗＋邊緣暗部、橡皮管手腳、會眨的高橢圓眼。 */
(function () {
  'use strict';
  var INK = '#1c1a17', W = '#fffdf6';
  var uid = 0;
  var C = {
    red: ['#f0503a', '#c4331d'], orange: ['#ff8a2b', '#d9670f'], yellow: ['#ffc928', '#dd9c00'],
    green: ['#33b36b', '#1e8549'], mint: ['#8fe0c0', '#58b895'], blue: ['#3a6df0', '#2046bd'],
    sky: ['#7cc6ff', '#479ade'], pink: ['#ff8fb3', '#dd5c86'], violet: ['#9a7cf0', '#6c4fc6'],
    grey: ['#bdbab0', '#8d8a80'], brown: ['#b0703f', '#7f4b24'], teal: ['#19a7a8', '#0e7d7e'],
    lime: ['#b6e23a', '#89b51a'], magenta: ['#f25fc0', '#c03a95'], peach: ['#ffb38a', '#e3875a'],
    aqua: ['#3fd0d8', '#1ea1a9'], dark: ['#4a4858', '#2c2a38'], white: [W, '#d9d5c8']
  };

  function f(v) { return Math.round(v * 10) / 10; }
  /* 平滑封閉曲線（Catmull-Rom） */
  function sm(p) {
    var d = '', L = p.length, i;
    for (i = 0; i < L; i++) {
      var p0 = p[(i - 1 + L) % L], p1 = p[i], p2 = p[(i + 1) % L], p3 = p[(i + 2) % L];
      if (i === 0) d += 'M' + f(p1[0]) + ' ' + f(p1[1]);
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }
  /* 圓角多邊形 */
  function rp(p, r) {
    var d = '', L = p.length, i;
    for (i = 0; i < L; i++) {
      var a = p[(i - 1 + L) % L], b = p[i], c = p[(i + 1) % L], rr = (r && r.length) ? r[i] : (r || 0);
      var l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      var r1 = Math.min(rr, l1 / 2), r2 = Math.min(rr, l2 / 2);
      var s = [b[0] + (a[0] - b[0]) / l1 * r1, b[1] + (a[1] - b[1]) / l1 * r1];
      var e = [b[0] + (c[0] - b[0]) / l2 * r2, b[1] + (c[1] - b[1]) / l2 * r2];
      d += (i ? 'L' : 'M') + f(s[0]) + ' ' + f(s[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(e[0]) + ' ' + f(e[1]);
    }
    return d + 'Z';
  }
  function box(x, y, w, h, r) { return rp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r || 0); }
  function circ(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
  function st(d, fill, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="' + (sw || 6) +
      '" stroke-linejoin="round" stroke-linecap="round"' + (extra ? ' ' + extra : '') + '/>';
  }
  function ln(d, sw, col) { return '<path d="' + d + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (sw || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function fl(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function ci(x, y, r, fill, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (sw == null ? 5 : sw) + '"/>'; }
  /* 身體：平塗＋右下暗部＋內部花紋（裁切）＋墨線 */
  function body(d, col, inner) {
    var id = 'mk' + (++uid);
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + col[1] + '"/>' +
      '<g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + col[0] + '" transform="translate(-9 -8)"/>' + (inner || '') + '</g>' + st(d);
  }
  function tx(x, y, s, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + (fill || INK) + '"' + (extra ? ' ' + extra : '') + '>' + s + '</text>';
  }
  function g(tr, s) { return '<g transform="' + tr + '">' + s + '</g>'; }

  /* ---------- 五官 ---------- */
  function eye(x, y, t, s) {
    s = s || 1; var rx = 8 * s, ry = 11.5 * s, dl = (-(Math.abs(x * 7 + y * 3) % 40) / 10) + 's';
    var open = function (prx, pry) {
      return '<g class="eye" style="animation-delay:' + dl + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + W + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<g class="pp"><ellipse cx="' + x + '" cy="' + f(y + 1.5 * s) + '" rx="' + f(prx) + '" ry="' + f(pry) + '" fill="' + INK + '"/><circle cx="' + f(x - 1.5 * s) + '" cy="' + f(y - 2 * s) + '" r="' + f(1.9 * s) + '" fill="' + W + '"/></g></g>';
    };
    switch (t) {
      case 'O': rx *= 1.25; ry *= 1.2; return open(2.6 * s, 3.2 * s);
      case 'd': return '<g class="eye" style="animation-delay:' + dl + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + f(5 * s) + '" ry="' + f(7 * s) + '" fill="' + INK + '"/><circle cx="' + f(x - 1.5) + '" cy="' + f(y - 2.5) + '" r="' + f(1.8 * s) + '" fill="' + W + '"/></g>';
      case 'h': return ln('M' + f(x - 9 * s) + ' ' + f(y + 4 * s) + 'Q' + x + ' ' + f(y - 10 * s) + ' ' + f(x + 9 * s) + ' ' + f(y + 4 * s), 5);
      case 'u': return ln('M' + f(x - 9 * s) + ' ' + f(y - 2 * s) + 'Q' + x + ' ' + f(y + 9 * s) + ' ' + f(x + 9 * s) + ' ' + f(y - 2 * s), 5);
      case 's': return open(4 * s, 5 * s) + fl('M' + f(x - rx - 2) + ' ' + f(y - 1) + 'A' + f(rx + 2) + ' ' + f(ry + 2) + ' 0 0 1 ' + f(x + rx + 2) + ' ' + f(y - 1) + 'Z', INK);
      case 'x': return ln('M' + (x - 7) + ' ' + (y - 7) + 'l14 14M' + (x + 7) + ' ' + (y - 7) + 'l-14 14', 5);
      case '-': return ln('M' + (x - 8) + ' ' + y + 'h16', 5);
      case '>': return ln('M' + (x - 8) + ' ' + (y - 7) + 'l14 7l-14 7', 5);
      case '<': return ln('M' + (x + 8) + ' ' + (y - 7) + 'l-14 7l14 7', 5);
      case '@': return ci(x, y, 12 * s, W, 4) + ln('M' + x + ' ' + y + 'a3 3 0 0 1 6 0a6 6 0 0 1-12 0a9 9 0 0 1 17-3', 3);
      default: return open(4.2 * s, 5.6 * s);
    }
  }
  function mouth(x, y, t, s) {
    s = s || 1;
    switch (t) {
      case 'grin': return st('M' + f(x - 13 * s) + ' ' + y + 'Q' + x + ' ' + f(y + 24 * s) + ' ' + f(x + 13 * s) + ' ' + y + 'Z', '#5a1020', 4) +
        fl('M' + f(x - 6 * s) + ' ' + f(y + 8 * s) + 'Q' + x + ' ' + f(y + 3 * s) + ' ' + f(x + 6 * s) + ' ' + f(y + 8 * s) + 'Q' + x + ' ' + f(y + 13 * s) + ' ' + f(x - 6 * s) + ' ' + f(y + 8 * s) + 'Z', '#ff7088');
      case 'O': return '<ellipse cx="' + x + '" cy="' + f(y + 6 * s) + '" rx="' + f(9 * s) + '" ry="' + f(13 * s) + '" fill="#5a1020" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="' + x + '" cy="' + f(y + 13 * s) + '" rx="' + f(5 * s) + '" ry="' + f(4 * s) + '" fill="#ff7088"/>';
      case 'o': return '<ellipse cx="' + x + '" cy="' + f(y + 2) + '" rx="' + f(4.5 * s) + '" ry="' + f(5.5 * s) + '" fill="' + INK + '"/>';
      case 'flat': return ln('M' + f(x - 8 * s) + ' ' + y + 'h' + f(16 * s), 5);
      case 'smirk': return ln('M' + f(x - 8 * s) + ' ' + f(y + 1) + 'Q' + f(x + 2) + ' ' + f(y + 4) + ' ' + f(x + 10 * s) + ' ' + f(y - 5), 5);
      case 'wave': return ln('M' + (x - 11) + ' ' + y + 'q5.5 -7 11 0t11 0', 5);
      case 'frown': return ln('M' + (x - 8) + ' ' + (y + 4) + 'Q' + x + ' ' + (y - 5) + ' ' + (x + 8) + ' ' + (y + 4), 5);
      case 'teeth': return st(box(x - 13 * s, y - 2, 26 * s, 13 * s, 5), W, 4) + ln('M' + f(x - 4.5 * s) + ' ' + (y - 2) + 'v' + f(13 * s) + 'M' + f(x + 4.5 * s) + ' ' + (y - 2) + 'v' + f(13 * s), 3);
      case 'cat': return ln('M' + (x - 10) + ' ' + (y - 1) + 'q5 8 10 1q5 7 10 -1', 5);
      case 'sour': return ln('M' + (x - 10) + ' ' + (y + 2) + 'l5 -5l5 5l5 -5l5 5', 5);
      case 'tongue': return ln('M' + (x - 10) + ' ' + y + 'Q' + x + ' ' + (y + 10) + ' ' + (x + 10) + ' ' + y, 5) + st('M' + (x + 1) + ' ' + (y + 5) + 'q0 11 6 10q6 -1 3 -12', '#ff7088', 4);
      default: return ln('M' + f(x - 9 * s) + ' ' + y + 'Q' + x + ' ' + f(y + 10 * s) + ' ' + f(x + 9 * s) + ' ' + y, 5);
    }
  }
  function face(x, y, e, m, o) {
    o = o || {}; var gp = o.gap || 16, s = o.s || 1, e2 = o.e2 || e;
    return (o.cheek ? '<ellipse cx="' + (x - gp - 17) + '" cy="' + (y + 13) + '" rx="8" ry="5" fill="#ff5c8a" opacity=".55"/><ellipse cx="' + (x + gp + 17) + '" cy="' + (y + 13) + '" rx="8" ry="5" fill="#ff5c8a" opacity=".55"/>' : '') +
      (o.brow ? ln('M' + (x - gp - 9) + ' ' + (y - 21 * s) + 'l15 ' + o.brow + 'M' + (x + gp + 9) + ' ' + (y - 21 * s) + 'l-15 ' + o.brow, 5) : '') +
      eye(x - gp, y, e, s) + eye(x + gp, y, e2, s) + (m ? mouth(x, y + (o.my || 20) * s, m, s) : '');
  }
  function hand(x, y, r) { return ci(x, y, r || 7, W, 4); }
  function arm(d, hx, hy) { return ln(d, 6) + (hx == null ? '' : hand(hx, hy)); }
  function foot(x, y, dir) { var a = x - 7 * dir, b = x + 15 * dir; return fl('M' + a + ' ' + y + 'Q' + a + ' ' + (y - 11) + ' ' + (x + 3 * dir) + ' ' + (y - 11) + 'Q' + b + ' ' + (y - 9) + ' ' + b + ' ' + y + 'Z', INK); }
  function legs(x1, x2, y0, y1) { y1 = y1 || 210; return ln('M' + x1 + ' ' + y0 + 'V' + y1 + 'M' + x2 + ' ' + y0 + 'V' + y1, 6) + foot(x1, y1 + 2, -1) + foot(x2, y1 + 2, 1); }
  function sp(x, y, r, fill) { return st('M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z', fill || '#ffc928', 3); }
  function heart(x, y, s, fill) { return g('translate(' + x + ' ' + y + ') scale(' + s + ')', st('M0 9C-20 -5 -8 -19 0 -8C8 -19 20 -5 0 9Z', fill || '#f0503a', 4 / s)); }
  function starPts(x, y, R, r, n, rot) { var p = [], i; for (i = 0; i < n * 2; i++) { var a = (rot || -90) * Math.PI / 180 + i * Math.PI / n, q = i % 2 ? r : R; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return p; }
  function star(x, y, R, fill, sw) { return st(rp(starPts(x, y, R, R * .46, 5), R * .12), fill || '#ffc928', sw || 4); }
  function drop(x, y, s, fill) { return g('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', st('M0 -10Q9 3 0 8Q-9 3 0 -10Z', fill || '#7cc6ff', 3)); }
  function steam(x, y) { return ln('M' + x + ' ' + y + 'q-9 -9 0 -18q9 -9 0 -18', 4, '#8d8a80'); }

  /* ---------- 十六型怪獸的手持物 ---------- */
  var PROP = {
    clip: function () { return st(box(-13, -16, 26, 34, 3), W, 4) + st('M-6 -19h12v6h-12z', '#bdbab0', 3) + ln('M-7 -4h14M-7 3h14M-7 10h8', 3); },
    cup: function () { return ln('M-7 -11q-4 -5 0 -9M3 -11q-4 -5 0 -9', 3, '#8d8a80') + ln('M11 -2q9 0 8 7q-1 6-10 5', 4) + st('M-14 -6h25v7a12.5 12.5 0 0 1-25 0z', W, 4); },
    lantern: function () { return ln('M0 -9v-8', 4) + st('M-9 -9h18l4 24h-26z', '#ffe27a', 4) + fl('M0 0q6 6 0 12q-6 -6 0 -12', '#f0503a') + ln('M-12 -9h24', 5); },
    rook: function () { return st('M-12 -16h6v5h4v-5h4v5h4v-5h6v12l-5 4v10l6 4v4h-26v-4l6 -4v-10l-5 -4z', W, 4); },
    wrench: function () { return g('rotate(35)', st('M-5 -5a10 10 0 1 1 10 0v20a5 5 0 0 1-10 0z', '#bdbab0', 4) + st('M-3.5 -21v9h7v-9', W, 3)); },
    brush: function () { return g('rotate(25)', st('M-4 0h8l1 18a5 5 0 0 1-10 0z', '#b0703f', 4) + st('M-7 0q-2 -13 7 -20q3 9 7 20z', '#f0503a', 4)); },
    flower: function () { var s = ln('M0 8v14', 5, '#1e8549'), i; for (i = 0; i < 5; i++) { var a = i * 1.2566 - 1.57; s += ci(f(Math.cos(a) * 10), f(Math.sin(a) * 10 - 4), 7, '#ff8fb3', 3); } return s + ci(0, -4, 6, '#ffc928', 3); },
    flask: function () { return st('M-5 -18h10v10l11 20a4 4 0 0 1-4 6h-24a4 4 0 0 1-4-6l11-20z', W, 4) + fl('M-9 5h18l5 9a2 2 0 0 1-2 3h-24a2 2 0 0 1-2-3z', '#33b36b') + ln('M-8 -18h16', 4); },
    dice: function () { return g('rotate(-12)', st(box(-15, -15, 30, 30, 6), W, 4) + '<circle cx="-7" cy="-7" r="3" fill="' + INK + '"/><circle cx="7" cy="7" r="3" fill="' + INK + '"/><circle cx="0" cy="0" r="3" fill="#f0503a"/>'); },
    mic: function () { return g('rotate(20)', st('M-5 -2h10l-2 20h-6z', '#4a4858', 4) + ci(0, -11, 10, '#bdbab0', 4) + ln('M-7 -14h14M-9 -9h18', 2)); },
    popper: function () { return st('M-6 18l-10 -24l22 -4z', '#ffc928', 4) + ln('M-12 2l14 -3', 3) + ci(6, -16, 3.5, '#f0503a', 0) + ci(16, -8, 3, '#3a6df0', 0) + ci(-2, -20, 2.5, '#33b36b', 0) + ln('M12 -20l5 -5M18 0l6 2', 3, '#ff8fb3'); },
    bulb: function () { return ln('M-18 -12l-5 -3M18 -12l5 -3M0 -24v-6', 3) + st('M0 -18a12 12 0 0 1 7 22v5h-14v-5a12 12 0 0 1 7-22z', '#ffe27a', 4) + st('M-6 9h12v5a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z', '#bdbab0', 3); },
    gavel: function () { return g('rotate(-20)', st('M-3 -2h6l2 22h-10z', '#dd9c00', 4) + st(box(-16, -17, 32, 15, 4), '#b0703f', 4)); },
    cake: function () { return st('M-13 1h26l-4 17h-18z', '#ff8fb3', 4) + ln('M-5 3l1 13M5 3l-1 13', 2) + st(sm([[-15, 1], [-12, -9], [0, -16], [12, -9], [15, 1], [0, 4]]), W, 4) + ci(0, -18, 4.5, '#f0503a', 3); },
    flag: function () { return ln('M-10 -20v40', 5) + st('M-10 -19l25 4l-7 7l7 8h-25z', '#f0503a', 4); },
    trophy: function () { return ln('M-11 -13q-8 0 -7 6q1 5 8 5M11 -13q8 0 7 6q-1 5-8 5', 4) + st('M-11 -17h22v8a11 11 0 0 1-22 0z', '#ffc928', 4) + st('M-3 2h6v8h6v6h-18v-6h6z', '#ffc928', 4); }
  };
  var MB = {
    ISTJ: ['blue', 'clip'], ISFJ: ['mint', 'cup', 'h'], INFJ: ['violet', 'lantern'], INTJ: ['teal', 'rook', 'o', 'smirk'],
    ISTP: ['brown', 'wrench', 's', 'flat'], ISFP: ['pink', 'brush'], INFP: ['sky', 'flower', 'O'], INTP: ['green', 'flask', 'o', 'wave'],
    ESTP: ['orange', 'dice', 'o', 'teeth'], ESFP: ['yellow', 'mic'], ENFP: ['magenta', 'popper'], ENTP: ['lime', 'bulb', 'o', 'tongue'],
    ESTJ: ['red', 'gavel'], ESFJ: ['peach', 'cake', 'h'], ENFJ: ['aqua', 'flag'], ENTJ: ['dark', 'trophy', 'o', 'smirk']
  };
  /* 四個字母各管一件事：E/I 姿勢、N/S 頭頂、T/F 身形、J/P 整齊度 */
  function monster(o) {
    var E = o.E, N = o.N, T = o.T, J = o.J, c = o.c, k = (T ? 'T' : 'F') + (J ? 'J' : 'P');
    var sh = {
      TJ: { d: rp([[72, 86], [168, 86], [176, 196], [64, 196]], 18), top: [120, 86], ears: [[88, 90], [152, 90]], fy: 130 },
      TP: { d: rp([[100, 62], [172, 98], [184, 196], [58, 196], [66, 116]], 14), top: [106, 70], ears: [[80, 104], [150, 90]], fy: 138 },
      FJ: { d: 'M72 196Q60 196 61 184C64 112 86 78 120 78C154 78 176 112 179 184Q180 196 168 196Z', top: [120, 78], ears: [[80, 106], [160, 106]], fy: 132 },
      FP: { d: sm([[126, 64], [158, 88], [182, 136], [172, 186], [122, 200], [70, 190], [56, 140], [80, 98]]), top: [128, 66], ears: [[78, 106], [164, 100]], fy: 134 }
    }[k];
    var s = '', tp = sh.top, fy = sh.fy;
    if (N) {
      s += ln('M' + tp[0] + ' ' + (tp[1] + 4) + 'q2 -24 20 -30', 5) +
        (T ? st(rp([[tp[0] + 22, tp[1] - 42], [tp[0] + 33, tp[1] - 29], [tp[0] + 22, tp[1] - 16], [tp[0] + 11, tp[1] - 29]], 2), '#ffc928', 4) : ci(tp[0] + 22, tp[1] - 29, 9, '#ffc928', 4)) +
        sp(tp[0] - 34, tp[1] - 22, 9, W);
    } else {
      sh.ears.forEach(function (e, i) {
        var m = i ? 1 : -1;
        s += T ? st('M' + (e[0] - 13) + ' ' + (e[1] + 8) + 'L' + (e[0] + m * 5) + ' ' + (e[1] - 30) + 'L' + (e[0] + 13) + ' ' + (e[1] + 8) + 'Z', c[1])
          : ci(e[0] + m * 2, e[1] - 12, 15, c[0], 6) + ci(e[0] + m * 2, e[1] - 12, 6, '#ff8fb3', 0);
      });
    }
    var inner = J ? '' : '<circle cx="82" cy="170" r="7" fill="' + c[1] + '"/><circle cx="98" cy="184" r="5" fill="' + c[1] + '"/><circle cx="156" cy="112" r="6" fill="' + c[1] + '"/>';
    /* 手臂（後）＋身體 */
    var pr = o.prop && PROP[o.prop] ? PROP[o.prop]() : '';
    if (E) s += ln('M70 152Q44 142 40 112', 6) + ln('M172 152Q196 144 198 118', 6);
    s += legs(100, 140, 194);
    s += body(sh.d, c, inner);
    s += face(120, fy, o.eye || 'o', o.mouth || (E ? 'grin' : 'smile'), { s: E ? 1.12 : .96, cheek: !T, brow: T ? (E ? 5 : 3) : 0, gap: E ? 18 : 16 });
    if (J) s += g('translate(120 ' + (fy + 48) + ')', st('M-15 -8L0 0L-15 8ZM15 -8L0 0L15 8Z', o.tie || '#ffc928', 4) + ci(0, 0, 4, W, 3));
    if (E) s += hand(40, 108) + g('translate(200 90)', pr) + hand(198, 114);
    else s += arm('M68 160Q54 168 60 182', 60, 184) + ln('M174 158Q188 166 196 156', 6) + g('translate(204 132)', pr) + hand(197, 153);
    return s;
  }
  function mbti(code) {
    var m = MB[code];
    return monster({ E: code[0] === 'E', N: code[1] === 'N', T: code[2] === 'T', J: code[3] === 'J', c: C[m[0]], prop: m[1], eye: m[2], mouth: m[3], tie: code === 'ENTJ' ? '#f0503a' : (m[0] === 'yellow' ? '#f0503a' : '#ffc928') });
  }

  /* ---------- 其他角色，一隻一個函式 ---------- */
  var D = {};
  D['d-panic'] = function () {
    return st('M82 180C40 184 30 154 46 132C48 148 58 148 58 136C56 116 70 108 66 90C90 106 96 132 92 156Z', '#ffc928') +
      st('M78 170C58 170 52 156 60 144C66 152 72 148 70 136C82 146 84 158 78 170Z', '#f0503a', 4) +
      ln('M104 178Q88 190 70 186', 6) + foot(70, 196, -1) + ln('M142 180Q156 196 174 198', 6) + foot(176, 206, 1) +
      ln('M168 136Q188 130 198 112', 6) + ln('M96 110Q84 96 90 78', 6) +
      body(sm([[92, 88], [140, 78], [174, 108], [172, 160], [134, 186], [90, 178], [68, 136]]), C.orange) +
      face(136, 116, 'O', 'O', { gap: 17, brow: -6, my: 19 }) + hand(198, 110) + hand(90, 76) +
      drop(188, 78, 1.1) + drop(204, 146, .9) + drop(166, 66, .8);
  };
  D['d-tidy'] = function () {
    return st(box(18, 186, 50, 16, 3), '#3a6df0', 4) + st(box(22, 170, 42, 16, 3), '#ffc928', 4) + st(box(26, 154, 34, 16, 3), '#f0503a', 4) + ln('M28 194h14M32 178h10', 3, W) +
      legs(98, 136, 194) + ln('M162 148Q186 140 190 116', 6) +
      body(rp([[78, 98], [156, 98], [164, 196], [70, 196]], 20), C.mint) +
      st('M72 112Q116 58 162 112Q116 96 72 112Z', '#f0503a') + st('M156 104l18 -8l-4 18z', '#f0503a', 4) + '<circle cx="100" cy="92" r="3" fill="' + W + '"/><circle cx="120" cy="86" r="3" fill="' + W + '"/><circle cx="140" cy="92" r="3" fill="' + W + '"/>' +
      face(117, 138, 'h', 'smile', { cheek: 1 }) +
      ln('M190 116L204 82', 6, '#7f4b24') + st(sm([[204, 84], [186, 70], [194, 50], [212, 44], [228, 56], [226, 76]]), '#ffc928', 4) + ln('M200 60l6 8M212 56l2 10', 3) + hand(190, 116) +
      arm('M72 156Q60 166 66 180', 66, 182) + sp(44, 122, 12, W) + sp(196, 166, 9, W);
  };
  D['d-perfect'] = function () {
    return st(box(22, 118, 40, 50, 3), W, 4) + ln('M30 130h24M30 140h24M30 150h14', 3, '#8d8a80') + tx(42, 112, 'v37', 15, INK) +
      st(box(52, 180, 136, 32, 4), C.grey[1]) + st(box(88, 190, 64, 13, 2), '#ffc928', 3) +
      ln('M166 136L196 116', 12) + ln('M166 136L196 116', 6, C.grey[0]) +
      body(rp([[86, 66], [156, 66], [172, 122], [162, 180], [78, 180], [68, 122]], 8), C.grey) +
      ln('M148 68l-8 18l11 9l-6 15M86 150l10 8l-4 12', 3) +
      face(120, 116, 'O', 'flat', { gap: 18, brow: 0.01 }) +
      g('rotate(20 198 104)', st('M192 84h12v32l-6 10l-6 -10z', '#ffc928', 4) + fl('M192 84h12v7h-12z', '#ff8fb3') + ln('M192 91h12', 3)) + ci(196, 118, 8, C.grey[0], 4) +
      drop(60, 86, 1) + ln('M104 40l-6 -10M120 36v-12M136 40l6 -10', 4, '#8d8a80');
  };
  D['d-scroll'] = function () {
    var d = sm([[120, 44], [172, 62], [198, 112], [184, 168], [132, 198], [74, 186], [42, 134], [60, 76]]);
    return g('rotate(-18 120 122)', '<ellipse cx="120" cy="122" rx="106" ry="30" fill="none" stroke="' + INK + '" stroke-width="12"/><ellipse cx="120" cy="122" rx="106" ry="30" fill="none" stroke="#ff8a2b" stroke-width="6"/>') +
      body(d, ['#3c3358', '#241d3a'], ln('M120 122q30 -40 70 -20M120 122q-44 -16 -60 -56M120 122q-10 46 -58 50M120 122q42 22 40 66', 6, '#9a7cf0') + ln('M120 122q50 -10 70 30M120 122q-30 30 -70 0', 4, '#f25fc0')) +
      g('rotate(-18 120 122)', '<path d="M17 130A106 30 0 0 0 223 130" fill="none" stroke="' + INK + '" stroke-width="12"/><path d="M17 130A106 30 0 0 0 223 130" fill="none" stroke="#ff8a2b" stroke-width="6"/>') +
      eye(102, 88, '@', 1) + eye(140, 88, '@', 1) +
      st(box(100, 112, 40, 58, 7), '#bfe6ff') + fl(box(106, 120, 28, 8, 3), '#f0503a') + fl(box(106, 132, 28, 8, 3), '#ffc928') + fl(box(106, 144, 28, 8, 3), '#33b36b') +
      hand(98, 152, 8) + hand(142, 152, 8) +
      g('rotate(-20 34 52)', ci(34, 52, 15, W, 4) + ln('M34 43v9l6 4', 3)) + g('rotate(30 204 190)', st(box(192, 180, 26, 20, 3), '#ffc928', 4));
  };
  D['d-calm'] = function () {
    var i, r = '';
    for (i = 0; i < 8; i++) r += 'M' + f(46 + Math.cos(i * .785) * 25) + ' ' + f(50 + Math.sin(i * .785) * 25) + 'L' + f(46 + Math.cos(i * .785) * 33) + ' ' + f(50 + Math.sin(i * .785) * 33);
    return ln(r, 5) + ci(46, 50, 17, '#ffc928', 5) +
      st(box(20, 196, 200, 14, 7), '#f0503a') + ln('M50 196v14M90 196v14M130 196v14M170 196v14', 4, W) +
      ln('M84 184Q60 198 36 184', 6) + foot(36, 186, -1) + ln('M100 188Q84 172 56 170', 6) + foot(54, 172, -1) +
      ln('M92 132Q78 104 104 104', 6) +
      body(sm([[64, 156], [92, 122], [150, 112], [190, 132], [194, 170], [154, 192], [88, 194], [60, 180]]), C.green) +
      st('M112 130h30a4 4 0 0 1 4 4q0 16 -17 16q-17 0 -17 -16zM154 128h30a4 4 0 0 1 4 4q0 16 -17 16q-17 0 -17 -16z', INK, 4) + ln('M146 132h8M116 136l8 -3M158 134l8 -3', 3, W) +
      mouth(150, 164, 'smile') + hand(106, 104) +
      ln('M186 170Q204 172 210 156', 6) + ln('M214 108l8 -26', 4, '#f0503a') + st('M198 118h28l-5 36h-18z', '#bfe6ff', 4) + fl('M201 132h22l-3 20h-16z', '#ff8a2b') + hand(210, 158);
  };
  D['g-lurk'] = function () {
    return ci(52, 96, 7, W, 3) + ci(66, 74, 5, W, 3) + ci(44, 60, 9, W, 3) +
      ln('M170 150H186Q198 150 198 138V78', 16) + ln('M170 150H186Q198 150 198 138V78', 8, '#ff8a2b') + st(box(188, 62, 20, 18, 4), '#f0503a', 4) +
      body('M62 176C62 96 178 96 178 176Z', C.teal, fl('M62 132h116v8h-116z', '#ffc928')) +
      st(box(74, 120, 92, 40, 14), '#bfe6ff', 5) +
      face(120, 140, 'o', null, { gap: 20, s: .95 }) +
      st('M8 170Q26 154 44 170T80 170T116 170T152 170T188 170T232 170V226H8Z', C.sky[0]) + ln('M34 192q10 -8 20 0M96 200q10 -8 20 0M160 190q10 -8 20 0', 4, W);
  };
  D['g-sticker'] = function () {
    return ln('M70 150Q44 140 34 114', 6) + ln('M166 150Q192 142 200 118', 6) + legs(100, 138, 194) +
      body(rp([[72, 100], [162, 100], [170, 196], [64, 196]], 28), C.pink) +
      face(117, 132, 'h', 'O', { gap: 20, cheek: 1, my: 14 }) + hand(34, 112) + hand(200, 116) +
      heart(196, 62, 1.25) + g('rotate(-14 42 66)', star(42, 66, 20)) +
      st('M92 22h56a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8h-22l-8 12l-4 -12h-22a8 8 0 0 1-8-8v-26a8 8 0 0 1 8-8z', W, 4) + tx(120, 52, '哈哈', 21) +
      g('rotate(12 212 168)', ci(212, 168, 15, '#ffc928', 4) + ln('M206 164v3M218 164v3M205 172q7 6 14 0', 3)) + sp(26, 162, 10, '#7cc6ff');
  };
  D['g-boss'] = function () {
    return legs(98, 136, 194) + ln('M70 152Q52 150 46 164', 6) +
      body(rp([[76, 94], [158, 94], [166, 196], [68, 196]], 16), C.blue, fl('M60 164h120v12h-120z', W)) +
      st('M72 100Q72 60 116 60Q160 60 162 100Z', '#f0503a') + st('M150 92Q186 86 194 104L160 104Z', '#c4331d') + star(116, 80, 10, '#ffc928', 3) +
      face(114, 130, 'o', 'grin', { brow: 6, gap: 17, s: .95, my: 17 }) +
      g('translate(38 164) rotate(-10)', PROP.clip()) + hand(48, 166) +
      ln('M162 150Q174 156 184 146', 6) + st('M180 130L214 108V172L180 150Z', '#ffc928') + st(box(170, 130, 12, 20, 3), W, 4) + ln('M222 118l10 -7M225 140h11M222 162l10 7', 5) + hand(184, 152);
  };
  D['g-late'] = function () {
    var t = '', i;
    for (i = 0; i < 12; i++) t += 'M' + f(142 + Math.cos(i * .5236) * 38) + ' ' + f(128 + Math.sin(i * .5236) * 38) + 'L' + f(142 + Math.cos(i * .5236) * 44) + ' ' + f(128 + Math.sin(i * .5236) * 44);
    return ln('M54 152L42 118M72 150L80 114', 6) +
      body('M26 198C24 168 44 148 62 148C80 148 88 164 88 182H192C210 182 216 196 206 206H38C30 206 26 204 26 198Z', C.lime) +
      ci(142, 128, 56, '#b0703f', 6) + ci(142, 128, 45, W, 4) + ln(t, 3) + ln('M142 128V98M142 128L164 140', 5) + ci(142, 128, 5, '#f0503a', 3) +
      eye(42, 112, 's', .95) + eye(80, 108, 's', .95) + mouth(52, 186, 'smile', .8) +
      tx(206, 60, 'z', 24) + tx(222, 40, 'z', 17) +
      st('M14 36h54a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6h-30l-10 10v-10h-14a6 6 0 0 1-6-6v-22a6 6 0 0 1 6-6z', W, 4) + '<circle cx="26" cy="53" r="4" fill="' + INK + '"/><circle cx="41" cy="53" r="4" fill="' + INK + '"/><circle cx="56" cy="53" r="4" fill="' + INK + '"/>';
  };
  D['g-news'] = function () {
    return ln('M22 62q-12 22 0 44M10 50q-18 34 0 68M218 62q12 22 0 44M230 50q18 34 0 68', 4) +
      st('M78 120L34 64Q22 104 50 142Z', C.orange[0]) + fl('M70 116L42 82Q36 104 54 130Z', '#ff8fb3') +
      st('M162 120L206 64Q218 104 190 142Z', C.orange[0]) + fl('M170 116L198 82Q204 104 186 130Z', '#ff8fb3') +
      ln('M120 80V50', 5) + ci(120, 44, 8, '#f0503a', 4) + legs(100, 140, 194) +
      body('M72 196Q60 196 61 184C64 112 86 78 120 78C154 78 176 112 179 184Q180 196 168 196Z', C.orange) +
      face(120, 126, 'O', 'grin', { gap: 18, my: 18 }) +
      ln('M70 160Q58 176 74 184', 6) + st(box(66, 172, 44, 32, 3), W, 4) + ln('M72 180h32M72 188h32M72 196h20', 3) + fl('M72 176h14v7h-14z', '#f0503a') + hand(70, 186) +
      ln('M172 160Q188 170 180 184', 6) + g('translate(178 172) rotate(-30)', PROP.mic()) + hand(180, 186);
  };
  D['f-pudding'] = function () {
    return st(rp([[30, 184], [210, 184], [188, 206], [52, 206]], 8), W) +
      ln('M70 160Q54 160 50 172', 6) + ln('M170 160Q186 160 190 172', 6) +
      body(rp([[82, 92], [158, 92], [184, 186], [56, 186]], [18, 18, 12, 12]), C.yellow) +
      st('M78 108Q76 86 96 86H144Q164 86 162 108Q152 120 140 108Q130 126 118 110Q106 124 96 110Q88 118 78 108Z', '#8a4a1c') +
      st(sm([[98, 86], [96, 68], [112, 60], [120, 46], [130, 60], [144, 68], [142, 86]]), W, 5) + ci(120, 42, 9, '#f0503a', 4) + ln('M122 34q4 -10 12 -10', 3) +
      face(120, 144, 'd', 'cat', { cheek: 1, gap: 18, my: 14 }) + hand(50, 174) + hand(190, 174) + ln('M148 132l8 -4', 4, W);
  };
  D['f-hotpot'] = function () {
    return steam(74, 62) + steam(120, 50) + steam(168, 62) +
      st('M24 132h22v18h-22zM194 132h22v18h-22z', C.grey[0]) + legs(92, 148, 194, 206) +
      st(sm([[60, 108], [64, 84], [84, 78], [100, 90], [98, 110]]), '#b0703f', 5) + st(rp([[104, 70], [140, 66], [144, 104], [108, 108]], 5), W, 5) + ln('M112 80l22 -2M114 92l22 -2', 3, '#d9d5c8') +
      st(sm([[150, 108], [148, 86], [166, 76], [184, 88], [182, 110]]), '#ff8fb3', 5) + ln('M166 94a5 5 0 1 1 6 -6', 3) +
      st('M70 60Q86 48 98 62Q88 60 82 70Z', '#f0503a', 4) +
      body(rp([[40, 116], [200, 116], [186, 198], [54, 198]], [4, 4, 30, 30]), C.red) +
      st(box(30, 104, 180, 20, 9), C.grey[0]) + fl('M44 110h60v5h-60z', W, 'opacity=".7"') +
      face(120, 152, 'o', 'grin', { brow: 7, gap: 20, my: 17 }) + fl('M112 172l5 9l5 -9z', W);
  };
  D['f-rice'] = function () {
    return st('M62 122C62 60 178 60 178 122Z', W) + ln('M84 92q5 -6 10 0M146 92q5 -6 10 0M110 74q5 -6 10 0M132 84q5 -6 10 0M92 108q5 -6 10 0M150 110q5 -6 10 0', 3, '#bdbab0') +
      eye(104, 100, 'u', 1) + eye(136, 100, 'u', 1) + mouth(120, 114, 'o', .8) +
      st(box(92, 190, 56, 16, 5), C.blue[1]) +
      body('M44 118H196Q194 176 152 194H88Q46 176 44 118Z', C.blue, fl('M30 136h180v10h-180z', W)) +
      g('rotate(-8 150 164)', st(box(124, 152, 52, 26, 3), W, 4) + tx(150, 172, '昨天', 17)) +
      tx(196, 62, 'Z', 26) + tx(214, 40, 'z', 18) + ln('M40 96q-8 -8 0 -16M30 110q-10 -4 -12 -14', 4, '#8d8a80');
  };
  D['f-lemon'] = function () {
    return st('M124 72Q130 44 160 40Q160 66 132 76Z', '#33b36b') + ln('M122 76q-2 -12 -8 -18', 5) +
      legs(102, 138, 180, 208) + ln('M64 130Q40 140 56 160', 6) + ln('M176 130Q200 140 184 160', 6) +
      body('M42 130Q48 116 64 106C86 68 154 68 176 106Q192 116 198 130Q192 144 176 154C154 192 86 192 64 154Q48 144 42 130Z', C.yellow) +
      eye(98, 122, '>') + eye(142, 122, '<') + mouth(120, 148, 'sour') + ln('M82 104l14 6M158 104l-14 6', 5) +
      hand(56, 162) + hand(184, 162) + drop(206, 86, 1.1, '#ffe27a') + drop(34, 92, .9, '#ffe27a') + drop(214, 176, .8, '#ffe27a') + ln('M150 92q10 2 14 10', 4, W);
  };
  D['f-ice'] = function () {
    return st('M58 98L84 70H196L170 98Z', '#eaf7ff') + st('M170 98L196 70V172L170 198Z', '#8fcdf5') +
      st(box(58, 96, 112, 102, 10), '#c5e8ff') +
      fl(sm([[114, 116], [142, 126], [152, 158], [134, 184], [98, 186], [76, 164], [84, 132]]), '#2b3a55', 'opacity=".88"') +
      '<ellipse cx="102" cy="150" rx="8" ry="10" fill="#ffe27a"/><ellipse cx="128" cy="150" rx="8" ry="10" fill="#ffe27a"/><g class="pp"><ellipse cx="102" cy="151" rx="2.5" ry="6" fill="' + INK + '"/><ellipse cx="128" cy="151" rx="2.5" ry="6" fill="' + INK + '"/></g>' +
      ln('M72 112l16 -4M72 124l8 -2M150 182l10 -3', 4, W) +
      st('M70 98v12l6 -6l6 10l6 -8l6 6v-14zM130 98v10l7 -6l6 12l6 -8l5 4v-12z', '#eaf7ff', 4) +
      ln('M30 60l22 22', 4) + g('rotate(-20 28 50)', st(box(6, 34, 48, 28, 4), '#ffc928', 4) + tx(30, 55, '2019', 15)) +
      tx(206, 48, '?', 34) + sp(210, 196, 10, W) + sp(34, 150, 8, W);
  };
  D['z-lead'] = function () {
    return st('M80 112L36 196L104 182Z', C.blue[1]) + legs(100, 138, 194) +
      ln('M38 44V204', 6) + st('M38 46L86 58L38 82Z', '#f0503a') +
      body(rp([[80, 94], [158, 94], [168, 196], [70, 196]], 18), C.orange, fl('M60 160h120v10h-120z', '#7f4b24')) +
      st('M76 100L84 64H154L162 100Z', '#1e8549') + st(box(68, 92, 104, 14, 6), '#33b36b') + star(119, 80, 10, '#ffc928', 3) +
      face(118, 134, 'o', 'smirk', { brow: 6, gap: 17, my: 19 }) + st(box(110, 156, 18, 18, 3), '#ffc928', 4) +
      arm('M74 150Q54 146 44 152', 42, 152) + ln('M164 148Q190 140 206 116', 6) + hand(208, 112) + ln('M218 96l8 -8M222 110h12M210 90l2 -12', 4);
  };
  D['z-cook'] = function () {
    return legs(100, 140, 194) + ln('M64 160Q46 156 40 140', 6) +
      st(sm([[86, 88], [72, 62], [92, 38], [120, 46], [148, 38], [168, 62], [154, 88], [120, 94]]), W) + ln('M104 62v18M136 62v18', 3, '#bdbab0') +
      body('M72 196Q60 196 61 184C64 124 86 92 120 92C154 92 176 124 179 184Q180 196 168 196Z', C.peach) +
      st(box(84, 82, 72, 16, 4), W) + st('M92 164H148V200H92Z', W, 5) + st(box(108, 174, 24, 14, 3), '#f0503a', 3) +
      face(120, 128, 'h', 'tongue', { cheek: 1, gap: 18, my: 16 }) +
      ln('M40 140V96', 6, '#7f4b24') + st('M30 70h20v30h-20z', C.grey[0], 4) + ln('M36 76v18M44 76v18', 3) + hand(40, 140) +
      ln('M176 160Q190 166 194 152', 6) + ln('M186 150h18', 8) + st('M196 140h40q0 16 -20 16q-20 0 -20 -16z', '#4a4858', 5) +
      st(sm([[200, 100], [214, 90], [230, 98], [232, 112], [216, 120], [202, 114]]), W, 4) + ci(216, 105, 6, '#ffc928', 3) + ln('M198 128q2 -6 -2 -10M226 130q4 -4 2 -10', 3, '#8d8a80') + hand(190, 152);
  };
  D['z-run'] = function () {
    return ln('M14 100h44M6 128h40M18 156h36', 5) + st(sm([[30, 206], [22, 190], [40, 180], [56, 190], [70, 184], [80, 200], [66, 210]]), '#d9d5c8', 4) +
      ci(128, 192, 20, W, 5) + ln('M128 178a14 14 0 0 1 14 14M128 206a14 14 0 0 1-14-14', 4) + foot(148, 208, 1) + foot(104, 186, -1) +
      ln('M92 130Q70 126 62 144', 6) +
      body(sm([[150, 62], [192, 96], [186, 150], [140, 180], [90, 166], [74, 122], [104, 78]]), C.teal) +
      st(rp([[84, 104], [112, 92], [124, 142], [92, 156]], 8), '#f0503a', 5) + ln('M96 116l14 -5', 3, W) +
      face(152, 112, 'O', 'teeth', { gap: 17, brow: -5, my: 19 }) + hand(62, 146) +
      arm('M176 140Q196 146 208 132', 210, 130) + drop(204, 64, 1) + drop(218, 92, .8);
  };
  D['z-hug'] = function () {
    return heart(48, 58, 1.2) + heart(196, 46, .9, '#ff8fb3') + heart(210, 96, .6) + legs(88, 152, 196) +
      body('M62 198Q48 198 49 184C52 92 80 52 120 52C160 52 188 92 191 184Q192 198 178 198Z', C.pink) +
      face(120, 96, 'h', 'smile', { cheek: 1, gap: 20, my: 18 }) +
      body(rp([[94, 136], [146, 136], [150, 200], [90, 200]], 14), C.green, fl('M84 150h40v9h-40z', W)) +
      eye(108, 162, 'x') + eye(132, 162, 'o', .8) + ln('M108 182h24M112 178v8M120 178v8M128 178v8', 3) +
      ln('M54 150Q50 196 96 186', 7) + hand(98, 186, 8) + ln('M186 150Q190 196 144 186', 7) + hand(142, 186, 8);
  };
  D['z-tech'] = function () {
    var gr = starPts(40, 152, 22, 16, 8).map(function (p) { return p; });
    return legs(100, 140, 194) + ln('M68 150Q52 146 46 152', 6) + ln('M172 150Q196 140 198 116', 6) +
      ln('M92 86l-8 -22M148 86l8 -22', 5) + ci(84, 60, 6, '#f0503a', 4) + ci(156, 60, 6, '#33b36b', 4) +
      body(rp([[74, 86], [166, 86], [174, 196], [66, 196]], 14), ['#9bbcd6', '#6d8ea8']) +
      st(box(64, 108, 112, 18, 4), '#4a4858', 5) + ci(100, 118, 20, '#bfe6ff', 6) + ci(140, 118, 20, '#bfe6ff', 6) +
      '<g class="pp"><circle cx="100" cy="119" r="6" fill="' + INK + '"/><circle cx="140" cy="119" r="6" fill="' + INK + '"/></g>' + ln('M90 108l6 -4M130 108l6 -4', 4, W) +
      mouth(120, 150, 'smirk') + st(box(64, 166, 112, 16, 3), '#b0703f', 5) + st(box(80, 170, 18, 22, 3), '#dd9c00', 4) + st(box(142, 170, 18, 22, 3), '#dd9c00', 4) + st(box(112, 168, 16, 12, 2), '#ffc928', 3) +
      st(rp(gr, 3), C.grey[0], 5) + ci(40, 152, 7, W, 4) + g('translate(200 90)', PROP.wrench()) + hand(198, 114);
  };
  D.forest = function () {
    return st('M98 150L90 206H150L142 150Z', C.brown[0]) + ln('M90 206q-14 -2 -20 6M150 206q14 -2 20 6', 6) + st('M110 206v-20a10 10 0 0 1 20 0v20z', '#7f4b24', 4) + '<circle cx="125" cy="194" r="2.5" fill="#ffc928"/>' +
      ln('M70 132Q46 136 38 118', 6) + ln('M170 132Q194 136 202 118', 6) +
      body(sm([[56, 122], [50, 84], [82, 54], [120, 40], [158, 54], [190, 84], [184, 122], [154, 150], [120, 156], [86, 150]]), C.green,
        '<circle cx="72" cy="78" r="16" fill="#58c986"/><circle cx="160" cy="70" r="12" fill="#58c986"/>') +
      face(120, 100, 'o', 'smile', { cheek: 1, gap: 18 }) + ci(74, 130, 8, '#f0503a', 4) + ci(166, 126, 8, '#f0503a', 4) + ci(140, 60, 7, '#f0503a', 4) +
      hand(38, 116) + hand(202, 116) +
      st('M178 192Q178 172 196 172Q214 172 214 192Z', '#f0503a', 5) + st(box(190, 192, 12, 16, 3), W, 4) + '<circle cx="190" cy="183" r="3" fill="' + W + '"/><circle cx="202" cy="181" r="3" fill="' + W + '"/>' +
      ln('M22 208q6 -12 10 0q4 -14 10 0', 4, '#1e8549');
  };
  D.ink = function () {
    var h = [[120, 54], [142, 44], [170, 62], [160, 96], [192, 108], [206, 150], [174, 158], [182, 194], [142, 184], [120, 202]], p = h.slice(), i;
    for (i = h.length - 2; i > 0; i--) p.push([240 - h[i][0], h[i][1]]);
    return '<path d="' + sm(p) + '" fill="#6b6880" transform="translate(120 122) scale(1.09) translate(-120 -122)" opacity=".45"/>' +
      fl(sm(p), INK) + ci(30, 80, 9, INK, 0) + ci(210, 80, 9, INK, 0) + ci(44, 196, 6, INK, 0) + ci(196, 196, 6, INK, 0) + ci(22, 132, 5, INK, 0) + ci(218, 132, 5, INK, 0) +
      face(120, 106, 'o', null, { gap: 20, s: 1.15 }) + ln('M106 142Q120 156 134 142', 5, W) + ln('M88 170q8 6 16 0M136 170q8 6 16 0', 4, '#6b6880');
  };
  D.barnum = function () {
    return legs(100, 140, 194) + ln('M70 150Q50 160 52 180', 6) + ln('M170 150Q194 140 200 112', 6) +
      body('M72 196Q60 196 61 184C64 122 86 90 120 90C154 90 176 122 179 184Q180 196 168 196Z', C.red, fl('M106 150L120 200L134 150Z', W)) +
      ln('M106 152L96 196M134 152L144 196', 4) + '<circle cx="120" cy="184" r="4" fill="#ffc928" stroke="' + INK + '" stroke-width="2"/>' +
      st(rp([[92, 30], [148, 30], [146, 86], [94, 86]], 5), '#2c2a38') + fl('M94 68h52v12h-52z', '#ffc928') + st(box(68, 82, 104, 14, 7), '#2c2a38') +
      face(120, 120, 'o', null, { e2: 'h', gap: 18, brow: 0.01 }) +
      st('M120 138Q104 128 90 142Q84 148 76 140Q82 162 104 154Q114 150 120 144Q126 150 136 154Q158 162 164 140Q156 148 150 142Q136 128 120 138Z', INK, 3) + ln('M112 158q8 6 16 0', 4) +
      g('translate(120 172)', st('M-15 -8L0 0L-15 8ZM15 -8L0 0L15 8Z', '#ffc928', 4) + ci(0, 0, 4, W, 3)) +
      ln('M52 180V212', 6, '#7f4b24') + ci(52, 178, 8, '#ffc928', 4) + hand(200, 110) + star(210, 76, 18) + sp(186, 48, 9, W) + sp(34, 96, 10, W);
  };
  D.bigfive = function () {
    var p = starPts(120, 118, 92, 44, 5), cols = ['#f0503a', '#3a6df0', '#33b36b', '#ff8fb3', '#ff8a2b'], inner = '', i;
    for (i = 0; i < 5; i++) { var a = p[(i * 2 + 9) % 10], b = p[i * 2], c = p[(i * 2 + 1) % 10]; inner += fl('M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + 'L' + f(c[0]) + ' ' + f(c[1]) + 'Z', cols[i]); }
    return legs(102, 138, 176, 210) + body(rp(p, 10), C.yellow, inner + ci(120, 118, 40, '#ffc928', 0)) + face(120, 114, 'o', 'grin', { gap: 15, my: 16, s: .95 });
  };
  D.rses = function () {
    return st(rp([[106, 160], [134, 160], [138, 216], [102, 216]], 9), C.yellow[1]) + ln('M112 178h16M112 190h16', 3) +
      ci(120, 100, 68, C.yellow[0], 6) + ci(120, 100, 53, '#dff3ff', 5) + ln('M84 84q6 -18 24 -24', 6, W) +
      face(122, 100, 'h', 'smile', { cheek: 1, gap: 17, my: 18 }) + heart(120, 34, .8, '#ff8fb3') + sp(200, 60, 11, W) + sp(38, 150, 9, W);
  };
  D.pss = function () {
    return st(sm([[190, 76], [198, 58], [216, 60], [220, 78], [206, 88]]), W, 4) + st(sm([[196, 46], [192, 28], [210, 20], [224, 32], [216, 48]]), W, 4) +
      ln('M84 106Q120 44 156 106', 13) + ln('M84 106Q120 44 156 106', 6, '#b0703f') +
      st('M172 142Q202 138 208 106L194 100Q190 122 168 122Z', C.teal[1]) +
      body('M58 196C36 124 78 96 120 96C162 96 204 124 182 196Z', C.teal) +
      st(box(92, 86, 56, 16, 7), C.teal[1]) + ci(120, 80, 8, '#ffc928', 4) + st(box(50, 194, 140, 12, 6), '#4a4858', 5) +
      face(116, 146, 'u', 'o', { cheek: 1, gap: 18, my: 18 });
  };
  D.who5 = function () {
    function leaf(x, y, r) { return g('translate(' + x + ' ' + y + ') rotate(' + r + ')', st('M0 0Q10 -22 34 -18Q28 6 0 0Z', '#33b36b', 5) + ln('M4 -2l18 -9', 3)); }
    return ci(196, 46, 18, '#ffc928', 5) + ln('M196 16v-10M222 30l8 -6M228 54h8M170 30l-8 -6', 5) +
      ln('M120 138V62', 7, '#1e8549') + leaf(120, 124, 0) + leaf(120, 108, 190) + leaf(120, 90, -6) + leaf(120, 76, 196) + leaf(120, 62, -70) +
      body('M76 152H164L154 206H86Z', C.orange) + st(box(66, 136, 108, 20, 6), C.orange[0]) +
      face(120, 174, 'h', 'smile', { cheek: 1, gap: 15, my: 14, s: .9 }) + sp(40, 96, 10, W);
  };
  D.riasec = function () {
    var p = starPts(120, 116, 84, 84, 3, -90), hex = [], i, cols = ['#f0503a', '#ff8a2b', '#ffc928', '#33b36b', '#3a6df0', '#9a7cf0'], L = 'RIASEC', inner = '', t = '';
    for (i = 0; i < 6; i++) hex.push([120 + Math.cos((i * 60 - 90) * Math.PI / 180) * 86, 116 + Math.sin((i * 60 - 90) * Math.PI / 180) * 86]);
    for (i = 0; i < 6; i++) {
      var a = hex[i], b = hex[(i + 1) % 6], m = (i * 60 - 60) * Math.PI / 180;
      inner += fl('M120 116L' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + 'Z', cols[i]) + ln('M120 116L' + f(a[0]) + ' ' + f(a[1]), 4);
      t += tx(f(120 + Math.cos(m) * 57), f(116 + Math.sin(m) * 57 + 7), L[i], 20, i === 2 ? INK : W);
    }
    return legs(100, 140, 188, 210) + body(rp(hex, 10), C.yellow, inner) + t + ci(120, 116, 36, W, 5) + face(120, 110, 'o', 'smile', { gap: 13, s: .85, my: 18 });
  };
  D.attach = function () {
    return ln('M108 60l-8 -12M132 60l8 -12M120 54v-14', 4) +
      body('M56 60V136A64 64 0 0 0 184 136V60H142V136A22 22 0 0 1 98 136V60Z', C.red, fl('M40 40h70v44h-70zM130 40h70v44h-70z', '#d9d5c8')) + ln('M56 84H98M142 84H184', 6) +
      face(120, 176, 'o', 'smile', { gap: 15, s: .85, my: 15 }) +
      g('translate(0 0)', st(sm([[120, 86], [136, 96], [134, 118], [120, 126], [106, 118], [104, 96]]), '#ffc928', 5) + eye(114, 104, 'h', .55) + eye(126, 104, 'h', .55)) +
      heart(36, 84, .8) + heart(206, 100, .7, '#ff8fb3') + ln('M24 150q-8 14 0 28M216 150q8 14 0 28', 4);
  };
  D.reaction = function () {
    return ln('M30 70h30M20 96h34M186 150h34M196 176h26', 5) +
      ci(52, 172, 26, W, 6) + st(box(46, 136, 12, 12, 2), '#f0503a', 4) + ln('M52 172V154M52 172l12 6', 4) +
      body(rp([[140, 22], [66, 128], [108, 128], [84, 216], [182, 102], [136, 102], [168, 22]], 8), C.yellow) +
      eye(110, 92, 'o', .78) + eye(132, 92, 'o', .78) + ln('M100 76l14 5M142 76l-14 5', 5) + mouth(121, 108, 'grin', .7) + sp(196, 60, 12, W);
  };
  D.stroop = function () {
    return legs(100, 140, 194) + ln('M70 130Q46 120 58 94', 6) + ln('M170 140Q192 150 188 170', 6) +
      body(rp([[66, 70], [174, 70], [174, 196], [66, 196]], 24), C.white,
        fl('M60 60h46v26q0 10 -8 10t-8 -10v-6q0 -8 -8 -8t-8 8v22q0 8 -7 8t-7 -8z', '#f0503a') + fl('M134 60h46v40q0 8 -7 8t-7 -8v-18q0 -8 -8 -8t-8 8v4q0 8 -8 8t-8 -8z', '#ffc928')) +
      face(120, 112, '@', 'wave', { gap: 19, my: 22, s: .9 }) + tx(120, 186, '紅', 50, '#3a6df0') +
      hand(58, 92) + hand(188, 172) + tx(206, 62, '?', 34) + tx(30, 58, '?', 24);
  };
  D.gonogo = function () {
    return st(box(110, 184, 20, 30, 3), C.grey[1]) + st(box(84, 206, 72, 10, 5), '#4a4858', 5) +
      ln('M84 100Q60 96 46 76', 6) + ln('M156 140Q182 144 198 128', 6) +
      body(box(80, 28, 80, 160, 22), C.dark) +
      ci(120, 72, 29, '#f0503a', 5) + ci(120, 142, 29, '#33d17a', 5) + ln('M96 48q8 -12 24 -14', 4, '#8d8a80') +
      eye(110, 68, '-') + eye(130, 68, '-') + ln('M112 84h16', 5) +
      eye(109, 138, 'h', .8) + eye(131, 138, 'h', .8) + mouth(120, 149, 'smile', .8) +
      st(rp([[30, 50], [58, 50], [58, 84], [30, 84]], 8), W, 5) + ln('M37 50v-8M44 50v-12M51 50v-8', 6) +
      hand(200, 126, 9) + ln('M210 118l14 -8l-3 12', 5);
  };
  D.digit = function () {
    var seg = [[30, 184, '5', 'pink'], [62, 170, '1', 'yellow'], [94, 182, '4', 'sky'], [126, 168, '1', 'lime']], s = '', i;
    for (i = 0; i < seg.length; i++) {
      var q = seg[i];
      s += ln('M' + (q[0] - 6) + ' ' + (q[1] + 18) + 'v10M' + (q[0] + 8) + ' ' + (q[1] + 18) + 'v10', 5) +
        body(circ(q[0], q[1], 21), C[q[3]]) + tx(q[0], q[1] + 8, q[2], 23);
    }
    return s + ln('M158 108Q150 80 164 66M188 104Q194 78 212 72', 5) + ci(166, 62, 7, '#f0503a', 4) + ci(214, 68, 7, '#f0503a', 4) +
      ln('M160 176v20M190 176v20', 6) + foot(160, 198, -1) + foot(190, 198, 1) +
      body(sm([[174, 98], [206, 110], [218, 142], [204, 174], [172, 182], [142, 168], [134, 136], [146, 108]]), C.green) +
      face(178, 132, 'o', 'grin', { gap: 16, cheek: 1, my: 17 }) + tx(206, 40, '3', 26) + sp(40, 120, 10, W);
  };
  D.iat = function () {
    return legs(102, 138, 196) + ln('M74 160Q56 150 60 130', 6) + ln('M166 160Q184 150 180 126', 6) +
      ln('M46 92L28 138M46 92L64 138M196 62L178 108M196 62L214 108', 4) +
      st('M18 138H74Q70 158 46 158Q22 158 18 138Z', '#ffc928', 5) + heart(46, 128, .8) +
      st('M168 108H224Q220 128 196 128Q172 128 168 108Z', '#ffc928', 5) + g('rotate(10 196 96)', st(box(186, 86, 20, 20, 3), '#3a6df0', 4)) +
      ln('M40 94L200 60', 13) + ln('M40 94L200 60', 6, '#bdbab0') + ci(120, 78, 9, '#f0503a', 4) +
      body('M84 198Q72 198 73 186C76 130 92 104 120 104C148 104 164 130 167 186Q168 198 156 198Z', C.violet) +
      face(120, 146, 'o', 'wave', { gap: 15, my: 20, s: .95 }) + hand(60, 128) + hand(180, 124) + drop(170, 150, .8);
  };
  D.rotate = function () {
    var cubes = [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 0, 1], [0, 0, 2], [1, 0, 2], [2, 0, 2]], s = '', i;
    for (i = 0; i < cubes.length; i++) {
      var q = cubes[i], x = 112 + q[0] * 26 - q[1] * 26, y = 126 + q[0] * 15 + q[1] * 15 - q[2] * 30;
      s += st('M' + x + ' ' + (y + 30) + 'L' + (x - 26) + ' ' + (y + 15) + 'V' + (y + 45) + 'L' + x + ' ' + (y + 60) + 'Z', '#19a7a8', 5) +
        st('M' + x + ' ' + (y + 30) + 'L' + (x + 26) + ' ' + (y + 15) + 'V' + (y + 45) + 'L' + x + ' ' + (y + 60) + 'Z', '#0e7d7e', 5) +
        st('M' + x + ' ' + y + 'L' + (x + 26) + ' ' + (y + 15) + 'L' + x + ' ' + (y + 30) + 'L' + (x - 26) + ' ' + (y + 15) + 'Z', '#8fe0c0', 5);
    }
    return s + eye(99, 133, 'o', .8) + eye(125, 133, 'o', .8) + ln('M106 152l6 4l6 -4', 4) +
      ln('M26 92A64 64 0 0 1 78 34', 6) + st('M70 22L92 30L74 46Z', INK, 3) + ln('M214 150A64 64 0 0 1 172 204', 6) + st('M180 216L158 208L176 192Z', INK, 3) + tx(206, 50, '?', 30);
  };
  D.bias = function () {
    return legs(100, 140, 188, 210) + ln('M62 140Q38 136 34 112', 6) + ln('M178 140Q202 136 206 112', 6) +
      body(sm([[66, 132], [56, 96], [82, 62], [120, 52], [158, 62], [184, 96], [174, 132], [180, 162], [152, 188], [120, 192], [88, 188], [60, 162]]), C.pink) +
      ln('M120 56V86M92 70q10 10 2 22M148 70q-10 10 -2 22M76 164q14 -4 18 10M164 164q-14 -4 -18 10', 4, C.pink[1]) +
      eye(98, 120, 'o', 1) + eye(142, 120, 'o', 1) +
      st(box(72, 100, 46, 40, 10), '#f0503a', 6, 'fill-opacity=".5"') + st(box(122, 100, 46, 40, 10), '#3a6df0', 6, 'fill-opacity=".5"') + ln('M72 112L58 104M168 112L182 104', 5) +
      mouth(120, 160, 'smirk') + hand(34, 110) + hand(206, 110) + tx(34, 70, '!', 30) + tx(206, 70, '?', 30);
  };

  /* ---------- 12-23 增補：小動物／心情天氣／室友生態／分組報告／三件單品 ---------- */
  function mir(s) { return g('translate(240 0) scale(-1 1)', s); }
  function dbl(d, w, col) { return ln(d, w + 9) + ln(d, w, col); }
  function oval(x, y, rx, ry, fill, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + '/>'; }
  function dot(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || INK) + '"/>'; }
  var CLOUD = 'M66 156a30 30 0 0 1 -6 -59a38 38 0 0 1 62 -27a34 34 0 0 1 58 22a32 32 0 0 1 -4 64Z';
  var CREAM = '#ffe9c2';

  /* 我是哪種小動物 */
  D['c-dog'] = function () {
    var ear = st('M82 58Q44 54 36 102Q34 138 58 140Q76 122 80 90Z', C.orange[0]);
    return st('M156 188Q200 186 206 138Q188 152 168 160Z', C.yellow[0]) + ln('M216 124q10 8 6 20M224 150q6 6 2 14', 4) +
      body('M82 208Q74 146 120 142Q166 146 158 208Z', C.yellow, oval(120, 198, 24, 36, W)) +
      ci(100, 204, 11, W, 5) + ci(140, 204, 11, W, 5) +
      body(sm([[120, 42], [160, 54], [178, 96], [164, 136], [120, 148], [76, 136], [62, 96], [80, 54]]), C.yellow) +
      ear + mir(ear) +
      st(box(92, 141, 56, 13, 6), '#f0503a', 5) + ci(120, 158, 7, '#ffc928', 4) +
      oval(120, 116, 27, 21, W, 5) +
      face(120, 84, 'o', null, { gap: 20, cheek: 1 }) + ln('M92 62q8 -6 16 -2M148 62q-8 -6 -16 -2', 5) +
      oval(120, 104, 10, 7, INK) + ln('M120 110v6', 4) + mouth(120, 116, 'tongue') +
      heart(200, 62, 1) + sp(34, 176, 10, W);
  };
  D['c-cat'] = function () {
    var tail = 'M170 182Q218 186 212 142Q208 116 188 126';
    var ear = st('M60 104L54 44L96 76Z', C.grey[0]) + fl('M66 84L63 60L82 74Z', '#ff8fb3');
    return st(box(22, 192, 196, 20, 10), '#f0503a') + ln('M58 196v12M182 196v12', 4, '#ffc928') +
      ln(tail, 20) + ln(tail, 11, C.grey[0]) +
      body(sm([[84, 140], [140, 128], [180, 146], [194, 178], [176, 198], [80, 198], [58, 180]]), C.grey, ln('M150 124q7 16 0 32M170 130q7 14 2 28', 6, C.grey[1])) +
      ear + g('translate(200 0) scale(-1 1)', ear) +
      body(sm([[100, 68], [134, 80], [148, 112], [134, 146], [100, 154], [66, 146], [52, 112], [66, 80]]), C.grey, ln('M100 60v24M86 64l3 16M114 64l-3 16', 6, C.grey[1])) +
      face(100, 108, 'u', 'cat', { gap: 19, cheek: 1, my: 21 }) + fl('M94 119h12l-6 7z', '#ff8fb3') +
      ln('M56 120H32M58 130L36 138M144 120H168M142 130L164 138', 3) +
      ci(82, 196, 10, W, 5) + ci(112, 196, 10, W, 5) +
      ln('M190 62q8 -10 16 0t16 0', 4, '#8d8a80') + sp(196, 92, 8, W);
  };
  D['c-owl'] = function () {
    var tuft = st('M78 84L62 34L104 58Z', C.violet[1]), wing = st('M64 124Q38 158 66 190Q78 160 72 128Z', C.violet[1]);
    return dbl('M22 202H218', 7, '#b0703f') + g('translate(196 198) rotate(-30)', st('M0 0Q10 -22 34 -18Q28 6 0 0Z', '#33b36b', 5)) +
      g('rotate(-7 120 200)', tuft + mir(tuft) + wing + mir(wing) +
        body('M120 50C166 50 184 98 180 148C178 184 152 198 120 198C88 198 62 184 60 148C56 98 74 50 120 50Z', C.violet,
          oval(120, 178, 36, 38, CREAM) + ln('M104 160l6 6l6 -6M124 160l6 6l6 -6M114 176l6 6l6 -6', 4, C.peach[1])) +
        ci(96, 104, 27, '#ffe27a', 5) + ci(144, 104, 27, '#ffe27a', 5) + eye(96, 104, 'O', 1.15) + eye(144, 104, 'O', 1.15) +
        st('M110 122H130L120 140Z', '#ff8a2b', 4) +
        st('M97 194q0 13 8 13q8 0 8 -13M127 194q0 13 8 13q8 0 8 -13', '#ff8a2b', 4)) +
      tx(204, 66, '?', 38) + sp(214, 110, 8, W);
  };
  D['c-otter'] = function () {
    return st('M164 176Q206 172 216 136Q230 156 218 180Q202 206 164 202Z', C.brown[1]) +
      ci(84, 56, 11, C.brown[0], 6) + ci(156, 56, 11, C.brown[0], 6) +
      body('M120 40C162 40 172 78 164 106C184 132 180 180 176 224H64C60 180 56 132 76 106C68 78 78 40 120 40Z', C.brown, oval(120, 178, 38, 52, CREAM) + oval(120, 98, 34, 24, CREAM)) +
      face(120, 72, 'd', null, { gap: 22, e2: '<', cheek: 1 }) +
      oval(120, 89, 11, 8, INK) + ln('M120 96v5', 4) + mouth(120, 101, 'tongue') +
      dot(100, 99, 2) + dot(104, 106, 2) + dot(140, 99, 2) + dot(136, 106, 2) +
      ln('M88 96H64M90 105L68 114M152 96H176M150 105L172 114', 3) +
      ln('M78 130Q74 156 98 158', 6) + ln('M162 130Q166 156 142 158', 6) +
      st('M92 156Q120 122 148 156Q120 172 92 156Z', W, 5) + ln('M120 140v24M107 146l5 16M133 146l-5 16', 3) + hand(96, 158) + hand(144, 158) +
      g('rotate(14 152 34)', star(152, 34, 17, '#ff8fb3')) +
      st('M8 200Q26 186 44 200T80 200T116 200T152 200T188 200T232 200V228H8Z', C.sky[0]) + ln('M34 214q10 -8 20 0M110 216q10 -8 20 0M176 212q10 -8 20 0', 4, W);
  };
  D['c-turtle'] = function () {
    var neck = 'M156 172Q184 164 188 134';
    function leg(x, h, c) { return st(box(x, 176, 26, h, 10), c); }
    return st('M48 174L20 188L50 196Z', C.green[0]) + leg(58, 30, C.green[1]) + leg(132, 30, C.green[1]) +
      ln(neck, 34) + ln(neck, 24, C.green[0]) + leg(82, 36, C.green[0]) + leg(152, 36, C.green[0]) +
      ln('M108 92V68', 5, '#1e8549') + g('translate(108 70) rotate(-20)', st('M0 0Q8 -18 28 -14Q22 6 0 0Z', '#33b36b', 4)) + g('translate(108 70) rotate(200)', st('M0 0Q8 -18 28 -14Q22 6 0 0Z', '#33b36b', 4)) +
      body('M36 186Q36 92 108 90Q180 92 180 186Z', C.orange, ln('M108 82V118M108 118L78 136M108 118L138 136M78 136V176M138 136V176M78 136L44 122M138 136L172 122', 5, C.orange[1]) +
        fl('M92 124L108 116L124 124V146L108 154L92 146Z', '#ffc928')) +
      st(box(28, 176, 160, 16, 8), C.yellow[0]) +
      body(sm([[194, 94], [218, 106], [224, 130], [208, 152], [184, 152], [168, 136], [170, 108]]), C.green) +
      oval(178, 134, 6, 4, '#ff5c8a') + oval(214, 134, 6, 4, '#ff5c8a') +
      eye(186, 120, 'h', .8) + eye(208, 120, 'h', .8) + mouth(197, 133, 'smile', .7) + sp(38, 96, 10, W);
  };

  /* 今天的心情天氣（每一種都被好好接住） */
  D['w-sun'] = function () {
    var r = '', i;
    for (i = 0; i < 12; i++) r += g('rotate(' + (i * 30) + ' 120 106)', st('M108 52L120 20L132 52Z', i % 2 ? '#ff8a2b' : '#ffc928', 5));
    return r + legs(104, 136, 156) + body(circ(120, 106, 58), C.yellow) +
      face(120, 100, 'h', 'grin', { gap: 20, cheek: 1, s: 1.1, my: 15 });
  };
  D['w-wind'] = function () {
    var a = 'M12 92H62Q80 92 80 76Q80 62 66 64', b = 'M6 128H72', c = 'M18 160H58Q74 160 74 176Q74 188 62 186';
    function leaf(x, y, r, col) { return g('translate(' + x + ' ' + y + ') rotate(' + r + ')', st('M0 0Q8 -16 26 -12Q20 6 0 0Z', col, 4) + ln('M3 -1l14 -7', 2)); }
    return dbl(a, 5, W) + dbl(b, 5, W) + dbl(c, 5, W) +
      ln('M128 174Q118 194 100 198', 6) + foot(98, 206, -1) + ln('M162 172Q178 190 198 186', 6) + foot(200, 194, 1) +
      ln('M150 72Q148 44 176 42Q194 44 190 58', 6) +
      body(sm([[152, 66], [190, 90], [196, 136], [168, 172], [124, 178], [92, 156], [88, 114], [112, 78]]), C.mint) +
      face(144, 118, 'o', 'o', { gap: 18, cheek: 1, my: 22 }) +
      ln('M194 112Q214 104 216 84', 6) + hand(216, 82) +
      leaf(34, 44, 10, '#33b36b') + leaf(204, 34, 60, '#ff8a2b') + leaf(214, 160, -30, '#ffc928');
  };
  D['w-rain'] = function () {
    return drop(68, 186, 1.5) + drop(100, 200, 1.3) + drop(142, 200, 1.3) + drop(176, 186, 1.5) +
      g('translate(0 -16)', body(CLOUD, C.sky) +
        face(120, 104, 'o', 'frown', { gap: 19, cheek: 1, brow: -4, my: 21 }) + drop(153, 128, .8, W) +
        ln('M70 138Q74 160 96 164', 6) + ln('M170 138Q166 160 144 164', 6) +
        heart(120, 166, 1.5, '#ff8fb3') + hand(98, 164) + hand(142, 164));
  };
  D['w-thunder'] = function () {
    var col = ['#a49bd0', '#776da8'];
    return st('M128 128L98 176H120L108 212L154 164H130L148 128Z', '#ffc928') +
      g('translate(0 -18)', ln('M46 132Q28 140 30 158', 6) + ln('M196 132Q212 140 210 158', 6) +
        body(CLOUD, col) + face(120, 110, 'o', 'frown', { gap: 19, cheek: 1, brow: 6, my: 20 }) +
        hand(30, 160, 8) + hand(210, 160, 8)) +
      ln('M196 22v9h-9M210 22v9h9M196 52v-9h-9M210 52v-9h9', 5, '#f0503a') + st('M34 54l-10 16h9l-5 14l16 -19h-9l6 -11z', '#ffc928', 4);
  };
  D['w-fog'] = function () {
    var col = ['#dcdff2', '#b0b5d2'];
    return st(box(16, 96, 72, 16, 8), W, 5) +
      body('M62 206C54 126 78 62 120 62C162 62 186 126 178 206Z', col) +
      face(120, 118, 'o', 'wave', { gap: 18, cheek: 1, my: 22 }) +
      st(box(22, 152, 126, 18, 9), W, 5) + st(box(96, 180, 126, 18, 9), W, 5) + hand(150, 161) +
      st('M152 14h56a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-36l-12 13l0 -13h-8a8 8 0 0 1-8-8v-20a8 8 0 0 1 8-8z', W, 4) + dot(166, 32, 3.5) + dot(180, 32, 3.5) + dot(194, 32, 3.5);
  };

  /* 室友生態調查 */
  D['r-owl'] = function () {
    var col = ['#5563b8', '#374189'], tuft = st('M80 78L66 32L106 54Z', col[1]);
    return st('M200 16a22 22 0 1 0 24 30a18 18 0 0 1 -24 -30Z', '#ffe27a', 4) + sp(34, 58, 8, W) +
      tuft + mir(tuft) +
      body('M120 46C166 46 182 94 178 144C176 184 152 200 120 200C88 200 64 184 62 144C58 94 74 46 120 46Z', col) +
      ci(97, 100, 26, '#ffe27a', 5) + ci(143, 100, 26, '#ffe27a', 5) + eye(97, 102, 's', 1.1) + eye(143, 102, 's', 1.1) +
      ln('M84 132q13 8 26 0M130 132q13 8 26 0', 4, col[1]) + st('M111 120H129L120 136Z', '#ff8a2b', 4) +
      st(box(64, 150, 112, 54, 6), '#bdbab0') + g('rotate(-10 120 176)', star(120, 177, 13, '#ffc928', 3)) + st(box(48, 200, 144, 12, 6), '#8d8a80', 5) +
      hand(80, 152, 8) + hand(160, 152, 8) +
      st(box(10, 98, 50, 28, 6), '#2c2a38', 4) + tx(35, 118, '3:00', 16, '#8dffb0') +
      g('translate(212 190)', PROP.cup());
  };
  D['r-clean'] = function () {
    return legs(100, 138, 194) + ln('M72 150Q48 142 44 114', 6) + ln('M166 152Q186 156 192 172', 6) +
      ci(118, 86, 13, C.sky[1], 6) +
      body(rp([[74, 92], [162, 92], [170, 196], [66, 196]], 24), C.sky, fl('M90 168h56v40h-56z', W)) + ln('M90 196V168H146V196', 4) +
      face(118, 124, 'o', null, { gap: 18, brow: 4 }) +
      st(box(96, 140, 44, 22, 8), W, 4) + ln('M96 148L72 138M140 148L164 138M106 151h24', 3) +
      st(sm([[18, 86], [42, 74], [68, 86], [64, 112], [42, 122], [22, 110]]), '#ffc928', 5) + ln('M34 90l6 10M50 88l-2 14', 3) + ci(46, 112, 8, '#ff8fb3', 4) +
      g('translate(202 172)', st(box(-12, -6, 24, 34, 5), '#33b36b', 4) + st('M-7 -6v-14h16v7h-7v7z', W, 4) + ln('M9 -17h9', 4) + fl(box(-7, 6, 14, 10, 2), W)) +
      ci(190, 180, 8, '#ff8fb3', 4) + dot(228, 148, 2.5) + dot(232, 158, 2.5) + dot(224, 138, 2.5) +
      sp(196, 76, 13, W) + sp(172, 48, 8, W) + sp(28, 160, 9, W);
  };
  D['r-snack'] = function () {
    var nd = 'M226 82q-9 10 0 20q9 10 0 20';
    return steam(100, 60) + steam(140, 56) + st('M40 34a17 17 0 1 0 19 23a14 14 0 0 1 -19 -23Z', '#ffe27a', 4) +
      legs(98, 142, 196) + st(box(38, 124, 26, 16, 6), '#2c2a38', 5) + st(box(176, 124, 26, 16, 6), '#2c2a38', 5) +
      ln('M64 152Q44 158 40 176', 6) + ln('M176 152Q198 148 204 128', 6) +
      body(rp([[58, 102], [182, 102], [176, 198], [64, 198]], 16), C.green) +
      st('M52 106Q54 70 120 70Q186 70 188 106Z', '#e6e2d6') + ln('M72 94q10 -14 30 -16', 4, W) + st(box(108, 58, 24, 14, 6), '#2c2a38', 5) +
      face(120, 138, 'h', 'grin', { gap: 20, cheek: 1, my: 13 }) +
      st(box(106, 178, 28, 14, 5), W, 4) + dot(120, 185, 3.5, '#f0503a') +
      ln('M24 170q4 -8 8 0t8 0t8 0', 4, '#dd9c00') + st('M14 176h50q-2 24 -25 24q-23 0 -25 -24z', W, 5) + ln('M20 186h38', 3, '#f0503a') + hand(44, 178) +
      ln('M198 136L220 78M206 138L230 84', 4, '#7f4b24') + ln(nd, 9) + ln(nd, 4, '#ffc928') + hand(204, 128);
  };
  D['r-ghost'] = function () {
    var d = 'M70 176V102C70 62 92 38 120 38C148 38 170 62 170 102V176Q160 162 150 176T130 176T110 176T90 176T70 176Z';
    return ln('M46 84q-8 14 0 28M196 96q8 14 0 28', 4, '#8d8a80') +
      st(box(72, 198, 40, 16, 8), '#3a6df0', 5) + ln('M80 200q12 12 24 0', 5, W) + st(box(128, 198, 40, 16, 8), '#3a6df0', 5) + ln('M136 200q12 12 24 0', 5, W) +
      ln('M168 118Q190 110 196 88', 6) + st('M72 126Q52 130 54 148Q64 150 72 142Z', W) +
      body(d, C.white) + face(120, 98, 'o', 'o', { gap: 18, cheek: 1, my: 22 }) + hand(196, 86) +
      sp(40, 44, 10, W) + sp(206, 160, 8, W);
  };
  D['r-radio'] = function () {
    var h = 'M86 80Q86 50 120 50Q154 50 154 80';
    return legs(96, 144, 190) + ln('M164 80L198 28', 5) + ci(200, 26, 7, '#f0503a', 4) + ln(h, 14) + ln(h, 6, '#bdbab0') +
      body(box(44, 76, 152, 120, 20), C.red) +
      ci(74, 112, 17, '#2c2a38', 5) + dot(74, 112, 6, '#bdbab0') + ci(166, 112, 17, '#2c2a38', 5) + dot(166, 112, 6, '#bdbab0') +
      face(120, 104, 'o', 'grin', { gap: 14, my: 15 }) +
      st(box(64, 158, 112, 20, 6), W, 4) + ln('M76 164v8M90 164v8M104 164v8M118 164v8M146 164v8M160 164v8', 3) + ln('M132 160v16', 4, '#f0503a') +
      ln('M208 96q12 18 0 36M220 84q22 30 0 60M32 96q-12 18 0 36M20 84q-22 30 0 60', 5) +
      st('M20 16h48a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7h-14l2 12l-14 -12h-22a7 7 0 0 1-7-7v-18a7 7 0 0 1 7-7z', W, 4) + ln('M26 28h34M26 38h22', 3);
  };

  /* 分組報告生存實錄 */
  D['t-carry'] = function () {
    function rider(x, y, r, col, e, m) { return body(circ(x, y, r), C[col]) + eye(x - 9, y - 2, e, .6) + eye(x + 9, y - 2, e, .6) + mouth(x, y + 9, m, .6); }
    return legs(98, 142, 196) + ln('M74 152Q50 142 46 112', 7) + ln('M166 152Q190 142 194 112', 7) +
      rider(66, 72, 24, 'sky', 'u', 'o') + rider(174, 72, 24, 'mint', 'h', 'smile') + rider(120, 62, 30, 'yellow', 'd', 'tongue') +
      tx(40, 38, 'z', 20) + tx(28, 54, 'z', 14) +
      st(box(28, 94, 184, 15, 6), '#b0703f') +
      body(rp([[76, 112], [164, 112], [172, 198], [68, 198]], 22), C.red, fl('M60 122h120v11h-120z', W)) + st('M162 122l20 -8l-3 18z', W, 4) +
      face(120, 156, '>', 'teeth', { gap: 18, e2: '<', cheek: 1, my: 18 }) +
      hand(46, 110, 8) + hand(194, 110, 8) + drop(196, 150, 1.1) + drop(44, 160, .9) + drop(206, 176, .8);
  };
  D['t-ppt'] = function () {
    return ln('M158 130V206M132 208h52', 6) +
      st(box(92, 30, 132, 100, 6), W) + fl(box(102, 40, 62, 10, 3), '#3a6df0') + fl(box(102, 55, 40, 6, 3), '#bdbab0') +
      ci(128, 96, 22, '#ffc928', 4) + st('M128 96V74A22 22 0 0 1 150 96Z', '#f0503a', 4) +
      st(box(164, 92, 13, 26, 2), '#33b36b', 3) + st(box(181, 76, 13, 42, 2), '#ff8fb3', 3) + st(box(198, 60, 13, 58, 2), '#9a7cf0', 3) +
      legs(64, 98, 194) +
      g('translate(22 168) rotate(-28)', st(box(-8, -22, 16, 30, 3), '#f0503a', 4)) + g('translate(22 168) rotate(-4)', st(box(-8, -22, 16, 30, 3), '#ffc928', 4)) + g('translate(22 168) rotate(20)', st(box(-8, -22, 16, 30, 3), '#3fd0d8', 4)) +
      ln('M44 156Q30 158 28 168', 6) +
      body(rp([[44, 114], [118, 114], [124, 196], [38, 196]], 24), C.magenta) +
      ln('M84 92v-9', 5) + st('M38 122Q36 92 84 90Q126 92 122 118Q82 104 38 122Z', '#2c2a38') +
      face(81, 146, 'o', 'grin', { gap: 15, cheek: 1, s: .9, my: 16 }) + hand(28, 170) +
      ln('M118 158Q136 152 142 132', 6) + g('translate(142 130) rotate(40)', st('M-4 -4h8v-22h-8z', '#b0703f', 4) + st('M-6 -26q-2 -12 6 -18q8 6 6 18z', '#3a6df0', 4)) + hand(142, 132) +
      sp(214, 160, 11, W) + sp(70, 50, 9, W);
  };
  D['t-vanish'] = function () {
    return st('M20 26h62a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-16l4 14l-18 -14h-32a8 8 0 0 1-8-8v-22a8 8 0 0 1 8-8z', W, 4) + tx(51, 53, '已讀', 20, '#8d8a80') +
      st('M72 196Q60 196 61 184C64 112 86 78 120 78C154 78 176 112 179 184Q180 196 168 196Z', W, 5, 'stroke-dasharray="3 13" fill-opacity=".6"') +
      tx(120, 162, '?', 60, '#bdbab0') +
      foot(100, 212, -1) + foot(140, 212, 1) +
      ln('M190 112h30M196 136h34M190 160h24', 5) +
      ci(204, 86, 9, W, 4) + ci(220, 72, 6, W, 4) + ci(196, 66, 5, W, 4) +
      g('translate(40 150) rotate(-20)', st('M0 0Q8 -16 26 -12Q20 6 0 0Z', '#33b36b', 4)) + sp(150, 50, 9, W);
  };
  D['t-meet'] = function () {
    return legs(100, 140, 194) + ln('M74 148Q54 140 52 116', 6) + ln('M166 148Q188 142 196 120', 6) +
      body(rp([[76, 96], [164, 96], [170, 196], [70, 196]], 24), C.aqua) +
      face(120, 132, 'o', 'grin', { gap: 18, brow: 3, my: 17 }) +
      g('translate(120 180)', st('M-15 -8L0 0L-15 8ZM15 -8L0 0L15 8Z', '#f0503a', 4) + ci(0, 0, 4, W, 3)) +
      g('translate(46 76) rotate(-10)', st(box(-28, -28, 56, 58, 6), W, 5) + fl('M-25.5 -25.5h51v14h-51z', '#f0503a') + ln('M-28 -11h56', 4) + ln('M-12 -36v12M12 -36v12', 5) +
        dot(-14, 2, 3, '#bdbab0') + dot(0, 2, 3, '#bdbab0') + dot(14, 2, 3, '#bdbab0') + dot(-14, 17, 3, '#bdbab0') + dot(14, 17, 3, '#bdbab0') +
        '<circle cx="0" cy="17" r="8" fill="none" stroke="#f0503a" stroke-width="4"/>') + hand(52, 114) +
      ci(189, 66, 7, '#f0503a', 4) + ci(221, 66, 7, '#f0503a', 4) + ci(205, 88, 22, W, 5) + ln('M205 88V75M205 88l9 5', 4) +
      ln('M172 58l-8 -8M238 58l-4 4M205 50v-10', 4) + hand(197, 118);
  };
  D['t-polish'] = function () {
    return g('rotate(6 172 110)', st(box(128, 48, 88, 122, 5), W) + ln('M140 68h62M140 84h62M140 100h18M140 116h62M140 132h50M140 154h28', 4, '#bdbab0') +
        '<ellipse cx="182" cy="100" rx="20" ry="10" fill="none" stroke="#f0503a" stroke-width="4"/>' + ln('M140 142q5 -6 10 0t10 0t10 0t10 0', 3, '#f0503a')) +
      ci(40, 56, 23, W, 5) + ln('M40 56V40M40 56L35 41', 4) + dot(40, 56, 3, '#f0503a') +
      legs(66, 100, 194) + ln('M44 156Q30 164 34 180', 6) + hand(34, 182) +
      body(rp([[44, 104], [122, 104], [128, 196], [38, 196]], 24), C.lime) +
      ci(66, 138, 18, '#dff3ff', 5) + ci(104, 138, 18, '#dff3ff', 5) + ln('M84 138h2M48 136l-8 -4M122 136l8 -4', 5) +
      eye(66, 139, 'o', .8) + eye(104, 139, 'o', .8) + ln('M54 114l16 3M116 114l-16 3', 5) + mouth(85, 168, 'flat', .8) +
      ln('M124 160Q140 158 150 140', 6) + g('translate(152 136) rotate(35)', st('M-4 6h8v-28l-4 -8l-4 8z', '#f0503a', 4)) + hand(150, 140) +
      drop(30, 116, 1);
  };

  /* 三件單品 */
  D.face = function () {
    function chip(x, y, r, col, s) { return ci(x, y, r, col, 4) + s; }
    return legs(100, 140, 194) + ln('M72 158Q54 166 58 184', 6) + hand(58, 186) +
      body('M72 196Q60 196 61 184C64 122 86 92 120 92C154 92 176 122 179 184Q180 196 168 196Z', C.peach, fl('M104 164L120 204L136 164Z', W)) + ln('M104 166L96 196M136 166L144 196', 4) +
      st('M76 106Q78 52 120 52Q162 52 164 106Z', '#b0703f') + ln('M120 54V98M98 60q-6 20 -4 40M142 60q6 20 4 40', 3, '#7f4b24') + ci(120, 50, 6, '#7f4b24', 4) +
      st('M62 102Q120 84 178 102L180 116Q120 98 60 116Z', '#7f4b24') +
      eye(100, 136, 'o') + ln('M88 118l20 -3', 5) + mouth(112, 164, 'smirk') +
      ln('M172 156L200 190', 13) + ln('M172 156L200 190', 6, '#b0703f') + ci(152, 134, 29, '#dff3ff', 6) + eye(152, 135, 'O', 1.45) + ln('M132 122q6 -12 20 -14', 4, W) +
      hand(196, 184, 8) +
      chip(34, 62, 17, '#ffc928', ln('M27 58v4M41 58v4M26 67q8 7 16 0', 3)) +
      chip(208, 50, 17, '#7cc6ff', ln('M201 46v4M215 46v4M200 60q8 -7 16 0', 3)) +
      chip(30, 126, 15, '#ff8fb3', ln('M24 122v3M36 122v3', 3) + dot(30, 132, 3.5));
  };
  D.choose = function () {
    function sign(x, y, w, dir, col, r) {
      var d = dir > 0 ? 'M0 -12H' + w + 'L' + (w + 15) + ' 0L' + w + ' 12H0Z' : 'M0 -12H' + (-w) + 'L' + (-w - 15) + ' 0L' + (-w) + ' 12H0Z';
      return g('translate(' + x + ' ' + y + ') rotate(' + r + ')', st(d, col, 5));
    }
    return dbl('M120 16V124', 6, '#b0703f') +
      sign(112, 30, 54, 1, '#f0503a', -7) + sign(128, 54, 60, -1, '#3a6df0', 5) + sign(112, 78, 66, 1, '#33b36b', 6) + sign(128, 102, 52, -1, '#ffc928', -6) +
      legs(100, 140, 196) + ln('M72 166Q46 160 50 136', 6) + ln('M168 166Q194 160 190 136', 6) +
      body(rp([[78, 122], [162, 122], [170, 198], [70, 198]], 26), C.violet) +
      face(120, 156, '@', 'wave', { gap: 19, my: 24, s: .9 }) + hand(50, 134) + hand(190, 134) +
      drop(206, 158, 1) + drop(34, 170, .9);
  };
  D.wait = function () {
    function coin(x, y, r) { return ci(x, y, r, '#ffc928', 5) + '<circle cx="' + x + '" cy="' + y + '" r="' + (r - 6) + '" fill="none" stroke="#dd9c00" stroke-width="3"/>' + tx(x, f(y + r * .38), '$', f(r * 1.05), '#7f4b24'); }
    var gl = 'M78 50H162Q162 96 134 118Q162 140 162 186H78Q78 140 106 118Q78 96 78 50Z', i, stack = '';
    for (i = 0; i < 4; i++) stack += oval(206, 202 - i * 12, 22, 8, '#ffc928', 5);
    return legs(100, 140, 194) + stack + sp(224, 146, 9, W) +
      ln('M104 118Q70 122 52 142', 6) + ln('M136 118Q168 114 190 128', 6) +
      body(gl, ['#e6f5ff', '#b9dcf2'], fl('M70 186Q78 158 120 148Q162 158 170 186Z', '#ffc928') + fl('M100 100H140L122 120H118Z', '#ffc928')) + ln('M120 120V150', 4, '#ffc928') +
      st(box(62, 36, 116, 18, 7), C.brown[0]) + st(box(62, 180, 116, 18, 7), C.brown[0]) +
      face(120, 74, 'o', 'wave', { gap: 15, s: .85, my: 16 }) +
      coin(40, 158, 16) + hand(54, 144) + hand(190, 130) + tx(40, 124, '?', 24);
  };

  /* ---------- 對外 ---------- */
  var GROUPS = [
    { key: 'm', name: '十六型怪獸', ids: ['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP', 'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'].map(function (c) { return 'm-' + c; }) },
    { key: 'd', name: '拖延家族', ids: ['d-panic', 'd-tidy', 'd-perfect', 'd-scroll', 'd-calm'] },
    { key: 'g', name: '群組生態', ids: ['g-lurk', 'g-sticker', 'g-boss', 'g-late', 'g-news'] },
    { key: 'f', name: '冰箱住戶', ids: ['f-pudding', 'f-hotpot', 'f-rice', 'f-lemon', 'f-ice'] },
    { key: 'z', name: '末日小隊', ids: ['z-lead', 'z-cook', 'z-run', 'z-hug', 'z-tech'] },
    { key: 'c', name: '小動物夥伴', ids: ['c-dog', 'c-cat', 'c-owl', 'c-otter', 'c-turtle'] },
    { key: 'w', name: '心情天氣', ids: ['w-sun', 'w-wind', 'w-rain', 'w-thunder', 'w-fog'] },
    { key: 'r', name: '室友生態', ids: ['r-owl', 'r-clean', 'r-snack', 'r-ghost', 'r-radio'] },
    { key: 't', name: '分組報告', ids: ['t-carry', 't-ppt', 't-vanish', 't-meet', 't-polish'] },
    { key: 'x', name: '單品與器材', ids: ['forest', 'ink', 'barnum', 'bigfive', 'rses', 'pss', 'who5', 'riasec', 'attach', 'reaction', 'stroop', 'gonogo', 'digit', 'iat', 'rotate', 'bias', 'face', 'choose', 'wait'] }
  ];
  var IDS = []; GROUPS.forEach(function (gp) { IDS = IDS.concat(gp.ids); });
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function generic(seed) {
    var h = hash(seed), keys = ['red', 'orange', 'yellow', 'green', 'mint', 'blue', 'sky', 'pink', 'violet', 'teal', 'lime', 'aqua', 'peach'];
    var ey = ['o', 'o', 'O', 'h', 's', 'd'], mo = ['smile', 'grin', 'wave', 'cat', 'smirk', 'o'];
    return monster({ E: !!(h & 1), N: !!(h & 2), T: !!(h & 4), J: !!(h & 8), c: C[keys[(h >>> 4) % keys.length]], eye: ey[(h >>> 9) % ey.length], mouth: mo[(h >>> 13) % mo.length], tie: '#fffdf6' });
  }
  function inner(id) {
    if (D[id]) return D[id]();
    if (/^m-[EI][NS][TF][JP]$/.test(id)) return mbti(id.slice(2));
    return generic(id);
  }
  function has(id) { return !!id && (!!D[id] || /^m-[EI][NS][TF][JP]$/.test(id)); }
  function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function svg(id, o) {
    o = o || {};
    var noSh = id === 'g-lurk' || id === 'd-calm' || id === 'd-scroll' || id === 'ink' || id === 'f-pudding';
    return '<svg class="mon' + (o.cls ? ' ' + o.cls : '') + '" data-mon="' + attr(id) + '" viewBox="0 0 240 240" ' + (o.label ? 'role="img" aria-label="' + attr(o.label) + '"' : 'aria-hidden="true"') + ' focusable="false">' +
      (noSh ? '' : '<ellipse class="mon-sh" cx="120" cy="216" rx="70" ry="8" fill="' + INK + '" opacity=".16"/>') +
      '<g class="mon-in">' + inner(id) + '</g></svg>';
  }
  /* 左右對稱墨漬（原創生成，不仿任何既有圖版） */
  function ink(seed) {
    var r = rng(hash('ink' + seed)), layers = '', k, i;
    function blot(cx, cy, n, R, col, op) {
      var p = [], j;
      for (j = 0; j < n; j++) { var a = -Math.PI / 2 + (j / (n - 1)) * Math.PI, q = R * (0.45 + r() * 0.75); p.push([cx + Math.cos(a) * q * (0.8 + r() * 0.5), cy + Math.sin(a) * q]); }
      p[0][0] = cx; p[n - 1][0] = cx;
      var all = p.slice(); for (j = n - 2; j > 0; j--) all.push([2 * cx - p[j][0], p[j][1]]);
      return '<path d="' + sm(all) + '" fill="' + col + '" opacity="' + op + '"/>';
    }
    layers += blot(160, 112, 9, 104, '#8b879c', .5) + blot(160, 110, 10, 92, INK, .92) + blot(160, 80 + r() * 60, 6, 40, INK, 1);
    for (k = 0; k < 5; k++) { var x = 20 + r() * 110, y = 20 + r() * 180, rad = 3 + r() * 11; layers += '<circle cx="' + f(160 - x) + '" cy="' + f(y) + '" r="' + f(rad) + '" fill="' + INK + '"/><circle cx="' + f(160 + x) + '" cy="' + f(y) + '" r="' + f(rad) + '" fill="' + INK + '"/>'; }
    for (i = 0; i < 2; i++) { var ex = 14 + r() * 40, ey = 60 + r() * 100, er = 5 + r() * 9; layers += '<circle cx="' + f(160 - ex) + '" cy="' + f(ey) + '" r="' + f(er) + '" fill="#fffdf6"/><circle cx="' + f(160 + ex) + '" cy="' + f(ey) + '" r="' + f(er) + '" fill="#fffdf6"/>'; }
    return '<svg class="inkblot" viewBox="0 0 320 224" role="img" aria-label="左右對稱的墨漬圖">' + layers + '</svg>';
  }
  window.Art = { has: has, svg: svg, generic: generic, ink: ink, ids: IDS, groups: GROUPS, hash: hash, rng: rng, palette: C, INK: INK,
    /* 給 art2.js 接續新增角色用（共用同一套畫法與 clipPath 編號） */
    _D: D, _k: { INK: INK, W: W, C: C, f: f, sm: sm, rp: rp, box: box, circ: circ, st: st, ln: ln, fl: fl, ci: ci, body: body, tx: tx, g: g, eye: eye, mouth: mouth, face: face, hand: hand, arm: arm, foot: foot, legs: legs, sp: sp, heart: heart, starPts: starPts, star: star, drop: drop, steam: steam, mir: mir, dbl: dbl, oval: oval, dot: dot, CLOUD: CLOUD, CREAM: CREAM } };
})();
