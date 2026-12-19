/*
[INPUT]: 依赖 window.CL_CORE 的核心工具与 data-* 契约
[OUTPUT]: 导出 initBgm，由 app.js 的 boot 与 app-nav 的软导航重跑调用
[POS]: public 的背景音乐播放器模块。与 app-core、app-search、app-bgm、app-nav 并列，经 window.CL_CORE 共享核心
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/
(function () {
  'use strict';
  var C = window.CL_CORE;
  if (!C) return;
  var LANG = C.LANG;
  var UI = C.UI;
  var $ = C.$;
  var $$ = C.$$;
  var store = C.store;
  var readJSON = C.readJSON;

  /* ---------------------------------------------------------------
   * 8. 右下角背景音乐播放器
   *    - 默认收起、默认不播放；只有用户点击才播放（浏览器自动播放策略 +
   *      尊重访客选择，不做任何 autoplay 尝试）。
   *    - 面板开合、音量、播放位置写入 localStorage；页面切换后恢复进度，
   *      但仍不自动播放，避免静态站翻页时突然出声。
   *    - 幂等：软导航（PJax）后页面其它模块会重新初始化，但播放器 DOM
   *      常驻 body 末尾不替换，audio 实例不变——initBgm 绝不可重跑，
   *      否则事件监听叠加会导致进度重复保存等问题。
   * --------------------------------------------------------------- */
  var bgmInited = false;
  function initBgm() {
    if (bgmInited) return;
    bgmInited = true;
    var root = $('[data-bgm]');
    if (!root) return;
    var audio = $('#bgm-audio', root);
    var toggle = $('[data-bgm-toggle]', root);
    var panel = $('#bgm-panel', root);
    var closeBtn = $('[data-bgm-close]', root);
    var playBtn = $('[data-bgm-play]', root);
    var muteBtn = $('[data-bgm-mute]', root);
    var seek = $('[data-bgm-seek]', root);
    var volume = $('[data-bgm-volume]', root);
    var curEl = $('[data-bgm-current]', root);
    var totalEl = $('[data-bgm-total]', root);
    if (!audio || !toggle || !panel || !playBtn || !muteBtn || !seek || !volume) return;

    var LS = 'cl-bgm';
    var state = readJSON(LS, {});
    if (!state || typeof state !== 'object') state = {};
    var vol = typeof state.volume === 'number' && state.volume >= 0 && state.volume <= 1 ? state.volume : 0.35;
    var savedTime = typeof state.time === 'number' && state.time > 0 ? state.time : 0;
    var restored = false;
    var lastSave = 0;

    function save() {
      state.volume = audio.volume;
      state.time = audio.currentTime || 0;
      state.open = !panel.hidden;
      state.muted = audio.muted;
      state.trackIndex = curIdx;
      state.mode = mode;
      store(LS, JSON.stringify(state));
    }
    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      var m = Math.floor(sec / 60);
      var s = Math.floor(sec % 60);
      return m + ':' + (s < 10 ? '0' : '') + s;
    }
    function syncPlay() {
      var playing = !audio.paused && !audio.ended;
      root.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-label', playing
        ? playBtn.getAttribute('data-label-pause')
        : playBtn.getAttribute('data-label-play'));
      playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
    function syncMute() {
      var muted = audio.muted || audio.volume === 0;
      root.classList.toggle('is-muted', muted);
      muteBtn.setAttribute('aria-label', muted
        ? muteBtn.getAttribute('data-label-unmute')
        : muteBtn.getAttribute('data-label-mute'));
      muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
    function play() {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { syncPlay(); });
    }
    function pause() { audio.pause(); }
    function openPanel(shouldPlay) {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      /* shouldPlay 时仅在音频从未开始播放时续播/起播：
         若用户主动暂停过，展开面板不强行续播，由用户按播放键决定 */
      if (shouldPlay && audio.paused && audio.currentTime === 0) play();
      save();
    }
    function closePanel() {
      /* 收起控制台 ≠ 暂停：关闭面板只隐藏 UI，播放继续；
         只有面板内暂停键（或再次点击播放键）才停止 */
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      save();
    }
    /* ---------------- 多曲目：选择器 / 循环模式 / 曲目切换 ---------------- */
    var trackSelect = $('[data-bgm-track-select]', root);
    var modeBtns = $$('[data-bgm-mode]', root);
    var titleEl = $('[data-bgm-title]', root);
    var titleAltEl = $('[data-bgm-title-alt]', root);
    var creditEl = $('[data-bgm-credit]', root);
    var mottoEl = $('[data-bgm-motto]', root);
    var mottoSubEl = $('[data-bgm-motto-sub]', root);
    var tracksMeta = [];
    try {
      var trEl = $('#bgm-tracks', root);
      tracksMeta = trEl ? (JSON.parse(trEl.textContent) || []) : [];
    } catch (err) { tracksMeta = []; }
    var trackCount = tracksMeta.length;
    /* 合法性兜底：损坏的已存索引回退到 0 */
    var savedIdx = state.trackIndex;
    if (typeof savedIdx !== 'number' || savedIdx < 0 || savedIdx >= trackCount) savedIdx = 0;
    var curIdx = savedIdx;
    /* 循环方式：list = 列表循环（默认，顺序播放并循环），single = 单曲循环 */
    var mode = state.mode === 'single' ? 'single' : 'list';

    function updateTrackUI() {
      if (!trackCount) return;
      var meta = tracksMeta[curIdx];
      var lang = document.body.getAttribute('data-lang') || 'zh';
      var key = lang === 'en' ? 'en' : 'zh';
      if (trackSelect) trackSelect.value = String(curIdx);
      if (titleEl && meta.title && meta.title[key]) titleEl.textContent = meta.title[key];
      if (creditEl && meta.credit && meta.credit[key]) creditEl.textContent = meta.credit[key];
      if (titleAltEl && mottoEl && mottoSubEl && meta.id === 'a-quiet-place') {
        /* 原曲保留静态词条 */
        titleAltEl.hidden = false; mottoEl.hidden = false; mottoSubEl.hidden = false;
      } else if (titleAltEl && mottoEl && mottoSubEl) {
        /* 替换曲目：无副标题/铭言，隐藏占位行保持版面 */
        titleAltEl.hidden = true; mottoEl.hidden = true; mottoSubEl.hidden = true;
      }
      modeBtns.forEach(function (b) {
        var active = b.getAttribute('data-bgm-mode') === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    function applyTrack(index, opts) {
      if (!trackCount) return;
      var o = opts || {};
      curIdx = index;
      var meta = tracksMeta[curIdx];
      /* 播放中切换：保持播放状态无缝续播；暂停中切换：仅换源 */
      var wasPlaying = !audio.paused && !audio.ended;
      audio.loop = (mode === 'single');
      audio.src = meta.file;
      audio.currentTime = 0;
      state.trackIndex = curIdx;
      save();
      updateTrackUI();
      audio.load();
      if (wasPlaying) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { syncPlay(); });
      } else {
        syncPlay();
      }
    }
    if (trackSelect && trackCount) {
      trackSelect.addEventListener('change', function () {
        applyTrack(Number(trackSelect.value), { keepPosition: false });
      });
    }
    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-bgm-mode') === 'single' ? 'single' : 'list';
        audio.loop = (mode === 'single');
        state.mode = mode;
        save();
        updateTrackUI();
      });
    });
    /* 列表循环：当前曲播完自动切下一首（到末尾回到第一首） */
    audio.addEventListener('ended', function () {
      if (mode !== 'list' || !trackCount) return;
      applyTrack((curIdx + 1) % trackCount, { keepPosition: false });
    });
    function prefetch() {
      if (audio.preload === 'none') {
        audio.preload = 'metadata';
        audio.load();
      }
    }
    /* 多曲目下悬停预取仅针对当前曲目源；切换曲目后 audio.load() 已按需取元数据 */

    audio.volume = vol;
    audio.muted = !!state.muted;
    volume.value = String(vol);
    volume.style.setProperty('--bgm-vol', (vol * 100) + '%');
    /* 循环方式初值：single = 原生 loop；list = 关闭原生 loop 由 ended 事件切曲 */
    audio.loop = (typeof state.mode === 'string' && state.mode === 'single');
    syncPlay();
    syncMute();

    audio.addEventListener('loadedmetadata', function () {
      totalEl.textContent = fmt(audio.duration);
      /* 仅默认首曲恢复历史进度：换曲后新曲目从 0 开始（跨曲目进度不恢复，
         避免旧索引与新曲目时长错位导致 seek 越界） */
      if (!restored && savedTime > 0 && savedTime < audio.duration - 1 && curIdx === 0) {
        try { audio.currentTime = savedTime; } catch (err) { /* 忽略不可寻址的流 */ }
      }
      restored = true;
    });
    audio.addEventListener('timeupdate', function () {
      var dur = audio.duration || 0;
      var pct = dur ? (audio.currentTime / dur) * 100 : 0;
      seek.value = String(pct);
      seek.style.setProperty('--bgm-progress', pct + '%');
      curEl.textContent = fmt(audio.currentTime);
      if (Date.now() - lastSave > 5000) { lastSave = Date.now(); save(); }
    });
    audio.addEventListener('play', syncPlay);
    audio.addEventListener('pause', function () { syncPlay(); save(); });
    audio.addEventListener('volumechange', function () {
      volume.style.setProperty('--bgm-vol', (audio.volume * 100) + '%');
      syncMute();
    });

    toggle.addEventListener('click', function () {
      if (panel.hidden) openPanel(true);
      else closePanel();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePanel);
    playBtn.addEventListener('click', function () { if (audio.paused) play(); else pause(); });
    muteBtn.addEventListener('click', function () { audio.muted = !audio.muted; save(); });
    seek.addEventListener('input', function () {
      if (!audio.duration) return;
      var pct = Number(seek.value);
      audio.currentTime = (pct / 100) * audio.duration;
      seek.style.setProperty('--bgm-progress', pct + '%');
      curEl.textContent = fmt(audio.currentTime);
    });
    volume.addEventListener('input', function () {
      audio.volume = Number(volume.value);
      if (audio.volume > 0) audio.muted = false;
      save();
    });
    toggle.addEventListener('mouseenter', prefetch, { once: true });
    toggle.addEventListener('focus', prefetch, { once: true });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) { closePanel(); toggle.focus(); }
    });
    window.addEventListener('pagehide', save);

    /* 渐进增强：JS 可用时才显露组件；记住面板开合，但绝不自动播放 */
    root.hidden = false;
    if (state.open) {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    }
    /* 恢复上次选择的曲目与循环方式（默认首曲、列表循环） */
    if (trackCount && curIdx !== 0) {
      var m0 = tracksMeta[curIdx];
      audio.loop = (mode === 'single');
      audio.src = m0.file;
      updateTrackUI();
      audio.load();
    } else {
      updateTrackUI();
    }
  }

  window.CL_BGM = { initBgm };
})();
