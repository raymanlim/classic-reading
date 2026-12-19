module: src/
level: L2
parent: ../CLAUDE.md
members:
  anzm-source.mjs: 安争鸣 YouTube 推荐书目参考源生成器，产出 content/sources/anzhengming-yt.js 候选池与审阅报告
  articles-brief.mjs: 内容选题简报与幂等守卫，扫描文章 publish_date 与笔记 date 判定当日是否已完成
  audit.mjs: 多端响应式审计器，8 档宽度 × 11 条路由截图落 _audit/，--og 重新生成 public/og.png
  books-vault-source.mjs: Obsidian Books 目录全量扫描参考源，把 vault 书目纳入选题来源
  build.mjs: 构建入口，产出 dist/ 全部静态页面、搜索索引、sitemap、robots、feed
  check.mjs: 数据与产物校验入口，校验双语字段、slug 引用、tags/topics 合法性与 dist 内部死链
  coverage.mjs: 七大主题覆盖度统计与今日选题建议，供定时任务做确定性题材轮转
  covers-check.mjs: 封面格式门禁，校验 public/covers/ 文件名与书籍 slug 一一对应
  covers-ingest.mjs: 封面接入工具，把原始封面图规范化为 <slug>.webp，--apply 落地
  gen-covers-md.mjs: 重新生成 COVERS.md 封面清单
  gen-covers-todo.mjs: 生成缺图清单文档，按分层与分类分组
  hn-books-source.mjs: Hacker Books（HN 评论提及书目）参考源生成器，产出候选池与审阅报告
  ingest-books.mjs: 每日推荐唯一写入口，从 _inbox/ 载荷 JSON 写入 content/lists 与 content/list-prose
  serve.mjs: 本地预览服务器，支持 HTTP Range（206）音频拖动
  site.config.js: 站点级配置，导出 SITE_URL 决定 canonical / hreflang / sitemap
  lib/cover-match.js: 封面文件名与书籍 slug 的词元匹配算法，covers-ingest 与自测脚本共用
  lib/covers.js: 封面图片扫描与 URL 解析，文件名约定 = slug + 扩展名
  lib/data.js: 数据层，默认导出 loadData() 合并 overlay、作者、分类、路线、文章、笔记并派生索引
  lib/i18n.js: 文案层，导出 t、formatDate、nameOf、bookTitleMain，模板禁止硬编码文字
  lib/layout.js: 页面骨架层，导出 escapeHtml、nameOf、bookTitle、formatYear、t
  lib/markdown.js: 极简 Markdown → HTML 渲染层，仅支持本站文章实际使用的语法
  templates/books.js: 书库总览与书籍详情页模板
  templates/collections.js: 分类、主题、作者、阅读路线四类集合页模板
  templates/content.js: 文章、笔记、列表页模板，正文经 markdown.js 渲染
  templates/home.js: 首页模板
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
