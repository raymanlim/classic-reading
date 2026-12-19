module: public/
level: L2
parent: ../CLAUDE.md
members:
  app-bgm.js: 背景音乐播放器模块，导出 initBgm，默认收起不自动播放，幂等防软导航重跑
  app-core.js: 核心模块，导出 LANG、UI、localStorage 键、$/$$/store/readJSON 与语言、主题、移动导航、书库筛选初始化
  app-nav.js: 软导航模块，导出 initSoftNav，拦截同源链接整页替换 main/header/footer 并重跑其余模块
  app-reading.js: 我的阅读状态模块，导出 initBookReadingToggle 与 initMyReading，状态存 localStorage
  app-search.js: 双语搜索模块，导出 initSearch，词元归一化与别名扩展，结果高亮
  app.js: 入口脚本，按依赖顺序编排五个模块的初始化，DOMContentLoaded 或立即执行
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
