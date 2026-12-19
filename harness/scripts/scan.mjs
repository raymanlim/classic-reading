/*
[INPUT]: 依赖 node:fs 与 node:path 的目录遍历能力，依赖 config 的 sourceExtensions 与 ignoredDirs
[OUTPUT]: 导出 toRel/listSourceFiles/readLines 三个文件系统工具函数
[POS]: harness/scripts 共享文件系统适配层，递归遍历模块目录并过滤源码后缀与忽略目录
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import fs from 'node:fs';
import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';

const IGNORED_DIRS = new Set(SHACKLES.ignoredDirs);
const SOURCE_EXTENSIONS = new Set(SHACKLES.sourceExtensions);

export function toRel(root, abs) {
  return path.relative(root, abs).replace(/\\/g, '/');
}

export function listSourceFiles(dirAbs) {
  if (!fs.existsSync(dirAbs)) return [];
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) walk(path.join(current, entry.name));
        continue;
      }
      if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
        files.push(toRel(dirAbs, path.join(current, entry.name)));
      }
    }
  };
  walk(dirAbs);
  return files.sort();
}

export function readLines(fileAbs) {
  return fs.readFileSync(fileAbs, 'utf8').split(/\r?\n/);
}
