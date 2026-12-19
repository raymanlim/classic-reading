/*
[INPUT]: 依赖 node:crypto 的摘要能力、scan.mjs 的 readLines/listSourceFiles/toRel，依赖 config 的违规模式、豁免常量表与基线文件路径
[OUTPUT]: 导出 scanCodeSmells/buildBaseline/checkCodeSmells
[POS]: harness/scripts 的风格门禁，机械拦截散落日志、裸请求与魔法数字，并用行级指纹基线限制旧债增量
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SHACKLES } from '../config/shackles.config.mjs';
import { listSourceFiles, readLines, toRel } from './scan.mjs';
import { fail, pass } from './report.mjs';

const NAMED_CONSTANT = /^\s*const\s+[A-Z][A-Z0-9_]*\s*=/;
const FINGERPRINT_LENGTH = 12;

function stripNonCode(line) {
  return line
    .replace(/'[^']*'/g, '')
    .replace(/"[^"]*"/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\/\/.*$/, '');
}

function magicNumbers(line) {
  const code = stripNonCode(line);
  if (NAMED_CONSTANT.test(code)) return [];
  const found = code.match(/(?<![\w.])\d+(?:\.\d+)?(?![\w])/g) || [];
  return found.filter((token) => !SHACKLES.allowMagicNumbers.includes(Number(token)));
}

function shortHash(text) {
  return createHash('sha1').update(text).digest('hex').slice(0, FINGERPRINT_LENGTH);
}

function fingerprint(kind, line, token = '') {
  if (kind === 'magic') {
    return `${kind}:${token}:${shortHash(stripNonCode(line).trim())}`;
  }
  return `${kind}:${shortHash(line.trim())}`;
}

export function scanCodeSmells(root) {
  const findings = [];
  for (const dir of SHACKLES.gateDirs) {
    const absDir = path.join(root, dir);
    for (const name of listSourceFiles(absDir)) {
      if (SHACKLES.configFileNames.includes(path.basename(name))) continue;
      const absFile = path.join(absDir, name);
      const rel = toRel(root, absFile);
      readLines(absFile).forEach((line, index) => {
        const at = index + 1;
        if (SHACKLES.bannedLogPattern.test(line)) {
          findings.push({ rel, at, fp: fingerprint('log', line), message: 'scattered log call' });
        }
        if (SHACKLES.bannedCallPattern.test(line)) {
          findings.push({ rel, at, fp: fingerprint('http', line), message: 'raw HTTP call' });
        }
        for (const token of magicNumbers(line)) {
          findings.push({ rel, at, fp: fingerprint('magic', line, token), message: `magic number ${token}` });
        }
      });
    }
  }
  return findings;
}

export function buildBaseline(root) {
  const counts = {};
  for (const finding of scanCodeSmells(root)) {
    counts[finding.rel] = counts[finding.rel] || {};
    counts[finding.rel][finding.fp] = (counts[finding.rel][finding.fp] || 0) + 1;
  }
  const sorted = {};
  Object.keys(counts).sort().forEach((rel) => {
    sorted[rel] = {};
    Object.keys(counts[rel]).sort().forEach((fp) => {
      sorted[rel][fp] = counts[rel][fp];
    });
  });
  return sorted;
}

function loadBaseline(root) {
  const baselinePath = path.join(root, SHACKLES.baselineFile);
  if (!fs.existsSync(baselinePath)) return {};
  return JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
}

export function checkCodeSmells(root, report = true) {
  const violations = [];
  const baseline = loadBaseline(root);
  const seen = {};
  for (const finding of scanCodeSmells(root)) {
    seen[finding.rel] = seen[finding.rel] || {};
    seen[finding.rel][finding.fp] = (seen[finding.rel][finding.fp] || 0) + 1;
    const budget = (baseline[finding.rel] || {})[finding.fp] || 0;
    if (seen[finding.rel][finding.fp] > budget) {
      violations.push(`${finding.rel}:${finding.at}: ${finding.message} [${finding.fp}]`);
    }
  }
  if (report) {
    if (violations.length === 0) pass('code-smells: no new scattered logs, raw HTTP or magic numbers beyond baseline');
    else violations.forEach((item) => fail(`code-smells: ${item}`));
  }
  return violations;
}
