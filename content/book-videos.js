/**
 * 书籍 → 视频解读映射（「经典书籍推荐」系列）
 *
 * 来源：Rayman 2026-11-04 提供的台账 `book-video-mapping.csv`（28 条），
 * 2026-11-07 依总映射表 `slug-video-mapping-all.md`「书籍页」段落补齐至 32 条。
 * 与 `article-videos.js`（深度解读系列）是两条互不相同的视频线，不要混用。
 *
 * 🔴 30 vs 28 已查清（2026-11-04）：YouTube 播放列表 PLX_l4V1ACK5Q 页面显示
 * 「30 videos」同时标注「2 unavailable videos are hidden」；可访问的 28 条与台账
 * 逐条对应（顺序、书名、标题全部一致）。**不是台账漏记，也不是重复上传**，
 * 差的 2 条是已被平台隐藏的不可用视频，不要凭空补。
 *
 * 🔴 维护约定
 * 1. 只登记台账里确认存在且可访问的条目，宁缺勿造。
 * 2. 重制版替换时直接改本文件的值，旧链接不得保留在代码里。
 * 3. slug 必须是书目里真实存在的；`src/lib/data.js` 会在构建期校验并给出警告。
 * 4. `episode` 为系列期号（AI周/科技周/金融周/投资周）。源自「阅读笔记」的条目
 *    一律不写期号（`''`）——它们与 `note-videos.js` 是同一批视频，期号信息在那边。
 */
