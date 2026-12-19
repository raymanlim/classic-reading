/*
[INPUT]: 依赖各页面服务端渲染的静态 HTML 与 data-* 契约
[OUTPUT]: 提供前端全部交互：语言切换、主题、阅读进度、搜索、筛选、软导航与客户端重建列表
[POS]: public 的唯一前端脚本。无框架、渐进增强，禁用 JavaScript 时站点仍可用
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/
/* ==================================================================
   Classics Library — 前端交互
   原则：无框架、无依赖、渐进增强。
   所有功能在禁用 JavaScript 时仍可用（链接与表单均可独立工作）。
   ================================================================== */
(function () {
  'use strict';

  var LANG = document.body.getAttribute('data-lang') || 'zh';
  var LS_LANG = 'cl-lang';
  var LS_READING = 'cl-reading';
  var LS_THEME = 'cl-theme';

  var UI = window.__CL_UI || {};

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* 隐私模式等场景静默降级 */ }
    return null;
  }

  function readJSON(key, fallback) {
    try {
      var raw = store(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  /* ---------------------------------------------------------------
   * 1. 语言偏好记忆
   *    链接本身已指向对应语言的目标页面（无 JS 也能正确切换），
   *    这里只负责记住选择，供根路径跳转使用。
   * --------------------------------------------------------------- */
  function initLangMemory() {
    $$('a[data-lang]').forEach(function (a) {
      a.addEventListener('click', function () {
        store(LS_LANG, a.getAttribute('data-lang'));
      });
    });
  }

  /* ---------------------------------------------------------------
   * 1b. 外观调节（跟随系统 / 浅色 / 深色）
   *     首屏 data-theme 已由 <head> 引导脚本在渲染前设置，此处只负责
   *     同步控件状态、绑定交互、并跟随系统偏好变化。
   *     偏好写入 cl-theme；显式选择后不再被系统切换覆盖。
   * --------------------------------------------------------------- */
  var THEME_VALUES = ['system', 'light', 'dark'];

  function initTheme() {
    var root = $('[data-theme-switch]');
    var toggle = $('[data-theme-toggle]');
    var menu = $('#theme-menu');
    if (!root || !toggle || !menu) return;

    var options = $$('[data-theme-value]', menu);

    function systemPrefersDark() {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    function currentPref() {
      var p = store(LS_THEME);
      return THEME_VALUES.indexOf(p) >= 0 ? p : 'system';
    }

    function apply(pref, persist) {
      if (THEME_VALUES.indexOf(pref) < 0) pref = 'system';
      var dark = pref === 'dark' || (pref === 'system' && systemPrefersDark());
      var theme = dark ? 'dark' : 'light';
      var html = document.documentElement;
      html.setAttribute('data-theme', theme);
      html.style.colorScheme = theme;
      var meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#141a21' : '#0e2a45');

      if (persist) store(LS_THEME, pref === 'system' ? null : pref);
      options.forEach(function (btn) {
        btn.setAttribute('aria-checked', String(btn.getAttribute('data-theme-value') === pref));
      });
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      if (open) menu.removeAttribute('hidden');
      else menu.setAttribute('hidden', '');
    }

    /* 按钮初始带 hidden：禁用 JS 时控件不出现，站点退化为纯浅色 */
    toggle.removeAttribute('hidden');
    apply(currentPref(), false);

    toggle.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    options.forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(btn.getAttribute('data-theme-value'), true);
        setOpen(false);
        toggle.focus();
      });
    });

    document.addEventListener('click', function (ev) {
      if (!root.contains(ev.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    if (window.matchMedia && !initTheme._mqBound) {
      initTheme._mqBound = true;
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if (currentPref() === 'system') apply('system', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------------------------------------------------------------
   * 2. 移动端导航
   * --------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = $('[data-menu-toggle]');
    var panel = $('#mobile-nav');
    if (!toggle || !panel) return;
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      if (open) panel.setAttribute('hidden', '');
      else panel.removeAttribute('hidden');
    });
  }

  /* ---------------------------------------------------------------
   * 3. 书库筛选与排序
   * --------------------------------------------------------------- */
  function initLibrary() {
    var grid = $('[data-book-grid]');
    if (!grid) return;
    var cards = $$('.book-card', grid);
    var countEl = $('[data-count]');
    var emptyEl = $('[data-empty]');
    var sortEl = $('[data-sort]');
    var state = { category: 'all', difficulty: 'all', source: 'all' };

    function apply() {
      var visible = 0;
      cards.forEach(function (card) {
        var okCat = state.category === 'all' || card.getAttribute('data-category') === state.category;
        var okDiff = state.difficulty === 'all' || card.getAttribute('data-difficulty') === state.difficulty;
        var okSrc = state.source === 'all' || card.getAttribute('data-source') === state.source;
        var show = okCat && okDiff && okSrc;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) countEl.textContent = visible + ' ' + (UI.results || '');
      if (emptyEl) {
        if (visible === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    }

    function sortCards() {
      var mode = sortEl ? sortEl.value : 'index';
      var sorted = cards.slice().sort(function (a, b) {
        if (mode === 'index') return Number(b.dataset.index) - Number(a.dataset.index);
        if (mode === 'year-new') return (Number(b.dataset.year) || -99999) - (Number(a.dataset.year) || -99999);
        if (mode === 'year-old') return (Number(a.dataset.year) || 99999) - (Number(b.dataset.year) || 99999);
        return a.dataset.title.localeCompare(b.dataset.title);
      });
      sorted.forEach(function (card) { grid.appendChild(card); });
    }

    $$('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-filter');
        state[group] = btn.getAttribute('data-value');
        $$('[data-filter="' + group + '"]').forEach(function (other) {
          other.classList.toggle('is-active', other === btn);
        });
        apply();
      });
    });

    if (sortEl) sortEl.addEventListener('change', function () { sortCards(); apply(); });

    var clear = $('[data-clear-filters]');
    if (clear) {
      clear.addEventListener('click', function () {
        state.category = 'all';
        state.difficulty = 'all';
        state.source = 'all';
        $$('[data-filter]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-value') === 'all');
        });
        apply();
      });
    }

    apply();
  }

  /* 跨文件共享核心：视图模块从 window.CL_CORE 解构取用 */
  window.CL_CORE = {
    LANG: LANG,
    UI: UI,
    LS_LANG: LS_LANG,
    LS_READING: LS_READING,
    LS_THEME: LS_THEME,
    $: $,
    $$: $$,
    store: store,
    readJSON: readJSON,
    initLangMemory: initLangMemory,
    initTheme: initTheme,
    initMobileNav: initMobileNav,
    initLibrary: initLibrary
  };
})();
