/* 腦內福利社 — 介面與路由（純 hash 路由，例如 #test-m16） */
(function () {
  'use strict';
  var TESTS = window.TESTS || [], CATS = window.CATS || [], MUSEUM = window.MUSEUM || [], HOTLINES = window.HOTLINES || [];
  var Core = window.Core, Labs = window.Labs || {}, Art = window.Art;
  var main = document.getElementById('main');
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cleanups = [], play = null, freshId = null, lastPrize = null;

  /* ---------- 小工具 ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function byId(id) { for (var i = 0; i < TESTS.length; i++) if (TESTS[i].id === id) return TESTS[i]; return null; }
  function catOf(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return { id: id, name: id, desc: '' }; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function later(f, t) { var id = setTimeout(f, t); cleanups.push(function () { clearTimeout(id); }); return id; }

  var dex = load('bco.dex', {}) || {}, results = load('bco.res', {}) || {};
  var AISLE = { fun: ['A 排', '零食櫃'], pro: ['B 排', '保健櫃'], lab: ['C 排', '器材櫃'] };
  var ART_OF_TEST = { m16: 'm-ENFP', delay: 'd-panic', group: 'g-sticker', fridge: 'f-pudding', doom: 'z-run', animal: 'c-dog', weather: 'w-sun', roomie: 'r-ghost', report: 't-carry' };
  var TEST_OF_GROUP = { m: 'm16', d: 'delay', g: 'group', f: 'fridge', z: 'doom', c: 'animal', w: 'weather', r: 'roomie', t: 'report' };
  function testArt(t) { return ART_OF_TEST[t.id] || (Art.has(t.id) ? t.id : 'gen-' + t.id); }
  function testOfArt(id) { var m = /^([mdgfzcwrt])-/.exec(id); return byId(m ? TEST_OF_GROUP[m[1]] : id); }
  function count(t) { if (t.cat === 'lab') return '動手玩'; try { return Core.items(t).length + ' 題'; } catch (e) { return ''; } }
  function cls(t) { return 'is-' + t.cat + (t.serious ? ' is-serious' : ''); }

  /* ---------- 科學含量 ---------- */
  var TIER = ['純娛樂', '微科學', '半科學', '有憑據', '硬底子'];
  var TIER_NOTE = ['好玩就好，別拿來做決定', '有一點理論的影子，主要還是玩', '有理論基礎，但題目或做法是簡化版', '有研究依據，結果可以當線索', '正式量表或經典實驗，研究累積很多'];
  function tier(s) { return s < 20 ? 0 : s < 40 ? 1 : s < 60 ? 2 : s < 80 ? 3 : 4; }
  function segs(s) { var n = s <= 0 ? 0 : tier(s) + 1, h = '', i; for (i = 0; i < 5; i++) h += '<i' + (i < n ? ' class="on"' : '') + '></i>'; return h; }
  function sciMini(s) {
    var t = tier(s);
    return '<div class="sci sci--t' + t + '" role="img" aria-label="科學含量 ' + s + '%，' + TIER[t] + '"><span class="sci__k">科學含量</span><span class="sci__v">' + s + '<small>%</small></span><span class="sci__bar">' + segs(s) + '</span><span class="sci__t">' + TIER[t] + '</span></div>';
  }
  function sciLabel(t) {
    var s = t.sci, k = tier(s);
    return '<div class="label sci--t' + k + '"><h3>科學含量標示 <small>每 1 份測驗</small></h3>' +
      '<div class="label__big"><span>科學含量</span><b>' + s + '<small>%</small></b></div><div class="sci__bar" aria-hidden="true">' + segs(s) + '</div><dl>' +
      '<div><dt>等級</dt><dd><b>' + TIER[k] + '</b>：' + TIER_NOTE[k] + '</dd></div>' +
      '<div><dt>為什麼</dt><dd>' + esc(t.sciWhy) + '</dd></div>' +
      (t.serious ? '' : '<div><dt>娛樂成分</dt><dd>' + (100 - s) + '%（本店自己用 100 減出來的）</dd></div>') +
      '<div><dt>' + (t.serious ? '作答時間' : '食用時間') + '</dt><dd>約 ' + esc(t.minutes) + ' 分鐘' + (t.cat === 'lab' ? '，要動手' : '，' + count(t)) + '</dd></div>' +
      '<div><dt>出處</dt><dd>' + esc(t.source) + '</dd></div></dl>' +
      '<p class="label__foot">科學含量是本站編輯依理論基礎與研究多寡給的粗略評估，不是官方認證。</p></div>';
  }

  /* ---------- 音效（Web Audio，第一次互動後才會響） ---------- */
  var Snd = {
    on: load('bco.snd', true) !== false, ctx: null,
    tone: function (f0, f1, dur, type, vol, delay) {
      var c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
    },
    play: function (n) {
      if (!this.on) return;
      try {
        if (!this.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        var s = this, i;
        if (n === 'pick') s.tone(520, 820, 0.09, 'triangle', 0.14);
        else if (n === 'back') s.tone(420, 300, 0.09, 'triangle', 0.1);
        else if (n === 'poke') { s.tone(300, 720, 0.12, 'sine', 0.14); s.tone(720, 500, 0.1, 'sine', 0.08, 0.1); }
        else if (n === 'crank') for (i = 0; i < 7; i++) s.tone(150 + i * 14, 90, 0.05, 'square', 0.06, i * 0.12);
        else if (n === 'drop') { s.tone(240, 90, 0.16, 'sine', 0.2); s.tone(900, 1300, 0.08, 'triangle', 0.1, 0.2); }
        else if (n === 'win') [523, 659, 784, 1047].forEach(function (f, k) { s.tone(f, 0, 0.2, 'triangle', 0.13, k * 0.09); });
        else if (n === 'soft') { s.tone(440, 0, 0.5, 'sine', 0.07); s.tone(660, 0, 0.6, 'sine', 0.05, 0.12); }
        else if (n === 'drum') for (i = 0; i < 12; i++) s.tone(120, 80, 0.05, 'square', 0.05 + i * 0.006, i * 0.06);
        else if (n === 'ta') { s.tone(196, 0, 0.5, 'sawtooth', 0.09); s.tone(392, 0, 0.5, 'square', 0.06); s.tone(587, 0, 0.6, 'triangle', 0.1, 0.02); }
        else if (n === 'shut') s.tone(180, 60, 0.28, 'sawtooth', 0.07);
      } catch (e) { /* 沒聲音也不影響使用 */ }
    }
  };
  function sndUI() { var b = $('#snd'); b.setAttribute('aria-pressed', Snd.on ? 'true' : 'false'); $('#snd').setAttribute('aria-label', '音效'); }
  $('#snd').addEventListener('click', function () { Snd.on = !Snd.on; save('bco.snd', Snd.on); sndUI(); Snd.play('pick'); });
  sndUI();
  var musOn = load('bco.mus', true) !== false;
  function musUI() { $('#mus').setAttribute('aria-pressed', musOn ? 'true' : 'false'); Music.set(musOn); }
  $('#mus').addEventListener('click', function () { musOn = !musOn; save('bco.mus', musOn); musUI(); toast(musOn ? '音樂開了' : '音樂關了'); });
  musUI();
  // 計時實驗與嚴肅量表保持安靜，免得干擾作答
  function moodFor(name, t) { return t && (t.serious || (t.cat === 'lab' && name === 'play')) ? null : name === 'play' ? 'quiz' : name === 'museum' || name === 'guide' ? 'museum' : 'shop'; }

  /* ---------- 提示、彩紙、鐵捲門 ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function confetti(x, y, n) {
    if (RM) return;
    var fx = $('#fx'), cols = ['#f0503a', '#ffc928', '#3a6df0', '#33b36b', '#ff8fb3', '#fffdf6'], i, made = [];
    for (i = 0; i < (n || 40); i++) {
      var el = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 300;
      el.style.cssText = '--x:' + x + 'px;--y:' + y + 'px;--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d - 140 + Math.random() * 260) + 'px;--r:' + Math.round(Math.random() * 900 - 450) + 'deg;--c:' + pick(cols) + (i % 3 === 0 ? ';border-radius:50%;height:12px' : '');
      fx.appendChild(el); made.push(el);
    }
    setTimeout(function () { made.forEach(function (e) { e.remove(); }); }, 1700);
  }
  function shutter(label, mode, mid, hold) {
    var el = $('#shutter');
    if (RM) { mid(); return; }
    $('#shutter-tag').textContent = label; el.className = 'shutter down' + (mode ? ' ' + mode : '');
    if (mode !== 'calm') Snd.play('shut');
    setTimeout(function () { mid(); setTimeout(function () { el.classList.remove('down'); }, 260); }, 360 + (hold || 420));
  }

  /* ---------- 共用片段 ---------- */
  function sciLine(s) { return '<span class="sciline sci--t' + tier(s) + '"><span class="sci__bar" aria-hidden="true">' + segs(s) + '</span>科學含量 ' + s + '%</span>'; }
  function fold(title, inner) { return '<details class="fold"><summary>' + title + '</summary><div class="fold__in">' + inner + '</div></details>'; }
  function pack(t) {
    return '<a class="pack ' + cls(t) + '" href="#test-' + esc(t.id) + '"><div class="pack__art">' + Art.svg(testArt(t)) + '</div><div class="pack__info">' +
      '<h3>' + esc(t.title) + '</h3><p class="pack__hook">' + esc(t.hook) + '</p>' + sciLine(t.sci) + '</div></a>';
  }
  function crumb(parts) {
    return '<nav class="crumb" aria-label="目前位置"><a href="#home">福利社門口</a>' + parts.map(function (p) { return '<span aria-hidden="true">／</span>' + (p[1] ? '<a href="#' + p[1] + '">' + esc(p[0]) + '</a>' : '<span>' + esc(p[0]) + '</span>'); }).join('') + '</nav>';
  }
  function dexCount() { return Art.ids.filter(function (i) { return dex[i]; }).length; }
  function empty(title, text, art) {
    return '<div class="wrap empty"><div class="pokeable alive">' + Art.svg(art || 'f-ice') + '</div><h1 tabindex="-1">' + esc(title) + '</h1><p>' + esc(text) + '</p><a class="btn" href="#shelf">去逛全部商品</a></div>';
  }

  /* ---------- 附加功能（features.js） ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1, j, t; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var X = window.Extra({ $: $, $$: $$, esc: esc, load: load, save: save, byId: byId, pick: pick, later: later, shuffle: shuffle, toast: toast, confetti: confetti, main: main, Snd: Snd, fold: fold, testArt: testArt, notfound: function () { notfound(); }, results: function () { return results; }, dexN: dexCount, still: function () { return RM || X.still(); }, musOn: function () { return musOn; }, cleanup: function (f) { cleanups.push(f); } });
  RM = RM || X.still();

  /* ---------- 首頁 ---------- */
  var CAPC = ['#f0503a', '#3a6df0', '#33b36b', '#ff8fb3', '#ff8a2b', '#9a7cf0', '#19a7a8', '#ffc928'];
  function capsule(r, col) {
    return '<circle r="' + r + '" fill="#fffdf6"/><path d="M' + (-r) + ' 0A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0Z" fill="' + col + '"/><circle r="' + r + '" fill="none" stroke="#1c1a17" stroke-width="4"/><path d="M' + (-r) + ' 0H' + r + '" stroke="#1c1a17" stroke-width="3"/><path d="M' + (-r * .6) + ' ' + (-r * .5) + 'q' + (r * .2) + ' ' + (-r * .28) + ' ' + (r * .5) + ' ' + (-r * .32) + '" fill="none" stroke="#fffdf6" stroke-width="3.5" stroke-linecap="round"/>';
  }
  function machineSVG() {
    var I = '#1c1a17';
    return '<svg class="machine" id="machine" viewBox="0 0 340 480" role="img" aria-label="命運扭蛋機，玻璃罩裡有很多顆扭蛋">' +
      '<ellipse cx="170" cy="468" rx="146" ry="10" fill="' + I + '" opacity=".18"/>' +
      '<rect x="56" y="436" width="34" height="30" rx="6" fill="' + I + '"/><rect x="250" y="436" width="34" height="30" rx="6" fill="' + I + '"/>' +
      '<circle cx="170" cy="150" r="132" fill="#eaf7ff" stroke="' + I + '" stroke-width="6"/><g id="caps"></g>' +
      '<path d="M66 118A112 112 0 0 1 124 52" fill="none" stroke="#fffdf6" stroke-width="11" stroke-linecap="round" opacity=".85"/><path d="M58 150a112 112 0 0 1 1 -12" fill="none" stroke="#fffdf6" stroke-width="11" stroke-linecap="round" opacity=".85"/>' +
      '<circle class="dome-hit" cx="170" cy="150" r="132" fill="transparent"/>' +
      '<path d="M112 8h116q8 0 10 8l5 18h-146l5 -18q2 -8 10 -8z" fill="#f0503a" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M58 264h224q12 0 14 12l15 150q2 22 -20 22h-242q-22 0 -20 -22l15 -150q2 -12 14 -12z" fill="#f0503a" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M294 300l12 126q2 18 -16 18h-30q20 0 18 -22l-11 -122z" fill="#c4331d"/>' +
      '<rect x="34" y="248" width="272" height="30" rx="12" fill="#c4331d" stroke="' + I + '" stroke-width="6"/>' +
      '<rect x="62" y="290" width="216" height="34" rx="8" fill="#fffdf6" stroke="' + I + '" stroke-width="4"/><text x="170" y="315" text-anchor="middle" font-size="20" fill="' + I + '">命運扭蛋・1 次 0 元</text>' +
      '<circle cx="112" cy="384" r="50" fill="#fffdf6" stroke="' + I + '" stroke-width="5"/>' +
      '<g class="knob" id="knob"><circle cx="112" cy="384" r="38" fill="#bdbab0" stroke="' + I + '" stroke-width="5"/><rect x="100" y="344" width="24" height="80" rx="10" fill="#ffc928" stroke="' + I + '" stroke-width="5"/><circle cx="112" cy="384" r="7" fill="' + I + '"/></g>' +
      '<rect x="190" y="338" width="104" height="96" rx="16" fill="#2c2a38" stroke="' + I + '" stroke-width="5"/><path d="M190 356h104" stroke="' + I + '" stroke-width="5"/>' +
      '<g transform="translate(242 398)"><g class="chute-cap" id="chute-cap"></g></g></svg>';
  }
  function initGacha() {
    var svg = $('#machine'); if (!svg) return;
    var layer = $('#caps', svg), knob = $('#knob', svg), chute = $('#chute-cap', svg), prize = $('#prize');
    var R = 124, r = 22, cx = 170, cy = 150, caps = [], raf = 0, frames = 0, busy = false, rot = 0, i;
    for (i = 0; i < 11; i++) {
      var el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = capsule(r, CAPC[i % CAPC.length]); layer.appendChild(el);
      caps.push({ x: (i % 4 - 1.5) * 46 + Math.random() * 8, y: -70 + Math.floor(i / 4) * 46, vx: (Math.random() - .5) * 4, vy: 0, a: Math.random() * 360, el: el });
    }
    function step() {
      var lim = R - r, a, b, k, j, it;
      for (k = 0; k < caps.length; k++) {
        a = caps[k]; a.vy += 0.55; a.x += a.vx; a.y += a.vy; a.a += a.vx * 2.4;
        var d = Math.hypot(a.x, a.y);
        if (d > lim) { var nx = a.x / d, ny = a.y / d, vn = a.vx * nx + a.vy * ny; a.x = nx * lim; a.y = ny * lim; if (vn > 0) { a.vx -= 1.45 * vn * nx; a.vy -= 1.45 * vn * ny; } a.vx *= .98; a.vy *= .98; }
        a.vx *= .99; a.vy *= .99;
      }
      for (it = 0; it < 2; it++) for (k = 0; k < caps.length; k++) for (j = k + 1; j < caps.length; j++) {
        a = caps[k]; b = caps[j]; var dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy);
        if (dd < 2 * r && dd > 0.01) {
          var ux = dx / dd, uy = dy / dd, o = (2 * r - dd) / 2; a.x -= ux * o; a.y -= uy * o; b.x += ux * o; b.y += uy * o;
          var rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (rv < 0) { var imp = -rv * 0.72; a.vx -= imp * ux; a.vy -= imp * uy; b.vx += imp * ux; b.vy += imp * uy; }
        }
      }
    }
    function draw() { caps.forEach(function (c) { c.el.setAttribute('transform', 'translate(' + (cx + c.x).toFixed(1) + ' ' + (cy + c.y).toFixed(1) + ') rotate(' + c.a.toFixed(0) + ')'); }); }
    function loop() { step(); draw(); raf = --frames > 0 ? requestAnimationFrame(loop) : 0; }
    function kick(n) { if (RM) { for (var k = 0; k < 200; k++) step(); draw(); return; } frames = n || 200; if (!raf) raf = requestAnimationFrame(loop); }
    cleanups.push(function () { cancelAnimationFrame(raf); raf = 0; frames = 0; });
    kick(220);
    function poke(e) {
      var m = svg.getScreenCTM(); if (!m) return;
      var px = (e.clientX - m.e) / m.a - cx, py = (e.clientY - m.f) / m.d - cy;
      caps.forEach(function (c) { var dx = c.x - px, dy = c.y - py, d = Math.max(20, Math.hypot(dx, dy)); if (d < 120) { c.vx += dx / d * 520 / d; c.vy += dy / d * 520 / d - 3; } });
      Snd.play('poke'); kick(200);
    }
    $('.dome-hit', svg).addEventListener('pointerdown', poke);
    function show(t) {
      lastPrize = t.id;
      prize.innerHTML = '<div class="prize pop ' + cls(t) + '"><div class="prize__art pokeable alive">' + Art.svg(testArt(t)) + '</div><div><p class="prize__kicker">叩隆！命運幫你挑了這包：</p><h2>' + esc(t.title) + '</h2><p>' + esc(t.hook) + '</p>' +
        sciLine(t.sci) + '<div class="btnrow" style="margin-top:14px"><a class="btn btn--red" href="#test-' + esc(t.id) + '">拆開來玩</a><button type="button" class="btn btn--paper" data-act="spin">不要，再轉</button></div></div></div>';
      var b = prize.getBoundingClientRect(); confetti(b.left + 70, b.top + 60, 26); Snd.play('win'); busy = false;
    }
    function spin() {
      if (busy) return; busy = true;
      var pool = TESTS.filter(function (t) { return !t.serious && t.id !== lastPrize; }), t = pick(pool.length ? pool : TESTS);
      if (!t) { busy = false; return; }
      rot += 360; knob.style.transform = 'rotate(' + rot + 'deg)'; Snd.play('crank');
      if (RM) { kick(); chute.innerHTML = capsule(30, pick(CAPC)); chute.style.opacity = 1; show(t); return; }
      svg.classList.add('shake'); var n = 0;
      var iv = setInterval(function () { caps.forEach(function (c) { c.vx += (Math.random() - .5) * 15; c.vy -= Math.random() * 13; }); kick(240); if (++n > 5) clearInterval(iv); }, 130);
      cleanups.push(function () { clearInterval(iv); });
      later(function () {
        svg.classList.remove('shake'); chute.innerHTML = capsule(30, pick(CAPC)); chute.classList.remove('go'); void chute.getBoundingClientRect(); chute.classList.add('go'); Snd.play('drop');
        later(function () { show(t); }, 680);
      }, 950);
    }
    knob.addEventListener('click', spin);
    main.addEventListener('click', function h(e) { if (!document.body.contains(svg)) { main.removeEventListener('click', h); return; } if (e.target.closest('[data-act="spin"]')) spin(); });
  }
  function home() {
    var DOOR = { fun: ['d-panic', 'm-ENFP', 'f-pudding'], pro: ['attach', 'bigfive', 'riasec'], lab: ['stroop', 'bias', 'gonogo'] };
    var h = '<section class="hero"><div class="wrap hero__in"><div class="hero__copy">' +
      '<h1 class="sign" aria-label="腦內福利社">' + '腦內福利社'.split('').map(function (c) { return '<span aria-hidden="true">' + c + '</span>'; }).join('') + '</h1>' +
      '<p class="hero__lead">下課十分鐘，來買一點關於自己的東西。</p>' +
      '<div class="btnrow"><a class="btn btn--big" href="#shelf">逛全部商品</a></div></div>' +
      '<div class="hero__machine">' + machineSVG() + '<button type="button" class="btn btn--red btn--big" data-act="spin">不知道玩什麼？轉一顆</button></div>' +
      '<div class="hero__prize" id="prize" aria-live="polite"></div>' +
      '</div></section>';
    h += '<section class="doors"><div class="wrap">' + CATS.map(function (c) {
      var n = TESTS.filter(function (t) { return t.cat === c.id; }).length;
      return '<a class="door is-' + esc(c.id) + '" href="#shelf-' + esc(c.id) + '"><span class="door__art">' + (DOOR[c.id] || []).map(function (a) { return Art.svg(a); }).join('') + '</span><span class="door__txt"><b>' + esc(c.name) + '</b><span>' + esc(c.desc) + '</span><em>' + n + ' 個測驗</em></span></a>';
    }).join('') + '<div class="doors__two">' + AUDIENCE.map(function (a) {
      return '<a class="door door--sm" href="#shelf-' + esc(a.id) + '"><span class="door__art">' + a.arts.map(function (i) { return Art.svg(i); }).join('') + '</span><span class="door__txt"><b>' + esc(a.name) + '</b><span>' + esc(a.desc) + '</span></span></a>';
    }).join('') + '</div></div></section>';
    main.innerHTML = h; initGacha();
  }

  /* ---------- 全部商品 ---------- */
  function shelfSec(name, desc, list, more, n) {
    n = n || 12; // 先擺幾個，其他按「再看」
    return '<section class="aisle-sec">' + (name ? '<h2>' + esc(name) + '</h2>' : '') + (desc ? '<p class="aisle-sec__d">' + esc(desc) + '</p>' : '') + '<div class="shelf">' + list.slice(0, more ? list.length : n).map(pack).join('') + '</div>' + (more || (list.length > n ? '<p class="aisle-sec__more"><button type="button" class="btn btn--paper" data-act="more" data-ids="' + list.slice(n).map(function (t) { return t.id; }).join(' ') + '">再看 ' + (list.length - n) + ' 個</button></p>' : '')) + '</section>';
  }
  function shelf(arg) {
    var cat = arg && AISLE[arg] ? arg : null, aud = AUDIENCE.filter(function (a) { return a.id === arg; })[0], h = '';
    var tabs = [['', '全部']].concat(CATS.map(function (c) { return [c.id, c.name]; }), AUDIENCE.map(function (a) { return [a.id, a.name]; })), now = aud ? aud.id : cat || '';
    var chips = tabs.map(function (x) { return '<a class="chip" href="#shelf' + (x[0] ? '-' + esc(x[0]) : '') + '"' + (x[0] === now ? ' aria-current="true"' : '') + '>' + esc(x[1]) + '</a>'; }).join('');
    if (aud) h = CATS.map(function (c) { var l = TESTS.filter(function (t) { return t.cat === c.id && (t.aud || []).indexOf(aud.key) >= 0; }); return l.length ? shelfSec(c.name, '', l, '', 6) : ''; }).join('');
    else if (cat) h = THEMES[cat].map(function (th) { return shelfSec(th[1], '', th[2].split(' ').map(byId).filter(Boolean), '', 3); }).join('');
    else h = CATS.map(function (c) {
      // 每個主題輪流挑一個，總共六個
      var th = THEMES[c.id].map(function (x) { return x[2].split(' '); }), l = [], i, j;
      for (j = 0; l.length < 6 && j < 10; j++) for (i = 0; i < th.length && l.length < 6; i++) if (th[i][j]) l.push(byId(th[i][j]));
      var n = TESTS.filter(function (t) { return t.cat === c.id; }).length;
      return shelfSec(c.name, c.desc, l.filter(Boolean), '<p class="aisle-sec__more"><a class="btn btn--paper" href="#shelf-' + esc(c.id) + '">看全部 ' + n + ' 個</a></p>');
    }).join('');
    main.innerHTML = '<div class="wrap page"><h1 tabindex="-1">' + esc(aud ? aud.name : cat ? catOf(cat).name : '全部商品') + '</h1>' + (aud || cat ? '<p class="page__d">' + esc(aud ? aud.desc : catOf(cat).desc) + '</p>' : '') +
      '<nav class="chips" aria-label="貨架">' + chips + '</nav><label class="find"><span>找測驗</span><input type="search" id="find" placeholder="例如：壓力、朋友、記憶" autocomplete="off"></label>' + X.filterBar() + '<div id="shelfbox">' + h + '</div></div>';
    // 搜尋、只看沒玩過、排序，三個條件一起算
    var base = TESTS.filter(function (t) { return aud ? (t.aud || []).indexOf(aud.key) >= 0 : cat ? t.cat === cat : true; });
    function refresh() {
      var q = $('#find').value.trim().toLowerCase(), isOn = function (i) { return $(i).getAttribute('aria-pressed') === 'true'; }, fresh = isOn('#xnew'), hi = isOn('#xsci'), lo = isOn('#xfun'), box = $('#shelfbox');
      if (!q && !fresh && !hi && !lo) { box.innerHTML = h; return; }
      var done = fresh ? X.played() : [], l = (q ? TESTS : base).filter(function (t) { if (done.indexOf(t.id) >= 0) return false; if (!q) return true; var th = THEMES[t.cat].filter(function (x) { return x[2].split(' ').indexOf(t.id) >= 0; })[0]; return (t.title + t.hook + t.source + (th ? th[1] : '')).toLowerCase().indexOf(q) >= 0; });
      if (hi) l.sort(function (a, b) { return b.sci - a.sci; }); if (lo) l.sort(function (a, b) { return a.sci - b.sci; });
      box.innerHTML = l.length ? shelfSec('找到 ' + l.length + ' 個', '', l) : '<p class="aisle-sec">架上沒有這個。換個詞試試，例如「朋友」。</p>';
    }
    $('#find').addEventListener('input', refresh);
    ['#xnew', '#xsci', '#xfun'].forEach(function (i) { $(i).addEventListener('click', function () { var v = this.getAttribute('aria-pressed') !== 'true'; if (v && i !== '#xnew') $(i === '#xsci' ? '#xfun' : '#xsci').setAttribute('aria-pressed', 'false'); this.setAttribute('aria-pressed', v); refresh(); }); });
  }

  /* ---------- 測驗介紹 ---------- */
  function test(id) {
    var t = byId(id); if (!t) return notfound();
    var c = catOf(t.cat), prev = results[t.id];
    main.innerHTML = '<div class="wrap page ' + cls(t) + '"><a class="back" href="#shelf-' + esc(c.id) + '">← ' + esc(c.name) + '</a>' +
      '<div class="intro"><div class="intro__art pattern ' + cls(t) + ' pokeable alive">' + Art.svg(testArt(t)) + '</div><div class="intro__txt">' +
      '<h1 tabindex="-1">' + esc(t.title) + '</h1><p class="intro__hook">' + esc(t.hook) + '</p>' +
      '<p class="intro__meta">約 ' + esc(t.minutes) + ' 分鐘　' + count(t) + (t.min ? '　' + esc(t.min) : '') + '</p><p class="intro__how">' + esc(t.instr) + '</p>' +
      '<div class="btnrow"><a class="btn btn--red btn--big" href="#play-' + esc(t.id) + '">' + (t.serious ? '開始作答' : t.cat === 'lab' ? '開始實驗' : '拆開來玩') + '</a>' + (prev ? '<a class="btn btn--paper btn--big" href="#result-' + esc(t.id) + '">上次的結果</a>' : '') + '</div>' +
      '</div></div><div class="folds">' + fold(sciLine(t.sci), sciLabel(t)) +
      fold('課堂討論題', '<ol>' + (t.discuss || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol>') + X.testMore(t) + '</div></div>';
  }

  /* ---------- 作答 ---------- */
  // 嚴肅量表的分數只留在記憶體，關掉或重新整理就消失（教室常共用裝置）
  function saveRes() {
    var keep = {};
    Object.keys(results).forEach(function (id) { var t = byId(id); if (t && !t.serious) keep[id] = results[id]; });
    save('bco.res', keep);
  }
  function finish(t, r) {
    X.onFinish(t, r); results[t.id] = r; saveRes();
    var isNew = false;
    if (r.art && Art.has(r.art)) { var p = dex[r.art]; isNew = !p; dex[r.art] = { t: t.serious ? t.title : r.title, g: t.serious ? '這份量表的分數不會留在裝置上。' : r.tagline, test: t.id, n: (p ? p.n : 0) + 1 }; save('bco.dex', dex); }
    freshId = { id: t.id, isNew: isNew };
    shutter(t.serious ? '整理結果中' : pick(['結帳中', '刷條碼中', '怪獸包裝中', '老闆找零中']), t.serious ? 'calm' : '', function () { location.hash = 'result-' + t.id; });
  }
  function playView(id) {
    var t = byId(id); if (!t) return notfound();
    var head = '<div class="play__bar"><a class="btn btn--paper btn--sm" href="#test-' + esc(t.id) + '">離開</a><strong>' + esc(t.title) + '</strong><span class="play__count" id="pcount"></span></div>';
    if (t.cat === 'lab') {
      if (!Labs[t.id]) return notfound();
      main.innerHTML = '<div class="wrap play ' + cls(t) + '">' + head + '<h1 class="vh" tabindex="-1">' + esc(t.title) + '</h1><div class="lab-root" id="lab-root"></div></div>';
      var done = false, un = Labs[t.id].mount($('#lab-root'), function (r) { done = true; finish(t, r); });
      cleanups.push(function () { if (!done && typeof un === 'function') { try { un(); } catch (e) { /* 已卸載 */ } } });
      return;
    }
    var items; try { items = Core.items(t); } catch (e) { return notfound(); }
    play = { t: t, items: items, i: 0, ans: [], lock: false };
    cleanups.push(function () { play = null; });
    main.innerHTML = '<div class="wrap play ' + cls(t) + '">' + head +
      '<div class="lane"><div class="lane__run" aria-hidden="true"><div class="walker" id="walker">' + Art.svg(testArt(t)) + '</div></div><div class="lane__track" role="progressbar" aria-label="作答進度" aria-valuemin="0" aria-valuemax="' + items.length + '" id="track"><i></i></div></div>' +
      '<div id="qbox"></div><div class="play__foot"><button type="button" class="btn btn--paper btn--sm" data-act="prev" id="prev">上一題</button><button type="button" class="btn btn--paper btn--sm" data-x="say">唸題目</button><p class="hint">鍵盤：<span class="kbd">1</span>～<span class="kbd" id="kmax">5</span> 直接選，<span class="kbd">←</span> 回上一題</p></div></div>';
    drawQ('in');
  }
  function drawQ(dir) {
    var p = play, it = p.items[p.i], n = p.items.length, cur = p.ans[p.i];
    $('#qbox').innerHTML = '<div class="q ' + dir + '"><span class="q__no">Q' + (p.i + 1) + ' / ' + n + '</span>' +
      (it.visual && it.visual.type === 'ink' ? '<div class="q__ink">' + Art.ink(it.visual.seed) + '</div>' : '') +
      '<h1 class="q__text" tabindex="-1" id="qtext">' + esc(it.q) + '</h1><ol class="opts">' +
      it.options.map(function (o, k) { return '<li><button type="button" class="opt' + (cur === k ? ' is-on' : '') + '" data-act="opt" data-k="' + k + '"' + (cur === k ? ' aria-pressed="true"' : '') + '><span class="opt__k" aria-hidden="true">' + (k + 1) + '</span><span>' + esc(o) + '</span></button></li>'; }).join('') + '</ol></div>';
    $('#pcount').textContent = (p.i + 1) + '/' + n;
    $('#track').setAttribute('aria-valuenow', p.i); $('#track i').style.width = (p.i / n * 100) + '%';
    var w = $('#walker'); w.style.left = (p.i / Math.max(1, n - 1) * 100) + '%'; w.classList.remove('step'); void w.offsetWidth; w.classList.add('step');
    $('#prev').disabled = p.i === 0; $('#kmax').textContent = it.options.length;
    p.lock = false; X.onQ(p.t);
    if (dir !== 'first') { var q = $('#qtext'); try { q.focus({ preventScroll: true }); } catch (e) { q.focus(); } }
  }
  function choose(k) {
    var p = play; if (!p || p.lock) return; var it = p.items[p.i]; if (k < 0 || k >= it.options.length) return;
    p.lock = true; p.ans[p.i] = k; Snd.play('pick');
    $$('.opt').forEach(function (b, n) { b.classList.toggle('is-on', n === k); });
    setTimeout(function () {
      if (play !== p) return;
      if (p.i < p.items.length - 1) { p.i++; drawQ('in'); }
      else { $('#track i').style.width = '100%'; var r; try { r = Core.score(p.t, p.ans.slice()); if (p.t.mode === 'type') r._a = p.ans.join(''); } catch (e) { toast('計分時出了點問題，請重新作答一次。'); p.lock = false; return; } finish(p.t, r); }
    }, RM ? 0 : 190);
  }
  function prevQ() { var p = play; if (!p || p.lock || p.i === 0) return; p.i--; Snd.play('back'); drawQ('in-back'); }

  /* ---------- 結果 ---------- */
  function resultView(id) {
    var t = byId(id); if (!t) return notfound();
    var r = results[id];
    if (!r) { main.innerHTML = empty('這包還沒拆過', '你還沒玩過「' + t.title + '」，所以這裡沒有結果。', testArt(t)); return; }
    var fresh = freshId && freshId.id === id ? freshId : null; freshId = null;
    var art = Art.has(r.art) ? r.art : testArt(t), serious = !!t.serious, hasTrap = r.reveal && !r._open;
    var kicker = serious ? '你的結果' : t.cat === 'lab' ? '實驗報告出爐，你是：' : '叩隆！你這包開出來是：';
    var meters = (r.meters || []).length ? '<section class="block"><h2>' + (serious ? '分數' : '成分分析') + '</h2><div class="meters">' + r.meters.map(function (m) {
      return '<div class="meter"><div class="meter__top"><b>' + esc(m.label) + '</b><span>' + esc(m.value) + '</span></div><div class="meter__track" role="img" aria-label="' + esc(m.label) + ' ' + esc(m.value) + '"><i data-w="' + Math.max(0, Math.min(100, +m.pct || 0)) + '"></i></div>' +
        (m.lo || m.hi ? '<div class="meter__ends"><span>' + esc(m.lo) + '</span><span>' + esc(m.hi) + '</span></div>' : '') + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '</div>';
    }).join('') + '</div></section>' : '';
    var facts = (r.facts || []).length ? '<section class="block"><h2>' + (serious ? '補充說明' : '隨包附贈') + '</h2><div class="factgrid">' + r.facts.map(function (f) { return '<div class="fact"><h3>' + esc(f.h) + '</h3><p>' + esc(f.t) + '</p></div>'; }).join('') + '</div></section>' : '';
    var sci = fold(sciLine(t.sci) + '<span class="fold__q">這個結果能信幾分？</span>', '<p><b>' + TIER[tier(t.sci)] + '</b>。' + esc(t.sciWhy) + '</p>' + (r.science || []).map(function (s) { return '<p>' + esc(s) + '</p>'; }).join(''));
    var care = r.care ? '<section class="care"><h2>想跟你說一聲</h2><p style="margin:0">分數只是一個提醒，不是診斷。如果最近真的不太好受，不用一個人撐著。可以找信任的人、輔導老師或學校諮商中心聊聊，也可以打下面這些電話（1925 是 24 小時）：</p><ul>' + HOTLINES.map(function (h) { return '<li><a href="tel:' + esc(String(h.num).replace(/[^0-9+]/g, '')) + '"><b>' + esc(h.num) + '</b><span>' + esc(h.name) + '｜' + esc(h.note) + '</span></a></li>'; }).join('') + '</ul></section>' : '';
    var dis = (r.discuss || t.discuss || []);
var discuss = dis.length ? fold('課堂討論題', '<ol>' + dis.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol>') : '';
    var truth = r.reveal ? '<section class="truth' + (hasTrap ? '' : '') + '" id="truth"' + (hasTrap ? ' hidden' : '') + '><h2 tabindex="-1">' + esc(r.reveal.title) + '</h2><div class="prose">' + (r.reveal.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></section>' : '';
    var trap = hasTrap ? '<section class="trap" id="trap"><p>等等，先別急著截圖。</p><button type="button" class="btn btn--big" data-act="reveal">' + esc(r.reveal.button || '揭曉') + '</button></section>' : '';
    main.innerHTML = '<div class="wrap res ' + cls(t) + (fresh ? ' show' : '') + '">' + '<a class="back" href="#test-' + esc(t.id) + '">← ' + esc(t.title) + '</a>' +
      '<div class="res__hero"><div class="res__art pokeable alive' + (fresh ? ' show' : '') + '">' + Art.svg(art, { label: r.title }) + '</div><div class="res__txt"><p class="res__kicker">' + kicker + '</p><h1 tabindex="-1">' + esc(r.title) + '</h1><p class="res__tag">' + esc(r.tagline) + '</p>' +
      (fresh && fresh.isNew && !serious ? '<span class="newdex">' + '圖鑑新增！目前 ' + dexCount() + ' / ' + Art.ids.length + ' 隻</span>' : '') + '</div></div>' +
      '<div class="res__body narrow"><section class="block prose">' + (r.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>' + trap + truth +
      '<div id="after"' + (hasTrap ? ' hidden' : '') + ' style="display:' + (hasTrap ? 'none' : 'grid') + '">' + meters + care + facts + '<div class="folds">' + sci + discuss + X.resultMore(t, r) + '</div></div>' +
      '<div class="btnrow">' + X.duoBack(t) + '<a class="btn" href="#shelf">再挑一包</a><a class="btn btn--paper" href="#play-' + esc(t.id) + '">重做一次</a><button type="button" class="btn btn--paper" data-act="copy">複製結果</button></div><div id="copyslot"></div></div></div>';
    var fill = function () { $$('.meter__track i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; }); };
    if (RM) fill(); else later(fill, fresh ? 700 : 120);
    if (fresh && !serious) later(function () { var b = $('.res__art'); if (!b) return; var q = b.getBoundingClientRect(); confetti(q.left + q.width / 2, q.top + q.height / 2, 54); Snd.play('win'); }, 950);
    else if (fresh) Snd.play('soft');
  }
  function reveal() {
    var m = /^result-(.+)$/.exec(location.hash.slice(1)), r = m && results[m[1]]; if (!r || !r.reveal) return;
    var open = function () {
      r._open = true; saveRes();
      var tr = $('#trap'), tu = $('#truth'), af = $('#after'); if (tr) tr.remove();
      if (tu) tu.hidden = false; if (af) { af.hidden = false; af.style.display = 'grid'; }
      if (tu) { var top = tu.getBoundingClientRect().top + window.pageYOffset - 130; tu.classList.add('in'); window.scrollTo(0, Math.max(0, top)); }
      $$('.meter__track i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
      if (tu) { var h = $('h2', tu); try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
      Snd.play('ta'); confetti(window.innerWidth / 2, window.innerHeight * .4, 80);
      var mon = $('.res__art .mon'); if (mon) boing(mon);
    };
    Snd.play('drum');
    if (RM) return open();
    var el = $('#shutter'), tag = $('#shutter-tag');
    tag.textContent = '等一下……'; el.className = 'shutter down curtain';
    setTimeout(function () { tag.textContent = '真相是'; }, 800);
    setTimeout(function () { open(); el.classList.remove('down'); }, 1650);
  }
  function copyResult() {
    var m = /^result-(.+)$/.exec(location.hash.slice(1)), t = m && byId(m[1]), r = t && results[t.id]; if (!r) return;
    var text = '我在「腦內福利社」玩了〈' + t.title + '〉，結果是「' + r.title + '」：' + r.tagline + '（這包的科學含量 ' + t.sci + '%）';
    var fail = function () { $('#copyslot').innerHTML = '<p style="margin:14px 0 6px;font-weight:700">瀏覽器不讓我自動複製，請自己選取下面的文字：</p><textarea class="copybox" readonly aria-label="結果文字">' + esc(text) + '</textarea>'; var b = $('.copybox'); b.focus(); b.select(); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('已複製，可以貼給朋友了'); }, fail); else fail(); } catch (e) { fail(); }
  }

  /* ---------- 圖鑑 ---------- */
  function dexView(arg) {
    var got = dexCount(), total = Art.ids.length, detail = '';
    if (arg && Art.has(arg)) {
      var d = dex[arg], src = testOfArt(arg);
      detail = '<section class="dexdetail" id="dexdetail"><div class="dexdetail__art pokeable alive' + (d ? '' : ' locked') + '">' + Art.svg(arg, d ? { label: d.t } : {}) + '</div><div>' +
        (d ? '<p class="kicker">已收集・遇過 ' + d.n + ' 次</p><h2 tabindex="-1">' + esc(d.t) + '</h2><p style="font-weight:700;margin-top:8px">' + esc(d.g) + '</p>'
          : '<p class="kicker">尚未收集</p><h2 tabindex="-1">？？？</h2><p style="margin-top:8px">只看得到影子。' + (src ? '去玩「' + esc(src.title) + '」，有機會遇到牠。' : '') + '</p>') +
        (src ? '<div class="btnrow"><a class="btn btn--red" href="#test-' + esc(src.id) + '">' + (d ? '再去玩一次' : '去找牠') + '</a></div>' : '') + '</div></section>';
    }
    var groups = Art.groups.map(function (g) {
      var src = testOfArt(g.ids[0]), n = g.ids.filter(function (i) { return dex[i]; }).length;
      var solo = !/-/.test(g.ids[0]), open = arg ? g.ids.indexOf(arg) >= 0 : g === Art.groups[0];
      return '<details class="fold dexgroup"' + (open ? ' open' : '') + '><summary><span>' + esc(g.name) + '</span><span class="num">' + n + '/' + g.ids.length + '</span></summary><p>' + (solo ? '每隻各住在一個測驗裡，點牠就知道去哪裡找。' : (src ? '出沒地點：<a href="#test-' + esc(src.id) + '">' + esc(src.title) + '</a>' : '')) + '</p><div class="dexgrid">' +
        g.ids.map(function (id) { var d = dex[id]; return '<a class="cell' + (d ? '' : ' locked') + '" href="#dex-' + id + '"' + (arg === id ? ' aria-current="true"' : '') + '>' + Art.svg(id) + '<b>' + (d ? esc(d.t) : '？？？') + '</b></a>'; }).join('') + '</div></details>';
    }).join('');
    main.innerHTML = '<div class="wrap" style="padding-bottom:70px">' + crumb([['怪獸圖鑑']]) + '<div class="dexhead"><h1 tabindex="-1" style="font-size:clamp(34px,8.6vw,60px)">怪獸圖鑑</h1><p style="margin:0">測驗結果裡住著怪獸，玩出來就會登記在這裡。紀錄只存在這台裝置。<strong>目前 ' + got + ' / ' + total + ' 隻。</strong></p>' +
      '<div class="dexbar" role="progressbar" aria-label="圖鑑收集進度" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + got + '"><i style="width:' + (got / total * 100) + '%"></i></div></div>' + detail + '<div class="folds">' + groups + '</div></div>';
    if (detail) { var el = $('#dexdetail'); window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - 130)); return true; }
  }

  /* ---------- 博物館 ---------- */
  function exhibit(m, open) {
    var hall = HALLS.filter(function (x) { return x[0] === m.hall; })[0];
    return '<details class="exhibit' + (X.seen(m.id) ? ' seen' : '') + '" data-id="' + esc(m.id) + '"' + (open ? ' open' : '') + '><summary><span class="exhibit__case">' + Art.svg('museum-' + m.id) + '</span><span class="exhibit__name">' + esc(m.name) + '</span><span class="exhibit__year">' + esc(m.year) + '</span></summary><div class="exhibit__in"><p>' + esc(m.what) + '</p><h3>館藏趣聞</h3><p>' + esc(m.fact) + '</p><h3>' + esc(hall[3]) + '</h3><p>' + esc(m.why) + '</p>' + X.musExtra(m) + '</div></details>';
  }
  // 每館先擺十二件，其他按鈕再拿出來
  function exhibits(l) { return '<div class="exhibits">' + l.slice(0, 12).map(function (m) { return exhibit(m); }).join('') + '</div>' + (l.length > 12 ? '<p class="aisle-sec__more"><button type="button" class="btn" data-act="moremus" data-ids="' + l.slice(12).map(function (m) { return m.id; }).join(' ') + '">再看 ' + (l.length - 12) + ' 件</button></p>' : ''); }
  function museumById(i) { return MUSEUM.filter(function (m) { return m.id === i; })[0]; }
  function museum(arg) {
    if (arg === 'time') return X.musTime(); if (arg === 'quiz') return X.musQuiz();
    var one = arg && /^x-/.test(arg) && museumById(arg.slice(2)); if (arg && /^x-/.test(arg) && !one) return notfound();
    var hall = HALLS.filter(function (x) { return x[0] === (one ? one.hall : arg); })[0] || HALLS[0];
    if (one) { main.innerHTML = '<div class="museum dark"><div class="wrap narrow"><a class="back" href="#museum-' + hall[0] + '">← ' + esc(hall[1]) + '</a><h1 class="vh" tabindex="-1">' + esc(one.name) + '</h1><div class="exhibits exhibits--one">' + exhibit(one, true) + '</div></div></div>'; return; }
    var list = '<p class="halls__d">' + esc(hall[2]) + '</p>' + exhibits(MUSEUM.filter(function (m) { return m.hall === hall[0]; }));
    main.innerHTML = '<div class="museum dark"><div class="wrap"><h1 tabindex="-1">測驗博物館</h1><p style="max-width:38em;margin-top:10px">這裡有 ' + MUSEUM.length + ' 件非賣品，分在' + ['', '', '', '', '四', '', '', '', '', '', '十'][HALLS.length] + '個館。點一件展品，看看它的故事。</p>' + X.musTop() +
      '<nav class="chips halls" aria-label="展館">' + HALLS.map(function (x) { return '<a class="chip" href="#museum-' + x[0] + '"' + (x === hall ? ' aria-current="true"' : '') + '>' + esc(x[1]) + '</a>'; }).join('') + '</nav><div id="musbox">' + list + '</div></div></div>';
    $('#mfind').addEventListener('input', function () { var q = this.value.trim().toLowerCase(), l = MUSEUM.filter(function (m) { return (m.name + m.en + m.year + m.what + m.fact).toLowerCase().indexOf(q) >= 0; }); $('#musbox').innerHTML = !q ? list : l.length ? '<p class="halls__d">找到 ' + l.length + ' 件</p>' + exhibits(l) : '<p class="halls__d">沒有這件。換個詞試試。</p>'; });
  }

  /* ---------- 看懂測驗、隱私 ---------- */
  function guide() {
    var checks = [
      ['它隔幾天再測，結果會差不多嗎？', '這叫「信度」。如果今天測是 A 型、下週變 B 型，那個結果就不太值得認真。'],
      ['它量到的，真的是它說要量的東西嗎？', '這叫「效度」。用「你喜歡哪個顏色」推論你的領導力，中間缺了很多證據。'],
      ['你的分數是跟誰比？', '正式量表有「常模」，也就是一大群人的分數分布。沒有比較對象，「高」或「低」就只是感覺。'],
      ['這段描述是不是套在誰身上都準？', '「你有時外向、有時想獨處」幾乎人人適用，這叫巴納姆效應。越模糊、越中聽的話，越要小心。'],
      ['它把人分成幾「型」嗎？', '分類很好記、很好聊，但多數心理特質是連續的，大部分人其實站在中間。型只是一個方便的說法。'],
      ['題目是你自己填的嗎？', '自己填的問卷量到的是「你怎麼看自己」，會受心情、最近發生的事，還有你想當什麼樣的人影響。'],
      ['它有沒有假裝自己是診斷？', '任何線上測驗都不能診斷疾病。如果困擾持續兩週以上、影響到上課或睡眠，請找輔導老師或專業人員。']
    ];
    main.innerHTML = '<div class="wrap narrow guide" style="padding-bottom:70px">' + '<h1 tabindex="-1" style="margin-top:8px">怎麼看懂一個心理測驗</h1><p style="font-size:19px;font-weight:500;margin-top:10px">網路上的心理測驗很多，有的是研究工具，有的只是糖果。下次遇到任何測驗，可以先問這七個問題。</p>' +
      '<ol class="checks">' + checks.map(function (c) { return '<li><h3>' + c[0] + '</h3><p>' + c[1] + '</p></li>'; }).join('') + '</ol><div class="folds">' +
      '<details class="fold"><summary>本店的科學含量怎麼算</summary><div class="fold__in"><p>我們看四件事：有沒有心理學理論支持、有沒有信度和效度的研究、題目是原版還是本站自己編的、結果會不會被過度解讀。分成五級：</p><ul class="tiers" style="padding:0">' +
      TIER.map(function (n, i) { return '<li class="sci--t' + i + '"><span class="sci__bar" aria-hidden="true">' + segs(i * 20 + 10) + '</span><span><b>' + n + '</b>（' + (i * 20) + '～' + (i === 4 ? 100 : i * 20 + 19) + '%）' + TIER_NOTE[i] + '</span></li>'; }).join('') + '</ul><p style="margin:12px 0 0">這個數字是編輯的粗略評估，目的是提醒你「用多認真的態度看結果」，不是官方認證，也不代表分數低的測驗不好玩。</p></div></details>' +
      '<details class="fold"><summary>隱私說明</summary><div class="fold__in"><ul><li>你的作答、結果和圖鑑，只存在這台裝置的瀏覽器裡（localStorage）。收藏、心得、徽章和來訪日期也一樣。</li><li>碎紙機、心情溫度計、三件好事和分組名單都不會存。</li><li>「朋友比一比」把你的答案放進連結裡，傳給誰，誰就看得到。朗讀由瀏覽器提供，有些瀏覽器會用線上語音。</li><li>自尊、壓力、WHO-5 和「對自己好一點」的分數連這台裝置也不會存，重新整理就消失。</li><li>沒有帳號、沒有上傳、沒有追蹤，店員看不到你的答案。</li><li>換一台裝置、用無痕模式或清除瀏覽資料，紀錄就會消失。</li><li>頁面的字型來自 Google Fonts，載入字型時瀏覽器會連到 Google 的伺服器。</li><li>用公用電腦或借別人的手機玩完，可以按下面的按鈕清掉紀錄。</li></ul>' +
      '<div class="btnrow" style="margin-top:16px"><button type="button" class="btn btn--paper" data-act="wipe">清除這台裝置上的紀錄</button></div></div></details>' +
      '<details class="fold"><summary>給老師</summary><div class="fold__in"><p style="margin:0">每個測驗的介紹頁和結果頁都附「課堂討論題」。建議先讓學生玩一包純娛樂的、再玩一包硬底子的，比較兩邊的結果寫法有什麼不同。「超準靈魂掃描機」適合全班一起做，做完再揭曉。</p></div></details></div></div>';
  }
  function notfound() { main.innerHTML = empty('這個貨架是空的', '找不到這個頁面，可能是網址打錯，或這包已經下架了。'); }

  /* ---------- 路由 ---------- */
  var TITLES = { home: '', shelf: '全部商品', dex: '怪獸圖鑑', museum: '測驗博物館', guide: '看懂測驗', my: '小櫃子', tool: '小工具', 'class': '全班模式', duo: '比一比', pack: '課堂包' };
  function route() {
    var h = location.hash.replace(/^#/, ''); if (!/^[A-Za-z0-9-]*$/.test(h)) h = '';
    if (!h) h = 'home';
    var m = /^(test|play|result|shelf|dex|museum|my|tool|class|duo|pack)-(.+)$/.exec(h), name = m ? m[1] : h, arg = m ? m[2] : null;
    cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { /* 忽略 */ } });
    X.hush(); var keep = false, t = arg && byId(arg);
    if (name === 'home') home(); else if (name === 'shelf') shelf(arg); else if (name === 'test') test(arg); else if (name === 'play') playView(arg);
    else if (name === 'result') resultView(arg); else if (name === 'dex') keep = dexView(arg); else if (name === 'museum') museum(arg); else if (name === 'guide') guide(); else if (Object.prototype.hasOwnProperty.call(X.routes, name)) X.routes[name](arg); else notfound();
    Music.mood(moodFor(name, t));
    document.title = (t ? t.title + '｜' : TITLES[name] ? TITLES[name] + '｜' : '') + '腦內福利社' + (name === 'home' ? '｜心理測驗販賣部' : '');
    var nav = name === 'test' || name === 'play' || name === 'result' || name === 'class' ? 'shelf' : name === 'tool' ? 'my' : name;
    $$('.nav a').forEach(function (a) { if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!keep) window.scrollTo(0, 0);
    var first = main.firstElementChild; if (first && !RM) { first.classList.remove('page-in'); void first.offsetWidth; first.classList.add('page-in'); }
    if (routed) { var hd = $('h1[tabindex], h2[tabindex]', main); if (hd) { try { hd.focus({ preventScroll: true }); } catch (e) { hd.focus(); } } }
    routed = true;
  }
  var routed = false;

  /* ---------- 全站事件 ---------- */
  function boing(mon) { mon.classList.remove('boing'); void mon.getBoundingClientRect(); mon.classList.add('boing'); }
  var wipeArmed = 0;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]');
    if (a) {
      var act = a.getAttribute('data-act');
      if (act === 'opt') choose(+a.getAttribute('data-k'));
      else if (act === 'prev') prevQ();
      else if (act === 'reveal') reveal();
      else if (act === 'copy') copyResult();
      else if (act === 'more') { $('.shelf', a.closest('.aisle-sec')).insertAdjacentHTML('beforeend', a.getAttribute('data-ids').split(' ').map(function (i) { return pack(byId(i)); }).join('')); a.parentNode.remove(); }
      else if (act === 'moremus') { $('.exhibits', a.closest('#musbox')).insertAdjacentHTML('beforeend', a.getAttribute('data-ids').split(' ').map(function (i) { return exhibit(museumById(i)); }).join('')); a.parentNode.remove(); }
      else if (act === 'wipe') {
        if (Date.now() - wipeArmed < 5000) { X.wipe(); dex = {}; results = {}; a.textContent = '已清除'; a.disabled = true; toast('這台裝置上的紀錄已經清掉了'); }
        else { wipeArmed = Date.now(); a.textContent = '確定要清除？再按一次'; }
      }
      return;
    }
    var p = e.target.closest('.pokeable');
    if (p) { var mon = $('.mon', p); if (mon) { boing(mon); Snd.play('poke'); } return; }
    var link = e.target.closest('a[href^="#"]');
    if (link && !link.classList.contains('skip')) Snd.play('pick');
  });
  $('#skip').addEventListener('click', function (e) { e.preventDefault(); main.focus(); });
  document.addEventListener('keydown', function (e) {
    if (!play || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key)) { choose(+e.key - 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { prevQ(); e.preventDefault(); }
  });
  var lookRaf = 0;
  document.addEventListener('pointermove', function (e) {
    if (lookRaf) return;
    lookRaf = requestAnimationFrame(function () {
      lookRaf = 0; var s = document.documentElement.style;
      s.setProperty('--lx', (e.clientX / window.innerWidth * 2 - 1).toFixed(2)); s.setProperty('--ly', (e.clientY / window.innerHeight * 2 - 1).toFixed(2));
    });
  }, { passive: true });
  window.addEventListener('hashchange', route);
  route();
})();
