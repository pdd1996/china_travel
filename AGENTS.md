# AGENTS.md — 仓库协作与测试门禁规范

> 面向维护者与所有 AI Agent：约定开发期局部快测、提交前全量门禁以及核心工程红线。

## 1. 测试与验证原则（双层门禁）

遵循 **「开发期按影响域局部快测 + 提交前跑通全量门禁」**：

### 1.1 开发期：改哪块 + 影响哪块 → 处理哪块的测试

每次只跑改动模块及其下游影响面的测试，避免小改就冷启 Chrome；**若改动引入了新行为、新路由、新元数据或新不变量，必须同步补齐或更新对应测试**，不能只重跑旧测试。

| 改动区域 | 影响面 | 建议局部验证 |
| --- | --- | --- |
| `src/data/**`、`src/lib/engines*`、`src/lib/freshness*` | 规则引擎、中文覆盖、时效、fact 评测基线 | `npm run typecheck` + `npx vitest run src/lib/ src/data/` + `npm run eval:rules` + `npm run eval:score` |
| `src/pages/**`、`src/components/**`、`src/context/**`、`src/i18n/**`、`src/locales/**`、`src/App.tsx` | 页面交互、双语切换、路由元信息、离线路由契约 | `npm run typecheck` + `npx vitest run src/components/ src/i18n/ src/pages/ src/pwa/` |
| `vite.config.ts`、`index.html`、`public/**`、`src/pwa/**`、`scripts/prerender.mjs`、`scripts/verify-pwa.mjs`、`scripts/e2e-offline.mjs` | 生产构建、PWA precache、SSG 预渲染、离线 E2E | `npm run build && npm run verify:pwa && npm run prerender && npm run e2e:offline` |
| `scripts/triage-issue*`、`scripts/watch-sources*`、`scripts/rule-review-reminder*`、`.github/workflows/**` | Issue 自动分诊、官网周检哨兵、月度提醒 | `npx vitest run scripts/triage-issue.test.mjs` + 对应脚本 `--dry-run` |

### 1.2 提交 / 开 PR 前：必须通过全量门禁

无论开发期跑过哪些局部测试，**提交或开 PR 前必须本地一次跑通完整门禁**（与 `.github/workflows/ci.yml` 的 `verify` + `content-eval` 对齐）：

```bash
npm run verify:all
```

等价链路：

`typecheck` → `test`（Vitest 全量 19 文件 168 用例）→ `build` → `verify:pwa` → `prerender` → `e2e:offline` → `eval:rules` → `eval:score`

同时运行改动范围守卫：

```bash
npm run check:diff:worktree
```

- `scripts/check-diff-scope.mjs` 保护 `eval/`、`.github/`、`scripts/`、`*.test.*`、`vite.config.*`、`vitest.config.*`、`package*.json`、`tsconfig*.json`（预放行例外：新增 `eval/regressions/*.test.*`、刷新 `eval/.snapshots/**`、更新 `eval/facts.json` 元数据）。
- 若 PR 确实需要改动上述受保护文件，须由维护者为 PR 添加 `allow-eval-change` 标签。

### 1.3 例外（纯文档改动）

仅修改 `*.md` 且不触及代码、数据、脚本、配置时，可跳过构建与 Chrome E2E，但仍应运行 `npm run check:diff:worktree` 并核对文档中的命令、路径与链接准确性。

---

## 2. 核心工程红线

1. **语料只读隔离**：`docs/chinatravel_原帖原文/` 禁止被 `src/` 下任何文件 `import`，避免把原始语料打进构建产物。
2. **双语卡片隔离**：出示给本地人的简体中文大字（`BilingualCard.chineseText` 与 `InternationalHospital.nameZh`）永远锁定简体中文，不得随 UI 语言翻译或替换。
3. **数据集复核日期语义**：`DATASET_LAST_VERIFIED.<dataset>` 代表**全量复核**日期；仅核对部分条目时只更新条目级 `lastVerified`，不要 bump 数据集日期。
4. **政策类 / 评测类修复**：开工前先读 `docs/agent-playbook.md` 与 `docs/规则复核与踩坑收录流程.md`，所有事实变更须带官方来源。
5. **架构与发版参考**：详见 `docs/技术架构与框架设计.md` 与 `docs/发布与SEO.md`。
