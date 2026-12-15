# chinaTravel 规则修复 Agent 自主迭代闭环 · 落地方案

> 状态：v0.1 草案（待评审） · 2026-12-02
> 对标材料：`11-28 harnessAgent自主迭代Bug修复实践`（精华笔记见桌面）
> 本文定位：把分享里的方法论翻译成 chinaTravel 可施工的机制，不是复述原文
> 适用范围：本仓库（零后端静态 PWA，React + Vite + TS，GitHub Pages 部署）

---

## 0. 摘要（先读这段）

**结论**：项目已有"自动化反馈"的骨架——CI 五道门禁、月度规则复核 workflow、Issue 反馈入口、复核 SOP、9 个数据集 + 中英 overlay。缺的是三样：
1. 可自动判定的**内容事实评测**（现在只验结构，不验事实）；
2. 防 Agent"改测试自证"的**评测隔离**；
3. 把它串起来的**多角色 Agent 工单闭环**。

**建议顺序**：
1. **P0（1~2 人日）**：规则事实断言集 + eval 门禁 + 防作弊守卫。没有这个，让 Agent 自动修内容等于让它自己批改自己的作业；
2. **P1（2~3 人日）**：选 `visa` 数据集跑通"issue → 方案 → 审查 → 实施 → 验证 → PR"；
3. **P2**：外循环定时/事件触发；**P3**：扩覆盖 + 反思沉淀。

**三条硬纪律（贯穿全案）**：
- **评测只读**：Agent 不许改 eval / 测试 / 门禁来"通过"；
- **best-so-far**：每轮迭代从 `origin/main` 切分支，禁止在失败分支上叠加；
- **事实有据**：事实类改动必须带官方来源，未确认公告只能写 `communityReported: true`。

---

## 1. 现状盘点

### 1.1 已有底座（可直接复用，不用重造）

| 能力 | 位置 | 作用 |
| --- | --- | --- |
| PR 质量门禁 | `.github/workflows/ci.yml` | `typecheck` / `test` / `build` / `verify:pwa` / `e2e:offline` 五连 |
| 部署门禁 | `.github/workflows/deploy.yml` | push main 再跑一遍验证并部署 Pages |
| 规则时效外循环（雏形） | `rule-review.yml` + `scripts/rule-review-reminder.mjs` | 每月 1 日 03:00 UTC；90 天 aging / 180 天 stale；`WATCH_ITEMS` 政策窗口（2028-12-31 免签延期窗口等）提前 30 天提醒；自动建/更新 `[Rule review]` Issue |
| 用户反馈入口 | `.github/ISSUE_TEMPLATE/rule-report.yml` | 必填范围/类别/问题/官方来源；声明不发布未核实报告 |
| 复核 SOP | `docs/规则复核与踩坑收录流程.md` | 48h 响应、确认/待官方确认/驳回三分支、发布步骤、按数据集复核周期 |
| 数据单一事实源 | `src/data/verified.ts` | 9 个数据集复核日期；最旧/最新/已刷新口径 |
| 更新可见性 | `src/data/pulse.ts` | 每条更新带 `date / lastVerified / officialSourceUrl / redditRef / communityReported` |
| 中英一致性 | `src/data/content-zh.test.ts` 等 | 中文 overlay 与英文源的结构对齐测试 |
| 规则数据 | `src/data/*.ts` | 9 个数据集 + FAQ + pulse + 中文 overlay |

### 1.2 缺口（对着演讲逐条比）

| 演讲里的机制 | 项目现状 | 缺口 → 本文动作 |
| --- | --- | --- |
| 自动评测反馈（Agent 的"分数"） | 只验结构（parity / 日期合法），不验事实与来源 | §4 规则事实断言集 |
| 训练集/验证集隔离 | 无 | §5 holdout + diff 守卫 |
| 每轮从最佳版本出发 | 无约束 | §5.3 main 基线纪律 |
| 单 Agent 完成一次迭代 | 无 | §6 单 issue 闭环 |
| 双循环 + 多角色 | 只有提醒 workflow | §3 / §6 外循环分诊 + 内循环 6 角色 |
| 超时自主推进 | 无 | §6.4 无人值守窗口 |
| 异常流转 | 无 | §6.6 标签改派 |
| 反思沉淀 | 有 SOP，但没有把失败变成资产 | §8 P3 回归用例 + playbook |

