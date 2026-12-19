/*
[INPUT]: 依赖 node:fs、node:path、node:url，依赖 check-code-smells.mjs 的 buildBaseline，依赖 config 的 baselineFile
[OUTPUT]: 无导出；命令行旧债基线生成入口
[POS]: harness/scripts 的基线维护工具，把当前风格违规按行级指纹写入 harness/config/code-smells.baseline.json
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHACKLES } from '../config/shackles.config.mjs';
import { buildBaseline } from './check-code-smells.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const INDENT = 2;

const baseline = buildBaseline(ROOT);
const target = path.join(ROOT, SHACKLES.baselineFile);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, `${JSON.stringify(baseline, null, INDENT)}\n`, 'utf8');
process.stdout.write(`baseline written: ${Object.keys(baseline).length} file(s) -> ${SHACKLES.baselineFile}\n`);
