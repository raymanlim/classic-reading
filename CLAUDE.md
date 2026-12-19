# CLAUDE.md

project: 经典书库 (Classics Library) - 双语个人图书馆静态站点
stack: Node.js 内置模块 + 原生 JavaScript + 原生 CSS
directory:
  content/: 唯一内容数据库（6 个子目录：books/、articles/、lists/、list-prose/、notes/、sources/）
  src/: 静态站点生成器与模板（2 个子目录：lib/、templates/）
  locales/: 界面文案（zh-CN.json、en-US.json）
  public/: 静态资源（styles.css、app.js、covers/、音频）
  scripts/: 运维与校验脚本（1 个子目录：payload/）
  docs/: 运维 SOP 与内容候选清单
  harness/: Agent Harness 门禁引擎（2 个子目录：config/、scripts/）
  dist/: 构建产物，部署目录
  .github/: CI 与部署工作流（1 个子目录：workflows/）
config:
  package.json: npm 脚本入口（build/serve/check/ingest/covers/check:harness 等）
  src/build.mjs: 构建入口，输出 dist/
  src/site.config.js: 站点配置
  harness/config/shackles.config.mjs: 门禁阈值、扫描范围、忽略目录、固定标记与基线路径的单一常量表
  harness/config/code-smells.baseline.json: 风格门禁行级指纹旧债基线，只允许减少不允许新增
  harness/scripts/check-all.mjs: 门禁唯一入口，聚合五个 checker 并输出退出码
  .github/workflows/deploy.yml: Cloudflare Pages 部署工作流
  .github/workflows/verify.yml: CI 校验工作流

# 项目规则

@AGENTS.md

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