---

## 2. 目标 / 非目标 / 能力边界

### 2.1 目标

1. 让"规则过期 / 错误"从**人发现**变成**定时或事件触发自动发现**；
2. 让一条低风险修复从"人从头做"变成"Agent 提案 + 机器验证 + 人 5 分钟终审"；
3. 让每次修复都留下**回归断言**，同类错误不再复发。

### 2.2 非目标

- 不做用户生成内容（UGC）实时接口，保持零后端静态站；
- 不让 Agent 直接上线：**PR + 人工 merge 是硬边界**；
- 不以 LLM 生成"事实"替代官方来源；
- 第一阶段不追求"全自动"，先让闭环跑通再提覆盖率；
- 不做与修复无关的架构 / UI 重构。

### 2.3 能力边界（Agent 不做什么）

- 不判定政策延期 / 取消本身，只能提示"窗口临近，待官方公告"；
- 不修改评测文件、门禁脚本、CI 配置（人工批准除外）；
- 不处理 PII，不接触用户隐私数据，不做代扫码 / 代注册；
- 不在没有官方来源的情况下下结论。

---

## 3. 总体架构：双循环映射到 GitHub 工单

### 3.1 架构图

```mermaid
flowchart LR
  subgraph 外循环[外循环：发现与调度]
    A[定时任务 / 事件] --> B[拉取待办<br/>Issue + 政策窗口 + 新帖]
    B --> C[分诊 Agent<br/>去重 / 分类 / 定数据集 / 判边界]
    C --> D{能修?}
    D -- 否 --> H[needs-human / 专项队列]
    D -- 是 --> E[建工单<br/>GitHub Issue]
  end
  subgraph 内循环[内循环：修复小队]
    E --> F[方案设计者]
    F --> G[审查者]
    G --> I[实施者]
    I --> J[验证者<br/>门禁 + eval + 回放]
  end
  J -- 通过 --> K[PR + 人终审 merge]
  J -- 不通过 --> F
  K --> M[main 部署 → PWA 更新]
  H --> N[人决策后回流]
```

### 3.2 工单 = GitHub Issue

- 统一承载：问题、来源、方案、审查意见、变更清单、验证结果、PR 链接，全部评论在同一个 Issue 里（对应演讲"所有信息聚在一个工单"）；
- 标签即状态机（见 §6.1）；
- 需要多步时用 Issue 内的 checklist / 子评论推进，不另开散单。

### 3.3 与阿福实践的差异（哪些不能照搬）

| 阿福 | chinaTravel | 处理 |
| --- | --- | --- |
| 线上 400+ badcase 流 | 无线上流量；来源是 Issue / Reddit / 官方公告 | 外循环输入改为"待办 + 事件"，量小、按需 |
| Multi-Agent 平台 | 无平台；DSH 有 subagent | 用 DSH 会话 + subagent 承担角色；Issue 当工单 |
| 真实模型评测集 | 没有模型；内容正确性靠断言 | "分数" = 断言通过率 + 回归通过 |
| 2 小时人工确认 | 单人维护 | 改为无人值守窗口 + `needs-human` 标签 |
| 统一基线评测 | 已有五道门禁 | 复用，新增内容 eval |
| 数据小队 | 无 | 对应 `needs-human-data` / `needs-official-confirmation` 队列 |

---

## 4. 核心机制一：自动评测（规则事实断言集）

### 4.1 为什么先做

演讲的第一条落地建议就是"先做自动化评测"：Agent 要连续跑几小时，必须能自己拿到对/错的反馈。现有 vitest 只证明"结构对齐"，回答不了"240 小时名单是 57 国吗""退税起退点是不是 200 元"。**没有事实断言，Agent 修完也只能等人看。**

### 4.2 三层评测

| 层 | 内容 | 例子 | 现状 |
| --- | --- | --- | --- |
| **L1 结构一致性** | 已有测试 + 少量扩展 | 中文 overlay 与英文源一一对应；pulse 与 verified 日期联动；9 数据集齐全 | ✅ 已有，补 2~3 条 |
| **L2 事实断言** | 对关键事实做机器可判定断言 | GB 单方面免签 30 天；TWOV 240h / 57 国 / 65 口岸；退税起退点 200 元、退税率 11%、90 天窗口；北京无人机禁带；充电宝 100/160Wh + 3C | ❌ 新增 |
| **L3 回归断言** | 每个已关闭 issue 沉淀一条 | "三级专科≠三甲"类错误不得复发；未官宣延期时不得写成确定 | ❌ 新增 |

