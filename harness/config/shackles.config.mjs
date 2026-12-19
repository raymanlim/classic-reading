/*
[INPUT]: 无运行时依赖；被 harness/scripts 全部 checker 静态引用
[OUTPUT]: 导出 SHACKLES 冻结常量，提供阈值、扫描范围、忽略目录、标记、违规模式与基线路径
[POS]: harness/config 唯一常量表，是 Classics Library 门禁阈值与旧债基线位置的单一事实源
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

const MAX_LINES = 800;
const L3_HEAD_SCAN_LINES = 12;

export const SHACKLES = Object.freeze({
  maxLines: MAX_LINES,
  l3HeadScanLines: L3_HEAD_SCAN_LINES,
  gateDirs: Object.freeze([
    'harness/config',
    'harness/scripts',
    'src',
    'scripts',
    'public',
  ]),
  sourceExtensions: Object.freeze(['.js', '.mjs', '.ts', '.tsx']),
  ignoredDirs: Object.freeze([
    '.git', 'node_modules', '.next', 'out', '.github', '__pycache__',
    'dist', 'dist.local-backup-2026-10-11', 'dist.local-backup-2026-10-11-damaged',
    '_stage', '_inbox', '_audit', '_exist.txt', 'debug.log', 'nul',
    'locales', 'docs', 'content',
  ]),
  configFileNames: Object.freeze(['shackles.config.mjs']),
  protocolMarker: '[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md',
  l3Keys: Object.freeze(['[INPUT]:', '[OUTPUT]:', '[POS]:', '[PROTOCOL]:']),
  allowMagicNumbers: Object.freeze([0, 1]),
  bannedLogPattern: /\bconsole\s*\.\s*(?:log|debug|info|warn|error|trace)\s*\(/,
  bannedCallPattern: /\b(?:fetch|axios)\s*(?:\.\s*\w+\s*)?\(/,
  l2GhostPattern: /(?:^|[^a-z0-9_-])(?:todo|fixme|deprecated|legacy|待删|已删|迁移计划)(?![a-z0-9_-])/i,
  baselineFile: 'harness/config/code-smells.baseline.json',
});
