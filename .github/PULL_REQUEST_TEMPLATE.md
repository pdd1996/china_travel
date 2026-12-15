<!-- Keep one PR to one concern. The CI content-eval job grades this PR against
     origin/main's eval/ unless a maintainer adds the `allow-eval-change` label. -->

## What changed & why

<!-- 2–4 lines: the problem, the official source (if facts changed), the minimal fix. -->

## Source & scope

- Official source (facts changed):
- Datasets touched (`src/data/verified.ts`):
- `/pulse` entry added (id / EN + zh):
- Devices / routes affected:

## Agent-loop DoD (plan §6.7)

- [ ] 改动范围只涉及允许路径（`src/data/**`，必要时 `src/i18n/**`、`docs/**`），没有夹带重构
- [ ] 每条事实变更都有 `officialSourceUrl` 与 `verifiedAt`；政策类改动已由人确认官方公告
- [ ] `DATASET_LAST_VERIFIED` 语义正确：**全量复核才 bump** 数据集日期，部分复核只更新条目 `lastVerified`
- [ ] `pulse.ts` 与 `content-zh.ts` 中英同步（如涉及）
- [ ] 全量本地验证通过：`npm run verify:all`（含 `typecheck` / `test` / `build` / `verify:pwa` / `prerender` / `e2e:offline` / `eval:rules` / `eval:score`；开发期局部测试规范见 `AGENTS.md`）
- [ ] `node scripts/check-diff-scope.mjs --worktree` 通过；若修改了既有断言 / 测试 / CI，本 PR 已由维护者添加 `allow-eval-change`
- [ ] `eval/regressions/` 新增了本工单的回归断言（如适用）
- [ ] 风险与回滚方式已写明（含是否需要 PWA 版本刷新）

## Risk / rollback

<!-- What could go wrong, how to revert, and whether users may hold stale PWA cache. -->