### 4.3 目录与数据格式

eval 用 vitest 写（复用现有工具链，TS 直接 import 数据）：

```
eval/
  visible/          # 明细对 Agent 可见（训练反馈）
    visa.test.ts
    compliance.test.ts
    tax-refund.test.ts
  regressions/      # 每条历史修复一条
    rule-report-1.test.ts
  holdout/          # 验证集：只报分数（见 §5）
    ...
  facts.json        # 断言元数据：来源 / 日期 / 严重级（审计与报告用）
```

单条断言示例：

```ts
// eval/visible/visa.test.ts
import { VISA_ENTRY_RULES } from "../../src/data/visa";

const rule = (c: string) => VISA_ENTRY_RULES.find((r) => r.passportCountry === c)!;

// fact: GB 30 天单方面免签；来源 MFA 2025-11-03 通知；核验 2026-11-29
it("GB 单方面免签 30 天", () => {
  expect(rule("GB").visaFreeEntryDays).toBe(30);
  expect(rule("GB").lastVerified).toBe("2026-11-29");
});
```

> 推荐：测试代码 + `facts.json` 元数据用 id 对齐，便于生成"通过率 / 来源审计"报告（示例见附录 B）。

### 4.4 运行与 CI

```json
{
  "eval:rules": "vitest run eval/visible eval/regressions",
  "eval:holdout": "vitest run eval/holdout --reporter=json"
}
```

- **本地 / Agent**：`npm run eval:rules`，失败输出"断言 id + 期望 + 实际 + 来源"，供方案设计者使用；
- **CI**：PR 增加 job `content-eval`，跑 visible + regressions；holdout 只在 main / 定时任务跑，只回传通过数（见 §5.2）；
- 与现有命令并列进 DoD，不改变已有五道门禁。

### 4.5 断言维护纪律

- 每条断言登记：`id / statement / officialSourceUrl / verifiedAt / severity`；
- **新增断言不需要审批；修改或删除断言必须人工批准**（由 §5 的 diff 守卫兜底）；
- 断言失败 = 阻断合并；
- 断言"过期"（来源已变）走"复核 → 改期望值 + 更新 verifiedAt"，**不允许静默删除**；
- 只断言"能机器判定"的事实；需要判断力的内容走人工复核 + 回归用例。

---

## 5. 核心机制二：防作弊与防过拟合

### 5.1 威胁模型

| Agent 可能的"作弊" | 防御 |
| --- | --- |
| 改 eval / 测试让自己通过 | §5.2 只读基线 + diff 守卫 |
| 只改被断言的字段，同源其他文案不动 | 断言覆盖 + 审查者检查同源一致性 + 回归用例 |
| 伪造官方来源链接 | 来源白名单 + 链接检查 + 审查者复核 |
| 在失败分支上继续叠改 | §5.3 best-so-far 纪律 |
| 删测试 / 跳过测试 | CI 失败 + 测试数量下限断言 |

### 5.2 工程隔离（三档，按成本递增；建议先做前两档）

1. **L0 diff 守卫（必做）**：新增 `scripts/check-diff-scope.mjs`，解析 `git diff --name-only origin/main...HEAD`。若改动包含 `eval/**`、`.github/**`、`scripts/**`、`**/*.test.ts`，PR 必须带 `allow-eval-change` 标签（维护者才能加），否则 CI 直接失败。
2. **L1 只读基线（必做）**：CI 的 `content-eval` job 先 `git checkout origin/main -- eval/` 再跑测试——**用 main 的评测集测 PR 的代码**，Agent 在分支里改 eval 不生效。
3. **L2 私有 holdout（公开仓库可选）**：把 `eval/holdout/` 放到私有仓库 / 私有 submodule，CI 用 secret 拉取；或加密文件 + secret 解密。

> 说明：公开仓库里 holdout 无法真正保密。L0+L1 防"误改 / 顺手改"，L2 才防"偷看"。个人维护阶段 L0+L1 足够，等开放外部 Agent 提交再升级。

### 5.3 best-so-far 迭代纪律（对应"每轮从最佳版本出发"）

