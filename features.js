/* 附加功能：小櫃子（紀錄、徽章、小工具、設定）、全班模式、比一比、課堂包、博物館加值。
   app.js 啟動時呼叫 window.Extra(app)，拿回路由和幾個掛勾。 */
window.Extra = function (P) {
  'use strict';
  var $ = P.$, $$ = P.$$, esc = P.esc, load = P.load, save = P.save, byId = P.byId, toast = P.toast, main = P.main, Art = window.Art, TESTS = window.TESTS, MUSEUM = window.MUSEUM;
  var DAY = function (d) { d = d || new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  var seed = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); // 每天換一次
  var nth = function (a, k) { return a[Math.abs(Math.imul(seed + 11, 2654435761) ^ k) % a.length]; };
  var S = { fav: load('bco.fav', []) || [], hist: load('bco.hist', []) || [], note: load('bco.note', {}) || {}, seen: load('bco.seen', []) || [], days: load('bco.days', []) || [], use: load('bco.use', {}) || {}, badge: load('bco.badge', []) || [] };
  var put = function (k) { save('bco.' + k, S[k]); };
  var opt = Object.assign({ size: 0, contrast: false, still: false, warm: false, vol: 100, song: '', read: false }, load('bco.opt', {}) || {});
  if (S.days.indexOf(DAY()) < 0) { S.days = S.days.concat(DAY()).slice(-400); put('days'); }
  function used(k) { S.use[k] = (S.use[k] || 0) + 1; put('use'); badges(true); }
  var btn = function (t, act, c) { return '<button type="button" class="btn ' + (c || 'btn--paper') + '" data-x="' + act + '">' + t + '</button>'; };
  var h1 = function (t, d) { return '<h1 tabindex="-1">' + esc(t) + '</h1>' + (d ? '<p class="page__d">' + d + '</p>' : ''); };
  var on = function (sel, ev, f) { var e = $(sel); if (e) e.addEventListener(ev, f); };
  var acts = {}; // data-x 按鈕
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; var a = b.getAttribute('data-x').split(':'); if (acts[a[0]]) { P.Snd.play('pick'); acts[a[0]](a[1], b); } });

  /* ---------- 玩過的紀錄 ---------- */
  function playedIds() { var r = P.results(), o = {}; S.hist.forEach(function (x) { o[x.id] = 1; }); Object.keys(r).forEach(function (k) { if (byId(k) && !byId(k).serious) o[k] = 1; }); return Object.keys(o).filter(byId); }
  function streak() { var n = 0, d = new Date(); while (S.days.indexOf(DAY(d)) >= 0) { n++; d.setDate(d.getDate() - 1); } return n; }
  function onFinish(t, r) {
    if (t.serious) return;
    var last = S.hist.filter(function (x) { return x.id === t.id; }).pop();
    r._prev = last ? last.t : ''; S.hist = S.hist.concat({ id: t.id, t: r.title, d: Date.now() }).slice(-300); put('hist'); setTimeout(function () { badges(true); }, 2600);
  }
  var LV = [[0, '路過的客人'], [3, '熟客'], [10, '試吃員'], [25, '補貨小幫手'], [50, '夜班店員'], [90, '副店長'], [150, '店長'], [220, '傳說中的老闆']];
  function level(n) { var i = 0; LV.forEach(function (l, k) { if (n >= l[0]) i = k; }); return i; }
  var B = [
    ['first', '第一包', '玩完任何一個測驗', function (c) { return c.n >= 1; }], ['ten', '十包入袋', '玩過 10 個', function (c) { return c.n >= 10; }], ['thirty', '零食成山', '玩過 30 個', function (c) { return c.n >= 30; }], ['hundred', '百包達人', '玩過 100 個', function (c) { return c.n >= 100; }],
    ['fun5', '零食櫃常客', '玩過 5 個趣味測驗', function (c) { return c.fun >= 5; }], ['pro5', '保健櫃常客', '玩過 5 個專業測驗', function (c) { return c.pro >= 5; }], ['lab5', '器材櫃常客', '做過 5 個實驗', function (c) { return c.lab >= 5; }], ['mix', '均衡飲食', '三個櫃子都玩過', function (c) { return c.fun && c.pro && c.lab; }],
    ['again', '再來一包', '同一個測驗玩兩次', function () { var o = {}; return S.hist.some(function (x) { return o[x.id]++ || (o[x.id] = 1, false); }); }], ['three', '三日不見', '連續三天來店裡', function () { return streak() >= 3; }], ['week', '七天全勤', '連續七天來店裡', function () { return streak() >= 7; }],
    ['dex20', '怪獸保母', '圖鑑收集 20 隻', function () { return P.dexN() >= 20; }], ['dex60', '怪獸園長', '圖鑑收集 60 隻', function () { return P.dexN() >= 60; }], ['mus10', '參觀學生', '看過 10 件展品', function () { return S.seen.length >= 10; }], ['mus60', '館員候補', '看過 60 件展品', function () { return S.seen.length >= 60; }], ['musall', '博物館夜貓', '看完全部展品', function () { return S.seen.length >= MUSEUM.length; }],
    ['fav5', '收藏家', '收藏 5 樣東西', function () { return S.fav.length >= 5; }], ['note3', '會想一想', '寫下 3 則心得', function () { return Object.keys(S.note).length >= 3; }], ['breath', '慢慢吐氣', '做一次呼吸練習', function () { return S.use.breathdone; }], ['quiz', '館長的考驗', '博物館小考全對', function () { return S.use.quizfull; }],
    ['cls', '全班一起', '用過全班模式', function () { return S.use.cls; }], ['duo', '默契測試', '跟朋友比過一次', function () { return S.use.duo; }], ['tools', '工具箱', '用過 8 種小工具', function () { return Object.keys(S.use).filter(function (k) { return TOOL[k]; }).length >= 8; }], ['night', '月光客人', '晚上九點後來過', function () { return S.use.night; }]
  ];
  function counts() { var c = { n: 0, fun: 0, pro: 0, lab: 0 }; playedIds().forEach(function (i) { c.n++; c[byId(i).cat]++; }); return c; }
  function badges(tell) { var c = counts(), add = B.filter(function (b) { return S.badge.indexOf(b[0]) < 0 && b[3](c); }); if (!add.length) return; add.forEach(function (b) { S.badge.push(b[0]); }); put('badge'); if (tell) toast('新徽章：' + add.map(function (b) { return b[1]; }).join('、')); }

  /* ---------- 小櫃子 ---------- */
  var TAB = [['', '我的紀錄'], ['badge', '徽章'], ['tool', '小工具'], ['set', '設定']];
  function tabs(k) { return '<nav class="chips" aria-label="小櫃子">' + TAB.map(function (t) { return '<a class="chip" href="#my' + (t[0] ? '-' + t[0] : '') + '"' + (t[0] === k ? ' aria-current="true"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>'; }
  function row(href, art, a, b) { return '<a class="xrow" href="#' + href + '"><span class="xrow__a">' + Art.svg(art) + '</span><span><b>' + esc(a) + '</b><small>' + esc(b) + '</small></span></a>'; }
  function my(arg) {
    var k = arg || '', h = '';
    if (k === 'badge') h = '<p class="xlead">拿到 ' + S.badge.length + ' / ' + B.length + ' 枚。</p><ul class="xbadges">' + B.map(function (b) { var g = S.badge.indexOf(b[0]) >= 0; return '<li class="' + (g ? 'got' : '') + '"><b>' + b[1] + '</b><small>' + (g ? '已拿到：' : '') + b[2] + '</small></li>'; }).join('') + '</ul>';
    else if (k === 'tool') h = TG.map(function (g) { return '<section class="aisle-sec"><h2>' + g[0] + '</h2><div class="xlist">' + g[1].map(function (i) { return row('tool-' + i, TOOL[i][2], TOOL[i][0], TOOL[i][1]); }).join('') + '</div></section>'; }).join('');
    else if (k === 'set') return settings();
    else {
      k = ''; var c = counts(), lv = level(c.n), nx = LV[lv + 1], t = nth(TESTS.filter(function (q) { return !q.serious; }), 1), m = nth(MUSEUM, 7), f = nth(MUSEUM, 23), dq = nth(TESTS, 31), sci = 0; playedIds().forEach(function (i) { sci += byId(i).sci; });
      var cat = window.CATS.map(function (q) { var all = TESTS.filter(function (z) { return z.cat === q.id && !z.serious; }).length; return '<div class="meter"><div class="meter__top"><b>' + esc(q.name) + '</b><span>' + c[q.id] + ' / ' + all + '</span></div><div class="meter__track"><i style="width:' + c[q.id] / all * 100 + '%"></i></div></div>'; }).join('');
      var hist = S.hist.slice(-8).reverse().filter(function (x) { return byId(x.id); }), favT = S.fav.filter(function (i) { return byId(i); }), favM = S.fav.filter(function (i) { return /^x-/.test(i); }).map(function (i) { return MUSEUM.filter(function (z) { return z.id === i.slice(2); })[0]; }).filter(Boolean), nk = Object.keys(S.note).filter(byId), wk = '';
      for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); wk += '<li class="' + (S.days.indexOf(DAY(d)) >= 0 ? 'on' : '') + '">' + '日一二三四五六'[d.getDay()] + '</li>'; }
      h = '<section class="xcard"><p class="kicker">你現在是</p><h2>' + LV[lv][1] + '</h2><p>玩過 ' + c.n + ' 個測驗' + (nx ? '，再 ' + (nx[0] - c.n) + ' 個升為「' + nx[1] + '」' : '，已經沒有更高的職位了') + '。連續來訪 ' + streak() + ' 天。' + (c.n ? '平均吃進 ' + Math.round(sci / c.n) + '% 的科學。' : '') + '</p><ol class="xweek" aria-label="最近七天">' + wk + '</ol></section>' +
        '<section class="aisle-sec"><h2>今天的份</h2><div class="xlist">' + row('test-' + t.id, P.testArt(t), '今日一包：' + t.title, t.hook) + row('museum-x-' + m.id, 'museum-' + m.id, '今日展品：' + m.name, m.what) + '</div><p class="xsay"><b>今日冷知識</b>' + esc(f.name + '：' + f.fact) + '</p><p class="xsay"><b>今日聊聊</b>' + esc(dq.discuss[0]) + '</p></section>' +
        '<div class="folds">' + P.fold('各櫃完成度', '<div class="meters">' + cat + '</div>') +
        P.fold('最近玩過', hist.length ? '<div class="xlist">' + hist.map(function (x) { var q = byId(x.id); return row((P.results()[x.id] ? 'result-' : 'test-') + x.id, P.testArt(q), x.t, q.title + '・' + new Date(x.d).toLocaleDateString('zh-TW')); }).join('') + '</div>' : '<p>還沒有紀錄。</p>') +
        P.fold('收藏（' + S.fav.length + '）', (favT.length || favM.length ? '<div class="xlist">' + favT.map(function (i) { return row('test-' + i, P.testArt(byId(i)), byId(i).title, byId(i).hook); }).join('') + favM.map(function (z) { return row('museum-x-' + z.id, 'museum-' + z.id, z.name, z.what); }).join('') + '</div>' : '<p>在測驗或展品裡按「收藏」，就會放到這裡。</p>') + (favT.length ? '<p>老師可以把收藏的測驗做成一個連結，學生打開就是這份清單。</p>' + btn('複製課堂包連結', 'pack') : '')) +
        P.fold('心得筆記（' + nk.length + '）', nk.length ? nk.map(function (i) { return '<p><b>' + esc(byId(i).title) + '</b><br>' + esc(S.note[i]) + '</p>'; }).join('') : '<p>結果頁的「更多」裡可以寫一句心得。</p>') + '</div>';
    }
    main.innerHTML = '<div class="wrap page xmy">' + h1('小櫃子', '你的東西都放在這裡，只存在這台裝置。') + tabs(k) + h + '</div>';
  }
  acts.pack = function () { copy(link('pack-' + S.fav.filter(byId).slice(0, 20).join('-')), '課堂包連結已複製'); };
  function link(h) { return location.href.split('#')[0] + '#' + h; }
  function copy(t, msg) { var fail = function () { modal('請自己複製這段文字', '<textarea class="copybox" readonly>' + esc(t) + '</textarea>'); }; try { navigator.clipboard.writeText(t).then(function () { toast(msg); }, fail); } catch (e) { fail(); } }
  function modal(t, body) { var d = document.createElement('dialog'); d.className = 'xdlg'; d.innerHTML = '<h2>' + t + '</h2>' + body + '<div class="btnrow"><button type="button" class="btn">關閉</button></div>'; document.body.appendChild(d); $('.btnrow .btn', d).addEventListener('click', function () { d.close(); }); d.addEventListener('close', function () { d.remove(); }); d.showModal(); return d; }

  /* ---------- 設定 ---------- */
  function apply() { var c = document.documentElement.classList; c.toggle('fs1', opt.size === 1); c.toggle('fs2', opt.size === 2); c.toggle('hc', opt.contrast); c.toggle('still', opt.still); c.toggle('warm', opt.warm); if (Music.vol) Music.vol(opt.vol / 100); if (Music.pin) Music.pin(opt.song || null); }
  function setOpt(k, v) { opt[k] = v; save('bco.opt', opt); apply(); }
  function settings() {
    var sw = function (k, t, d) { return '<label class="xset"><span><b>' + t + '</b><small>' + d + '</small></span><input type="checkbox" data-o="' + k + '"' + (opt[k] ? ' checked' : '') + '></label>'; };
    main.innerHTML = '<div class="wrap page xmy narrow">' + h1('小櫃子') + tabs('set') +
      '<label class="xset"><span><b>字的大小</b><small>整個網站一起變</small></span><select data-o="size"><option value="0">一般</option><option value="1">大</option><option value="2">特大</option></select></label>' + sw('contrast', '加深文字', '小字改成最深的顏色') + sw('still', '減少動畫', '怪獸和轉場都安靜一點') + sw('warm', '暖色畫面', '螢幕看久了比較舒服') + sw('read', '自動朗讀題目', '翻到新題目時唸出來，嚴肅量表除外') +
      '<label class="xset"><span><b>音樂音量</b><small>右上角可以直接開關音樂</small></span><input type="range" min="0" max="100" step="5" data-o="vol" value="' + opt.vol + '"></label><label class="xset"><span><b>點歌</b><small>指定同一首，或讓它跟著頁面換</small></span><select data-o="song"><option value="">跟著頁面換</option><option value="shop">逛店</option><option value="quiz">作答</option><option value="museum">博物館</option></select></label>' +
      '<div class="folds">' + P.fold('換裝置：備份與還原', '<p>把紀錄存成一段文字，到另一台裝置貼上。嚴肅量表的分數從來不會存，所以也不在裡面。</p><div class="btnrow">' + btn('複製備份', 'export') + btn('貼上還原', 'import') + '</div>') +
      P.fold('鍵盤快捷鍵', '<ul><li><span class="kbd">1</span>～<span class="kbd">9</span> 選答案，<span class="kbd">←</span> 回上一題</li><li><span class="kbd">/</span> 找測驗，<span class="kbd">m</span> 開關音樂，<span class="kbd">r</span> 隨機一包沒玩過的</li></ul>') + P.fold('清除紀錄', '<p>會清掉測驗結果、圖鑑、收藏、心得和徽章。</p><button type="button" class="btn btn--paper" data-act="wipe">清除這台裝置上的紀錄</button>') + '</div></div>';
    $$('[data-o]').forEach(function (e) { var k = e.getAttribute('data-o'); if (k === 'size' || k === 'song') e.value = opt[k]; e.addEventListener(k === 'vol' ? 'input' : 'change', function () { setOpt(k, e.type === 'checkbox' ? e.checked : k === 'song' ? e.value : +e.value); }); });
  }
  var KEYS = ['dex', 'res', 'fav', 'hist', 'note', 'seen', 'days', 'use', 'badge'];
  acts['export'] = function () { var o = {}; KEYS.forEach(function (k) { var v = load('bco.' + k, null); if (v) o[k] = v; }); copy(JSON.stringify(o), '備份已複製，請貼到安全的地方'); };
  acts['import'] = function () {
    var d = modal('貼上備份文字', '<p>會取代這台裝置目前的紀錄。</p><textarea class="copybox" aria-label="備份文字"></textarea><button type="button" class="btn btn--red" id="ximp">還原</button><p id="xerr" role="alert"></p>');
    $('#ximp', d).addEventListener('click', function () { var o; try { o = JSON.parse($('textarea', d).value); } catch (e) { o = null; } var arr = { fav: 1, hist: 1, seen: 1, days: 1, badge: 1 }; if (!o || typeof o !== 'object' || !KEYS.some(function (k) { return o[k]; }) || !KEYS.every(function (k) { return o[k] == null || (typeof o[k] === 'object' && Array.isArray(o[k]) === !!arr[k]); })) { $('#xerr', d).textContent = '這段文字不是本店的備份，沒有改動任何東西。'; return; } KEYS.forEach(function (k) { if (o[k]) save('bco.' + k, o[k]); }); location.hash = 'my'; location.reload(); });
  };
  function wipe() { KEYS.forEach(function (k) { try { localStorage.removeItem('bco.' + k); } catch (e) { /* 忽略 */ } }); S.fav = []; S.hist = []; S.note = {}; S.seen = []; S.days = [DAY()]; S.use = {}; S.badge = []; }

  /* ---------- 收藏、分享、朗讀 ---------- */
  var favBtn = function (id) { var g = S.fav.indexOf(id) >= 0; return '<button type="button" class="btn btn--paper btn--sm" data-x="fav:' + id + '" aria-pressed="' + g + '">' + (g ? '★ 已收藏' : '☆ 收藏') + '</button>'; };
  acts.fav = function (id, b) { var i = S.fav.indexOf(id); if (i < 0) S.fav.push(id); else S.fav.splice(i, 1); put('fav'); b.textContent = i < 0 ? '★ 已收藏' : '☆ 收藏'; b.setAttribute('aria-pressed', i < 0); badges(true); };
  acts.share = function (id) { copy(link('test-' + id), '測驗連結已複製'); };
  function speak(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; u.rate = .95; speechSynthesis.speak(u); return true; } catch (e) { toast('這個瀏覽器不能朗讀'); } }
  function hush() { try { speechSynthesis.cancel(); } catch (e) { /* 忽略 */ } }
  acts.say = function () { var q = $('#qtext'); if (q) speak(q.textContent + '。' + $$('.opt').map(function (o, i) { return (i + 1) + '，' + o.lastChild.textContent; }).join('。')); };
  function onQ(t) { if (opt.read && !t.serious) acts.say(); }
  function testMore(t) { var q = t.cat !== 'lab' && t.mode === 'type'; return P.fold('更多玩法', '<div class="btnrow">' + favBtn(t.id) + btn('複製連結', 'share:' + t.id, 'btn--paper btn--sm') + (q ? '<a class="btn btn--paper btn--sm" href="#class-' + t.id + '">全班模式</a>' : '') + '</div>' + (q ? '<p class="xhint">全班模式：投影在前面，大家舉手，老師按人數。</p>' : '')); }

  /* ---------- 結果頁的「更多」 ---------- */
  function resultMore(t, r) {
    if (t.serious) return '';
    var th = window.THEMES[t.cat].filter(function (x) { return x[2].split(' ').indexOf(t.id) >= 0; })[0], pl = playedIds(), near = th ? th[2].split(' ').filter(function (i) { return i !== t.id && byId(i); }) : [], fresh = near.filter(function (i) { return pl.indexOf(i) < 0; }), rec = P.shuffle(fresh.length >= 2 ? fresh : near).slice(0, 2);
    return P.fold('更多', (r._prev ? '<p>' + (r._prev === r.title ? '上次也是「' + esc(r._prev) + '」，很穩定。' : '上次是「' + esc(r._prev) + '」，這次換了一隻。心情和最近的事都會影響答案。') + '</p>' : '') +
      '<div class="btnrow">' + btn('存成圖片', 'png:' + t.id, 'btn--paper btn--sm') + (r._a ? btn('找朋友比一比', 'duo:' + t.id, 'btn--paper btn--sm') : '') + favBtn(t.id) + '</div>' +
      '<label class="xnote"><b>寫一句心得</b><textarea id="xnote" maxlength="200" rows="2" placeholder="哪裡像你，哪裡不像？">' + esc(S.note[t.id] || '') + '</textarea></label><div class="btnrow">' + btn('存到小櫃子', 'note:' + t.id, 'btn--paper btn--sm') + '</div>') +
      (rec.length ? P.fold('旁邊的架上還有', '<div class="xlist">' + rec.map(function (i) { return row('test-' + i, P.testArt(byId(i)), byId(i).title, byId(i).hook); }).join('') + '</div>') : '');
  }
  acts.note = function (id) { var v = $('#xnote').value.trim(); if (v) S.note[id] = v; else delete S.note[id]; put('note'); toast(v ? '心得存好了，只在這台裝置' : '心得已清掉'); badges(true); };
  acts.png = function (id) {
    var t = byId(id), r = P.results()[id], cv = document.createElement('canvas'), c = cv.getContext('2d'), im = new Image(); cv.width = 1080; cv.height = 1350; var s = Art.svg(Art.has(r.art) ? r.art : P.testArt(t)).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="672"');
    var F = '"Chiron GoRound TC","Noto Sans TC","Microsoft JhengHei",sans-serif', lines = function (txt, y, size, lh, max) { c.font = '900 ' + size + 'px ' + F; var l = '', out = []; txt.split('').forEach(function (ch) { if (c.measureText(l + ch).width > 900) { out.push(l); l = ch; } else l += ch; }); out.push(l); out.slice(0, max).forEach(function (q, i) { c.fillText(q, 540, y + i * lh); }); return y + Math.min(out.length, max) * lh; };
    im.onload = function () {
      c.fillStyle = '#ffc928'; c.fillRect(0, 0, 1080, 1350); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(540, 480, 390, 0, 7); c.fill(); var k = Math.min(700 / im.width, 640 / im.height); c.drawImage(im, 540 - im.width * k / 2, 480 - im.height * k / 2, im.width * k, im.height * k);
      c.fillStyle = '#1c1a17'; c.textAlign = 'center'; var y = lines(r.title, 985, 76, 88, 2); y = lines(r.tagline, y + 4, 40, 56, 2); lines('〈' + t.title + '〉科學含量 ' + t.sci + '%', 1250, 34, 40, 1); lines('腦內福利社', 1310, 34, 40, 1);
      cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '腦內福利社-' + t.title + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast('圖片存好了'); }, 'image/png'); };
    im.onerror = function () { toast('圖片做不出來，請改用螢幕截圖'); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  };

  /* ---------- 朋友比一比：答案編在網址裡，不經過任何伺服器 ---------- */
  acts.duo = function (id) { copy(link('duo-' + id + '-' + P.results()[id]._a), '比一比連結已複製，傳給朋友吧'); };
  function duo(arg) {
    var m = /^([a-z0-9]+)-([0-8]+)$/.exec(arg || ''), t = m && byId(m[1]); if (!t || t.mode !== 'type' || m[2].length !== t.items.length) return P.notfound();
    var A = m[2].split('').map(Number); if (A.some(function (v, i) { return v >= t.items[i].o.length; })) return P.notfound();
    var fr = Core.score(t, A), me = P.results()[t.id], h = '<div class="wrap page narrow">' + h1(t.title, '朋友傳來一份結果，看看你們像不像。') + '<div class="xduo"><div>' + Art.svg(fr.art) + '<p class="kicker">朋友</p><h2>' + esc(me && me._a ? fr.title : '先保密') + '</h2></div>';
    if (me && me._a) { var B2 = me._a.split('').map(Number), same = A.filter(function (v, i) { return v === B2[i]; }).length; used('duo'); h += '<div>' + Art.svg(me.art) + '<p class="kicker">你</p><h2>' + esc(me.title) + '</h2></div></div><p class="xbig">' + A.length + ' 題裡，你們有 ' + same + ' 題選一樣</p><p>' + (same >= A.length - 1 ? '幾乎是同一個人，請確認對方不是鏡子。' : same >= A.length / 2 ? '有共同語言，也有可以吵的地方。' : '差很多。這種朋友會帶你去沒去過的店。') + '</p><div class="folds">' + P.fold('一題一題看', t.items.map(function (it, i) { return '<p><b>' + esc(it.q) + '</b><br>朋友：' + esc(it.o[A[i]][0]) + '<br>你：' + esc(it.o[B2[i]][0]) + '</p>'; }).join('')) + '</div>' + btn('把我的也傳回去', 'duo:' + t.id); }
    else h += '</div><p>你也玩一次，再打開這個連結，就能看到比較。</p><div class="btnrow"><a class="btn btn--red btn--big" href="#play-' + t.id + '">換我玩</a></div>';
    if (!(me && me._a)) S.duo = arg; main.innerHTML = h + '</div>';
  }
  function duoBack(t) { return S.duo && S.duo.split('-')[0] === t.id ? '<a class="btn btn--red" href="#duo-' + S.duo + '">看跟朋友的比較</a>' : ''; }

  /* ---------- 課堂包 ---------- */
  function pack(arg) { var l = (arg || '').split('-').map(byId).filter(Boolean).slice(0, 20), done = playedIds(); if (!l.length) return P.notfound(); main.innerHTML = '<div class="wrap page">' + h1('課堂包', '老師幫你挑了 ' + l.length + ' 包。不用全部玩完，也不用告訴別人結果。') + '<div class="xlist">' + l.map(function (t) { return row('test-' + t.id, P.testArt(t), (done.indexOf(t.id) >= 0 ? '✓ ' : '') + t.title, t.hook); }).join('') + '</div></div>'; }

  /* ---------- 全班模式 ---------- */
  function cls(id) {
    var t = byId(id); if (!t || t.mode !== 'type') return P.notfound(); var i = 0, sum = {}, all = 0; t.order.forEach(function (k) { sum[k] = 0; });
    function show() {
      if (i === t.items.length) return end(); var it = t.items[i], n = it.o.map(function () { return 0; });
      main.innerHTML = '<div class="wrap page xclass"><p class="kicker">全班模式・' + esc(t.title) + '　' + (i + 1) + ' / ' + t.items.length + '</p><h1 tabindex="-1">' + esc(it.q) + '</h1><ol>' + it.o.map(function (o, k) { return '<li><span>' + esc(o[0]) + '</span><span class="xstep"><button type="button" aria-label="減一人" data-k="' + k + '" data-v="-1">−</button><b>0</b><button type="button" aria-label="加一人" data-k="' + k + '" data-v="1">＋</button></span></li>'; }).join('') + '</ol><div class="btnrow"><button type="button" class="btn btn--red btn--big" id="xnext">' + (i === t.items.length - 1 ? '看全班結果' : '下一題') + '</button><a class="btn btn--paper" href="#test-' + t.id + '">離開</a></div></div>';
      $$('.xstep button').forEach(function (b) { b.addEventListener('click', function () { var k = +b.getAttribute('data-k'); n[k] = Math.max(0, n[k] + +b.getAttribute('data-v')); $('b', b.parentNode).textContent = n[k]; }); });
      on('#xnext', 'click', function () { it.o.forEach(function (o, k) { sum[o[1]] += n[k]; all += n[k]; }); i++; show(); window.scrollTo(0, 0); });
    }
    function end() { if (!all) { main.innerHTML = '<div class="wrap page">' + h1('還沒有人舉手', '每個選項旁邊的＋可以記人數。') + '<a class="btn" href="#test-' + t.id + '">回測驗</a></div>'; return; } used('cls'); var o = t.order.slice().sort(function (a, b) { return sum[b] - sum[a]; }), w = t.results[o[0]]; main.innerHTML = '<div class="wrap page xclass"><p class="kicker">你們班是</p><h1 tabindex="-1">' + esc(w[0]) + '</h1><p class="xbig">' + esc(w[1]) + '</p><div class="meters">' + o.map(function (k) { return '<div class="meter"><div class="meter__top"><b>' + esc(t.results[k][0]) + '</b><span>' + sum[k] + ' 票</span></div><div class="meter__track"><i style="width:' + sum[k] / all * 100 + '%"></i></div></div>'; }).join('') + '</div><div class="folds">' + P.fold('一起聊聊', '<p>' + t.discuss.map(esc).join('</p><p>') + '</p>') + '</div></div>'; P.confetti(innerWidth / 2, innerHeight / 3, 60); }
    show();
  }

  /* ---------- 小工具：一個畫面一件事 ---------- */
  var ICE = '如果週末多一天，你會拿來做什麼？|你最近學會的一件小事是什麼？|哪一種味道會讓你想起小時候？|你的手機裡最常用的功能是什麼？|如果能和一種動物聊天，你選誰？|你收過最奇怪的禮物是什麼？|哪個聲音讓你覺得很放鬆？|你有什麼沒什麼用但很得意的技能？|如果學校可以多一門課，你想要什麼課？|下雨天你最想做什麼？|哪一部作品你看過三次以上？|你心目中完美的早餐有什麼？|你最喜歡家裡的哪個角落？|如果要替今天取一個標題，會是什麼？|你小時候相信過什麼好笑的事？|最近誰讓你笑了？'.split('|');
  var DU = '會飛但只能離地十公分|會隱形但會一直打噴嚏;永遠不用睡覺|睡著時可以選夢;回到昨天|偷看明天;只能用唱的說話|只能用跳的走路;一年份的飲料|一年份的點心;住在樹屋|住在船屋;跟貓互換一天|跟老師互換一天;記得所有事|可以選擇忘記;永遠夏天|永遠冬天;有三個分身但都很懶|有一個分身但很愛講話;會跟植物說話|會跟機器說話;書都變成電影|電影都變成書'.split(';');
  var EMO = '期待:還沒發生，心已經先到了|委屈:明明不是那樣，卻沒有機會說|鬆一口氣:原來肩膀一直是聳著的|悵然:結束了，還想多待一下|煩躁:每個聲音都太大聲|感動:胸口暖暖的，說不出話|尷尬:很想變成牆壁的一部分|嫉妒:也想要，又不想承認|平靜:沒有什麼事需要現在解決|失落:伸手，發現那裡空了|興奮:腳自己在抖|內疚:想回到那一刻重來|孤單:旁邊有人，還是覺得遠|自豪:偷偷再看一次自己的作品|茫然:路很多，不知道往哪走|感謝:有人把你放在心上|緊張:手心濕濕，時間變快|無聊:時鐘好像壞了'.split('|');
  var TOOL = {
    breathe: ['慢慢吐氣', '跟著圓圈呼吸五次', 'balloonrisk', function (b) { b.innerHTML = '<div class="xbreath"><i></i><b>準備好了嗎</b></div>' + btn('開始', 'go'); acts.go = function (_, q) { q.hidden = true; var n = 0, i = $('.xbreath i'), l = $('.xbreath b'); var s = function () { if (n === 5) { l.textContent = '完成了。身體有沒有鬆一點？'; used('breathdone'); q.hidden = false; q.textContent = '再一次'; return; } n++; l.textContent = '吸氣　' + n + ' / 5'; i.className = 'in'; P.later(function () { l.textContent = '慢慢吐氣'; i.className = 'out'; P.later(s, 6000); }, 4000); }; s(); }; }],
    five: ['五感找一找', '覺得很慌時，把注意力帶回來', 'eye' , function (b) { var Q = ['說出 5 樣你看得到的東西', '摸摸 4 樣你碰得到的東西', '聽聽看，找出 3 種聲音', '聞聞看，有哪 2 種味道', '感覺 1 個嘴巴裡的味道']; var i = 0; var s = function () { b.innerHTML = '<p class="xbig">' + (Q[i] || '你在這裡。腳踩著地，這樣就很好。') + '</p>' + (i < 5 ? btn('找到了', 'go') : ''); }; acts.go = function () { i++; s(); }; s(); }],
    shred: ['煩惱碎紙機', '寫下來，按一下就沒了', 'todo', function (b) { b.innerHTML = '<textarea class="copybox" id="xt" aria-label="煩惱" placeholder="寫什麼都可以，不會儲存"></textarea>' + btn('丟進碎紙機', 'go', 'btn--red') + '<p class="xhint">內容不會存，也不會傳出去。如果這件事一直壓著你，找一個信任的人說。</p>'; acts.go = function () { var t = $('#xt'); if (!t.value.trim()) return toast('先寫一點點'); t.classList.add('shred'); P.Snd.play('shut'); P.later(function () { t.value = ''; t.classList.remove('shred'); toast('碎掉了'); }, P.still() ? 50 : 900); }; }],
    good: ['三件好事', '睡前想一想今天', 'thanks', function (b) { b.innerHTML = [1, 2, 3].map(function (n) { return '<label class="xnote"><b>第 ' + n + ' 件</b><input class="xin" maxlength="60" placeholder="很小的也算"></label>'; }).join('') + btn('唸給自己聽', 'go') + '<p class="xhint">離開這頁就消失。想留著，可以抄在本子上。</p>'; acts.go = function () { var v = $$('.xin').map(function (i) { return i.value.trim(); }).filter(Boolean); if (v.length) speak('今天的好事：' + v.join('。')); else toast('先寫一件'); }; }],
    thermo: ['心情溫度計', '替現在的感覺量個溫度', 'sunny', function (b) { var W = ['結冰了，先裹好毯子，不用說話', '有點冷，找杯熱的喝', '不冷不熱，剛剛好', '暖暖的，適合做喜歡的事', '很燙，可能是開心，也可能是生氣']; b.innerHTML = '<p class="xbig" id="xw">' + W[2] + '</p><input type="range" id="xr" min="0" max="4" value="2" aria-label="心情溫度"><p class="xhint">不會儲存。如果冰了好多天，找輔導老師或信任的人聊聊。</p>'; on('#xr', 'input', function () { $('#xw').textContent = W[+this.value]; }); }],
    emo: ['情緒詞典', '說不出來的感覺，可能有名字', 'comfort', function (b) { var s = function () { var e = P.pick(EMO).split(':'); b.innerHTML = '<p class="xbig">' + e[0] + '</p><p>' + e[1] + '</p>' + btn('換一個', 'go'); }; acts.go = s; s(); }],
    rain: ['窗外的雨', '程式做的雨聲，適合發呆', 'rainy', function (b) { var ctx = null; b.innerHTML = btn('開始下雨', 'go', 'btn--big'); var stop = function () { if (ctx) { ctx.close(); ctx = null; Music.set(P.musOn()); } }; acts.go = function (_, q) { if (ctx) { stop(); q.textContent = '開始下雨'; return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return toast('這個瀏覽器不能播放聲音'); } Music.set(false); var n = ctx.sampleRate * 4, bf = ctx.createBuffer(1, n, ctx.sampleRate), d = bf.getChannelData(0), l = 0; for (var i = 0; i < n; i++) { l = l * .96 + (Math.random() * 2 - 1) * .04; d[i] = l * 3; } for (i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000); var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bf; s.loop = true; s.loopEnd = (n - 4000) / ctx.sampleRate; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = .35; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(); q.textContent = '雨停'; }; P.cleanup(stop); }],
    focus: ['專注烤箱', '25 分鐘，烤一件事', 'focuszone', function (b) { timer(b, [[25, '25 分鐘'], [15, '15 分鐘'], [5, '休息 5 分鐘']], '烤好了，起來走一走'); }],
    count: ['課堂倒數', '投影在前面，大家都看得到', 'timesense', function (b) { timer(b, [[1, '1 分鐘'], [3, '3 分鐘'], [5, '5 分鐘'], [10, '10 分鐘']], '時間到'); }],
    number: ['抽號碼', '抽過的不會重複', 'dotcount', function (b) { var left = []; b.innerHTML = '<label class="xnote"><b>一共幾號</b><input class="xin" id="xn" type="number" min="1" max="99" value="30"></label><p class="xhuge" id="xo">?</p><p id="xl"></p>' + btn('抽一個', 'go', 'btn--red btn--big'); var fill = function () { left = []; for (var i = 1; i <= Math.min(99, Math.max(1, +$('#xn').value || 1)); i++) left.push(i); $('#xl').textContent = '還有 ' + left.length + ' 個號碼'; }; fill(); on('#xn', 'input', fill); acts.go = function () { if (!left.length) { fill(); toast('全部抽完了，重新開始'); } $('#xo').textContent = left.splice(Math.floor(Math.random() * left.length), 1)[0]; $('#xl').textContent = '還有 ' + left.length + ' 個號碼'; P.Snd.play('drop'); }; }],
    group: ['分組機', '貼上名字或只填人數', 'belong', function (b) { b.innerHTML = '<label class="xnote"><b>名字（一行一個）或總人數</b><textarea class="copybox" id="xt" placeholder="例如 28"></textarea></label><label class="xnote"><b>分成幾組</b><input class="xin" id="xg" type="number" min="2" max="12" value="6"></label>' + btn('分組', 'go', 'btn--red') + '<div id="xo" class="xgroups"></div><p class="xhint">名字不會儲存。</p>'; acts.go = function () { var v = $('#xt').value.trim(), l = /^\d+$/.test(v) ? Array.from({ length: Math.min(99, +v) }, function (_, i) { return (i + 1) + ' 號'; }) : v.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean), g = Math.min(12, Math.max(2, +$('#xg').value || 2)); if (l.length < g) return toast('人數要比組數多'); l = P.shuffle(l); $('#xo').innerHTML = Array.from({ length: g }, function (_, i) { return '<div><b>第 ' + (i + 1) + ' 組</b><p>' + l.filter(function (_, k) { return k % g === i; }).map(esc).join('、') + '</p></div>'; }).join(''); }; }],
    vote: ['舉手計票', '臨時想問大家的時候', 'anyquestion', function (b) { b.innerHTML = '<div class="xclass"><ol>' + ['贊成', '反對', '還在想'].map(function (n) { return '<li><input class="xin" value="' + n + '" aria-label="選項名稱"><span class="xstep"><button type="button" data-v="-1" aria-label="減一人">−</button><b>0</b><button type="button" data-v="1" aria-label="加一人">＋</button></span></li>'; }).join('') + '</ol></div>' + btn('歸零', 'go'); $$('.xstep button').forEach(function (q) { q.addEventListener('click', function () { var o = $('b', q.parentNode); o.textContent = Math.max(0, +o.textContent + +q.getAttribute('data-v')); }); }); acts.go = function () { $$('.xstep b').forEach(function (o) { o.textContent = 0; }); }; }],
    talk: ['討論題抽卡', '全站的討論題都在這疊', 'groupchat', function (b) { var s = function () { var t = P.pick(TESTS); b.innerHTML = '<p class="xbig">' + esc(P.pick(t.discuss)) + '</p><p><a href="#test-' + t.id + '">來自「' + esc(t.title) + '」</a></p>' + btn('再抽一張', 'go', 'btn--red'); }; acts.go = s; s(); }],
    ice: ['破冰題', '不熟的人也答得出來', 'coldjoke', function (b) { var i = Math.floor(Math.random() * ICE.length), s = function () { b.innerHTML = '<p class="xbig">' + ICE[i++ % ICE.length] + '</p>' + btn('下一題', 'go', 'btn--red') + '<p class="xhint">不想回答可以說「跳過」。</p>'; }; acts.go = s; s(); }],
    either: ['二選一', '兩個都很怪，還是要選', 'whatever', function (b) { var i = Math.floor(Math.random() * DU.length), s = function () { var d = DU[i++ % DU.length].split('|'); b.innerHTML = '<p>你比較想要</p><div class="xtwo">' + d.map(function (o) { return btn(o, 'pick2', 'btn--big'); }).join('<span>還是</span>') + '</div>' + btn('下一題', 'go'); }; acts.pick2 = function (_, q) { $$('.xtwo .btn').forEach(function (z) { z.classList.toggle('btn--red', z === q); }); }; acts.go = s; s(); }],
    coin: ['猶豫硬幣', '丟出去的瞬間，你就知道想要哪個', 'coinflip', function (b) { b.innerHTML = '<label class="xnote"><b>正面</b><input class="xin" value="去" maxlength="20"></label><label class="xnote"><b>反面</b><input class="xin" value="不去" maxlength="20"></label><p class="xhuge" id="xo">?</p>' + btn('丟', 'go', 'btn--red btn--big') + '<p class="xhint" id="xh"></p>'; acts.go = function () { $('#xo').textContent = P.pick($$('.xin')).value || '（空白）'; $('#xh').textContent = '看到結果，你鬆了一口氣還是有點失望？那個感覺比硬幣準。'; P.Snd.play('drop'); }; }]
  };
  TOOL.five[2] = 'blindlab';
  var TG = [['讓心情緩一緩', ['breathe', 'five', 'shred', 'good', 'thermo', 'emo', 'rain', 'focus']], ['上課用得到', ['count', 'number', 'group', 'vote', 'talk']], ['聊天用', ['ice', 'either', 'coin']]];
  function timer(b, L, done) {
    var end = 0, iv = 0, left = 0; b.innerHTML = '<p class="xhuge" id="xo">00:00</p><div class="btnrow">' + L.map(function (l) { return btn(l[1], 'go:' + l[0]); }).join('') + btn('暫停', 'hold') + '</div>';
    var draw = function (ms) { var s = Math.ceil(ms / 1000); $('#xo').textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }, tick = function () { left = end - Date.now(); if (left <= 0) { clearInterval(iv); iv = 0; left = 0; draw(0); P.Snd.play('win'); toast(done); return; } draw(left); };
    acts.go = function (m) { clearInterval(iv); end = Date.now() + m * 6e4; iv = setInterval(tick, 250); tick(); $('[data-x="hold"]').textContent = '暫停'; }; acts.hold = function (_, q) { if (iv) { clearInterval(iv); iv = 0; q.textContent = '繼續'; } else if (left > 0) { end = Date.now() + left; iv = setInterval(tick, 250); q.textContent = '暫停'; } }; P.cleanup(function () { clearInterval(iv); });
  }
  function tool(id) { var t = Object.prototype.hasOwnProperty.call(TOOL, id) && TOOL[id]; if (!t) return P.notfound(); main.innerHTML = '<div class="wrap page narrow xtool"><a class="back" href="#my-tool">← 小工具</a>' + h1(t[0], t[1]) + '<div class="xbox"></div></div>'; t[3]($('.xbox')); used(id); }

  /* ---------- 博物館加值 ---------- */
  function musTop() { return '<label class="find"><span>找展品</span><input type="search" id="mfind" placeholder="例如：記憶、佛洛伊德、1971" autocomplete="off"></label><p class="xmus">看過 ' + S.seen.length + ' / ' + MUSEUM.length + ' 件　<a href="#museum-x-' + P.pick(MUSEUM).id + '">隨便帶我看一件</a>　<a href="#museum-time">照年代看</a>　<a href="#museum-quiz">館長小考</a></p>'; }
  function musSeen(id) { if (S.seen.indexOf(id) < 0) { S.seen.push(id); put('seen'); badges(true); } }
  function musExtra(m) { return '<div class="btnrow">' + btn('唸給我聽', 'guide:' + m.id, 'btn--paper btn--sm') + favBtn('x-' + m.id) + '</div>'; }
  acts.guide = function (id) { var m = MUSEUM.filter(function (x) { return x.id === id; })[0]; speak(m.name + '。' + m.what + m.fact); };
  document.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('exhibit') && d.open) { musSeen(d.getAttribute('data-id')); d.classList.add('seen'); } }, true);
  function year(m) { var y = m.year, c = /^(\d+)(?:[–-]\d+)?/.exec(y), n; if (/史前/.test(y)) return -5000; if (/古希臘/.test(y)) return -400; if (/古代/.test(y)) return -100; if ((n = /(\d+)\s*世紀/.exec(y))) return (n[1] - 1) * 100 + (/末/.test(y) ? 90 : /中/.test(y) ? 50 : 1); return c && +c[1] > 1000 ? +c[1] : null; }
  function musTime() { var g = {}, L = MUSEUM.map(function (m) { return [year(m), m]; }).filter(function (x) { return x[0] !== null; }).sort(function (a, b) { return a[0] - b[0]; }); L.forEach(function (x) { var k = x[0] < 1000 ? '很久以前' : x[0] < 1800 ? '1800 年以前' : x[0] < 1900 ? '1800 年代' : Math.floor(x[0] / 20) * 20 + '～' + (Math.floor(x[0] / 20) * 20 + 19); (g[k] = g[k] || []).push(x[1]); }); main.innerHTML = '<div class="museum dark"><div class="wrap"><a class="back" href="#museum">← 博物館</a><h1 tabindex="-1">照年代看</h1><div class="folds">' + Object.keys(g).map(function (k) { return P.fold(k + '（' + g[k].length + '）', '<ul class="xtime">' + g[k].map(function (m) { return '<li><a href="#museum-x-' + m.id + '"><b>' + esc(m.year) + '</b>' + esc(m.name) + '</a></li>'; }).join('') + '</ul>'); }).join('') + '</div></div></div>'; }
  function musQuiz() { var n = 0, i = 0, Q = P.shuffle(MUSEUM).slice(0, 5); var show = function () { if (i === 5) { if (n === 5) used('quizfull'); main.innerHTML = '<div class="museum dark"><div class="wrap"><h1 tabindex="-1">答對 ' + n + ' / 5</h1><p class="xbig">' + (n === 5 ? '館長把鑰匙交給你保管一天。' : n >= 3 ? '你可以帶團了，只要遊客別問太細。' : '沒關係，館長第一天上班也走錯館。') + '</p><div class="btnrow"><a class="btn" href="#museum">回博物館</a></div></div></div>'; return; } var m = Q[i], o = P.shuffle([m].concat(P.shuffle(MUSEUM.filter(function (x) { return x.hall === m.hall && x !== m; })).slice(0, 2))); main.innerHTML = '<div class="museum dark"><div class="wrap narrow"><a class="back" href="#museum">← 博物館</a><h1 tabindex="-1">館長小考 ' + (i + 1) + ' / 5</h1><p class="xbig">' + esc(m.what) + '</p><p>這是哪一件？</p><div class="xopts">' + o.map(function (x) { return btn(esc(x.name), 'ansm:' + x.id); }).join('') + '</div><p id="xo" role="status"></p></div></div>'; var ok = true; acts.ansm = function (id) { if (!ok) return; ok = false; if (id === m.id) n++; i++; $('#xo').innerHTML = (id === m.id ? '答對了。' : '是「' + esc(m.name) + '」。') + esc(m.fact) + '<br><br>' + btn('下一題', 'nextm', ''); }; }; acts.nextm = show; show(); }

  /* ---------- 逛店：只看沒玩過、排序、隨機 ---------- */
  function filterBar() { return '<details class="xfilter"><summary>篩選與排序</summary><div class="chips"><button type="button" class="chip" id="xnew" aria-pressed="false">只看沒玩過的</button><button type="button" class="chip" id="xsci" aria-pressed="false">科學含量高的在前</button><button type="button" class="chip" id="xfun" aria-pressed="false">純娛樂的在前</button><button type="button" class="chip" data-x="fresh">隨機一包沒玩過的</button></div></details>'; }
  acts.fresh = function () { var p = playedIds(), l = TESTS.filter(function (t) { return !t.serious && p.indexOf(t.id) < 0; }); location.hash = 'test-' + P.pick(l.length ? l : TESTS).id; };
  document.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]') || /^#play-/.test(location.hash)) return; if (e.key === '/') { e.preventDefault(); if ($('#find')) $('#find').focus(); else { location.hash = 'shelf'; setTimeout(function () { var f = $('#find'); if (f) f.focus(); }, 60); } } else if (e.key === 'm') $('#mus').click(); else if (e.key === 'r') acts.fresh(); });
  apply(); if (new Date().getHours() >= 21) S.use.night = 1; badges(false);
  return { routes: { my: my, tool: tool, 'class': cls, duo: duo, pack: pack }, onFinish: onFinish, onQ: onQ, hush: hush, wipe: wipe, still: function () { return opt.still; }, testMore: testMore, resultMore: resultMore, duoBack: duoBack, musTop: musTop, musExtra: musExtra, seen: function (i) { return S.seen.indexOf(i) >= 0; }, musTime: musTime, musQuiz: musQuiz, filterBar: filterBar, played: playedIds };
};
