/* 心理實驗小遊戲。每個 mount(el, done) 回傳 unmount()。只產生語意 class，樣式在 style.css */
window.Labs = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ms = v => `${Math.round(v)} 毫秒`;
  const res = (art, o) => ({ art, title: '', tagline: '', body: [], meters: [], facts: [], science: [], care: false, ...o });
  const few = '有效作答太少，這次不下結論。再玩一次，盡量答對就好。';

  // 每場實驗的共用環境：計時器與鍵盤會在離開時一起清掉
  function lab(run) {
    return (el, done) => {
      let alive = true, onKey = null;
      const timers = new Set();
      const key = e => {
        if (!alive || !onKey || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (onKey(e.key) === true) e.preventDefault();
      };
      document.addEventListener('keydown', key);
      const stop = () => { alive = false; timers.forEach(clearTimeout); timers.clear(); document.removeEventListener('keydown', key); };
      const x = {
        el,
        html: h => { el.innerHTML = h; },
        $: s => el.querySelector(s),
        all: s => [...el.querySelectorAll(s)],
        later: (f, t) => { const id = setTimeout(() => { timers.delete(id); if (alive) f(); }, t); timers.add(id); return id; },
        cancel: id => { clearTimeout(id); timers.delete(id); },
        keys: f => { onKey = f; },
        // 畫面真的畫出來後才開始計時
        painted: f => requestAnimationFrame(() => { if (alive) f(performance.now()); }),
        done: r => { if (alive) { stop(); done(r); } }
      };
      run(x);
      return () => { stop(); el.innerHTML = ''; };
    };
  }
  const bar = (i, n) => `<div class="lab-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${i / n * 100}%"></i></div>`;
  const press = (x, sel, f) => x.all(sel).forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); f(i, b); }));
  // 滑鼠觸控用 pointerdown 求準；鍵盤或輔助科技觸發的 click 其 detail 為 0
  const tap = (x, sel, f) => { press(x, sel, f); x.all(sel).forEach((b, i) => b.addEventListener('click', e => { if (e.detail === 0) f(i, b); })); };

  /* 1. 反應時間 */
  const reaction = lab(x => {
    const N = 5, rts = []; let early = 0, state = 'idle', t0 = 0, timer;
    x.html(`${bar(0, N)}<p class="lab-prompt">等它變色，再按下去</p><div class="lab-stage"><button type="button" class="lab-target" data-state="idle">按我開始</button></div><p class="lab-note">也可以按空白鍵</p>`);
    const b = x.$('.lab-target'), set = (s, t) => { state = s; b.dataset.state = s; b.textContent = t; };
    const wait = () => { set('wait', '等……'); timer = x.later(() => { state = 'arming'; b.dataset.state = 'go'; b.textContent = '按！'; x.painted(t => { t0 = t; state = 'go'; }); }, 1200 + Math.random() * 2300); };
    const hit = () => {
      if (state === 'idle') return wait();
      if (state === 'wait') { x.cancel(timer); early++; return set('idle', '太早了！再按一次重來'); }
      if (state !== 'go') return;
      const rt = performance.now() - t0; rts.push(rt);
      x.$('.lab-progress i').style.width = rts.length / N * 100 + '%';
      if (rts.length < N) return set('idle', `${ms(rt)}，按我繼續`);
      state = 'end'; b.textContent = ms(rt);
      const m = median(rts), k = m < 250 ? 0 : m < 350 ? 1 : 2;
      x.later(() => x.done(res('reaction', {
        title: ['貓科動物', '正常人類（恭喜）', '樹懶貴族'][k],
        tagline: `反應時間中位數 ${ms(m)}`,
        body: [['你按得比多數網頁測試的人還快，蚊子在你面前沒有明天。', '你的反應落在常見範圍，接得住掉下來的手機，有時候。', '你按下去的姿態很從容。睡眠、手機觸控延遲和分心都會讓數字變大，別太認真。'][k]].concat(early ? [`你偷跑了 ${early} 次。大腦猜到要來了，手指就先出發。`] : []),
        meters: [{ label: '反應時間', pct: clamp(Math.round((600 - m) / 4.5), 3, 100), value: ms(m), lo: '慢慢來', hi: '閃電', text: `最快一次 ${ms(Math.min(...rts))}` }],
        science: ['看到顏色到手指動起來，訊號要經過眼睛、視覺皮質、運動皮質，再到肌肉。單純的視覺反應大約要 200 到 300 毫秒。', '這裡用中位數，因為一次恍神不該毀掉整個成績。']
      })), 700);
    };
    tap(x, '.lab-target', hit);
    x.keys(k => { if (k === ' ' || k === 'Enter') { hit(); return true; } });
  });

  /* 2. Stroop */
  const COLORS = [['紅', '#e5484d'], ['藍', '#3b82f6'], ['綠', '#2fa84f'], ['黃', '#e0a800']];
  const stroop = lab(x => {
    let trials = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { trials.push({ ink: c, word: c, same: true }); trials.push({ ink: c, word: (c + 1 + r) % 4, same: false }); }
    trials = shuffle(trials);
    const ok = { true: [], false: [] }; let wrong = 0, i = 0, t0 = 0, open = false;
    x.html(`${bar(0, 24)}<p class="lab-prompt">選「字的顏色」，不是字的意思</p><div class="lab-stage"><div class="lab-big" aria-live="off"></div></div><div class="lab-row">${COLORS.map((c, n) => `<button type="button" class="lab-btn"><span class="lab-key">${n + 1}</span>${c[0]}色</button>`).join('')}</div><p class="lab-note lab-feedback">鍵盤可按 1 到 4</p>`);
    const big = x.$('.lab-big'), fb = x.$('.lab-feedback');
    const show = () => {
      if (i === trials.length) return end();
      big.textContent = '＋'; big.style.color = '';
      x.later(() => { const t = trials[i]; big.textContent = COLORS[t.word][0]; big.style.color = COLORS[t.ink][1]; x.painted(n => { t0 = n; open = true; }); }, 450);
    };
    const ans = n => {
      if (!open || n > 3) return; open = false;
      const t = trials[i], rt = performance.now() - t0, good = n === t.ink;
      if (good) { if (rt < 5000) ok[t.same].push(rt); } else wrong++;
      fb.className = 'lab-note lab-feedback ' + (good ? 'ok' : 'bad'); fb.textContent = good ? '對' : `是${COLORS[t.ink][0]}色`;
      i++; x.$('.lab-progress i').style.width = i / 24 * 100 + '%'; show();
    };
    const end = () => {
      const a = median(ok.true), b = median(ok.false), d = b - a, valid = ok.true.length > 5 && ok.false.length > 5, mx = Math.max(a, b, 1);
      x.done(res('stroop', {
        title: !valid ? '大腦當機重開中' : d > 150 ? '認字認到停不下來' : d > 30 ? '標準人類大腦' : '色彩忍者',
        tagline: valid ? (d >= 0 ? `字和顏色打架時，你慢了 ${ms(d)}` : `字和顏色打架時，你反而快了 ${ms(-d)}`) : `答錯 ${wrong} 題`,
        body: [valid ? (d > 30 ? '字義和顏色不一致時，你的大腦得先把「讀出來」的衝動壓下去，所以變慢了。' : '這次干擾很小。可能你很專心，也可能題數太少，再玩一次看看。') : few, `24 題中答錯 ${wrong} 題。`],
        meters: valid ? [{ label: '字色一致', pct: Math.round(a / mx * 100), value: ms(a), lo: '', hi: '', text: '' }, { label: '字色不一致', pct: Math.round(b / mx * 100), value: ms(b), lo: '', hi: '', text: '' }] : [],
        science: ['你練習閱讀太多年，認字變成自動的，想關都關不掉。這個現象叫史楚普效應，1935 年發表。', '這裡只計算答對的題目，並比較兩種情況的反應時間中位數。']
      }));
    };
    tap(x, '.lab-btn', ans);
    x.keys(k => { if ('1234'.includes(k) && k) { ans(+k - 1); return true; } });
    show();
  });

  /* 3. Go / No-Go */
  const gonogo = lab(x => {
    const N = 30, seq = [true, true, ...shuffle([...Array(20).fill(true), ...Array(8).fill(false)])];
    let i = -1, open = false, hit = false, t0 = 0, miss = 0, slip = 0; const rts = [];
    x.html(`${bar(0, N)}<p class="lab-prompt">「衝」就按，「停」別按</p><div class="lab-stage"><button type="button" class="lab-target" data-state="idle">按我開始</button></div><p class="lab-note lab-feedback">也可以按空白鍵</p>`);
    const b = x.$('.lab-target'), fb = x.$('.lab-feedback');
    const say = (t, c) => { fb.textContent = t; fb.className = 'lab-note lab-feedback ' + c; };
    const next = () => {
      i++; x.$('.lab-progress i').style.width = i / N * 100 + '%';
      if (i === N) return end();
      hit = false; b.dataset.state = 'wait'; b.textContent = '・';
      x.later(() => {
        const go = seq[i]; b.dataset.state = go ? 'go' : 'nogo'; b.textContent = go ? '衝' : '停';
        x.painted(t => { t0 = t; open = true; });
        x.later(() => { open = false; if (go && !hit) { miss++; say('慢了一步', 'bad'); } if (!go && !hit) say('煞住了', 'ok'); next(); }, 750);
      }, 350 + rnd(350));
    };
    const act = () => {
      if (i < 0) return next();
      if (!open || hit) return; hit = true;
      if (seq[i]) { rts.push(performance.now() - t0); say('好', 'ok'); } else { slip++; say('手滑了', 'bad'); }
    };
    const end = () => {
      const m = median(rts), enough = rts.length >= 10, k = slip <= 1 ? 0 : slip <= 3 ? 1 : 2;
      x.done(res('gonogo', {
        title: enough ? ['碟煞手指', '偶爾打滑', '煞車線已被剪斷'][k] : '一直停在紅燈',
        tagline: `八次「停」裡，手滑 ${slip} 次`,
        body: [enough ? ['看到「停」時你真的停得住，深夜的購物車在你面前也得低頭。', '多數時候你煞得住，節奏一快就偶爾滑出去，這很常見。', '你的手指比大腦早一步出發。求快的時候，犯錯自然會變多。'][k] : few, `「衝」漏掉 ${miss} 次${rts.length ? `，反應時間中位數 ${ms(m)}` : ''}。`],
        meters: [{ label: '煞車成功率', pct: Math.round((8 - slip) / 8 * 100), value: `${8 - slip}／8`, lo: '一路衝', hi: '說停就停', text: '' }, { label: '起步成功率', pct: Math.round(rts.length / 22 * 100), value: `${rts.length}／22`, lo: '', hi: '', text: '' }],
        science: ['「衝」出現得很多，按下去就變成習慣；「停」出現時，大腦要臨時踩煞車，這叫抑制控制。', '前額葉和這個能力關係密切，會一路發展到二十幾歲。這個小遊戲不能用來判斷注意力問題。']
      }));
    };
    tap(x, '.lab-target', act);
    x.keys(k => { if (k === ' ' || k === 'Enter') { act(); return true; } });
  });

  /* 4. 數字廣度 */
  const digit = lab(x => {
    let len = 3, fails = 0, best = 0, seq = [], inp = [];
    const make = n => { const a = []; while (a.length < n) { const d = rnd(10); if (d !== a[a.length - 1]) a.push(d); } return a; };
    const intro = () => { x.html(`<p class="lab-prompt">準備記 ${len} 個數字</p><div class="lab-stage"><button type="button" class="lab-btn">開始</button></div><p class="lab-note">${fails ? '同樣長度再試一次' : '一個一個出現，記住順序'}</p>`); x.keys(null); tap(x, '.lab-btn', play); };
    const play = () => {
      seq = make(len); inp = []; let i = 0;
      x.html(`<p class="lab-prompt">看好了</p><div class="lab-stage"><div class="lab-big">・</div></div><p class="lab-note">${len} 個數字</p>`);
      const big = x.$('.lab-big');
      const step = () => { if (i === seq.length) return x.later(ask, 300); big.textContent = seq[i++]; x.later(() => { big.textContent = ''; x.later(step, 250); }, 750); };
      x.later(step, 600);
    };
    const ask = () => {
      x.html(`<p class="lab-prompt">照順序輸入</p><div class="lab-stage"><div class="lab-big"></div></div><div class="lab-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '刪除', 0].map(d => `<button type="button" class="lab-btn${d === '刪除' ? ' is-alt' : ''}">${d}</button>`).join('')}</div><p class="lab-note">可以用鍵盤輸入，填滿自動送出</p>`);
      const big = x.$('.lab-big'); let open = true;
      const draw = () => { big.textContent = inp.join('') + '＿'.repeat(len - inp.length); };
      const put = d => {
        if (!open) return;
        if (d === '刪除') inp.pop(); else inp.push(+d);
        draw(); if (inp.length === len) { open = false; x.later(check, 350); }
      };
      draw(); tap(x, '.lab-pad .lab-btn', (_, b) => put(b.textContent));
      x.keys(k => { if (/^[0-9]$/.test(k)) { put(k); return true; } if (k === 'Backspace') { put('刪除'); return true; } });
    };
    const check = () => {
      const good = inp.join() === seq.join();
      if (good) { best = len; len++; fails = 0; } else fails++;
      x.html(`<p class="lab-prompt lab-feedback ${good ? 'ok' : 'bad'}">${good ? '全對！' : '差一點'}</p><div class="lab-stage"><div class="lab-big">${seq.join('')}</div></div><p class="lab-note">${good ? '再多一個' : '正確答案在上面'}</p>`); x.keys(null);
      x.later(() => fails === 2 || len > 12 ? end() : intro(), 1400);
    };
    const end = () => {
      const k = best >= 9 ? 0 : best >= 5 ? 1 : 2;
      x.done(res('digit', {
        title: ['人形硬碟', '容量剛剛好', '暫存區正在清理'][k], tagline: best ? `你最多記住 ${best} 個數字` : '這次一個長度都沒過',
        body: [['你可能偷偷用了分段或編故事的方法，這正是記憶高手的做法。', '落在多數人的範圍，記一組驗證碼沒問題，記兩組會打架。', '可能是分心、太累，或旁邊有人在念別的數字。換個安靜的地方再試一次。'][k]],
        meters: [{ label: '數字廣度', pct: Math.round(best / 12 * 100), value: `${best} 個`, lo: '金魚', hi: '大象', text: '金魚的記憶其實沒有那麼差，請替牠平反。' }],
        science: ['Miller 在 1956 年提出短期記憶約 7±2 個單位。後來 Cowan 認為，不靠複誦和分段時大約只有 4 個。', '把 0912345678 切成 0912-345-678 會比較好記，這叫組塊。']
      }));
    };
    intro();
  });

  /* 5. 內隱聯想：花與蟲 */
  const W = { flower: ['玫瑰', '百合', '櫻花', '向日葵', '鬱金香', '茉莉'], bug: ['蟑螂', '蚊子', '蒼蠅', '螞蟻', '蜈蚣', '蛾'], good: ['快樂', '美好', '溫柔', '微笑', '舒服', '喜愛'], bad: ['噁心', '討厭', '可怕', '痛苦', '糟糕', '髒亂'] };
  const NAME = { flower: '花', bug: '蟲', good: '好的詞', bad: '壞的詞' };
  const iat = lab(x => {
    const flowerFirst = Math.random() < .5;
    const mk = (l, r, n, tag) => { const cats = [...l, ...r], per = n / cats.length; return { l, r, tag, t: shuffle(cats.flatMap(c => shuffle(W[c]).slice(0, per).map(w => ({ c, w })))) }; };
    const A = mk(['flower', 'good'], ['bug', 'bad'], 20, 'same'), B = mk(['bug', 'good'], ['flower', 'bad'], 20, 'diff');
    const p = (l, r) => mk([l], [r], 8, null);
    const blocks = flowerFirst ? [p('flower', 'bug'), p('good', 'bad'), A, p('bug', 'flower'), B] : [p('bug', 'flower'), p('good', 'bad'), B, p('flower', 'bug'), A];
    const total = blocks.reduce((s, b) => s + b.t.length, 0), rts = { same: [], diff: [] }; let bi = 0, seen = 0, errs = 0;
    const nm = a => a.map(c => NAME[c]).join('、');
    const cats = b => `<div class="lab-cats"><span>${nm(b.l)}</span><span>${nm(b.r)}</span></div>`;
    const intro = () => {
      const b = blocks[bi];
      x.html(`${bar(seen, total)}${cats(b)}<p class="lab-prompt">第 ${bi + 1} 關，共 ${blocks.length} 關</p><div class="lab-stage"><button type="button" class="lab-btn">${b.tag ? '四類一起來，開始' : '練習開始'}</button></div><p class="lab-note">${bi ? '注意，左右類別可能換了' : '答錯要改按另一邊才能繼續'}</p>`);
      tap(x, '.lab-btn', run);
      x.keys(k => { if (k === ' ') { run(); return true; } });
    };
    const run = () => {
      const b = blocks[bi]; let i = 0, t0 = 0, open = false, erred = false;
      x.html(`${bar(seen, total)}${cats(b)}<div class="lab-stage"><div class="lab-big"></div></div><div class="lab-row"><button type="button" class="lab-btn"><span class="lab-key">E</span>左邊</button><button type="button" class="lab-btn"><span class="lab-key">I</span>右邊</button></div><p class="lab-note lab-feedback">鍵盤：E 左、I 右</p>`);
      const big = x.$('.lab-big'), fb = x.$('.lab-feedback');
      const show = () => {
        if (i === b.t.length) { bi++; return bi === blocks.length ? end() : intro(); }
        big.textContent = b.t[i].w; erred = false; x.painted(t => { t0 = t; open = true; });
      };
      const ans = side => {
        if (!open) return;
        const good = (side ? b.r : b.l).includes(b.t[i].c);
        if (!good) { if (!erred && b.tag) errs++; erred = true; fb.textContent = '不對，按另一邊'; fb.className = 'lab-note lab-feedback bad'; return; }
        open = false; const rt = performance.now() - t0;
        if (b.tag && !erred && rt > 200 && rt < 6000) rts[b.tag].push(rt);
        fb.textContent = ''; fb.className = 'lab-note lab-feedback';
        i++; seen++; x.$('.lab-progress i').style.width = seen / total * 100 + '%';
        big.textContent = ''; x.later(show, 250);
      };
      tap(x, '.lab-row .lab-btn', ans);
      x.keys(k => { k = k.toLowerCase(); if (k === 'e' || k === 'arrowleft') { ans(0); return true; } if (k === 'i' || k === 'arrowright') { ans(1); return true; } });
      show();
    };
    const end = () => {
      const s = median(rts.same), d = median(rts.diff), g = d - s, valid = rts.same.length >= 10 && rts.diff.length >= 10, mx = Math.max(s, d, 1);
      x.done(res('iat', {
        title: !valid ? '左右不分中' : g > 60 ? '蟲蟲申訴中心收到投訴' : g < -60 ? '昆蟲界的好朋友' : '花蟲平等主義者',
        tagline: valid ? (g >= 0 ? `「蟲＋好的詞」放一起時，你慢了 ${ms(g)}` : `「花＋好的詞」放一起時，你反而慢了 ${ms(-g)}`) : `正式關卡答錯 ${errs} 次`,
        body: [valid ? (g > 60 ? '花和「好」放在同一邊時，你按得比較順。大腦裡這兩個概念住得比較近。' : g < -60 ? '你把蟲和「好」連在一起反而比較快，蜜蜂和瓢蟲感謝你。' : '兩種配對的速度差不多，這次看不出明顯偏向。') : few],
        meters: valid ? [{ label: '花配好、蟲配壞', pct: Math.round(s / mx * 100), value: ms(s), lo: '', hi: '', text: '' }, { label: '蟲配好、花配壞', pct: Math.round(d / mx * 100), value: ms(d), lo: '', hi: '', text: '' }] : [],
        science: ['內隱聯想測驗的想法是：兩個概念在腦中越靠近，放在同一個按鍵就按得越快。', '一次結果會受練習、順序和專心程度影響，重測可能不一樣。它不能用來替任何人貼上「有偏見」的標籤。', '這裡是簡化版，只比較中位數，沒有使用研究用的 D 分數。']
      }));
    };
    intro();
  });

  /* 6. 心像旋轉：不對稱方塊圖形 */
  const SHAPES = [[[0, 0], [0, 1], [0, 2], [1, 2], [1, 0], [2, 0]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [1, 3]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]]];
  const draw = (s, deg, mir) => {
    const w = Math.max(...s.map(c => c[0])) + 1, h = Math.max(...s.map(c => c[1])) + 1;
    return `<svg class="lab-svg" viewBox="-60 -60 120 120" aria-hidden="true"><g transform="rotate(${deg}) scale(${mir ? -1 : 1},1)">${s.map(([a, b]) => `<rect x="${(a - w / 2) * 21}" y="${(b - h / 2) * 21}" width="21" height="21"/>`).join('')}</g></svg>`;
  };
  const rotate = lab(x => {
    const degs = [45, 90, 135, 180, 225, 315];
    const T = shuffle([...degs, ...degs].map((deg, i) => ({ deg, mir: i < 6, s: SHAPES[i % 3], base: rnd(4) * 90 })));
    let i = 0, t0 = 0, open = false, right = 0; const near = [], far = [];
    x.html(`${bar(0, 12)}<p class="lab-prompt">右邊是轉過去的，還是鏡子裡的？</p><div class="lab-stage"></div><div class="lab-row"><button type="button" class="lab-btn"><span class="lab-key">1</span>轉的，同一個</button><button type="button" class="lab-btn"><span class="lab-key">2</span>鏡子裡的</button></div><p class="lab-note lab-feedback">可以慢慢想，不要歪頭</p>`);
    const st = x.$('.lab-stage'), fb = x.$('.lab-feedback');
    const show = () => { if (i === 12) return end(); const t = T[i]; st.innerHTML = draw(t.s, t.base, false) + draw(t.s, t.base + t.deg, t.mir); x.painted(n => { t0 = n; open = true; }); };
    const ans = n => {
      if (!open || n > 1) return; open = false;
      const t = T[i], good = (n === 1) === t.mir, rt = performance.now() - t0;
      if (good) { right++; (Math.min(t.deg, 360 - t.deg) <= 90 ? near : far).push(rt); }
      fb.textContent = good ? '答對' : t.mir ? '其實是鏡子裡的' : '其實是同一個'; fb.className = 'lab-note lab-feedback ' + (good ? 'ok' : 'bad');
      i++; x.$('.lab-progress i').style.width = i / 12 * 100 + '%'; x.later(show, 700);
    };
    const end = () => {
      const k = right >= 11 ? 0 : right >= 8 ? 1 : 2, cmp = near.length >= 3 && far.length >= 3, a = median(near), b = median(far), mx = Math.max(a, b, 1), sec = v => (v / 1000).toFixed(1) + ' 秒';
      x.done(res('rotate', {
        title: ['腦內 3D 引擎', '家具搬運好手', '地圖要轉著看'][k], tagline: `12 題答對 ${right} 題`,
        body: [['你的腦袋自帶旋轉功能，俄羅斯方塊看到你會害怕。', '你大多轉得過去，偶爾被鏡子騙到。', '接近用猜的也沒關係，這種能力練習後會進步，常玩空間遊戲會有幫助。'][k], cmp ? (b > a ? '轉得越多你花的時間越久，跟經典研究的發現一樣。' : '這次轉得多的題目你沒有比較慢，可能是題數太少，或你找到了自己的訣竅。') : ''].filter(Boolean),
        meters: [{ label: '答對率', pct: Math.round(right / 12 * 100), value: `${right}／12`, lo: '', hi: '', text: '亂猜平均會對 6 題。' }].concat(cmp ? [{ label: '轉 90 度以內', pct: Math.round(a / mx * 100), value: sec(a), lo: '', hi: '', text: '' }, { label: '轉超過 90 度', pct: Math.round(b / mx * 100), value: sec(b), lo: '', hi: '', text: '' }] : []),
        science: ['Shepard 和 Metzler 在 1971 年發現，圖形差的角度越大，判斷時間越長，就像人真的在腦中把它轉過去。']
      }));
    };
    tap(x, '.lab-btn', ans);
    x.keys(k => { if (k === '1' || k === '2') { ans(+k - 1); return true; } });
    show();
  });

  /* 7. 認知偏誤 */
  const bias = lab(x => {
    const high = Math.random() < .5, anchor = high ? 65 : 10;
    const Q = [
      { n: '直覺搶答', q: '球棒和球一共 110 元，球棒比球貴 100 元。球多少錢？', o: ['10 元', '5 元', '1 元', '15 元'], trap: a => a === 0, e: '答案是 5 元：球棒 105、球 5，差 100。「10 元」是直覺搶先回答的結果。' },
      { n: '合取謬誤', q: '小琳 31 歲，個性直率，大學念哲學，很關心歧視與社會正義。哪一個比較可能？', o: ['小琳是銀行行員', '小琳是銀行行員，而且參與女性主義運動'], trap: a => a === 1, e: '「行員而且參與運動」的人，全部都包含在「行員」裡，所以第一個一定比較可能。故事太像，就會蓋過機率。' },
      { n: '框架效應', q: '600 人染病。方案甲：確定救活 200 人。方案乙：三分之一機率救活 600 人，三分之二機率一個都救不到。你選？', o: ['方案甲', '方案乙'], trap: () => null, e: '這題沒有對錯。原研究用「救活」描述時，72% 的人選甲；改說成「400 人會死」時，選同一個方案的人只剩 22%。內容相同，說法不同。' },
      { n: '定錨效應', q: `轉盤轉到 ${anchor}。非洲國家占聯合國會員國的比例，比 ${anchor}% 高還是低？你猜實際大約是多少？`, num: true, trap: () => null, e: a => `答案約 28%（193 國裡有 54 國）。你猜 ${a}%。這個轉盤只會出現 10 或 65，你拿到的是 ${anchor}。原研究中，看到 10 的人猜測中位數是 25%，看到 65 的人是 45%。隨機的數字也會拉走判斷。` },
      { n: '賭徒謬誤', q: '一枚公平的硬幣連續擲出 6 次正面。第 7 次最可能是？', o: ['反面，該輪到了', '正面，手氣正旺', '兩面機會一樣'], trap: a => a !== 2, e: '硬幣沒有記憶，每一次都是一半一半。「該輪到我了」是賭場最愛聽的話。' },
      { n: '確認偏誤', q: '有一條規則，2、4、6 符合。你猜規則是「每次加 2 的偶數」。想檢查自己有沒有猜錯，下一組最該試？', o: ['8、10、12', '20、22、24', '1、2、3'], trap: a => a !== 2, e: '1、2、3 最有用，因為它可能推翻你的猜測。真正的規則其實只是「由小到大」。人很愛找支持自己的證據，忘了找反證。' }
    ];
    let i = 0; const log = [];
    const show = () => {
      if (i === Q.length) return end();
      const q = Q[i];
      x.html(`${bar(i, Q.length)}<div class="lab-stage"><p class="lab-prompt">${q.q}</p>${q.num ? '<label class="lab-note" for="lab-num">拖動選一個百分比</label><input id="lab-num" type="range" min="0" max="100" value="50"><output class="lab-big" for="lab-num">50%</output>' : ''}</div><div class="lab-row">${q.num ? '<button type="button" class="lab-btn">就猜這個</button>' : q.o.map((o, n) => `<button type="button" class="lab-btn"><span class="lab-key">${n + 1}</span>${o}</button>`).join('')}</div>`);
      let open = true; const range = x.$('#lab-num');
      if (range) range.addEventListener('input', () => { x.$('output').textContent = range.value + '%'; });
      const ans = n => { if (!open || !(range || n < q.o.length)) return; open = false; explain(q, range ? +range.value : n); };
      x.all('.lab-btn').forEach((b, n) => b.addEventListener('click', () => ans(n)));
      x.keys(range ? null : k => { if (/^[1-4]$/.test(k)) { ans(+k - 1); return true; } });
    };
    const explain = (q, a) => {
      const t = q.trap(a); log.push({ q, t }); x.keys(null);
      x.html(`${bar(i + 1, Q.length)}<div class="lab-stage"><p class="lab-prompt lab-feedback ${t === null ? '' : t ? 'bad' : 'ok'}">${t === null ? q.n : t ? '踩到陷阱：' + q.n : '閃過陷阱：' + q.n}</p><p>${typeof q.e === 'function' ? q.e(a) : q.e}</p></div><div class="lab-row"><button type="button" class="lab-btn">${i === Q.length - 1 ? '看結果' : '下一個陷阱'}</button></div>`);
      const b = x.$('.lab-btn'); b.addEventListener('click', () => { i++; show(); }); b.focus({ preventScroll: true });
    };
    const end = () => {
      const s = log.filter(l => l.t !== null), hit = s.filter(l => l.t).length, k = hit === 0 ? 0 : hit <= 2 ? 1 : 2;
      x.done(res('bias', {
        title: ['陷阱探測器', '正常地被騙', '陷阱收藏家'][k], tagline: `四個有標準答案的陷阱，你踩到 ${hit} 個`,
        body: [['全部閃過。你可能很會停下來想，也可能早就看過題目。', '有踩有閃，你的直覺快，理性偶爾會趕上。', '你把陷阱都體驗了一遍，票價很值得。這些題目騙倒過很多聰明人。'][k]],
        facts: log.map(l => ({ h: l.q.n, t: l.t === null ? '體驗題，不計分' : l.t ? '踩到了' : '閃過了' })),
        science: ['大腦用捷徑做判斷，又快又省力，多數時候夠用。Kahneman 把快速直覺稱為系統一，慢速思考稱為系統二。', '知道偏誤的名字不會讓你免疫，慢下來多問一句「有沒有相反的證據」才有幫助。']
      }));
    };
    show();
  });

  /* 8. 表情偵探 */
  const FACES = {
    開心: ['M34 44q10-9 20-2M86 42q10-7 20 2', 'M40 60q7-9 14 0M86 60q7-9 14 0', '<path class="f-m" d="M42 80q28 34 56 0z"/>', 0],
    難過: ['M34 48q10-10 20-12M86 36q10 2 20 12', '', '<path class="f-l" d="M50 100q20-18 40 0"/><path class="f-t" d="M44 70q-8 12 0 15q8-3 0-15z"/>', 6],
    生氣: ['M32 34L56 47M108 34L84 47', '', '<path class="f-l" d="M48 98q22-16 44 0"/>', 6],
    害怕: ['M34 40q10-12 22-8M84 32q12-4 22 8', '', '<path class="f-m" d="M46 98q6-12 12-2q6-12 12-2q6-10 12 2q6-10 12 2q-24 14-48 0z"/>', 5],
    驚訝: ['M34 34q10-12 20-4M86 30q10-8 20 4', '', '<ellipse class="f-m" cx="70" cy="95" rx="11" ry="15"/>', 9],
    噁心: ['M34 46q10-4 21 2M85 48q11-6 21-2', 'M38 60h18M84 60h18', '<path class="f-l" d="M46 90q12-10 24 0t24 0"/><path class="f-n" d="M58 92q12 26 24 0z"/><path class="f-l" d="M64 72l6-5l6 5"/>', 0]
  };
  const faceSVG = (k, skin) => { const [brow, eye, mouth, r] = FACES[k]; const eyes = eye ? `<path class="f-l" d="${eye}"/>` : [47, 93].map(cx => `<circle cx="${cx}" cy="60" r="${r + 5}" fill="#fffdf6" stroke="#1c1a17" stroke-width="4"/><circle cx="${cx}" cy="61" r="${k === '驚訝' || k === '害怕' ? 3.5 : 6}" fill="#1c1a17"/>`).join(''); return `<svg class="lab-face" viewBox="0 0 140 140" role="img" aria-label="一張臉"><circle cx="70" cy="70" r="62" fill="${skin}" stroke="#1c1a17" stroke-width="5"/><path class="f-l" d="${brow}"/>${eyes}${mouth}</svg>`; };
  const face = lab(x => {
    const names = Object.keys(FACES), T = [...shuffle(names), ...shuffle(names).slice(0, 4)], skins = ['#ffc928', '#ff9c6b', '#8fd3ff', '#9be08a', '#ffa3c4'];
    if (T[5] === T[6]) [T[6], T[7]] = [T[7], T[6]];
    let i = 0, right = 0, open = false; const mix = [];
    x.html(`${bar(0, 10)}<p class="lab-prompt">他是什麼心情？</p><div class="lab-stage"></div><div class="lab-row"></div><p class="lab-note lab-feedback">慢慢看，沒有時間限制</p>`);
    const st = x.$('.lab-stage'), row = x.$('.lab-row'), fb = x.$('.lab-feedback'); let opts = [];
    const show = () => {
      if (i === 10) return end();
      opts = shuffle([T[i], ...shuffle(names.filter(n => n !== T[i])).slice(0, 3)]);
      st.innerHTML = faceSVG(T[i], skins[i % 5]); row.innerHTML = opts.map((o, n) => `<button type="button" class="lab-btn"><span class="lab-key">${n + 1}</span>${o}</button>`).join('');
      tap(x, '.lab-row .lab-btn', ans); open = true;
    };
    const ans = n => {
      if (!open || n >= opts.length) return; open = false; const good = opts[n] === T[i];
      if (good) right++; else mix.push([T[i], opts[n]]);
      fb.textContent = good ? '答對了！' : `這張是「${T[i]}」`; fb.className = 'lab-note lab-feedback ' + (good ? 'ok' : 'bad');
      i++; x.$('.lab-progress i').style.width = i * 10 + '%'; x.later(show, good ? 700 : 1300);
    };
    const end = () => {
      const k = right >= 9 ? 0 : right >= 6 ? 1 : 2;
      x.done(res('face', { title: ['超級表情偵探', '觀察力不錯的偵探', '練習中的小偵探'][k], tagline: `10 張臉，你看懂了 ${right} 張`,
        body: [['你看得很仔細！眉毛、眼睛和嘴巴的線索都逃不過你。', '你看懂了大部分的表情。有些心情長得很像，本來就不好猜。', '表情真的不好猜。再看一次，這次先看眉毛！'][k]].concat(mix.length ? [`你把「${mix[0][0]}」看成「${mix[0][1]}」。猜不出來的時候，直接問「你還好嗎？」最準。`] : []),
        meters: [{ label: '看懂的表情', pct: right * 10, value: `${right}／10`, lo: '', hi: '', text: '' }],
        science: ['害怕和驚訝都會睜大眼睛，所以很容易搞混。', '真的人比圖畫難猜，而且每個人表達心情的方式不一樣。想知道別人的心情，問他最準。'] }));
    };
    x.keys(k => { if (/^[1-4]$/.test(k)) { ans(+k - 1); return true; } });
    show();
  });

  /* 9. 延宕折扣：每個等待時間用五次二分逼近「等值」金額 */
  const wait = lab(x => {
    const D = shuffle([[7, '一週後'], [30, '一個月後'], [180, '半年後']]).map(([d, n]) => ({ d, n, lo: 0, hi: 1000 }));
    let i = 0, open = false, nowFirst = true;
    const show = () => {
      if (i === 15) return end();
      const c = D[Math.floor(i / 5)], amt = Math.round((c.lo + c.hi) / 20) * 10; nowFirst = Math.random() < .5;
      const o = [`今天拿 ${amt} 元`, `${c.n}拿 1000 元`]; if (!nowFirst) o.reverse();
      x.html(`${bar(i, 15)}<p class="lab-prompt">你要哪一個？</p><div class="lab-row lab-row--big">${o.map((t, n) => `<button type="button" class="lab-btn"><span class="lab-key">${n + 1}</span>${t}</button>`).join('')}</div><p class="lab-note">沒有標準答案</p>`);
      const ans = n => { if (!open) return; open = false; if ((n === 0) === nowFirst) c.hi = amt; else c.lo = amt; i++; x.later(show, 180); };
      tap(x, '.lab-btn', ans); x.keys(k => { if (k === '1' || k === '2') { ans(+k - 1); return true; } }); x.later(() => { open = true; }, 200);
    };
    const end = () => {
      const P = D.slice().sort((a, b) => a.d - b.d).map(c => ({ ...c, v: Math.round((c.lo + c.hi) / 20) * 10 })), avg = mean(P.map(p => p.v)), k = avg >= 800 ? 0 : avg >= 450 ? 1 : 2;
      x.done(res('wait', { title: ['未來的你寄來感謝函', '現在和未來正在談判', '及時行樂代表'][k], tagline: `半年後的 1000 元，對你來說約等於今天的 ${P[2].v} 元`,
        body: [['你很願意等。未來的你應該過得不錯，記得也讓現在的你吃頓好的。', '等一下可以，等太久就算了。多數人都在這附近拉扯。', '你比較重視現在拿得到的東西。這不等於沒有自制力，手頭緊或不確定對方會不會給，選現在也很合理。'][k]].concat(P[0].v < P[2].v || P[0].v < P[1].v ? ['你的選擇有些前後不太一致，等更久的錢反而更值錢。題目少的時候很常見。'] : []),
        meters: P.map(p => ({ label: `${p.n}的 1000 元`, pct: Math.round(p.v / 10), value: `值今天的 ${p.v} 元`, lo: '', hi: '', text: '' })),
        science: ['東西越晚拿到，在心裡就越不值錢，這叫延宕折扣。一開始掉得很快，後面掉得比較慢。', '這也是為什麼「下個月開始存錢」聽起來很容易，到了下個月又變難。設定自動轉帳，就不用每次都跟現在的自己談判。'] }));
    };
    show();
  });

  window.LabKit = { lab, bar, tap, res, rnd, shuffle, mean, median, clamp, ms, few };
  return Object.fromEntries(Object.entries({ reaction, stroop, gonogo, digit, iat, rotate, bias, face, wait }).map(([k, mount]) => [k, { mount }]));
})();