- 每个修复分支必须从 `origin/main` 切出；**禁止从上一轮失败 / 未合并分支继续**；
- 合并条件：全部门禁 + eval 全过 + 断言通过数不低于基线（用 `eval-score.json` 快照对比）；
- 失败分支直接关闭并记录原因，不在其上叠加；同一 issue 最多 **3 轮**，超过转人工；
- **一次 PR 只做一件事**（对应"单次只做一件事"），避免一个 PR 混多个改动。

### 5.4 防幻觉（本项目特有）

- **官方来源白名单**：`*.gov.cn`、NIA、MFA、CAAC、税务总局、口岸 / 景区官网等；其它来源只作为线索；
- 未出官方公告的社区报告 → 只能进 `/pulse` 且 `communityReported: true`，正文不得写成确定事实；
- 政策边界变化（免签到期 / 延期）**只能人确认**，Agent 最多提示；
- **外链检查（可选）**：对 `officialSourceUrl` 做可达性检查，死链进待核队列。

---

## 6. 核心机制三：多角色工单流程

### 6.1 标签状态机

```
rule-report → triaged → agent:design → agent:review → agent:implement → agent:verify → ready-to-merge → merged
                                        ↓ 驳回                ↓ 超限
                                  needs-human / needs-official-confirmation
```

建议标签：`rule-report`、`triaged`、`agent:design`、`agent:review`、`agent:implement`、`agent:verify`、`ready-to-merge`、`needs-human`、`needs-official-confirmation`、`needs-human-data`、`allow-eval-change`。

### 6.2 角色职责（对应演讲 6 角色）

| 角色 | 在本项目的动作 | 输出 |
| --- | --- | --- |
| **外循环分诊** | 读 Issue / 提醒，去重，判断类别与数据集，判断是否在能力边界内，建 / 挂工单 | 标签 + 3 行摘要 |
| **队长（协调）** | 只推进流程：派任务、收结果、决定改派或升级 | 状态更新，**不写代码** |
| **方案设计者** | 查官方来源，对照 `src/data/*` 与 `pulse`，列变更清单（文件 / 字段 / 中英 / 日期） | 方案评论 + 来源链接 |
| **审查者** | 独立复核来源、边界（PRD §7.2）、是否最小改动、是否动 eval | 通过 / 驳回 + 逐条理由 |
| **实施者** | 只改允许的文件；跑门禁与 eval；开 PR | PR + diff 说明 |
| **验证者** | 跑全门禁 + eval（visible 明细 + holdout 分数）+ 回放回归；核对 diff 范围 | 验证报告 |
| **人（维护者）** | 决策优先级、确认政策、终审 merge | merge / 驳回 |

### 6.3 一条工单的完整时序（以"免签窗口到期"为例）

1. 定时任务（每月 1 日 + 政策窗口前 30 天）跑 `rule-review-reminder.mjs`，建 / 更新 `[Rule review]` Issue；
2. 分诊 Agent 复核 Issue：确认数据集、去重、判断"待官方确认"还是"可自动修"；
3. 若可自动修（如某条规则文案与官方公告不一致）→ 贴 `agent:design`；
4. 方案设计者查官方页面，产出变更清单（如 `visa.ts` 某护照条目 + 中英 overlay + `pulse` 一条 + `verified.ts` 日期）；
5. 审查者复核来源与边界，通过后贴 `agent:implement`；
6. 实施者从 `origin/main` 切分支，按清单修改，跑：

   ```bash
   npm run typecheck && npm test && npm run build && npm run verify:pwa && npm run e2e:offline && npm run eval:rules
   ```

   然后开 PR；
7. 验证者跑 `content-eval`（用 main 的 eval 测 PR）、核对 diff 范围、确认未改 eval，贴 `agent:verify` 通过报告；
8. 人 5 分钟终审 merge → push main 自动部署 → PWA 版本提示；
9. 关闭 Issue，沉淀一条回归断言到 `eval/regressions/`。

### 6.4 人机协同（本项目版"2 小时超时"）

- **无人值守窗口**：Agent 在授权范围内自主推进，不等人确认；涉及政策事实的，最多"挂起"，不"猜"；
- **需要人时**：打 `needs-human` / `needs-official-confirmation` 标签 + 在 Issue 留言，**不阻塞**其它工单；
- **轮次上限**：单 issue 最多 3 轮自动迭代，超限挂起转人工（对应"死循环"防御）；
- **通知**：先复用 GitHub 通知；如需即时提醒，后续可接 webhook（对应"钉钉通知器"）。

