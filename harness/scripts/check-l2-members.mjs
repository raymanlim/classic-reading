/*
[INPUT]: 依赖 scan.mjs 的 readLines/listSourceFiles，依赖 config 的 gateDirs 与幽灵模式
[OUTPUT]: 导出 checkL2Members(root, report) 返回幽灵条目与未登记文件的违规数组
[POS]: harness/scripts 的同构门禁，双向比对 L2 成员清单与模块目录真实文件
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import fs from 'node:fs';
import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';
import { listSourceFiles, readLines } from './scan.mjs';
import { fail, pass } from './report.mjs';

const MEMBERS_KEY = 'members:';
const CLAUDE_FILE = 'CLAUDE.md';

function declaredMembers(lines) {
  const start = lines.findIndex((line) => line.trim() === MEMBERS_KEY);
  if (start < 0) return [];
  const members = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!/^  \S/.test(line)) break;
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    members.push(line.slice(0, colon).trim());
  }
  return members;
}

export function checkL2Members(root, report = true) {
  const violations = [];
  for (const dir of SHACKLES.gateDirs) {
    const absDir = path.join(root, dir);
    const mapPath = path.join(absDir, CLAUDE_FILE);
    if (!fs.existsSync(mapPath)) {
      violations.push(`${dir}/${CLAUDE_FILE}: missing`);
      continue;
    }
    const lines = readLines(mapPath);
    const declared = declaredMembers(lines);
    const actual = listSourceFiles(absDir);
    declared.filter((name) => !actual.includes(name))
      .forEach((name) => violations.push(`${dir}/${CLAUDE_FILE}: ghost entry ${name}`));
    actual.filter((name) => !declared.includes(name))
      .forEach((name) => violations.push(`${dir}/${CLAUDE_FILE}: unlisted file ${name}`));
    lines.filter((line) => SHACKLES.l2GhostPattern.test(line))
      .forEach((line) => violations.push(`${dir}/${CLAUDE_FILE}: history text ${line.trim()}`));
  }
  if (report) {
    if (violations.length === 0) pass('l2-members: declarations match directory files');
    else violations.forEach((item) => fail(`l2-members: ${item}`));
  }
  return violations;
}
