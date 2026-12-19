/*
[INPUT]: 依赖 window.CL_CORE / CL_READING / CL_SEARCH / CL_BGM / CL_NAV 五个模块
[OUTPUT]: 提供前端唯一入口 boot()，DOMContentLoaded 或立即执行
[POS]: public 的入口脚本。只负责编排各模块初始化，不含任何业务逻辑
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/
(function () {
  'use strict';

  function boot() {
    var core = window.CL_CORE || {};
    var reading = window.CL_READING || {};
    var search = window.CL_SEARCH || {};
    var bgm = window.CL_BGM || {};
    var nav = window.CL_NAV || {};

    if (core.initLangMemory) core.initLangMemory();
    if (core.initTheme) core.initTheme();
    if (core.initMobileNav) core.initMobileNav();
    if (core.initLibrary) core.initLibrary();
    if (reading.initBookReadingToggle) reading.initBookReadingToggle();
    if (reading.initMyReading) reading.initMyReading();
    if (search.initSearch) search.initSearch();
    if (bgm.initBgm) bgm.initBgm();
    if (nav.initSoftNav) nav.initSoftNav();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