### 6.5 回测（本项目版"每条回放 3 次"）

- 每个已关闭 issue 生成一条回归断言（`eval/regressions/`），CI 每次回放；
- 对易漂移项（外链、政策窗口）连续跑 3 次取稳定结论，避免单次抖动误判；
- **回归失败 = 阻断合并**，比新功能优先修复。

### 6.6 异常流转（对应"队长退回外循环"）

| 情况 | 动作 |
| --- | --- |
| 改数据解不了（需要官方确认 / 政策变化） | 贴 `needs-official-confirmation`，退回外循环，等人确认后重开 |
| 涉及架构 / UI / 多数据集联动 | 贴 `needs-human`，转人工排期 |
| 连续 3 轮验证不过 | 关闭分支，记录"为什么失败"，转人工或拆分 issue |
| 来源互相矛盾 | 保留两种说法 + `communityReported: true`，标记待核，不强行下结论 |

### 6.7 Definition of Done（PR 检查单）

- [ ] 变更范围只涉及 `src/data/**`（必要时 `src/i18n/**`、`docs/**`）；
- [ ] 每条事实变更有 `officialSourceUrl` 与 `verifiedAt`；
- [ ] `DATASET_LAST_VERIFIED` 对应数据集日期已更新；
- [ ] `pulse.ts` 已发布对应条目（中英同步）；
- [ ] 五道门禁 + `eval:rules` 全过；
- [ ] `check-diff-scope` 通过（未改 eval / 测试 / 门禁，或有 `allow-eval-change` 标签）；
- [ ] 回归断言已新增 / 更新；
- [ ] PR 描述含：问题、来源、改动、验证结果、风险。

---

## 7. 指标

| 指标 | 定义 | 首季目标（建议） |
| --- | --- | --- |
| 规则修复周期 | issue 创建 → PR merge | < 48h（政策待确认类除外） |
| 自动处理占比 | Agent 独立走到 PR 的 issue / 总 issue | ≥ 30% |
| 一次通过率 | 首轮验证通过 / 总修复 | ≥ 70% |
| 返工率 | 被驳回或回滚 / 总修复 | < 10% |
| 断言通过率 | visible / holdout | 100% / ≥ 95% |
| 人审时长 | merge 前人工投入 | ≤ 20 分钟 / 单 |
| 错误发布 | 上线后发现的错误 | 0（目标） |
| 覆盖率 | 能自动处理的 issue 类型占比 | 从 visa / compliance 起步，逐季扩展 |

---

## 8. 分阶段路线

### P0 评测底座（1~2 人日）

- 新增 `eval/`（visible + regressions 骨架）、`eval/facts.json`、`scripts/check-diff-scope.mjs`；
- `package.json` 加 `eval:rules`；`ci.yml` 加 `content-eval` job（L1 只读基线）；
- 为 `visa` / `compliance` / `taxRefund` 写 20~30 条事实断言，main 全绿；
- **验收**：故意改错一条数据 → CI 红；改 eval 文件 → CI 红。

### P1 单数据集闭环试点（2~3 人日）

- 选 `visa`（事实清晰、来源明确、风险最高）；
- 写"分诊 / 方案 / 审查 / 实施 / 验证"5 个角色提示词（附录 A）；
- 拿 1~2 个真实 `[Rule review]` / `rule-report` issue 跑通：issue → PR → 人 merge；
- 沉淀第一条回归断言。

### P2 外循环（1~2 人日）

- 定时任务扩展：月度 reminder 已有；增加"政策窗口 30 天前"提醒（`WATCH_ITEMS` 已支持）+ 事件触发（新 issue 出现即入队）；
- 官方来源周检已接线（2026-12-09）：`.github/workflows/watch-sources.yml` 每周一巡检 5 个官方入口（正文 / 内容图 / 附件指纹；2026-12-10 补入 MFA 通知公告列表页与 2026-12-01 延期公告页），变化时自动开 `[Source change]` issue。**教训**：原 3 个入口不含 MFA 列表页，2026-12-01 的首发延期公告直到 12-10 人工复核才被发现——"具体通知页"不等于"公告发布渠道"；
- 分诊 Agent 接 Issue 列表（GitHub API 或 `gh` CLI），自动贴标签、建子任务；
- **验收**：模拟 3 类 issue（visa 可修 / 政策待确认 / 越界）走通分诊。

