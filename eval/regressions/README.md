# 回归断言目录
#
# 每次真实修复（GitHub Issue 关闭）后，在这里**新增**一条回归断言：
# 阻止同类错误复发，并在 CI 中永久回放。
#
# 约定（2026-12-10 起）：
# - 新增 `*.test.ts` 不需要 `allow-eval-change` 标签——新增断言只会让尺子更严；
# - **修改**既有回归断言仍需人工批准（`allow-eval-change`），并由
#   `node scripts/eval-score.mjs` 的 baseline 校验防止静默删除；
# - 断言名里带上工单号与 `[fact:<id>]`（如适用），便于和 `eval/facts.json` 对齐。