export const bookVideos = {
  superintelligence: { url: 'https://youtu.be/0o0GoaJ3XmM', episode: 'AI周第1期' },
  'human-compatible': { url: 'https://youtu.be/wN8oSyrSCPc', episode: 'AI周第2期' },
  'life-3-0': { url: 'https://youtu.be/joPV3II59Mc', episode: 'AI周第3期' },
  'ai-superpowers': { url: 'https://youtu.be/3oDe3AwMb7U', episode: 'AI周第4期' },
  'ai-2041': { url: 'https://youtu.be/xfKtguS_zsg', episode: 'AI周第5期' },
  'genius-makers': { url: 'https://youtu.be/oRvUbOfrFFA', episode: 'AI周第6期' },
  'the-alignment-problem': { url: 'https://youtu.be/_tlmocJd3Nw', episode: 'AI周第7期' },
  'chip-war': { url: 'https://youtu.be/bqAqWwcg_98', episode: '科技周第1期' },
  'the-information': { url: 'https://youtu.be/pLSo0qQEdcc', episode: '科技周第2期' },
  'understanding-media': { url: 'https://youtu.be/T2vc6Lu4o68', episode: '科技周第3期' },
  'the-structure-of-scientific-revolutions': { url: 'https://youtu.be/WAIGcYaOwkM', episode: '科技周第4期' },
  'the-innovators': { url: 'https://youtu.be/kpu2kd5Uw_E', episode: '科技周第5期' },
  'godel-escher-bach': { url: 'https://youtu.be/FAOePFQcqf4', episode: '科技周第6期' },
  'the-second-machine-age': { url: 'https://youtu.be/uIS-yaO2U3c', episode: '科技周第7期' },
  'the-black-swan': { url: 'https://youtu.be/bygEAoaLMDU', episode: '金融周第1期' },
  'manias-panics-and-crashes': { url: 'https://youtu.be/sCGhRlzmxUE', episode: '金融周第2期' },
  antifragile: { url: 'https://youtu.be/iQdtGW006T0', episode: '金融周第3期' },
  'against-the-gods': { url: 'https://youtu.be/ANmP5CHmIJM', episode: '金融周第4期' },
  'fooled-by-randomness': { url: 'https://youtu.be/SUNE78-51qs', episode: '金融周第5期' },
  'the-ascent-of-money': { url: 'https://youtu.be/e2wYJG_O5SI', episode: '金融周第6期' },
  'extraordinary-popular-delusions': { url: 'https://youtu.be/j86ELT2_mKQ', episode: '金融周第7期' },
  'the-intelligent-investor': { url: 'https://youtu.be/KsAlqY8-niQ', episode: '投资周第1期' },
  'security-analysis': { url: 'https://youtu.be/txkueVBEZPE', episode: '投资周第2期' },
  /* 以下条目源自「阅读笔记」系列，期号信息在 content/note-videos.js，此处不重复登记 */
  'the-guns-of-august': { url: 'https://youtu.be/0tQAI0tOtwU', episode: '' },
  'why-nations-fail': { url: 'https://youtu.be/RVSu-G9jYR8', episode: '' },
  'thinking-fast-and-slow': { url: 'https://youtu.be/k-i115ey4U8', episode: '' },
  'the-innovators-dilemma': { url: 'https://youtu.be/0xmu-99IFos', episode: '' },
  // 现行 v1.1（旧版已删，勿回填旧链接）
  'thinking-in-systems': { url: 'https://youtu.be/wRb-dsFClV4', episode: '' },
  'the-design-of-everyday-things': { url: 'https://youtu.be/_ZEvsXLODtI', episode: '' },
  'letters-from-a-stoic': { url: 'https://youtu.be/KStTNfV83ok', episode: '' },
  'on-liberty': { url: 'https://youtu.be/UVpNAs513-k', episode: '' },
  // 2026-11-08 依总映射表补齐（阅读笔记 10月23日 ·《道德经》解读）
  'tao-te-ching': { url: 'https://youtu.be/4PeKj52zrfY', episode: '第32期' },
  // 2026-11-10 回填（第33期）
  'flow': { url: 'https://youtu.be/636I0mF1VM8', episode: '第33期' },
  // 2026-11-10 回填（第34期）
  'nicomachean-ethics': { url: 'https://youtu.be/CpwncqYQeQY', episode: '第34期' },
  // 2026-11-14 依 Drive 台账回填（阅读笔记 10月31日 / 11月4日 / 11月4日）
  'the-silk-roads': { url: 'https://youtu.be/DlVppWIOg4s', episode: '' },
  'amusing-ourselves-to-death': { url: 'https://youtu.be/pSXFvtna4S4', episode: '' },
  'the-wealth-of-nations': { url: 'https://youtu.be/XxCRIQVsASU', episode: '' },
  // 2026-11-23 回填（第39期）
  'the-analects': { url: 'https://youtu.be/dzaZNbBCGyY', episode: '第39期' },
  // 2026-11-23 回填（第40期）
  'meditations': { url: 'https://youtu.be/0diFtFjXMbk', episode: '第40期' },
  // 2026-11-23 回填（第41期）
  'history-of-the-peloponnesian-war': { url: 'https://youtu.be/L0NV9xpUXkM', episode: '第41期' },
  // 2026-11-23 回填（第42期）
  'the-general-theory': { url: 'https://youtu.be/MczygxZ06bA', episode: '第42期' },
  // 2026-11-24 回填（第43期）
  'the-decline-and-fall-of-the-roman-empire': { url: 'https://youtu.be/QROjKoMgVhY', episode: '第43期' },
  // 2026-11-25 回填（第44期）
  'thus-spoke-zarathustra': { url: 'https://youtu.be/nsJMM7yBwy4', episode: '第44期' },
  // 2026-11-26 回填（第45期）
  'leviathan': { url: 'https://youtu.be/MnhY3ecGfKw', episode: '第45期' },
  // 2026-11-27 回填（第46期）
  'the-protestant-ethic-and-the-spirit-of-capitalism': { url: 'https://youtu.be/N5-1_zujveA', episode: '第46期' },
  // 2026-11-30 回填（第47期）
  'competitive-strategy': { url: 'https://youtu.be/LkC2Gt3HmlA', episode: '第47期' },
  // 2026-12-01 回填（第48期）
  'das-kapital': { url: 'https://youtu.be/Fqkf0n6mI_M', episode: '第48期' },
  // 2026-12-02 回填（第49期）
  'guns-germs-and-steel': { url: 'https://youtu.be/6WiyOheP8po', episode: '第49期' },
  // 2026-12-03 回填（第50期）
  'poor-charlies-almanack': { url: 'https://youtu.be/htFhe6vDrKM', episode: '第50期' },
  // 2026-12-04 回填（第51期）
  'the-road-to-serfdom': { url: 'https://youtu.be/rexf2Z2CO4A', episode: '第51期' },
  // 2026-12-07 回填（第52期）
  'sapiens': { url: 'https://youtu.be/Oszd4CWOYc0', episode: '第52期' },
  // 2026-12-08 回填（第53期）
  'the-myth-of-sisyphus': { url: 'https://youtu.be/Z2WkmZ3j09g', episode: '第53期' },
  // 2026-12-09 回填（第54期）
  'influence': { url: 'https://youtu.be/jEPJKXcQ414', episode: '第54期' },
  // 2026-12-10 回填（第55期）
  'the-clash-of-civilizations': { url: 'https://youtu.be/kkgGMOyKiAU', episode: '第55期' },
  // 2026-12-11 回填（第56期）
  '1587-a-year-of-no-significance': { url: 'https://youtu.be/mrBWwUOqiY8', episode: '第56期' },
  // 2026-12-14 回填（第57期）
  'artificial-intelligence-a-modern-approach': { url: 'https://youtu.be/WRJh3PWa1w0', episode: '第57期' },
  // 2026-12-15 回填（第58期）
  'deep-learning': { url: 'https://youtu.be/VjIEDecnUYs', episode: '第58期' },
  // 2026-12-16 回填（第59期）
  'a-random-walk-down-wall-street': { url: 'https://youtu.be/8GjdheN4hRI', episode: '第59期' },
  // 2026-12-17 回填（第60期）
  'the-rise-and-fall-of-the-third-reich': { url: 'https://youtu.be/_7MXrUXnyIk', episode: '第60期' },
  // 2026-12-18 回填（第61期）
  'the-great-transformation': { url: 'https://youtu.be/V_f2D3aVxKg', episode: '第61期' },
  // 2026-12-21 回填（第62期）
  'postwar': { url: 'https://youtu.be/fqMA8ukgmTQ', episode: '第62期' },
  // 2026-12-22 回填（第63期）
  'common-stocks-and-uncommon-profits': { url: 'https://youtu.be/xZWgZ7ZopUY', episode: '第63期' },
  // 2026-12-28 回填（第64期）
  'crossing-the-chasm': { url: 'https://youtu.be/znLY_9ihxMc', episode: '第64期' },
  // 2026-12-28 回填（第65期）
  'this-time-is-different': { url: 'https://youtu.be/BFX58BfdVzM', episode: '第65期' },
  // 2026-12-28 回填（第66期）
  'only-the-paranoid-survive': { url: 'https://youtu.be/7uJU8jahMzo', episode: '第66期' },
  // 2026-12-28 回填（第67期）
  'the-worldly-philosophers': { url: 'https://youtu.be/P-viyuIesoQ', episode: '第67期' },
};
