/*
[INPUT]: 依赖 src/lib/data.js 的数据集与 dist/ 产物文件
[OUTPUT]: 提供 main()，执行数据完整性校验（双语字段、slug 引用、tags/topics 合法性）与 dist 内部死链检查，失败置退出码 1
[POS]: src 的数据与产物校验入口。与 src/build.mjs 并列，被 npm run check 与 CI 调用
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/
/**
 * 数据与产物校验
 * 用法：node src/check.mjs
 * 检查项：
 *   1. 每本书都有内容 overlay，且关键双语字段非空
 *   2. 每本书至少一个 author 档案、分类存在
 *   3. tags / topics / related_books 全部合法
 *   4. 每个作者 slug 都有档案且至少关联一本书
 *   5. 阅读路线引用的书全部存在
 *   6. 文章引用的书/主题/分类/标签全部存在
 *   7. dist 内部链接无死链（抽样全量扫描）
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData, ROOT } from './lib/data.js';
import { LANGS } from './lib/i18n.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');

const errors = [];
const notes = [];
let legacyDailyCount = 0;

const REQUIRED_ZH = ['description_zh', 'why_read_zh', 'who_should_read_zh', 'today_idea_zh'];
const REQUIRED_EN = ['description_en', 'why_read_en', 'who_should_read_en', 'today_idea_en'];

/* 书单条目没有 today_idea（不参与「每日一书」轮转），其余阅读指引字段与策展经典一致 */
const LIST_PROSE_ZH = ['description_zh', 'why_read_zh', 'who_should_read_zh', 'reading_note_zh'];
const LIST_PROSE_EN = ['description_en', 'why_read_en', 'who_should_read_en', 'reading_note_en'];

function isBlank(value) {
  if (Array.isArray(value)) return value.length === 0 || value.every((v) => !String(v).trim());
  return !value || !String(value).trim();
}

/* 内部证据归档缓存：2026-12-07 新口径把「经典性证据」从正文移入
   _inbox/evidence-archive/<日期>.json，正文禁止再出现证据罗列。校验门禁据此改为
   回退读取归档，而不是要求正文含证据行——既保留「≥2 类证据」的质量门槛，又与新口径一致。 */
let _evidenceArchiveCache = null;
function evidenceFromArchive(slug) {
  if (_evidenceArchiveCache === null) {
    _evidenceArchiveCache = new Map();
    const dir = join(ROOT, '_inbox', 'evidence-archive');
    if (existsSync(dir)) {
      for (const name of readdirSync(dir)) {
        if (!name.endsWith('.json') || name === 'README.md') continue;
        try {
          const data = JSON.parse(readFileSync(join(dir, name), 'utf8'));
          for (const item of data.books || []) {
            if (!item || !item.slug) continue;
            const list = _evidenceArchiveCache.get(item.slug) || [];
            list.push(String(item.evidence || ''));
            _evidenceArchiveCache.set(item.slug, list);
          }
        } catch { /* 归档文件损坏则跳过，不阻断构建 */ }
      }
    }
  }
  return (_evidenceArchiveCache.get(slug) || []).join('\n');
}

/* ---------------- 文案质量下限 ----------------
 * 2026-11-19 新增。
 * 背景：11-18 那期两本 why_read_zh 只有 55 / 71 字、且完全没有「经典性证据」行，
 * 却通过了全部原有校验（字段非空即放行）并直接上线。
 * 原有校验只管「有没有」，不管「够不够」——这里补上「够不够」的下限。
 */

/* 每日推荐阅读指引的正文下限（中文） */
const PROSE_MIN = {
  description_zh: 150,
  why_read_zh: 300,
  who_should_read_zh: 60,
  reading_note_zh: 80,
};

/* 严格文案门禁的生效日：此前的历史书单只提示、不阻断。 */
const STRICT_SINCE = '2026-11-19';

/* 长文正文与章节下限（中文，不计空白） */
const ARTICLE_MIN_ZH = 2400;
const ARTICLE_MIN_SECTIONS = 4;

