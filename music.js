/* 背景音樂：全部用程式即時演奏，沒有音檔、沒有版權問題。
   三種氣氛：shop 逛店、quiz 作答、museum 博物館；null＝安靜。 */
(function () {
  var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  // 和弦用 MIDI 音高；mel 每小節八個半拍，0＝休息
  var SONGS = {
    shop: { bpm: 88, beats: 4, vol: 1, lead: 'bell', shaker: true, bars: [
      [48, [64, 67, 71], [79, 0, 76, 0, 74, 76, 0, 0]], [45, [60, 64, 67], [72, 0, 0, 76, 0, 74, 72, 0]],
      [50, [60, 65, 69], [77, 0, 74, 0, 72, 74, 0, 0]], [43, [59, 65, 69], [71, 0, 0, 74, 0, 0, 0, 0]],
      [48, [64, 67, 71], [79, 0, 76, 0, 79, 81, 0, 0]], [45, [60, 64, 67], [79, 0, 76, 0, 72, 0, 0, 0]],
      [53, [60, 64, 69], [69, 0, 72, 0, 76, 0, 74, 0]], [43, [59, 65, 69], [74, 0, 71, 0, 67, 0, 0, 0]],
      [53, [60, 64, 69], [76, 0, 72, 0, 69, 72, 0, 0]], [52, [59, 62, 67], [74, 0, 71, 0, 67, 0, 0, 0]],
      [50, [60, 65, 69], [72, 0, 69, 0, 72, 74, 0, 0]], [48, [64, 67, 71], [76, 0, 0, 0, 0, 0, 0, 0]],
      [53, [60, 64, 69], [76, 0, 77, 0, 79, 0, 76, 0]], [52, [59, 62, 67], [74, 0, 0, 71, 0, 0, 0, 0]],
      [50, [60, 65, 69], [72, 0, 74, 0, 77, 0, 74, 0]], [43, [59, 65, 69], [71, 0, 0, 0, 74, 0, 0, 0]]] },
    quiz: { bpm: 72, beats: 4, vol: .7, lead: 'soft', shaker: false, bars: [
      [53, [60, 64, 69], [72, 0, 0, 0, 76, 0, 0, 0]], [48, [64, 67, 71], [74, 0, 0, 0, 0, 0, 0, 0]],
      [50, [60, 65, 69], [69, 0, 0, 0, 72, 0, 0, 0]], [48, [64, 67, 71], [71, 0, 0, 0, 0, 0, 0, 0]],
      [53, [60, 64, 69], [76, 0, 0, 0, 72, 0, 0, 0]], [52, [59, 62, 67], [74, 0, 0, 0, 0, 0, 0, 0]],
      [50, [60, 65, 69], [72, 0, 0, 0, 69, 0, 0, 0]], [43, [60, 65, 67], [67, 0, 0, 0, 0, 0, 0, 0]]] },
    museum: { bpm: 92, beats: 3, vol: .9, lead: 'bell', shaker: false, bars: [
      [45, [60, 64, 69], [76, 0, 0, 0, 72, 0]], [50, [60, 65, 69], [74, 0, 0, 0, 0, 0]], [43, [59, 62, 67], [74, 0, 0, 0, 71, 0]], [48, [60, 64, 67], [72, 0, 0, 0, 0, 0]],
      [53, [60, 65, 69], [69, 0, 72, 0, 77, 0]], [50, [57, 62, 65], [74, 0, 0, 0, 69, 0]], [52, [59, 64, 68], [71, 0, 0, 0, 68, 0]], [45, [60, 64, 69], [69, 0, 0, 0, 0, 0]]] }
  };
  function chain(ctx) { // 主線路：低通讓高頻柔一點，壓縮器防爆音
    var g = ctx.createGain(), lp = ctx.createBiquadFilter(), co = ctx.createDynamicsCompressor();
    lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .4; g.connect(lp); lp.connect(co); co.connect(ctx.destination); return g;
  }
  function note(ctx, out, f, t, len, vol, type, atk) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .05);
  }
  var noise = null;
  function shake(ctx, out, t, vol) {
    if (!noise || noise.sampleRate !== ctx.sampleRate) { noise = ctx.createBuffer(1, ctx.sampleRate * .06 | 0, ctx.sampleRate); var d = noise.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
    var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = noise; g.gain.value = vol; s.connect(g); g.connect(out); s.start(t);
  }
  function bar(ctx, out, S, n, t) { // 排一小節，回傳長度（秒）
    var b = S.bars[n % S.bars.length], q = 60 / S.bpm, h = q / 2, v = S.vol, i;
    note(ctx, out, hz(b[0]), t, q * 1.8, .15 * v, 'sine', .02);
    if (S.beats === 4) note(ctx, out, hz(b[0] + 7), t + q * 2, q * 1.6, .1 * v, 'sine', .02);
    for (i = 1; i < S.beats; i += S.beats === 4 ? 2 : 1) b[1].forEach(function (m, k) { note(ctx, out, hz(m), t + q * i + k * .012, q * 1.5, .038 * v, 'triangle', .02); });
    b[2].forEach(function (m, k) {
      if (!m) return; var at = t + h * k + (k % 2 ? h * .16 : 0);
      if (S.lead === 'bell') { note(ctx, out, hz(m), at, .9, .085 * v, 'sine', .008); note(ctx, out, hz(m + 12), at, .3, .016 * v, 'sine', .006); }
      else note(ctx, out, hz(m), at, 2.2, .07 * v, 'sine', .08);
    });
    if (S.shaker) for (i = 0; i < 8; i++) shake(ctx, out, t + h * i + (i % 2 ? h * .16 : 0), i % 4 === 2 ? .03 : .013);
    return q * S.beats;
  }
  var ctx = null, main = null, voice = null, timer = 0, cur = null, want = null, on = true, awake = false, next = 0, idx = 0, pinned = null, level = 1;
  function tick() { if (!voice) return; while (next < ctx.currentTime + 1.2) next += bar(ctx, voice, SONGS[cur], idx++, next); }
  function sync() {
    var target = on && awake && !document.hidden && level > 0 ? (want && pinned) || want : null; if (target === cur) return;
    if (voice) { var old = voice, n = ctx.currentTime; clearInterval(timer); old.gain.cancelScheduledValues(n); old.gain.setValueAtTime(old.gain.value, n); old.gain.linearRampToValueAtTime(0, n + .6); setTimeout(function () { old.disconnect(); }, 800); voice = null; }
    cur = target; if (!cur) return;
    try {
      if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { cur = null; return; } ctx = new AC(); main = chain(ctx); main.gain.value = level; }
      if (ctx.state === 'suspended') ctx.resume();
      voice = ctx.createGain(); voice.gain.setValueAtTime(0, ctx.currentTime); voice.gain.linearRampToValueAtTime(.8, ctx.currentTime + 1.5); voice.connect(main);
      next = ctx.currentTime + .15; idx = 0; tick(); timer = setInterval(tick, 400);
    } catch (e) { cur = null; }
  }
  function wake() { if (awake) return; awake = true; sync(); }
  ['pointerup', 'keydown', 'click'].forEach(function (e) { document.addEventListener(e, wake, true); }); // 瀏覽器規定要先互動才能出聲
  document.addEventListener('visibilitychange', sync);
  window.Music = {
    mood: function (m) { want = m; sync(); }, set: function (v) { on = !!v; sync(); },
    vol: function (v) { level = v; if (main) main.gain.value = v; sync(); }, pin: function (n) { pinned = SONGS[n] ? n : null; sync(); },
    state: function () { return { cur: cur, on: on, ctx: ctx && ctx.state }; }, SONGS: SONGS,
    render: function (name, sec) { var c = new OfflineAudioContext(1, 22050 * sec, 22050), m = chain(c), t = .1, n = 0; m.gain.value = .8; while (t < sec) t += bar(c, m, SONGS[name], n++, t); return c.startRendering(); }
  };
})();
