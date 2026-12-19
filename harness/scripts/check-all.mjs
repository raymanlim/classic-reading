/*
[INPUT]: 依赖五个 checker 的纯函数，依赖 report.mjs 的 section/summary
[OUTPUT]: 无导出；执行全部门禁并通过进程退出码向 CI 与 npm 传递结果
[POS]: harness/scripts 唯一校验入口，npm run check 与 CI 仅调用此文件
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFileLength } from './check-file-length.mjs';
import { checkL2Members } from './check-l2-members.mjs';
import { checkProtocolMarker } from './check-protocol-marker.mjs';
import { checkL3Headers } from './check-l3-headers.mjs';
import { checkCodeSmells } from './check-code-smells.mjs';
import { section, summary } from './report.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

const CHECKS = [
  ['file-length', checkFileLength],
  ['l2-members', checkL2Members],
  ['protocol-marker', checkProtocolMarker],
  ['l3-headers', checkL3Headers],
  ['code-smells', checkCodeSmells],
];

let failures = 0;
for (const [name, check] of CHECKS) {
  section(name);
  failures += check(ROOT).length;
}
process.exitCode = summary(failures);
