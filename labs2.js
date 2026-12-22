/* 第三批：十個實驗。共用工具來自 labs.js 的 window.LabKit */
(() => {
  const { lab, bar, tap, res, rnd, shuffle, mean, median, clamp, ms, few } = window.LabKit;
  const sec = v => (v / 1000).toFixed(1) + ' 秒';
  const M = (label, pct, value, text = '', lo = '', hi = '') => ({ label, pct: clamp(Math.round(pct), 0, 100), value, lo, hi, text });
  const add = (id, mount, o) => { window.Labs[id] = { mount }; window.TESTS.push({ id, cat: 'lab', sci: 75, serious: false, minutes: 2, ...o }); };
  const say = (x, t, c) => { const f = x.$('.lab-feedback'); f.textContent = t; f.className = 'lab-note lab-feedback ' + (c || ''); };
  const prog = (x, i, n) => { x.$('.lab-progress i').style.width = i / n * 100 + '%'; };
  const start = (x, text, note, go) => { x.html(`<p class="lab-prompt">${text}</p><div class="lab-stage"><button type="button" class="lab-btn">開始</button></div><p class="lab-note">${note}</p>`); let on = true; const f = () => { if (on) { on = false; x.keys(null); go(); } }; tap(x, '.lab-btn', f); x.keys(k => { if (k === ' ') { f(); return true; } }); };

  /* 假記憶 */
  add('drm', lab(x => {
    const L = [['睡覺', '床 枕頭 棉被 作夢 打呼 疲倦 夜晚 哈欠'], ['醫生', '護士 醫院 生病 打針 吃藥 病人 發燒 診所'], ['甜點', '蛋糕 布丁 餅乾 巧克力 冰淇淋 砂糖 蜂蜜 糖果']].map(([lure, w]) => ({ lure, w: w.split(' ') }));
    const words = shuffle(L).flatMap(l => l.w); let i = 0;
    const T = shuffle([...L.flatMap(l => [l.w[1], l.w[5]].map(w => ({ w, k: 'old' }))), ...L.map(l => ({ w: l.lure, k: 'lure' })), ...['腳踏車', '河流', '鉛筆'].map(w => ({ w, k: 'new' }))]);
    const yes = { old: 0, lure: 0, new: 0 }, fooled = [];
    const study = () => { x.html(`${bar(0, 24)}<p class="lab-prompt">把這些詞記起來</p><div class="lab-stage"><div class="lab-big"></div></div><p class="lab-note">一共 24 個</p>`); const step = () => { if (i === 24) return start(x, '接著考考你', '有些詞剛才出現過，有些沒有', test); x.$('.lab-big').textContent = words[i++]; prog(x, i, 24); x.later(step, 1050); }; step(); };
    const test = () => {
      i = 0; let open = true; x.html(`${bar(0, 12)}<p class="lab-prompt">剛才有出現這個詞嗎？</p><div class="lab-stage"><div class="lab-big">${T[0].w}</div></div><div class="lab-row"><button type="button" class="lab-btn"><span class="lab-key">1</span>有</button><button type="button" class="lab-btn"><span class="lab-key">2</span>沒有</button></div>`);
      const ans = n => { if (!open || n > 1) return; open = false; const t = T[i]; if (n === 0) { yes[t.k]++; if (t.k === 'lure') fooled.push(t.w); } i++; prog(x, i, 12); if (i === 12) return end(); x.$('.lab-big').textContent = ''; x.later(() => { x.$('.lab-big').textContent = T[i].w; open = true; }, 200); };
      tap(x, '.lab-row .lab-btn', ans); x.keys(k => { if (k === '1' || k === '2') { ans(+k - 1); return true; } });
    };
    const end = () => x.done(res('drm', { title: ['記憶防偽專家', '偶爾會腦補', '假記憶大盤商', '假記憶大盤商'][yes.lure], tagline: yes.lure ? `你記得看過「${fooled.join('」「')}」，但它們沒有出現過` : '三個陷阱詞，你一個都沒上當',
      body: [yes.lure ? '那幾個詞跟清單的主題太合了，大腦就好心幫你補上去。你沒有說謊，你是真的「記得」。' : '「睡覺」「醫生」「甜點」都沒有出現過，你守住了。多數人會被騙到至少一個。'].concat(yes.new > 1 ? ['你對沒關係的詞也常回答「有」，這次可能有點用猜的。'] : []),
      meters: [M('真的有出現，你說有', yes.old / 6 * 100, `${yes.old}／6`), M('陷阱詞，你說有', yes.lure / 3 * 100, `${yes.lure}／3`), M('無關的詞，你說有', yes.new / 3 * 100, `${yes.new}／3`)],
      science: ['這個方法叫 DRM 典範，由 Deese 提出，Roediger 與 McDermott 在 1995 年重新發展。', '記憶比較像重新拼湊，不像錄影重播。很有把握的記憶，也可能是錯的。'] }));
    start(x, '記詞語', '詞會一個一個出現，看完再考你', study);
  }), { title: '假記憶製造機', sci: 92, min: '建議國中以上', aud: ['uni'], hook: '你會清楚記得一件沒發生過的事，大約兩分鐘後。', sciWhy: '結果非常穩定，重複驗證過很多次。', instr: '先看 24 個詞，再回答哪些出現過。', source: '改編自 Roediger 與 McDermott（1995）的 DRM 典範，中文詞表為本站自編。', discuss: ['目擊證人很有把握，就代表他記對了嗎？', '你有沒有跟家人記得不一樣的往事？'] });

  /* 視覺搜尋 */
  add('search', lab(x => {
    const T = shuffle([...Array(6).fill('pop'), ...Array(6).fill('mix')]), rt = { pop: [], mix: [] }; let i = 0, open = false, t0 = 0, bad = 0;
    x.html(`${bar(0, 12)}<p class="lab-prompt">找出唯一的「橘色圓形」，點它</p><div class="lab-stage"><div class="lab-grid g6"></div></div><p class="lab-note lab-feedback">越快越好</p>`);
    const g = x.$('.lab-grid');
    const show = () => {
      if (i === 12) return end(); const at = rnd(24), k = T[i];
      const half = shuffle(Array.from({ length: 23 }, (_, n) => k === 'pop' ? 'b c' : n % 2 ? 'b c' : 'o s')); half.splice(at, 0, 'o c');
      g.innerHTML = half.map((c, n) => `<button type="button" class="lab-dot ${c}" aria-label="第 ${n + 1} 格"></button>`).join('');
      tap(x, '.lab-dot', n => { if (!open) return; if (n !== at) { bad++; return say(x, '不是這個', 'bad'); } open = false; rt[k].push(performance.now() - t0); say(x, '找到了', 'ok'); i++; prog(x, i, 12); g.innerHTML = ''; x.later(show, 500); });
      x.painted(t => { t0 = t; open = true; });
    };
    const end = () => { const a = median(rt.pop), b = median(rt.mix), mx = Math.max(a, b, 1); x.done(res('search', { title: b - a > 250 ? '一眼與地毯式搜索' : '老鷹的眼睛', tagline: `混在一起時，你多花了 ${ms(Math.max(0, b - a))}`,
      body: [b - a > 80 ? '全部都是藍色時，橘色會自己跳出來。混進橘色方塊以後，你就得一區一區找。' : '兩種畫面你都找得差不多快，可能是眼睛很尖，也可能是運氣不錯。', `一共點錯 ${bad} 次。`], meters: [M('自己跳出來', a / mx * 100, ms(a)), M('混在一起', b / mx * 100, ms(b))],
      science: ['Treisman 的特徵整合理論認為，單一特徵（例如顏色）可以一眼看完，要同時符合顏色和形狀時，注意力得花時間逐一檢查。', '所以想讓人看到重點，用一個大家都沒用的顏色就好。滿頁都是重點，就等於沒有重點。'] })); };
    show();
  }), { title: '大家來找碴', sci: 88, minutes: 1, aud: ['kid'], hook: '有些東西會自己跳出來，有些東西躲在你眼前。', sciWhy: '視覺搜尋是研究注意力的經典方法，這裡題數較少。', instr: '每個畫面都只有一個橘色圓形，找到就點它。一共 12 題。', source: '改編自 Treisman 與 Gelade（1980）的視覺搜尋作業。', discuss: ['招牌或簡報怎麼設計，重點才會跳出來？', '在人群裡找朋友，請他穿什麼最好找？'] });

  /* 時間知覺 */
  add('timing', lab(x => {
    const G = shuffle([5, 8, 11]), R = []; let i = 0, t0 = 0, st = 'idle';
    x.html(`${bar(0, 3)}<p class="lab-prompt"></p><div class="lab-stage"><button type="button" class="lab-target" data-state="idle">開始</button></div><p class="lab-note lab-feedback">不要看時鐘，也可以按空白鍵</p>`);
    const b = x.$('.lab-target'), ask = () => { x.$('.lab-prompt').textContent = `心裡數到 ${G[i]} 秒，再按一次`; b.textContent = '開始'; b.dataset.state = 'idle'; st = 'idle'; };
    const hit = () => {
      if (st === 'idle') { t0 = performance.now(); st = 'run'; b.dataset.state = 'wait'; b.textContent = '到了就按'; return; }
      if (st !== 'run' || performance.now() - t0 < 400) return; st = 'show'; const v = (performance.now() - t0) / 1000; R.push({ g: G[i], v }); b.dataset.state = 'go'; b.textContent = v.toFixed(2) + ' 秒'; say(x, v < G[i] ? '早了一點' : '晚了一點'); i++; prog(x, i, 3);
      x.later(() => { if (i < 3) return ask(); const e = mean(R.map(r => (r.v - r.g) / r.g)), ab = mean(R.map(r => Math.abs(r.v - r.g) / r.g)), k = ab < .08 ? 0 : e < 0 ? 1 : 2;
        x.done(res('timing', { title: ['人體碼表', '時間跑得比你急', '時間在你這裡會打盹'][k], tagline: `平均誤差 ${Math.round(ab * 100)}%`, body: [['你心裡的秒針很準，可以去煮溏心蛋。', '你的秒針走得比較快，還沒到就覺得到了。緊張或無聊時，等待會顯得特別長。', '你的秒針走得比較悠閒。專心或放鬆時，時間常常偷偷溜走。'][k]],
          meters: R.sort((a, c) => a.g - c.g).map(r => M(`目標 ${r.g} 秒`, r.v / r.g * 50, r.v.toFixed(2) + ' 秒', '', '太早', '太晚')), science: ['人沒有專門感覺時間的器官，時間感是大腦估出來的，會受注意力、情緒和身體狀態影響。', '一直注意時間，時間就變慢。這是為什麼泡麵的三分鐘很長，下課十分鐘很短。'] })); }, 1500);
    };
    tap(x, '.lab-target', hit); x.keys(k => { if (k === ' ' || k === 'Enter') { hit(); return true; } }); ask();
  }), { title: '心裡的十秒', sci: 78, minutes: 1, aud: ['kid'], hook: '把時鐘遮起來，你心裡的秒針還會走嗎？', sciWhy: '時間估計是研究時間知覺的常見方法，這裡只有三題。', instr: '按開始後在心裡計時，覺得時間到了再按一次。一共 3 次。', source: '時間產生作業（time production）的簡化版。', discuss: ['什麼時候你覺得時間過得特別快？', '你用什麼方法數秒？比比看誰的最準。'] });

  /* 繆氏錯覺 */
  add('muller', lab(x => {
    let i = 0; const errs = [], T = shuffle([150, 170, 190, 160]); let v = 0;
    const seg = (y, len, out) => { const a = 150 - len / 2, b = 150 + len / 2, d = out ? -18 : 18; return `<path class="lab-line" d="M${a} ${y}H${b}M${a + d} ${y - 16}L${a} ${y}L${a + d} ${y + 16}M${b - d} ${y - 16}L${b} ${y}L${b - d} ${y + 16}"/>`; };
    const show = () => {
      if (i === 4) return end(); const ref = T[i]; v = ref + (i % 2 ? 50 : -50);
      x.html(`${bar(i, 4)}<p class="lab-prompt">拖動滑桿，讓兩條橫線一樣長</p><div class="lab-stage"><svg class="lab-wide" viewBox="0 0 300 170" role="img" aria-label="上下兩條帶箭頭的線">${seg(45, ref, true)}<g class="adj">${seg(125, v, false)}</g></svg></div><input class="lab-range" type="range" min="70" max="260" value="${v}" aria-label="下面那條線的長度"><div class="lab-row"><button type="button" class="lab-btn">一樣長了</button></div><p class="lab-note">只比橫線，不要管兩邊的箭頭</p>`);
      const r = x.$('.lab-range'); r.addEventListener('input', () => { v = +r.value; x.$('.adj').innerHTML = seg(125, v, false); });
      let on = true; x.$('.lab-btn').addEventListener('click', () => { if (!on) return; on = false; errs.push((v - ref) / ref * 100); i++; show(); });
    };
    const end = () => { const e = mean(errs); x.done(res('muller', { title: e > 4 ? '被箭頭騙走了' : e < -4 ? '反方向的眼睛' : '人體直尺', tagline: `你調的線平均${e >= 0 ? '長' : '短'}了 ${Math.abs(e).toFixed(1)}%`, body: [e > 4 ? '箭頭朝外打開的線看起來比較長，所以你把另一條也拉長了。知道是錯覺，眼睛還是照騙。' : e < -4 ? '多數人會拉得太長，你卻調得比較短，很少見。再玩一次看看是不是一樣。' : '你幾乎沒被箭頭影響。可能很會量，也可能你早就認識這個錯覺。'],
      meters: errs.map((q, n) => M(`第 ${n + 1} 題`, 50 + q * 1.6, (q >= 0 ? '+' : '') + q.toFixed(1) + '%', '', '太短', '太長')), science: ['這是繆氏錯覺（Müller-Lyer illusion），1889 年提出。關於成因有好幾種說法，到現在還在討論。', '不同文化的人受影響的程度不一樣，所以「看見」也跟成長環境有關。'] })); };
    show();
  }), { title: '哪條線比較長', sci: 90, minutes: 1, hook: '你明明知道一樣長，眼睛還是不同意。', sciWhy: '最有名的視覺錯覺之一，百年來重複過無數次。', instr: '調整下面那條線，直到你覺得兩條橫線一樣長。一共 4 題。', source: '繆氏錯覺（Müller-Lyer, 1889）調整法。', discuss: ['知道答案之後再看一次，錯覺會消失嗎？', '生活裡有哪些設計利用了視覺錯覺？'] });

  /* 側翼干擾 */
  add('flanker', lab(x => {
    const T = shuffle(Array.from({ length: 24 }, (_, n) => ({ d: n % 2, same: n % 4 < 2 }))), rt = { true: [], false: [] }; let i = 0, open = false, t0 = 0, bad = 0; const A = ['←', '→'];
    x.html(`${bar(0, 24)}<p class="lab-prompt">只看「正中間」的箭頭指哪邊</p><div class="lab-stage"><div class="lab-big lab-arrows"></div></div><div class="lab-row"><button type="button" class="lab-btn"><span class="lab-key">←</span>左</button><button type="button" class="lab-btn"><span class="lab-key">→</span>右</button></div><p class="lab-note lab-feedback">可以用鍵盤方向鍵</p>`);
    const show = () => { if (i === 24) return end(); x.$('.lab-big').textContent = '＋'; x.later(() => { const t = T[i], s = A[t.same ? t.d : 1 - t.d]; x.$('.lab-big').textContent = s + s + A[t.d] + s + s; x.painted(n => { t0 = n; open = true; }); }, 450 + rnd(250)); };
    const ans = n => { if (!open) return; open = false; const t = T[i], v = performance.now() - t0, ok = n === t.d; if (ok) { if (v < 4000) rt[t.same].push(v); } else bad++; say(x, ok ? '對' : '看中間那個', ok ? 'ok' : 'bad'); i++; prog(x, i, 24); show(); };
    const end = () => { const a = median(rt.true), b = median(rt.false), d = b - a, ok = rt.true.length > 5 && rt.false.length > 5, mx = Math.max(a, b, 1); x.done(res('flanker', { title: !ok ? '箭頭迷宮住戶' : d > 90 ? '容易被鄰居帶走' : d > 20 ? '標準抗干擾配備' : '降噪耳機成精', tagline: ok ? `旁邊唱反調時，你${d >= 0 ? '慢' : '快'}了 ${ms(Math.abs(d))}` : `答錯 ${bad} 題`, body: [ok ? (d > 20 ? '旁邊的箭頭跟你無關，大腦還是先看了它們，再花力氣排除。' : '旁邊的箭頭幾乎沒影響到你，至少這一次是這樣。') : few, `24 題中答錯 ${bad} 題。`],
      meters: ok ? [M('方向一致', a / mx * 100, ms(a)), M('旁邊唱反調', b / mx * 100, ms(b))] : [], science: ['這是側翼作業，由 Eriksen 夫婦在 1974 年提出，用來研究選擇性注意。', '注意力像手電筒，光圈有寬度，旁邊的東西難免一起照到。'] })); };
    tap(x, '.lab-btn', ans); x.keys(k => { if (k === 'ArrowLeft' || k === 'ArrowRight') { ans(k === 'ArrowRight' ? 1 : 0); return true; } }); show();
  }), { title: '箭頭同溫層', sci: 90, hook: '四個鄰居都說往右，你敢往左嗎？', sciWhy: '研究選擇性注意的標準作業，這裡是縮短版。', instr: '畫面有五個箭頭，只回答中間那個的方向。一共 24 題。', source: '側翼作業（Eriksen & Eriksen, 1974）縮短版。', discuss: ['讀書時，哪些東西是你的「旁邊的箭頭」？', '把干擾拿走，和練習抵抗干擾，哪個比較容易？'] });

  /* 2-back */
  add('nback', lab(x => {
    const P = ['貓', '山', '火', '月', '魚', '花'], N = 26, seq = [], hitAt = new Set(shuffle([...Array(24).keys()].map(n => n + 2)).slice(0, 8));
    for (let n = 0; n < N; n++) seq.push(hitAt.has(n) ? seq[n - 2] : P.filter(p => p !== seq[n - 2] && p !== seq[n - 1])[rnd(P.filter(p => p !== seq[n - 2] && p !== seq[n - 1]).length)]);
    let i = -1, done1 = false, hit = 0, fa = 0;
    const go = () => { x.html(`${bar(0, N)}<p class="lab-prompt">跟「前兩個」一樣就按</p><div class="lab-stage"><div class="lab-big"></div></div><div class="lab-row"><button type="button" class="lab-btn">一樣！</button></div><p class="lab-note lab-feedback">也可以按空白鍵</p>`); const act = () => { if (i < 0 || done1) return; done1 = true; if (hitAt.has(i)) { hit++; say(x, '沒錯', 'ok'); } else { fa++; say(x, '不一樣喔', 'bad'); } }; tap(x, '.lab-btn', act); x.keys(k => { if (k === ' ') { act(); return true; } }); next(); };
    const next = () => { i++; prog(x, i, N); if (i === N) return end(); done1 = false; x.$('.lab-big').textContent = seq[i]; x.later(() => { x.$('.lab-big').textContent = ''; }, 900); x.later(() => { if (hitAt.has(i) && !done1) say(x, '剛剛那個有一樣', 'bad'); next(); }, 1700); };
    const end = () => { const s = hit - fa, k = s >= 6 ? 0 : s >= 3 ? 1 : 2; x.done(res('nback', { title: ['大腦多開視窗', '工作記憶加班中', '螃蟹走著走著迷路了'][k], tagline: `8 次一樣，你抓到 ${hit} 次，誤按 ${fa} 次`, body: [['你能一邊記、一邊丟掉舊的、一邊比對，很不容易。', '你抓到不少，也漏了一些。這個作業本來就會讓人覺得腦袋發熱。', '這題真的很難，很多人第一次玩都會迷路。再試一次通常會好一點。'][k]], meters: [M('抓到的', hit / 8 * 100, `${hit}／8`), M('誤按', fa / 18 * 100, `${fa} 次`)],
      science: ['N-back 作業考的是工作記憶：把資訊留在心裡，同時不斷更新。', '曾有研究認為練習它能讓人變聰明，後來的整理多半發現，進步的主要是這個遊戲本身。'] })); };
    start(x, '例如：貓、山、貓，第三個就要按', '每個字只出現一下子，一共 26 個', go);
  }), { title: '兩步之前', sci: 85, minutes: 1, aud: ['uni'], min: '建議國中以上', hook: '記住現在，也記住剛剛，還要忘掉更早的。', sciWhy: '工作記憶研究的常用作業，這裡只有一種難度。', instr: '字會一個一個出現。跟「前面第二個」相同時就按。', source: 'N-back 作業（Kirchner, 1958）的 2-back 簡化版。', discuss: ['一邊聽課一邊回訊息，工作記憶會發生什麼事？', '看到「訓練大腦變聰明」的廣告，你會問什麼問題？'] });

  /* Corsi 方塊 */
  add('corsi', lab(x => {
    let len = 3, fails = 0, best = 0, seq = [], inp = [], open = false;
    x.html(`<p class="lab-prompt"></p><div class="lab-stage"><div class="lab-grid g3">${Array.from({ length: 9 }, (_, n) => `<button type="button" class="lab-tile" aria-label="第 ${n + 1} 格"></button>`).join('')}</div></div><p class="lab-note lab-feedback"></p>`);
    const tiles = x.all('.lab-tile'), ask = t => { x.$('.lab-prompt').textContent = t; }, flash = (n, c, t) => { tiles[n].classList.add(c); x.later(() => tiles[n].classList.remove(c), t); };
    const play = () => { open = false; inp = []; seq = shuffle([...Array(9).keys()]).slice(0, len); ask(`看好 ${len} 個亮的位置`); say(x, ''); let i = 0; const step = () => { if (i === len) { ask('照順序點一次'); open = true; return; } flash(seq[i++], 'on', 480); x.later(step, 720); }; x.later(step, 800); };
    tap(x, '.lab-tile', n => { if (!open) return; const ok = n === seq[inp.length]; inp.push(n); flash(n, ok ? 'on' : 'no', 220); if (ok && inp.length < len) return; open = false;
      if (ok) { best = len; len++; fails = 0; say(x, '全對！再多一個', 'ok'); } else { fails++; say(x, '順序不太一樣', 'bad'); }
      x.later(() => fails === 2 || len > 9 ? end() : play(), 1000); });
    const end = () => { const k = best >= 7 ? 0 : best >= 5 ? 1 : 2; x.done(res('corsi', { title: ['燈塔管理員', '走過的路大多記得', '燈有點閃'][k], tagline: best ? `你最多記住 ${best} 個位置` : '這次還沒過關', body: [['你腦袋裡有一張很清楚的地圖。', '落在常見的範圍，找得到停車的位置，通常。', '可能是分心了。試試把亮的位置連成一條線，會比較好記。'][k]], meters: [M('位置記憶', best / 9 * 100, `${best} 個`, '', '一閃而過', '過目不忘')],
      science: ['這叫 Corsi 方塊作業，考的是空間短期記憶。它和記數字用的是不太一樣的能力。', '所以有人很會記路、不會記電話，也有人相反。'] })); };
    x.later(play, 400);
  }), { title: '燈塔記憶', sci: 85, aud: ['kid'], hook: '燈亮過的地方，你的眼睛還記得嗎？', sciWhy: '空間記憶測驗的常見作業，這裡是網頁簡化版。', instr: '方塊會一個一個亮，照順序點一次。同樣長度錯兩次就結束。', source: 'Corsi 方塊作業（Corsi, 1972）的簡化版。', discuss: ['你比較會記路，還是比較會記名字？', '你用了什麼方法把位置記起來？'] });

  /* 連連看 */
  add('trail', lab(x => {
    const zh = '一二三四五六'.split(''), A = Array.from({ length: 12 }, (_, n) => String(n + 1)), B = A.slice(0, 6).flatMap((n, i) => [n, zh[i]]); const R = []; let bad = [0, 0];
    const run = r => { const S = r ? B : A; let i = 0; const t0 = performance.now(), pos = shuffle(S);
      x.html(`${bar(0, 12)}<p class="lab-prompt">${r ? '1 → 一 → 2 → 二，一直到六' : '從 1 點到 12'}</p><div class="lab-stage"><div class="lab-grid g4">${pos.map(s => `<button type="button" class="lab-tile">${s}</button>`).join('')}</div></div><p class="lab-note lab-feedback">越快越好</p>`);
      tap(x, '.lab-tile', (n, b) => { if (pos[n] !== S[i]) { if (!b.classList.contains('done')) { bad[r]++; say(x, `下一個是「${S[i]}」`, 'bad'); } return; } b.classList.add('done'); say(x, ''); i++; prog(x, i, 12); if (i === 12) { R.push(performance.now() - t0); x.later(() => r ? end() : start(x, '第二關：數字和國字輪流', '1、一、2、二、3、三……', () => run(1)), 500); } }); };
    const end = () => { const [a, b] = R, d = b - a, mx = Math.max(a, b); x.done(res('trail', { title: d < 1500 ? '切換不用換檔' : d < 6000 ? '換檔時有一點頓' : '兩條線打結了', tagline: `輪流點的時候，你${d >= 0 ? '多' : '少'}花了 ${sec(Math.abs(d))}`, body: [d < 1500 ? '兩套順序你都能同時拿著，切換得很順。第二關也占了熟悉畫面的便宜。' : '兩套順序都很簡單，輪流用就變難了。大腦每次切換都要收一點手續費。', `第一關點錯 ${bad[0]} 次，第二關點錯 ${bad[1]} 次。`], meters: [M('只有數字', a / mx * 100, sec(a)), M('數字國字輪流', b / mx * 100, sec(b))],
      science: ['路徑描繪測驗常用來看注意力和轉換能力。這裡縮短很多，也沒有常模，不能用來判斷任何狀況。', '一邊寫作業一邊回訊息，付的就是同一種切換手續費。'] })); };
    start(x, '第一關：從 1 點到 12', '一共兩關', () => run(0));
  }), { title: '數字國字連連看', sci: 75, minutes: 1, aud: ['kid'], hook: '數到十二很簡單。兩種數法一起來呢？', sciWhy: '概念來自正式的神經心理測驗，但這裡改成格子點選，差別不小。', instr: '第一關照數字點，第二關數字和國字輪流點。', source: '概念取自路徑描繪測驗（Trail Making Test），版面與內容為本站自編。', discuss: ['你一次最多能好好做幾件事？', '把手機放遠一點，寫作業會快多少？可以自己做實驗。'] });

  /* 信心校準 */
  add('calib', lab(x => {
    const Q = shuffle([['章魚有三顆心臟', 1, '兩顆送血到鰓，一顆送到全身。'], ['香蕉在植物學上算是漿果', 1, '照植物學的定義，香蕉是漿果，草莓反而不是。'], ['金星自轉一圈的時間，比它繞太陽一圈還長', 1, '自轉約 243 天，公轉約 225 天。'], ['蜂鳥可以倒著飛', 1, '牠們的翅膀能轉動角度，前後都能飛。'], ['北極熊的皮膚是黑色的', 1, '毛看起來是白的，底下的皮膚是黑的。'], ['人類平常只用到大腦的 10%', 0, '這是流傳很久的迷思，整個大腦都有在工作。'], ['閃電不會打在同一個地方兩次', 0, '高樓一年可以被打中很多次。'], ['鯊魚是哺乳類', 0, '鯊魚是魚類，鯨魚和海豚才是哺乳類。'], ['聲音在水裡傳得比在空氣裡慢', 0, '水中大約快四倍。'], ['金魚的記憶只有三秒', 0, '實驗發現牠們能記住事情好幾週以上。']]);
    const C = [50, 60, 70, 80, 90, 100]; let i = 0, ok = 0; const conf = [], sure = [0, 0];
    const show = () => { if (i === 10) return end(); const q = Q[i]; let pick = -1, open = true;
      x.html(`${bar(i, 10)}<div class="lab-stage"><p class="lab-prompt">${q[0]}</p></div><div class="lab-row"><button type="button" class="lab-btn">對</button><button type="button" class="lab-btn">錯</button></div>`);
      tap(x, '.lab-btn', n => { if (!open) return; open = false; pick = 1 - n; x.later(() => { x.html(`${bar(i, 10)}<div class="lab-stage"><p class="lab-prompt">你選「${pick ? '對' : '錯'}」。有多確定？</p></div><div class="lab-row lab-row--3">${C.map(c => `<button type="button" class="lab-btn">${c}%</button>`).join('')}</div><p class="lab-note">50% 就是用猜的</p>`); let on = true; tap(x, '.lab-btn', m => { if (!on) return; on = false; const good = pick === q[1]; if (good) ok++; conf.push(C[m]); if (C[m] === 100) { sure[0]++; if (!good) sure[1]++; } x.later(() => { x.html(`${bar(i + 1, 10)}<div class="lab-stage"><p class="lab-prompt lab-feedback ${good ? 'ok' : 'bad'}">${good ? '答對' : '答錯'}，正確是「${q[1] ? '對' : '錯'}」</p><p>${q[2]}</p></div><div class="lab-row"><button type="button" class="lab-btn">${i === 9 ? '看結果' : '下一題'}</button></div>`); x.$('.lab-btn').addEventListener('click', () => { i++; show(); }, { once: true }); }, 120); }); }, 120); }); };
    const end = () => { const c = mean(conf), a = ok * 10, g = c - a; x.done(res('calib', { title: g > 10 ? '自信領先事實' : g < -10 ? '其實你比你以為的懂' : '信心校準大師', tagline: `你平均有 ${Math.round(c)}% 的把握，答對了 ${a}%`, body: [g > 10 ? '你覺得會對的比實際對的多，這很常見，叫過度自信。' : g < -10 ? '你答對的比自己以為的多，可以再相信自己一點。' : '你的把握和答對率很接近，知道自己懂多少，是很少見的能力。'].concat(sure[0] ? [`你說「100% 確定」${sure[0]} 次，其中 ${sure[1]} 次是錯的。`] : []),
      meters: [M('你的把握', c, Math.round(c) + '%'), M('實際答對', a, a + '%')], science: ['校準是指「有幾成把握」和「真的對幾成」是否一致。很多研究發現，人在難題上容易過度自信。', '只有十題，差一題就是 10%，所以小小的差距不用在意。天氣預報員因為每天收到回饋，校準通常不錯。'] })); };
    show();
  }), { title: '你有多確定', sci: 80, minutes: 3, aud: ['uni'], hook: '「我百分之百確定。」好，那我們來對答案。', sciWhy: '信心校準是判斷研究的常見方法，題數少，結果會晃動。', instr: '先判斷對錯，再說你有多確定。一共 10 題。', source: '概念取自 Lichtenstein、Fischhoff 等人的信心校準研究，題目為本站自編。', discuss: ['哪一題你最確定卻答錯了？那個知識是從哪裡聽來的？', '討論事情時加上「我大概有七成把握」，對話會有什麼不同？'] });

  /* 改變盲視 */
  add('change', lab(x => {
    const COL = ['#e5484d', '#3b82f6', '#2fa84f', '#e0a800', '#ff8a2b', '#a36bff'], SH = ['<circle cx="20" cy="20" r="14"/>', '<rect x="7" y="7" width="26" height="26"/>', '<path d="M20 5L36 34H4z"/>', '<path d="M20 4L36 20L20 36L4 20z"/>'];
    const T = [false, true, false, true, true, false].map(blink => ({ blink })), rt = { true: [], false: [] }; let i = 0, tick = 0;
    const cell = c => `<svg viewBox="0 0 40 40" fill="${COL[c.c]}" aria-hidden="true">${SH[c.s]}</svg>`;
    const show = () => {
      if (i === 6) return end(); const me = i, { blink } = T[i], cells = Array.from({ length: 16 }, () => ({ c: rnd(6), s: rnd(4) })), at = rnd(16), alt = { c: (cells[at].c + 1 + rnd(5)) % 6, s: cells[at].s }; let open = false, t0 = 0, B = false;
      x.html(`${bar(i, 6)}<p class="lab-prompt">有一個圖形一直在變色，點它</p><div class="lab-stage"><div class="lab-grid g4">${cells.map((c, n) => `<button type="button" class="lab-cell" aria-label="第 ${n + 1} 格">${cell(c)}</button>`).join('')}</div></div><p class="lab-note lab-feedback">${blink ? '這次畫面會眨一下' : '這次畫面不會眨'}</p>`);
      const g = x.$('.lab-grid'), b = x.all('.lab-cell');
      const loop = () => { if (i !== me) return; const swap = () => { if (i !== me) return; B = !B; b[at].innerHTML = cell(B ? alt : cells[at]); g.classList.remove('blank'); tick = x.later(loop, 700); }; if (blink) { g.classList.add('blank'); x.later(swap, 180); } else swap(); };
      tap(x, '.lab-cell', n => { if (!open) return; if (n !== at) return say(x, '不是這個', 'bad'); open = false; rt[blink].push(performance.now() - t0); i++; x.cancel(tick); say(x, '抓到了', 'ok'); x.later(show, 600); });
      x.painted(t => { t0 = t; open = true; x.later(loop, 700); });
    };
    const end = () => { const a = median(rt.false), b = median(rt.true), mx = Math.max(a, b, 1); x.done(res('change', { title: b > a * 1.4 ? '眨個眼就被換走' : '魔術師的剋星', tagline: `畫面會眨時，你花了 ${sec(b)} 才找到`, body: [b > a * 1.4 ? '沒有眨眼時，變化會自己抓住你的目光。只要畫面空白一下下，那個訊號就不見了，你得一個一個檢查。' : '你在會眨和不會眨的畫面裡都找得很快，可能很會掃視，也可能剛好先看到那一格。'], meters: [M('畫面不眨', a / mx * 100, sec(a)), M('畫面會眨', b / mx * 100, sec(b))],
      science: ['這叫改變盲視。Rensink 等人在 1997 年用閃爍畫面證明，很明顯的變化也會被漏看。', '我們以為自己看見了整個畫面，其實只仔細處理了注意到的部分。過馬路和開車時，這件事特別重要。'] })); };
    show();
  }), { title: '消失的東西', sci: 88, aud: ['kid'], hook: '它就在你眼前變色，你卻看不到。', sciWhy: '改變盲視很容易重現，這裡用簡單圖形代替照片。', instr: '十六個圖形中有一個會來回變色，找到它。一共 6 題，畫面會緩慢閃動。', source: '改編自 Rensink、O’Regan 與 Clark（1997）的閃爍作業。', discuss: ['魔術師怎麼利用這個現象？', '你有沒有過「我明明有看，卻沒看到」的經驗？'] });
})();
