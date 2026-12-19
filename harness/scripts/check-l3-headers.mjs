/*
[INPUT]: 依赖 scan.mjs 的 readLines/listSourceFiles，依赖 config 的 l3Keys 与 l3HeadScanLines
[OUTPUT]: 导出 checkL3Headers(root, report) 返回四行头缺失的违规数组
[POS]: harness/scripts 的契约门禁，保证每个业务源文件携带 INPUT/OUTPUT/POS/PROTOCOL
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';
import { listSourceFiles, readLines } from './scan.mjs';
import { fail, pass } from './report.mjs';

export function checkL3Headers(root, report = true) {
  const violations = [];
  for (const dir of SHACKLES.gateDirs) {
    const absDir = path.join(root, dir);
    for (const name of listSourceFiles(absDir)) {
      const head = readLines(path.join(absDir, name)).slice(0, SHACKLES.l3HeadScanLines);
      const missing = SHACKLES.l3Keys.filter((key) => !head.some((line) => line.includes(key)));
      if (missing.length > 0) {
        violations.push(`${dir}/${name}: missing ${missing.join(' ')}`);
      }
    }
  }
  if (report) {
    if (violations.length === 0) pass('l3-headers: all source files carry four-line contract');
    else violations.forEach((item) => fail(`l3-headers: ${item}`));
  }
  return violations;
}
