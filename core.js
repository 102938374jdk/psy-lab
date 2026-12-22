/* 計分核心：純函式，不碰畫面 */
window.Core = (() => {
  const pctOf = (v, a, b) => Math.round((v - a) / (b - a) * 100);
  // 打散選項位置（固定規則），避免同一類型永遠排第一個
  window.TESTS.forEach(t => {
    if (t.mode === 'type') t.items.forEach((it, i) => { const k = (i * 2 + 1) % it.o.length; it.o = [...it.o.slice(k), ...it.o.slice(0, k)]; });
    if (t.mode === 'dim4') t.items.forEach((it, i) => { it.flip = [0, 1, 1, 0, 1][i % 5] === 1; if (it.flip) it.o.reverse(); });
  });
  const items = t => (t.items || []).map(it => {
    if (t.mode === 'likert') return { q: it, options: t.opts.slice() };
    const o = { q: it.q, options: it.o.map(x => Array.isArray(x) ? x[0] : x) };
    if (it.ink) o.visual = { type: 'ink', seed: it.ink };
    return o;
  });
  // 量表加總：it 為 1 起算題號，負號代表反向題
  const sum = (t, a, keys) => {
    const lo = t.base, hi = t.base + t.opts.length - 1;
    const v = keys.reduce((s, k) => { const x = a[Math.abs(k) - 1] + lo; return s + (k < 0 ? lo + hi - x : x); }, 0);
    return { v, min: lo * keys.length, max: hi * keys.length };
  };
  const third = p => p < 34 ? 0 : p <= 66 ? 1 : 2;
  const base = t => ({ art: t.id, title: '', tagline: '', body: [], meters: [], facts: [], science: t.science || [t.sciWhy], care: false });

  const modes = {
    dim4(t, a) {
      let code = '';
      const meters = t.dims.map(d => {
        const idx = t.items.map((it, i) => it.d === d.k ? i : -1).filter(i => i >= 0);
        const second = idx.filter(i => (a[i] === 1) !== t.items[i].flip).length, n = idx.length;
        code += second * 2 > n ? d.k[1] : d.k[0];
        const close = Math.abs(second * 2 - n) <= 1;
        return { label: d.name, pct: Math.round(second / n * 100), value: `${n - second} : ${second}`, lo: d.lo, hi: d.hi, text: close ? '差一題就翻面，你其實兩邊都是。' : '這一邊的你比較常出現。' };
      });
      const [name, tag, desc, good, bad, tip] = t.types[code];
      return { ...base(t), art: 'm-' + code, title: `${name} ${code}`, tagline: tag, body: [desc], meters,
        facts: [{ h: '怪獸強項', t: good }, { h: '怪獸弱點', t: bad }, { h: '飼養建議', t: tip }],
        science: ['榮格提出人有不同的心理偏好，後來的人把它整理成四組字母、十六種類型。', '類型的缺點是硬切一刀：51 分和 49 分的人很像，卻被放到不同盒子。想看更準的版本，去做「五大人格迷你版」。'] };
    },
    type(t, a) {
      const c = Object.fromEntries(t.order.map(k => [k, 0]));
      a.forEach((x, i) => c[t.items[i].o[x][1]]++);
      const win = t.order.reduce((m, k) => c[k] > c[m] ? k : m, t.order[0]);
      const [title, tagline, body, tip] = t.results[win];
      return { ...base(t), art: t.art || t.prefix + win, title, tagline, body,
        meters: t.order.map(k => ({ label: t.results[k][0], pct: Math.round(c[k] / a.length * 100), value: `${c[k]} 題`, lo: '', hi: '', text: '' })),
        facts: [{ h: '給你的小建議', t: tip }] };
    },
    story(t, a) {
      return { ...base(t), title: t.title2, tagline: t.tag2, body: [], facts: t.items.map((it, i) => ({ h: `${it.k}：${it.o[a[i]][0]}`, t: it.o[a[i]][1] })) };
    },
    barnum(t) {
      const r = t.result;
      return { ...base(t), title: r.title, tagline: r.tagline, body: r.body, science: r.science, discuss: r.discuss, reveal: { button: r.button, title: r.rTitle, body: r.rBody } };
    },
    likert(t, a) {
      const r = base(t);
      if (t.total) {
        const T = t.total, s = sum(t, a, T.it), m = T.mult || 1, v = s.v * m;
        const b = v < T.cuts[0] ? 0 : v < T.cuts[1] ? 1 : 2;
        return { ...r, title: T.r[b][0], body: T.r[b][1], tagline: `${T.label} ${v} 分（範圍 ${s.min * m} 到 ${s.max * m}）`, care: b === T.care,
          meters: [{ label: T.label, pct: pctOf(s.v, s.min, s.max), value: `${v} 分`, lo: T.lo, hi: T.hi, text: '' }] };
      }
      const ss = t.scales.map(sc => { const s = sum(t, a, sc.it); return { sc, s, p: pctOf(s.v, s.min, s.max) }; });
      const band = ['偏低', '中間', '偏高'];
      r.meters = ss.map(({ sc, s, p }) => ({ label: sc.label, pct: p, value: `${s.v}／${s.max}・${band[third(p)]}`, lo: sc.lo, hi: sc.hi, text: sc.t ? sc.t[third(p)] : sc.j }));
      if (t.id === 'riasec') {
        const top = ss.slice().sort((x, y) => y.p - x.p);
        const flat = top[0].p - top[5].p < 13;
        r.title = flat ? '六邊形全能探索者' : `你的興趣代碼：${top.slice(0, 3).map(x => x.sc.id).join('')}`;
        r.tagline = flat ? '六種興趣差不多，還在試吃階段' : `最亮的是${top[0].sc.label.slice(0, 3)}`;
        r.body = flat ? ['你對六種領域的興趣很接近。可能你什麼都喜歡，也可能很多事情還沒試過。先去多體驗幾種，再回來看看。']
          : [`你對${top[0].sc.label.slice(0, 3)}和${top[1].sc.label.slice(0, 3)}的活動最有興趣。`, `可以從這些方向開始認識：${top[0].sc.j}；以及${top[1].sc.j}。`];
      } else if (t.id === 'attach') {
        const A = ss[0].p > 50, V = ss[1].p > 50;
        const x = A ? (V ? ['門口徘徊型', '想靠近，又怕痛', '你渴望親近，也擔心受傷，所以常常往前兩步、後退三步。慢慢來，先從一個安全的人開始。'] : ['雷達全開型', '對方打了句點，你打開調查', '你很投入、很在乎，也容易擔心。下次雷達響時，先分清楚哪些是事實、哪些是大腦寫的小說。'])
          : (V ? ['獨立星球型', '歡迎參觀，請勿久留', '你很能照顧自己，需要空間。偶爾讓別人幫個小忙，星球不會因此爆炸。'] : ['穩定 Wi-Fi 型', '訊號滿格，斷線也會自動重連', '你大致能信任別人，也能自在地做自己。關係有摩擦時，你相信可以修復。']);
        r.title = x[0]; r.tagline = x[1]; r.body = [x[2]];
      } else if (t.win) {
        const w = t.win[ss.reduce((m, x) => x.p > m.p ? x : m).sc.id];
        r.title = w[0]; r.tagline = w[1]; r.body = w[2];
      } else {
        const top = ss.slice().sort((x, y) => Math.abs(y.p - 50) - Math.abs(x.p - 50))[0];
        r.title = t.rTitle; r.tagline = t.rTag;
        r.body = [top.p === 50 ? '你的每一條都很靠近中間，會看場合切換。' : `你最有特色的一條是「${top.sc.label}」，位置靠近「${top.p > 50 ? top.sc.hi : top.sc.lo}」那一端。`];
      }
      return r;
    }
  };
  return { items, score: (t, a) => modes[t.mode](t, a) };
})();
