module: scripts/
level: L2
parent: ../CLAUDE.md
members:
  automation-trend.mjs: 全自动化任务运行时长与成功率趋势统计，--strict 开启严格门禁
  backfill-article-video.mjs: 视频映射维护入口，--list 排期 / --check 全量核对 / --backfill 单命令回填
  covers-match-selftest.mjs: 封面匹配逻辑预演测试，dry-run 不写文件，失败置退出码 1
  covers-publish.mjs: 封面上线一键流水线，串联扫描、匹配、接入、构建与校验
  export-to-books.mjs: 把当天文章与笔记同步到 Obsidian Books/经典书库/ 目录
  verify-covers-live.mjs: 线上封面核验，轮询、比字节数、数书库页封面
  verify-live.mjs: 线上站点纯 HTTP 自检，发布后第一道门禁，零依赖
  verify-my-reading-live.mjs: 线上 my-reading 页客户端重建后真实封面核验
  verify-my-reading.mjs: 本地 my-reading 页客户端渲染验证，检查 JS 执行后的 DOM
  verify-search-live.mjs: 线上搜索冒烟，真实浏览器验证客户端渲染后的搜索结果
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
