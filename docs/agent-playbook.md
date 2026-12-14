# Agent 修复 Playbook（失败案例 → 规则）

> 目的：把每次真实修复里踩到的坑，变成下一次开工前的检查清单。
> 用法：新案例追加在最上面；每次政策类/评测类修复前先读一遍「开工检查清单」。

---

## 2026-12-10 · 案例 1：哨兵盯着"具体页面"，而不是"发布渠道"

- **现象**：2026-11-29 复核结论"官方尚未发布延期"，但 MFA 实际已于 **2026-12-01** 发布延期公告（49 国延至 2028-12-31）。仓库数据落后 9 天，直到 12-10 人工复核 MFA **通知公告列表页** 才发现。
- **根因**：`eval/sources.json` 只覆盖 3 个"具体页面"（NIA TWOV 政策页、NIA 免签名单、MFA 2025-11-03 那张历史通知页）。延期公告是一张**新页面**，旧页指纹不变 → 周检连续报 `unchanged`。
- **修复**：把 MFA **通知公告列表页** + 2026-12-01 延期公告页加入 sources.json（3→5，后续扩到 8），`--init` 刷新全部快照；SOP §7.2 记录复盘。
- **规则**：政策类公告的监测对象必须是**发布渠道（列表页）**，不能只盯已知的某张公告页；新增具体公告页只是补充。

## 2026-12-10 · 案例 2：`allow-eval-change` 标签在 `opened` 事件里不存在

- **现象**：PR #2 建 PR 时已带 `allow-eval-change`，但 CI 的 `content-eval` 仍报 `ALLOW_EVAL_CHANGE=false`，diff 守卫失败。
- **根因**：`gh pr create --label` 是"先建 PR、再追加标签"两次调用；GitHub `pull_request` 默认事件类型（opened/synchronize/reopened）的 payload 里没有标签。即使人工在 PR 页面补标签，也不会触发重跑。
- **修复**：`ci.yml` 的 `pull_request.types` 增加 `labeled` / `unlabeled`；标签一贴就触发新事件，守卫拿到标签。
- **规则**：任何"靠标签改变 CI 行为"的 workflow，都必须订阅 `labeled`/`unlabeled` 事件，并在文档里写清"贴标签会重跑"。

## 2026-12-10 · 案例 3：把"部分复核"当成"数据集复核"

- **现象**：`compliance` 两条规则 2026-11-27 已复核，数据集日期仍是 2026-10-28，看起来像 bug；但按 SOP 语义这是正确的保守口径。
- **根因**：SOP §3.2 说"条目更新要同步数据集日期"，§4 又说"只更新实际核对过的数据集"，两处矛盾；评测也没有断言兜底。
- **修复**：明确「`DATASET_LAST_VERIFIED` = 全量复核日期；部分复核只更新条目级 `lastVerified`」；新增 `compliance.dataset-date-consistency` 不变量 + `facts.json` 的 `verifiedAt` 下界契约测试。
- **规则**：先定义日期语义，再改数据；"看起来不一致"先查 SOP 与既有记录，不要直接 bump 日期制造虚假新鲜度。

## 2026-12-10 · 案例 4：评测文件是"尺子"，改尺子必须走人工通道

- **现象**：`allow-eval-change` 早期只是"绕过 diff 守卫"，但 `content-eval` 随后仍无条件 `git checkout origin/main -- eval/`，带标签也改不动判分用的断言；1/1 那种"数据+断言必须同 PR 改"的场景走 PR 必红。
- **修复**：带标签时跳过"从 main 恢复 eval"；新增回归断言/快照/facts 元数据预放行；`eval-score` 基线防止静默删断言。
- **规则**：评测隔离要同时满足两件事——**不带标签用 main 的尺子**、**带标签（人工批准）能用新尺子**；只做前者会让合法修复永远过不了门禁。

---

## 开工检查清单（政策类 / 评测类修复）

- [ ] 官方来源是**发布渠道**还是具体页面？新公告会不会出现在没被监测的页面上？
- [ ] 政策事实是否已由人打开官方原文确认？未确认只能写"待官方确认"，不写成确定事实。
- [ ] 数据变更是否同时覆盖：`src/data/*.ts` + `content-zh.ts` + `pulse.ts` + `verified.ts` + `eval/facts.json`？
- [ ] 是否新增/更新了回归断言（`eval/regressions/`，新增无需标签）？
- [ ] 改既有断言/测试/CI 时，PR 是否已由维护者加 `allow-eval-change`，且 CI 因 `labeled` 事件重跑过？
- [ ] `npm run typecheck && npm test && npm run build && npm run verify:pwa && npm run e2e:offline && npm run eval:rules && node scripts/eval-score.mjs` 是否全过？
- [ ] PWA 旧缓存场景：截止日/过期提示是否已在运行时按浏览器时钟判断，而不是只写在静态文案里？
- [ ] 是否更新了 `docs/规则复核与踩坑收录流程.md` 的复核记录与 Issue？