/* 「经典性证据」行必须命中至少 2 类具体来源 */
const EVIDENCE_MIN_ITEMS = 2;
/* 证据行里必须出现的具体来源类型（评分 / 人数 / 奖项 / 课程 / 媒体 / 维基百科 / 出版社） */
const EVIDENCE_PATTERNS = [
  { name: '评分', re: /\d+(\.\d+)?\s*(分|\/\s*5|\/\s*10)/ },
  { name: '评价人数', re: /[\d,，]+\s*(人|名|位|rating|ratings|reviews)/i },
  { name: '奖项', re: /(普利策|诺贝尔|Nobel|Pulitzer|Bancroft|Cundill|Axiom|国家图书奖|图书奖)/i },
  { name: '课程', re: /(课程|必读|书单|syllabus|curriculum)/i },
  { name: '媒体', re: /(New York Review|NYRB|New York Times|WSJ|Economist|Financial Times|London Review|New Yorker|Times Literary|经济学人|纽约时报|华尔街日报)/i },
  { name: '维基百科', re: /(维基百科|Wikipedia)/i },
  { name: '出版社', re: /(出版社|Press|Publishing|University Press|OUP|CUP)/i },
];

/** 统计中文字符数（不含空白与 markdown 标记） */
function zhLen(text) {
  return String(text || '').replace(/\s/g, '').replace(/[#*`>\-\[\]()]/g, '').length;
}

/** 统计 markdown 二级标题（## 开头的独立行）数量 */
function countSections(text) {
  return String(text || '')
    .split('\n')
    .filter((line) => /^##\s+\S/.test(line)).length;
}

/**
 * 校验一条阅读指引是否包含合格的「经典性证据」行。
 * 证据行须同时满足：① 含「经典性证据」标识；② 至少命中 2 类具体数值证据。
 */
function checkEvidence(book, whyText, label) {
  const body = String(whyText || '');
  // 新口径（2026-12-07）：证据只写内部归档、不进正文。优先从归档取证；
  // 兼容旧条目——正文若仍带「经典性证据」行，也照样认可。
  const archived = evidenceFromArchive(book.slug);
  const hasBodyEvidence = body.includes('经典性证据');
  if (!hasBodyEvidence && !archived) {
    errors.push(`[${label}] ${book.slug} 缺少可核验的经典性证据（正文证据行与内部归档均未找到）`);
    return;
  }
  const text = hasBodyEvidence ? body : archived;
  const hits = EVIDENCE_PATTERNS.filter((p) => p.re.test(text));
  if (hits.length < EVIDENCE_MIN_ITEMS) {
    errors.push(
      `[${label}] ${book.slug} 经典性证据不足 ${EVIDENCE_MIN_ITEMS} 项（实际命中 ${hits.length} 类：${hits.map((h) => h.name).join('、') || '无'}）`,
    );
  }
}

async function checkData() {
  const data = await loadData();

  if (data.curatedBooks.length !== 100) notes.push(`策展经典 ${data.curatedBooks.length} 本（期望 100）`);
  const listWithProse = data.listBooks.filter((b) => b.hasProse).length;
  notes.push(`书单导入 ${data.listBooks.length} 本 · 书籍总数 ${data.books.length}`);
  notes.push(`书单阅读指引覆盖 ${listWithProse} / ${data.listBooks.length}`);

  for (const book of data.books) {
    /* 分类与词表合法性对两类书籍都适用 */
    if (!book.categoryEntity) errors.push(`[书籍] ${book.slug} 分类无效：${book.category}`);

    if (book.tier === 'list') {
      /* 轻量条目：只校验事实字段与词表合法性，不要求长文内容 */
      if (!book.title_zh) errors.push(`[书单] ${book.slug} 缺少中文书名`);
      if (!book.author) errors.push(`[书单] ${book.slug} 缺少作者`);
      if (!['anzhengming', 'xiaomingshuo', 'daily', 'backfill'].includes(book.source)) {
        errors.push(`[书单] ${book.slug} 来源非法：${book.source}`);
      }
      if (!book.theme_zh || !book.theme_en) errors.push(`[书单] ${book.slug} 缺少来源主题`);
      if (book.tagSlugs.length < 3) errors.push(`[书单] ${book.slug} 标签少于 3 个`);
      if (book.topicSlugs.length < 2) errors.push(`[书单] ${book.slug} 主题少于 2 个`);

      /* 阅读指引：与策展经典同一套内容标准 */
      if (!book.hasProse) {
        errors.push(`[书单] ${book.slug} 缺少阅读指引（content/list-prose/）`);
        continue;
      }
      for (const field of LIST_PROSE_ZH) {
        if (isBlank(book[field])) errors.push(`[书单] ${book.slug} 缺少 ${field}`);
      }
      for (const field of LIST_PROSE_EN) {
        if (isBlank(book[field])) errors.push(`[书单] ${book.slug} 缺少 ${field}`);
      }
      if (isBlank(book.core_ideas_zh) || book.core_ideas_zh.length < 3) errors.push(`[书单] ${book.slug} core_ideas_zh 少于 3 条`);
      if (isBlank(book.core_ideas_en) || book.core_ideas_en.length < 3) errors.push(`[书单] ${book.slug} core_ideas_en 少于 3 条`);
      if (isBlank(book.key_questions_zh) || book.key_questions_zh.length < 2) errors.push(`[书单] ${book.slug} key_questions_zh 少于 2 条`);
      if (isBlank(book.key_questions_en) || book.key_questions_en.length < 2) errors.push(`[书单] ${book.slug} key_questions_en 少于 2 条`);

      /* 文案质量下限：防止极短文案零阻力上线（2026-11-19 新增）
         只作用于「每日推荐」这一自动产出来源。anzhengming / xiaomingshuo / backfill
         是人工导入的存量内容，不追溯历史。 */
      if (book.source === 'daily' && String(book.daily_date || '') >= STRICT_SINCE) {
        for (const [field, min] of Object.entries(PROSE_MIN)) {
          const len = zhLen(book[field]);
          if (len < min) {
            errors.push(`[书单] ${book.slug} ${field} 过短（${len} 字，下限 ${min} 字）`);
          }
        }
        checkEvidence(book, book.why_read_zh, '书单');
      } else if (book.source === 'daily') {
        legacyDailyCount += 1;
      }
      continue;
    }

    for (const field of REQUIRED_ZH) {
      if (isBlank(book[field])) errors.push(`[书籍] ${book.slug} 缺少 ${field}`);
    }
    for (const field of REQUIRED_EN) {
      if (isBlank(book[field])) errors.push(`[书籍] ${book.slug} 缺少 ${field}`);
    }
    if (isBlank(book.core_ideas_zh) || book.core_ideas_zh.length < 3) errors.push(`[书籍] ${book.slug} core_ideas_zh 少于 3 条`);
    if (isBlank(book.core_ideas_en) || book.core_ideas_en.length < 3) errors.push(`[书籍] ${book.slug} core_ideas_en 少于 3 条`);
    if (isBlank(book.key_questions_zh) || book.key_questions_zh.length < 2) errors.push(`[书籍] ${book.slug} key_questions_zh 少于 2 条`);
    if (isBlank(book.key_questions_en) || book.key_questions_en.length < 2) errors.push(`[书籍] ${book.slug} key_questions_en 少于 2 条`);
    if (!book.author) errors.push(`[书籍] ${book.slug} 缺少主作者档案`);
    if (book.tagSlugs.length < 3) errors.push(`[书籍] ${book.slug} 标签少于 3 个`);
    if (book.topicSlugs.length < 2) errors.push(`[书籍] ${book.slug} 主题少于 2 个`);
    if (book.related.length < 3) errors.push(`[书籍] ${book.slug} 相关书籍少于 3 本`);
    if (!book.index || book.index < 50) errors.push(`[书籍] ${book.slug} 经典指数异常：${book.index}`);
    if (![1, 2, 3].includes(Number(book.difficulty))) errors.push(`[书籍] ${book.slug} 难度异常：${book.difficulty}`);
    if (!book.reading_time) errors.push(`[书籍] ${book.slug} 缺少 reading_time`);

    /* 策展经典是站点初始的 100 本存量内容，字段本就简短，不追溯长度下限。
       长度下限只作用于新增的书单条目（见上方 [书单] 分支）—— 那些才是每日产出。 */
  }

  /* 全库书名查重：归一化后比对中文名与英文名，防止「每日推荐」或手工导入产生重复书目 */
  const normTitle = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[\s\u3000]+/g, '')
      .replace(/[《》〈〉「」『』()（）[\]【】:：,，.。!！?？'"“”‘’·、\-—_/]/g, '');
  const titleSeen = new Map();
  for (const book of data.books) {
    for (const raw of [book.title_zh, book.title_en]) {
      const key = normTitle(raw);
      if (!key) continue;
      if (titleSeen.has(key)) {
        errors.push(`[查重] ${book.slug} 的书名与 ${titleSeen.get(key)} 重复：${raw}`);
      } else {
        titleSeen.set(key, book.slug);
      }
    }
  }

  for (const author of data.authors) {
    if (!author.books.length) errors.push(`[作者] ${author.slug} 未关联任何书籍`);
    if (isBlank(author.bio_zh) || isBlank(author.bio_en)) errors.push(`[作者] ${author.slug} 缺少双语简介`);
    if (isBlank(author.name_zh) || isBlank(author.name_en)) errors.push(`[作者] ${author.slug} 缺少双语姓名`);
  }

  const authorSlugs = new Set(data.authors.map((a) => a.slug));
  for (const book of data.books) {
    /* 书单导入的轻量条目允许作者无独立档案（页面上作者名渲染为纯文本，不产生死链） */
    if (book.tier === 'list') continue;
    for (const a of book.authors) {
      if (!authorSlugs.has(a.slug)) errors.push(`[书籍] ${book.slug} 引用了未建档作者 ${a.slug}`);
    }
  }

  for (const path of data.paths) {
    for (const level of path.levels) {
      if (!data.bookBySlug[level.book]) errors.push(`[路线] ${path.slug} 引用了不存在的书 ${level.book}`);
      if (isBlank(level.label_zh) || isBlank(level.label_en)) errors.push(`[路线] ${path.slug} 级别缺少双语标签`);
    }
  }

  for (const article of data.articles) {
    if (!article.categoryEntity) errors.push(`[文章] ${article.slug} 分类无效：${article.category}`);
    if (!article.content_zh && !article.content_en) errors.push(`[文章] ${article.slug} 没有任何语言的正文`);
    if (article.content_zh && article.content_zh.length < 600) errors.push(`[文章] ${article.slug} 中文正文过短（${article.content_zh.length} 字）`);
    if (article.content_en && article.content_en.length < 600) errors.push(`[文章] ${article.slug} 英文正文过短（${article.content_en.length} 字符）`);

    /* 长文质量下限（2026-11-19 新增）：王牌栏目，不接受短稿与结构松散 */
    if (article.content_zh) {
      const len = zhLen(article.content_zh);
      if (len < ARTICLE_MIN_ZH) {
        errors.push(`[文章] ${article.slug} 中文正文过短（${len} 字，下限 ${ARTICLE_MIN_ZH} 字）`);
      }
      const sections = countSections(article.content_zh);
      if (sections < ARTICLE_MIN_SECTIONS) {
        errors.push(`[文章] ${article.slug} 章节过少（${sections} 个，下限 ${ARTICLE_MIN_SECTIONS} 个）`);
      }
      /* 关联性思考：正文需真正用到所关联的书，不能只是挂名 */
      const linked = (article.related_books || []).filter((slug) => {
        const t = article.content_zh || '';
        const name = data.bookBySlug[slug]?.title_zh || '';
        return name && t.includes(name);
      }).length;
      if (linked < 2) {
        errors.push(
          `[文章] ${article.slug} 关联性不足（${linked}/${(article.related_books || []).length} 本关联书籍在正文中被实际论及，下限 2 本）`,
        );
      }
      /* 去 AI 味：检测模板化的空话与过度分节 */
      const aiPhrases = ['在当今社会', '随着科技的飞速发展', '值得注意的是', '总而言之', '综上所述', '让我们一起'];
      const found = aiPhrases.filter((p) => article.content_zh.includes(p));
      if (found.length) {
        errors.push(`[文章] ${article.slug} 含模板化表述：${found.join('、')}`);
      }
    }
    for (const book of article.related_books || []) {
      if (!data.bookBySlug[book]) errors.push(`[文章] ${article.slug} 关联了不存在的书 ${book}`);
    }
  }

  /* 阅读笔记质量下限（2026-11-19 新增）
   * 笔记的价值在于「我如何理解这本书」，thinking_zh 是核心字段，必须有实质思考；
   * key_insight_zh 要是一句可被引用的判断，而不是书的复述。 */
  const NOTE_MIN = { key_insight_zh: 40, thinking_zh: 300 };
  for (const note of data.notes) {
    for (const [field, min] of Object.entries(NOTE_MIN)) {
      const len = zhLen(note[field]);
      if (len < min) {
        errors.push(`[笔记] ${note.id} ${field} 过短（${len} 字，下限 ${min} 字）`);
      }
    }
    if (!Array.isArray(note.questions_zh) || note.questions_zh.length < 3) {
      errors.push(`[笔记] ${note.id} 提问少于 3 条`);
    }
  }

  const emptyCategories = data.categories.filter((c) => !(data.categoryBooks[c.slug] || []).length);
  for (const c of emptyCategories) errors.push(`[分类] ${c.slug} 没有任何书籍`);

  const emptyTopics = data.topics.filter((t) => !(data.topics && (data.topicBooks[t.slug] || []).length));
  for (const t of emptyTopics) notes.push(`[主题] ${t.slug} 没有关联书籍（不会生成有效页面内容）`);

  notes.push(`书籍 ${data.books.length} · 作者 ${data.authors.length} · 分类 ${data.categories.length} · 主题 ${data.topics.length} · 标签 ${data.tags.length} · 路线 ${data.paths.length} · 文章 ${data.articles.length} · 笔记 ${data.notes.length}`);
  return data;
}

/* ---------------- 产物链接检查 ---------------- */

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function existsRoute(routePath) {
  const clean = routePath.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return true;
  if (/\.(xml|txt|json|svg|png|css|js|ico|webp|avif)$/i.test(clean)) {
    return existsSync(join(DIST, clean.replace(/^\//, '')));
  }
  const base = join(DIST, clean.replace(/^\//, ''));
  return existsSync(join(base, 'index.html')) || existsSync(base) || existsSync(`${base}.html`);
}

function checkLinks() {
  if (!existsSync(DIST)) {
    notes.push('dist 尚未生成，跳过链接检查');
    return;
  }
  const files = walk(DIST).filter((f) => f.endsWith('.html'));
  const bad = new Map();
  for (const file of files) {
    const html = readFileSync(file, 'utf8');
    const hrefs = [...html.matchAll(/(?:href|src)="(\/[^"#][^"]*)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (!existsRoute(href)) {
        const key = href;
        if (!bad.has(key)) bad.set(key, file.replace(DIST, ''));
      }
    }
  }
  for (const [href, from] of bad) errors.push(`[死链] ${href} ← ${from}`);
  notes.push(`已扫描 ${files.length} 个 HTML 文件`);
}

async function main() {
  await checkData();
  if (legacyDailyCount) {
    notes.push(`历史书单 ${legacyDailyCount} 本未追溯新文案门禁（生效日 ${STRICT_SINCE}）`);
  }
  checkLinks();

  console.log('');
  for (const n of notes) console.log(`· ${n}`);
  console.log('');
  if (errors.length) {
    console.log(`❌ 发现 ${errors.length} 个问题：`);
    for (const e of errors) console.log(`   - ${e}`);
    process.exitCode = 1;
  } else {
    console.log('✅ 校验通过，未发现问题。');
  }
  console.log('');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