### P3 持续（按需）

- 扩展数据集（compliance → taxRefund → troubleshoot …），提高自动覆盖率；
- 失败案例 → `docs/agent-playbook.md`（对应"反思进化"）；
- 需要外部贡献者 / 自动 PR 时升级 L2 私有 holdout；
- 可选：多模态 / 图片类专项（对应"专项小队"）。

---

## 9. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| Agent 改测试自证 | 假修复上线 | L0 diff 守卫 + L1 main 只读 eval + 人工终审 |
| 幻觉 / 假来源 | 错误规则 | 来源白名单 + 审查者 + 人终审 + `communityReported` |
| 政策判断错误 | 误导游客 | 政策类一律人工确认，Agent 只提示 |
| 中英不一致 | 体验 / SEO | parity 测试 + DoD |
| 迭代过拟合 | 越改越乱 | best-so-far + 单 PR 单事 + 回归集 |
| 零后端限制 | 无法实时 | 保持构建期更新，PWA 版本提示 |
| Agent 轮次失控 | 成本 / 时间 | 3 轮上限 + 失败分支关闭 |

---

## 10. 待决策（开工前需定 3 件事）

1. **仓库是否保持公开**：公开 → holdout 用 L0+L1，暂不做 L2；想真隔离 → 建私有 `china-travel-eval` 仓库。
2. **Agent 运行环境**：DSH 会话 / 定时任务（推荐，本机可用）vs GitHub Actions + 模型密钥（需额外配置）。
3. **PR 合并策略**：是否接受"Agent 开 PR、人 merge"；是否允许 Agent 直接 push（不建议）。

> **决策记录（2026-12-10，维护者确认采用本文建议）**
> 1. 仓库保持 **PUBLIC**（现状），holdout 采用 L0+L1，暂不做 L2 私有仓库；
> 2. 运行环境：P1 用 **DSH 会话 + 人监督**；Actions 只跑确定性任务（哨兵 / 提醒 / 标签 / 门禁）；模型密钥暂不进 Actions；
> 3. 合并策略：**Agent 只开 PR、人 merge**，不直接 push main。注意此前全部提交都是直推 main、CI（仅在 PR 触发）从未真正拦截过合并——第一次 PR 才是门禁真正生效的时刻。

---

## 附录 A：角色提示词骨架（可直接改）

### 分诊 Agent

```
你是 chinaTravel 的工单分诊员。输入：新 issue / 月度提醒。
1) 判定类别（visa/compliance/...）与所属数据集；
2) 与已有 issue 去重；
3) 判断是否在能力边界：政策延期、模型类、需 PII → needs-human；
4) 可修的贴 agent:design，并写 3 行摘要（问题 / 范围 / 风险）。
只做分诊，不改代码。
```

### 方案设计者

```
目标：为 issue #N 产出最小变更方案。
1) 先找官方来源（白名单），确认事实与生效日期；
2) 对照 src/data 现状，列出文件 / 字段 / 中英 overlay / pulse / verified 变更清单；
3) 标注不确定项与风险；
4) 不改任何代码，输出方案评论 + 来源链接。
```

### 审查者

```
你独立审查方案，默认怀疑。
检查：来源是否官方且时效、是否越界（PRD §7.2）、是否改动 eval/测试/CI、
是否最小改动、中英是否同步。
输出：通过 / 驳回 + 逐条理由。
```

### 实施者

```
只按通过审查的方案改 src/data/**。禁止改 eval/、.github/、scripts/、测试。
从 origin/main 切分支；改完跑：
typecheck && test && build && verify:pwa && e2e:offline && eval:rules
开 PR，写明问题 / 来源 / 改动 / 验证结果。
```

### 验证者

```
对 PR 做最终验证：
1) 五道门禁 + eval 结果；
2) 核对 diff 只含允许文件；
3) 回放该 issue 的回归断言；
4) 检查 pulse 与 verified 联动。
输出通过 / 驳回报告；不要修改代码。
```

---

## 附录 B：断言元数据示例（`eval/facts.json`）

```json
[
  {
    "id": "visa.gb.visa-free-30d",
    "dataset": "visa",
    "statement": "GB 护照单方面免签 30 天（窗口至 2026-12-31）",
    "assertion": "equals",
    "target": "VISA_ENTRY_RULES[GB].visaFreeEntryDays",
    "expected": 30,
    "officialSourceUrl": "https://www.mfa.gov.cn/...",
    "verifiedAt": "2026-11-29",
    "severity": "high",
    "holdout": false
  }
]
```

