/*
[INPUT]: 依赖 node:process 的 stdout/stderr 写入能力
[OUTPUT]: 导出 pass/fail/section/summary 输出函数与 EXIT 退出码常量
[POS]: harness/scripts 唯一输出通道，所有 checker 经此报告
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
*/

const STDOUT = process.stdout;
const STDERR = process.stderr;
const EXIT_OK = 0;
const EXIT_FAIL = 1;

export const EXIT = Object.freeze({ ok: EXIT_OK, fail: EXIT_FAIL });

export function section(title) {
  STDOUT.write(`\n[${title}]\n`);
}

export function pass(message) {
  STDOUT.write(`  PASS  ${message}\n`);
}

export function fail(message) {
  STDERR.write(`  FAIL  ${message}\n`);
}

export function summary(failures) {
  if (failures === EXIT_OK) {
    STDOUT.write('\nGATE OK\n');
    return EXIT.ok;
  }
  STDERR.write(`\nGATE FAILED: ${failures} violation(s)\n`);
  return EXIT.fail;
}
