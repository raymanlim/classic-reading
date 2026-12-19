/*
[INPUT]: 无运行时依赖
[OUTPUT]: 导出 SITE_URL 常量
[POS]: src 的站点级配置。src/build.mjs 与模板层消费它生成 canonical / hreflang / sitemap
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/
/**
 * 站点级配置
 * SITE_URL 用于 canonical / hreflang / sitemap / robots 的绝对地址。
 * 发布到新域名后，把这里改成新的固定链接并重新构建即可。
 */
export const SITE_URL = 'https://classic-reading.pages.dev';

export const SITE = {
  name_zh: '经典书库',
  name_en: 'Classics Library',
  author: 'Rayman',
  email: '',
  buildYear: new Date().getFullYear()
};

/**
 * 构建版本号
 * ------------------------------------------------------------------
 * 每次执行 build.mjs 都不同，用于给 styles.css / app.js 加 `?v=` 查询串，
 * 让浏览器在每次发布后重新拉取资源（缓存击穿）。
 *
 * 背景：发布平台不下发 Cache-Control / ETag 响应头，浏览器会按
 * RFC 7234 的「启发式缓存」规则自行缓存页面与资源 —— 表现为
 * 「站点明明更新了，客户端却还是旧内容」。详见 README「### 10 客户端缓存」。
 */
export const BUILD_ID = String(Date.now()).slice(0, 10);

export const ASSETS = {
  css: '/assets/styles.css',
  js: '/assets/app.js',
  jsCore: '/assets/app-core.js',
  jsReading: '/assets/app-reading.js',
  jsSearch: '/assets/app-search.js',
  jsBgm: '/assets/app-bgm.js',
  jsNav: '/assets/app-nav.js',
  favicon: '/assets/favicon.svg',
  og: '/assets/og.png',
  audio: '/assets/a-quiet-place.mp3',
  audioCover: '/assets/a-quiet-place-cover.jpg'
};

export default { SITE_URL, SITE, ASSETS, BUILD_ID };