> 先以测试代码为准，`facts.json` 作为报告 / 审计元数据；两者用 `id` 对齐。

---

## 附录 C：P0 新增文件与命令清单

```
eval/
  visible/{visa,compliance,tax-refund}.test.ts
  regressions/.gitkeep
  facts.json
scripts/check-diff-scope.mjs
package.json          + "eval:rules": "vitest run eval/visible eval/regressions"
.github/workflows/ci.yml  + content-eval job（checkout main 的 eval → 跑 eval）
docs/Agent自主迭代修复闭环-落地方案.md（本文）
```

> 备注：P0 的评测种子已按本文落地并提交（b28e697，2026-12-02）；2026-12-10 的机制补齐见附录 E。

---

## 附录 E：P0 机制补齐（2026-12-10）

| 文件 | 内容 |
| --- | --- |
| `.github/workflows/ci.yml` | `allow-eval-change` 不再只是绕过 diff 守卫：带标签时**跳过**“从 main 恢复 eval”，PR 用自己的新断言判分；不带标签仍用 main 的尺子。新增 `eval-score` 基线步骤与判分口径说明。 |
| `scripts/check-diff-scope.mjs` | 用 `git diff --name-status` 区分新增/修改：**新增** `eval/regressions/**.test.ts` 放行（关闭 issue 必须沉淀回归断言）；`eval/.snapshots/**` 与 `eval/facts.json` 作为基线/元数据放行并在输出中提示；其余 `eval/`、测试、CI、scripts 仍需人工标签。 |
| `scripts/eval-score.mjs` + `eval/eval-score.json` | best-so-far 基线：全部断言通过 + 每条 fact 都有 `[fact:<id>]` 标签 + 基线里的 fact id 不得静默删除。CI 的 `content-eval` 每个 PR 都跑。 |
| `eval/visible/facts.test.ts` + `eval/facts.json` | 断言注册表按 15 条 fact 对齐，新增“注册表完整性 / verifiedAt 不得早于数据集日期”契约测试；新增 `compliance.dataset-date-consistency` 不变量。 |
| GitHub 标签 | 建立状态机标签：`rule-report`、`triaged`、`agent:design`、`agent:review`、`agent:implement`、`agent:verify`、`ready-to-merge`、`needs-human`、`needs-official-confirmation`、`needs-human-data`、`allow-eval-change`，另加 `rule-review` / `source-change` 两个外循环入口标签；issue 表单与两个脚本已按新标签名接线。 |
| `docs/规则复核与踩坑收录流程.md` | 明确“数据集日期 = 全量复核日期；部分复核只更新条目日期”，消除附录 D 暴露的语义矛盾。 |

> 2026-12-10 的 CI 结构限制：`npm test`（vitest 默认 include）仍会跑 `eval/visible` 的断言；`eval:rules` 已收敛为 `visible + regressions`，将来若引入私有 holdout 不会从本地命令泄漏。

---

## 附录 D：P0 实施记录（2026-12-02）

| 文件 | 内容 |
| --- | --- |
| `eval/visible/facts.test.ts` | 12 条事实断言（退税 / 签证 / 合规 / pulse / 数据集日期） |
| `eval/facts.json` | 9 条断言元数据（来源 / 核验日 / 严重级 / 是否 holdout） |
| `eval/regressions/README.md` | 回归断言目录约定（每次修复沉淀一条） |
| `scripts/check-diff-scope.mjs` | 防"改尺子"守卫（`eval/`、测试、CI、脚本、构建配置受保护） |
| `package.json` | 新增 `eval:rules`、`check:diff` |
| `.github/workflows/ci.yml` | 新增 `content-eval` job（diff 守卫 + 从 main 恢复 eval + 事实断言） |
| `scripts/watch-sources.mjs` + `eval/sources.json` | 官方来源巡检原型（P2 哨兵，已可运行） |

已知问题（评测工作顺带暴露，待确认）：`src/data/compliance.ts` 中 `beijing-drone-ban`、`powerbank-3c` 两条的 `lastVerified` 为 `2026-11-27`，而 `DATASET_LAST_VERIFIED.compliance` 仍是 `2026-10-28`。按《规则复核与踩坑收录流程》SOP，条目更新后数据集日期应同步；确认后可修正数据并补一条一致性断言。

