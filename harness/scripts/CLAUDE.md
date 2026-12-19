module: harness/scripts/
level: L2
parent: ../../CLAUDE.md
members:
  check-all.mjs: 唯一校验入口，聚合五个 checker 并汇总退出码，供 npm run check 与 CI 调用
  check-file-length.mjs: 尺度门禁，按 maxLines 阈值拦截超长源文件
  check-l2-members.mjs: 同构门禁，双向比对 L2 成员清单与模块目录真实文件
  check-protocol-marker.mjs: 标记门禁，校验 L1/L2/L3 固定 PROTOCOL 标记
  check-l3-headers.mjs: 契约门禁，校验源文件四行 L3 文件头
  check-code-smells.mjs: 风格门禁，拦截新增散落日志、裸请求与魔法数字，行级指纹基线内旧债放行
  report.mjs: 统一输出通道，替代散落日志，定义退出码
  scan.mjs: 文件系统适配层，递归遍历模块目录并按 sourceExtensions 与 ignoredDirs 过滤
  write-baseline.mjs: 旧债基线生成器，把当前风格违规按行级指纹写入 harness/config/code-smells.baseline.json
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
