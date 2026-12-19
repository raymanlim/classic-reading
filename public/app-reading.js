/*
[INPUT]: 依赖 window.CL_CORE 的核心工具与 data-* 契约
[OUTPUT]: 导出 initBookReadingToggle, initMyReading，由 app.js 的 boot 与 app-nav 的软导航重跑调用
[POS]: public 的我的阅读状态模块。与 app-core、app-search、app-bgm、app-nav 并列，经 window.CL_CORE 共享核心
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
  var LS_READING = C.LS_READING;

  /* ---------------------------------------------------------------
   * 4. 我的阅读：本地状态
   * --------------------------------------------------------------- */
  var STATUS_ORDER = ['reading', 'rereading', 'finished', 'want', 'favorite'];

  function getReading() { return readJSON(LS_READING, {}); }
  function setReading(map) { store(LS_READING, JSON.stringify(map)); }

  function initBookReadingToggle() {
    var btn = $('[data-reading-toggle]');
    if (!btn) return;
    var slug = btn.getAttribute('data-book');
    var map = getReading();
    var labelAdd = btn.getAttribute('data-label-add');
    var labelIn = btn.getAttribute('data-label-in');

    function refresh() {
      var current = map[slug];
      if (current) {
        btn.classList.add('is-on');
        btn.textContent = (UI.statusLabels && UI.statusLabels[current]) || labelIn;
      } else {
        btn.classList.remove('is-on');
        btn.textContent = labelAdd;
      }
    }

    btn.addEventListener('click', function () {
      var current = map[slug];
      if (!current) {
        map[slug] = 'want';
      } else {
        var next = STATUS_ORDER[STATUS_ORDER.indexOf(current) + 1];
        if (next) map[slug] = next;
        else delete map[slug];
      }
      setReading(map);
      refresh();
    });

    refresh();
  }

  function bookCardHTML(book) {
    var title = LANG === 'zh' ? '《' + book.zh.t.replace(/[《》]/g, '') + '》' : book.en.t;
    var alt = LANG === 'zh' ? book.en.t : '《' + book.zh.t.replace(/[《》]/g, '') + '》';
    var author = LANG === 'zh' ? book.zh.a : book.en.a;
    var cat = book.catLabel || '';
    /* 与服务端 bookCard 的 cover() 保持一致：
       有真实封面图就用图，否则回退程序化排版封面。
       图片为装饰性元素（书名/作者在相邻位置已有文本），故 alt 留空避免重复朗读。 */
    var coverHTML = book.cover
      ? '<span class="cover cover--img" data-cat="' + book.cat + '">' +
          '<img class="cover__img" src="' + book.cover + '" alt="" width="800" height="1200" loading="lazy" decoding="async">' +
        '</span>'
      : '<span class="cover" data-cat="' + book.cat + '" aria-hidden="true">' +
          '<span class="cover__top"><span class="cover__cat">' + cat + '</span>' +
          '<span class="cover__year">' + (book.year || '') + '</span></span>' +
          '<span class="cover__title">' + (LANG === 'zh' ? book.zh.t.replace(/[《》]/g, '') : book.en.t) + '</span>' +
          '<span class="cover__bottom"><span class="cover__author">' + author + '</span>' +
          '<span class="cover__rule" aria-hidden="true"></span></span>' +
        '</span>';
    return '<article class="book-card" data-slug="' + book.slug + '">' +
      '<a class="book-card__link" href="/' + LANG + '/' + book.path + '">' +
        coverHTML +
        '<span class="book-card__body">' +
          '<span class="book-card__title">' + title + '</span>' +
          '<span class="book-card__title-alt">' + alt + '</span>' +
          '<span class="book-card__author">' + author + '</span>' +
          '<span class="book-card__foot"><span class="book-card__cat">' + cat + '</span>' +
          '<span class="book-card__index">' + (UI.indexLabel || '') + ' ' + book.index + '</span></span>' +
        '</span>' +
      '</a></article>';
  }

  function initMyReading() {
    var holder = $('[data-reading-data]');
    if (!holder) return;
    var payload;
    try { payload = JSON.parse(holder.textContent); } catch (e) { return; }
    var books = payload.books || [];
    var curated = payload.curated || {};
    var statusLabels = UI.statusLabels || {};

    var map = Object.assign({}, curated, getReading());

    function render(filter) {
      var container = $('[data-reading-groups]');
      if (!container) return;
      container.innerHTML = '';
      var total = 0;
      STATUS_ORDER.forEach(function (status) {
        var slugs = Object.keys(map).filter(function (slug) { return map[slug] === status; });
        if (!slugs.length) return;
        if (filter && filter !== 'all' && filter !== status) return;
        total += slugs.length;
        var section = document.createElement('section');
        section.className = 'section reading-group';
        section.innerHTML =
          '<div class="section__head"><div>' +
          '<h2 class="section__title">' + (statusLabels[status] || status) + '</h2>' +
          '<p class="section__sub">' + slugs.length + ' ' + (UI.booksLabel || '') + '</p>' +
          '</div></div>' +
          '<div class="grid grid--books">' +
          slugs.map(function (slug) {
            var book = books.filter(function (b) { return b.slug === slug; })[0];
            return book ? bookCardHTML(book) : '';
          }).join('') +
          '</div>';
        container.appendChild(section);
      });
      var countEl = $('[data-reading-count]');
      if (countEl) countEl.textContent = total;
      var staticGroups = $('[data-static-groups]');
      if (staticGroups) staticGroups.setAttribute('hidden', '');
      var containerEl = $('[data-reading-groups]');
      if (containerEl) containerEl.removeAttribute('hidden');
    }

    $$('[data-reading-filter] .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $$('[data-reading-filter] .chip').forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        render(chip.getAttribute('data-value'));
      });
    });

    var reset = $('[data-reading-reset]');
    if (reset) {
      reset.addEventListener('click', function () {
        store(LS_READING, null);
        map = Object.assign({}, curated);
        render('all');
        reset.textContent = UI.cleared || reset.textContent;
      });
    }

    render('all');
  }

  window.CL_READING = { initBookReadingToggle, initMyReading };
})();
