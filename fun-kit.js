/* 趣味測驗精簡格式 → 正式格式（格式說明見 SPEC_200.md） */
window.T = function (id, theme, aud, title, hook, sci, instr, science, discuss, res) {
  var order = Object.keys(res), n = order.length, h = id.length + id.charCodeAt(0), results = {};
  order.forEach(function (k) { results[k] = [res[k][0], res[k][1], [res[k][2]], res[k][3]]; });
  var items = Array.prototype.slice.call(arguments, 10).map(function (q, i) {
    var o = order.map(function (k, j) { return [q[j + 1], k]; }), r = (h + i * i) % n; // 每題起點不同，答案才不會排成固定位置
    return { q: q[0], o: o.slice(r).concat(o.slice(0, r)) };
  });
  window.TESTS.push({ id: id, cat: 'fun', mode: 'type', theme: theme, aud: aud ? [aud] : [], title: title, minutes: 1, sci: sci, serious: false, hook: hook,
    sciWhy: '題目是本站寫來玩的，沒有做過信效度檢驗。', instr: instr, source: '本站原創趣味測驗。', science: [science], discuss: [discuss], order: order, art: id, items: items, results: results });
};
