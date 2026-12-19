/*
[INPUT]: 依赖 scan.mjs 的 readLines/listSourceFiles/toRel，依赖 config 的 maxLines 与 gateDirs
[OUTPUT]: 导出 checkFileLength(root, report) 返回违规字符串数组
[POS]: harness/scripts 的尺度门禁，拦截单文件超过阈值这一重构信号
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';
import { listSourceFiles, readLines, toRel } from './scan.mjs';
import { fail, pass } from './report.mjs';

export function checkFileLength(root, report = true) {
  const violations = [];
  for (const dir of SHACKLES.gateDirs) {
    const absDir = path.join(root, dir);
    for (const name of listSourceFiles(absDir)) {
      const absFile = path.join(absDir, name);
      const rel = toRel(root, absFile);
      const lineCount = readLines(absFile).length;
      if (lineCount > SHACKLES.maxLines) {
        violations.push(`${rel}: ${lineCount} lines exceed ${SHACKLES.maxLines}`);
      }
    }
  }
  if (report) {
    if (violations.length === 0) pass(`file-length: all source files within ${SHACKLES.maxLines} lines`);
    else violations.forEach((item) => fail(`file-length: ${item}`));
  }
  return violations;
}