> **2026-12-10 处理结论**：这不是数据错误，而是“数据集日期”语义未写清——`DATASET_LAST_VERIFIED` 表示**全量复核**日期，部分条目复核只更新条目级 `lastVerified` 是预期行为。已按此口径修正 SOP §3/§4，并新增 `compliance.dataset-date-consistency` 不变量（条目级 `lastVerified` ≥ 数据集日期）；`compliance` 的 9 条全量复核定在 2027-01 季度批次，届时统一 bump 数据集日期。

> **2026-12-15 更新**：`compliance` 9 条已提前完成全量复核（数据集日期 → **2026-12-15**，北京无人机罚款按行为拆分，见 SOP §7.3）；下一批为其余 6 个 2026-10-28 数据集（2027-01-26 满 90 天）。

---

## 附录 F：运行时政策窗口保护（2026-12-10）

- **动机**：零后端静态站 + PWA 缓存，12-31 / 2028-12-31 这类政策截止日不能只写在文案里；发版一旦晚于截止日，旧客户端会继续显示“免签”。
- `src/data/policyWindows.ts`：把官方公告的截止时间变成可计算字段（`endsAt`，北京时间 24:00 = UTC 16:00），提供 `getPolicyWindowState` / `getActivePolicyWindowWarnings` / `getPassportPolicyWindowWarning`；窗口对象现在指向 **2028-12-31**（MFA 2026-12-01 延期后）。
- `PolicyWindowBanner` 渲染在首页与 `/rules`：窗口进入 30 天倒计时显示 amber 警告，过期后显示 rose“已结束，请核实”；中英双语并链接官方通知。
- `evaluateComplianceRules(input, i18n?, now?)` 对受影响护照追加“到期临近 / 已过期”的核实提示；`now` 可注入，测试用固定日期（2028-12-10 / 2029-01-05 / 2028-01-01）。
- 该机制不判断政策，只提示核实；若下一次官方公告再延期，只需更新 `policyWindows.ts` 的 `endsAt` 与 `sources.json` 快照。
- 2026-12-31 的原始应急链路（到期未延期 → 数据 flip + blocker pulse）因 2026-12-01 延期公告**不再需要**，但同一机制保留给 2028-12-31 及未来的政策窗口。

---

## 附录 G：P1/P2 落地记录（2026-12-11）

| 项 | 内容 |
| --- | --- |
| `eval/regressions/issue-001-visa-window-extension.test.ts` | **P1 第一条真实回归断言**：窗口延期后不得再出现 2026-12-31 旧口径；`/pulse` 必须带 MFA 官方通知；`WATCH_ITEMS` 与 `DATASET_LAST_VERIFIED.visa` 联动。 |
| `eval/sources.json` 5 → 8 + 快照刷新 | 新增税务总局离境退税政策库、北京人大无人机规定、民航局充电宝 3C 公告；`--init` 刷新全部快照。 |
| `.github/workflows/triage.yml` + `scripts/triage-issue.mjs` | 事件驱动**确定性**分诊：类型判定 / 数据集推断 / 官方链接抽取 / 同名 open issue 去重 / 入口标签 / 幂等评论。语义分诊仍需模型，属后续升级项。 |
| `docs/agent-playbook.md` | 失败案例沉淀：哨兵盲区、标签事件竞态、数据集日期语义、`allow-eval-change` 假开关；附开工检查清单。 |
| `scripts/triage-issue.test.mjs` | 分诊纯函数单测（7 条），`npm test` 回放。 |
| `eval/visible/facts.test.ts` + `eval/facts.json` 15 → 23 | **P3 扩覆盖**：itinerary（配速阈值 / 6 个节假日窗口）、emergency（9 家医院 / 11 张双语卡）、stay（11 个片区）、esim（5 个方案矩阵）、transit（4 换乘指南 + 4 景区 SOP）、troubleshoot（16 节点 / 5 主题树）共 8 条事实断言 + `eval-score` 基线扩展到 23 ids。 |

> P1 的"issue → PR → 人 merge"闭环在 2026-12-10 的 #2/#3/#4 已实际跑通（Agent 开 PR、维护者 merge）；本条回归断言是该工单的永久回放资产。

