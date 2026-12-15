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
  dist/: 构建产物，部署目录
  .github/: CI 与部署工作流（1 个子目录：workflows/）
config:
  package.json: npm 脚本入口（build/serve/check/ingest/covers 等）
  src/build.mjs: 构建入口，输出 dist/
  src/site.config.js: 站点配置
  .github/workflows/deploy.yml: Cloudflare Pages 部署工作流
  .github/workflows/verify.yml: CI 校验工作流

# 项目规则

@AGENTS.md
