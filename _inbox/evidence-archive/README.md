# 每日推荐 · 经典性证据归档

2026-12-07 起，`content/list-prose/daily-*.js` 的 `why_read_zh` / `why_read_en` 字段不再渲染「经典性证据」段——
该段属于选题质检留痕（评分、评价人数、ISBN、门槛判定），对读者零信息量且数字会过期，故从读者端移除。

原本已写入的证据**未删除**，按日期逐份归档在本目录：

- 文件命名：`<YYYY-MM-DD>.json`，与 `content/list-prose/daily-<YYYY-MM-DD>.js` 一一对应。
- 结构：`{ date, file, books: [{ slug, field, evidence }] }`。
  - `field` 为 `why_read_zh` 或 `why_read_en`，标明证据原文原本所在字段。
  - `evidence` 为移除前的完整证据段原文，未作任何改写。
- 覆盖：56 份文件 / 114 段中文证据 / 19 段英文证据（英文证据仅 2026-11-23 起的版本有）。
- 用途：验收、复盘、追溯某本书当时的选题证据链。

需要恢复某段证据时，按 `slug` + `field` 从对应日期 JSON 取 `evidence` 原文即可。
