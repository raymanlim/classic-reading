/*
[INPUT]: 依赖 window.CL_CORE 的核心工具与 data-* 契约
[OUTPUT]: 导出 initSearch，由 app.js 的 boot 与 app-nav 的软导航重跑调用
[POS]: public 的双语搜索模块。与 app-core、app-search、app-bgm、app-nav 并列，经 window.CL_CORE 共享核心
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
   * 5. 双语搜索
   * --------------------------------------------------------------- */
  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\s\u3000]+/g, '')
      .replace(/[《》"'`’‘“”·、，。！？；：（）()\[\]{}<>,.!?;:/\\|~^*_\-+=%$#@&]/g, '');
  }

  function expandTerms(query, aliases) {
    var q = query.trim().toLowerCase();
    var terms = {};
    var base = normalize(q);
    if (base) terms[base] = true;
    var parts = q.split(/[\s,，、]+/).filter(Boolean);
    parts.forEach(function (part) {
      var norm = normalize(part);
      if (norm) terms[norm] = true;
      var raw = part.trim();
      if (aliases[raw]) aliases[raw].forEach(function (a) { var n = normalize(a); if (n) terms[n] = true; });
      if (aliases[norm]) aliases[norm].forEach(function (a) { var n = normalize(a); if (n) terms[n] = true; });
    });
    // 中文无空格长查询：尝试用别名表做子串匹配
    Object.keys(aliases).forEach(function (key) {
      var nk = normalize(key);
      if (nk && nk.length > 1 && base.indexOf(nk) !== -1) {
        terms[nk] = true;
        aliases[key].forEach(function (a) { var n = normalize(a); if (n) terms[n] = true; });
      }
    });
    return Object.keys(terms).filter(function (t) { return t.length > 0; });
  }

  function scoreEntry(entry, terms) {
    var own = entry[LANG] || {};
    var other = entry[LANG === 'zh' ? 'en' : 'zh'] || {};
    var ownFields = {
      t: normalize(own.t), s: normalize(own.s), a: normalize(own.a), d: normalize(own.d), k: normalize(entry.k)
    };
    var otherFields = {
      t: normalize(other.t), s: normalize(other.s), a: normalize(other.a), d: normalize(other.d)
    };
    var score = 0;
    terms.forEach(function (term) {
      var w = term.length;
      if (ownFields.t.indexOf(term) !== -1) score += 14 + w;
      if (ownFields.a.indexOf(term) !== -1) score += 9 + w;
      if (ownFields.k.indexOf(term) !== -1) score += 7 + w;
      if (ownFields.s.indexOf(term) !== -1) score += 5 + w;
      if (ownFields.d.indexOf(term) !== -1) score += 3 + w;
      if (otherFields.t.indexOf(term) !== -1) score += 8 + w;
      if (otherFields.a.indexOf(term) !== -1) score += 5 + w;
      if (otherFields.s.indexOf(term) !== -1) score += 3;
      if (otherFields.d.indexOf(term) !== -1) score += 2;
    });
    if (score > 0) score += Math.min(entry.index || 0, 40) / 20;
    return score;
  }

  function highlight(text, terms) {
    if (!text) return '';
    var out = String(text);
    terms.forEach(function (term) {
      if (term.length < 2) return;
      var lower = out.toLowerCase();
      var idx = lower.indexOf(term);
      while (idx !== -1) {
        var original = out.substr(idx, term.length);
        if (original.toLowerCase() === term || normalize(original) === term) {
          out = out.slice(0, idx) + '\u0001' + original + '\u0002' + out.slice(idx + term.length);
        }
        idx = lower.indexOf(term, idx + term.length);
      }
    });
    return out.replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>');
  }

  function escapeHTML(str) {
    return String(str || '').replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function initSearch() {
    var form = $('[data-search-form]');
    if (!form) return;
    var input = $('[data-search-input]');
    var results = $('[data-search-results]');
    var countEl = $('[data-search-count]');
    var emptyEl = $('[data-search-empty]');
    var index = null;
    var typeLabels = UI.typeLabels || {};

    function params() {
      return new URLSearchParams(window.location.search);
    }

    /* 严格检索：全部词项按子串打分 */
    function collect(terms) {
      var out = [];
      if (!terms.length) return out;
      index.entries.forEach(function (entry) {
        var s = scoreEntry(entry, terms);
        if (s > 0) out.push({ entry: entry, score: s });
      });
      out.sort(function (a, b) { return b.score - a.score; });
      return out.slice(0, 60);
    }

    /* 宽松检索：仅在严格检索 0 命中时启用。
       去掉中文虚词（的 / 之 / 与 / 和 / 及 / 或 / 是 / 在 / 了 / 吗 / 呢）与英文冠词介词后重试，
       使「鞑靼人的沙漠」这类多打一个「的」的查询仍能命中《鞑靼人沙漠》。 */
    function looseTerms(query, aliases) {
      var stripped = query
        .replace(/[的之与和及或是在了吗呢]/g, ' ')
        .replace(/\b(?:the|of|and|a|an|to|in|on|for|is|are)\b/gi, ' ');
      if (normalize(stripped) === normalize(query)) return [];
      return expandTerms(stripped, aliases);
    }

    function render(query) {
      if (!index) return;
      var aliases = index.aliases || {};
      /* terms 必须留在 render 作用域：下面高亮 highlight() 要用它。
         （曾因把它挪进 collect() 而漏掉这层声明，导致 ReferenceError 使搜索整体失效。） */
      var terms = expandTerms(query, aliases);
      var hits = collect(terms);
      var loose = false;
      if (!hits.length && query.trim()) {
        var looseSet = looseTerms(query, aliases);
        /* 阈值 12：只保留标题 / 作者 / 关键词级别的匹配，滤掉仅正文偶然命中的弱结果 */
        var altHits = collect(looseSet).filter(function (h) { return h.score >= 12; });
        if (altHits.length) { hits = altHits; terms = looseSet; loose = true; }
      }

      results.innerHTML = hits.map(function (hit) {
        var entry = hit.entry;
        var own = entry[LANG] || {};
        var other = entry[LANG === 'zh' ? 'en' : 'zh'] || {};
        var title = own.t || other.t;
        var alt = other.t && other.t !== title ? other.t : '';
        var desc = own.d || other.d || own.s || '';
        if (desc.length > 190) desc = desc.slice(0, 189) + '…';
        return '<article class="result">' +
          '<span class="result__type">' + escapeHTML(typeLabels[entry.type] || entry.type) + '</span>' +
          '<a class="result__title" href="/' + LANG + '/' + entry.path + '">' + highlight(escapeHTML(title), terms) + '</a>' +
          (alt ? '<span class="result__title-alt">' + escapeHTML(alt) + '</span>' : '') +
          (desc ? '<p class="result__desc">' + highlight(escapeHTML(desc), terms) + '</p>' : '') +
          '</article>';
      }).join('');

      if (countEl) {
        if (query.trim()) {
          countEl.removeAttribute('hidden');
          countEl.textContent = (UI.foundLabel || '') + ' ' + hits.length + ' ' + (UI.resultUnit || '') +
            (loose && UI.looseHint ? ' · ' + UI.looseHint : '');
        } else {
          countEl.setAttribute('hidden', '');
        }
      }
      if (emptyEl) {
        if (query.trim() && hits.length === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    }

    /* 索引 URL 带构建版本号：发布平台不下发 Cache-Control / ETag，
       浏览器会按启发式规则缓存 —— 不带版本号会导致「新书搜不到」。 */
    var indexUrl = '/search-index.json' + (window.__CL_BUILD ? '?v=' + window.__CL_BUILD : '');
    fetch(indexUrl)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        index = data;
        var q = params().get('q') || '';
        if (q) {
          input.value = q;
          render(q);
        }
      })
      .catch(function () { /* 索引加载失败时保持静态回退 */ });

    /* 搜索每敲一个字都要重新跑一遍 610 条谓的打分和高亮，
       所以把输入防抖（每次完整计算）和结果重绘暂挂，避免逐字击发把主线程卡死。 */
    var renderTimer = null;
    function debouncedRender(q) {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(function () { render(q); }, 100);
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = input.value.trim();
      var url = window.location.pathname + (q ? '?q=' + encodeURIComponent(q) : '');
      history.replaceState(null, '', url);
      render(q);
    });

    input.addEventListener('input', function () {
      var q = input.value.trim();
      var url = window.location.pathname + (q ? '?q=' + encodeURIComponent(q) : '');
      history.replaceState(null, '', url);
      debouncedRender(q);
    });

    $$('[data-search-example]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        input.value = btn.getAttribute('data-search-example');
        input.dispatchEvent(new Event('input'));
        input.focus();
      });
    });
  }

  window.CL_SEARCH = { initSearch };
})();
