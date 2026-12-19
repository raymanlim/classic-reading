/*
[INPUT]: 依赖 scan.mjs 的 readLines/listSourceFiles，依赖 config 的 gateDirs 与 protocolMarker
[OUTPUT]: 导出 checkProtocolMarker(root, report) 返回标记缺失的违规数组
[POS]: harness/scripts 的标记门禁，保证固定措辞在 L1/L2/L3 高频出现
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import fs from 'node:fs';
import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';
import { listSourceFiles, readLines } from './scan.mjs';
import { fail, pass } from './report.mjs';

const CLAUDE_FILE = 'CLAUDE.md';

function hasMarker(fileAbs) {
  return readLines(fileAbs).some((line) => line.includes(SHACKLES.protocolMarker));
}

export function checkProtocolMarker(root, report = true) {
  const violations = [];
  const mapPaths = [path.join(root, CLAUDE_FILE)];
  for (const dir of SHACKLES.gateDirs) {
    mapPaths.push(path.join(root, dir, CLAUDE_FILE));
  }
  for (const mapPath of mapPaths) {
    const rel = path.relative(root, mapPath).replace(/\\/g, '/');
    if (!fs.existsSync(mapPath)) {
      violations.push(`${rel}: missing`);
      continue;
    }
    if (!hasMarker(mapPath)) violations.push(`${rel}: protocol marker missing`);
  }
  for (const dir of SHACKLES.gateDirs) {
    const absDir = path.join(root, dir);
    for (const name of listSourceFiles(absDir)) {
      if (!hasMarker(path.join(absDir, name))) {
        violations.push(`${dir}/${name}: protocol marker missing`);
      }
    }
  }
  if (report) {
    if (violations.length === 0) pass('protocol-marker: L1/L2/L3 all carry fixed marker');
    else violations.forEach((item) => fail(`protocol-marker: ${item}`));
  }
  return violations;
}
