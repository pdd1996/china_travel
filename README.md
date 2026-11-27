# china_travel

> **China Travel Copilot** — 一站式来华旅行决策与实操工具站（Pre-Flight & On-Ground Copilot）

面向来华外国自由行游客的静态工具站：行程体检与反 AI 幻觉校验、合规与禁带自检、数字基建（支付/通讯）救生包、跨城枢纽换乘 SOP、国际医院与离境退税向导。

## 项目状态

- [x] 需求与架构文档（[docs/](docs/)）
- [x] **Batch 1**：TripContext、Layout（移动端底部导航 + 全局急救抽屉）、SeverityBadge / BilingualCard / RuleCard
- [x] **Batch 2**：4 个确定性规则引擎 + `src/data/` 完整数据集拆分 + 23 条 vitest 单测
- [x] **Batch 3**：四个 P0 页面（`/rules`、`/survival`、`/itinerary`、`/transit`）+ 跨页上下文联动
- [x] **Batch 4**：`/` 驾驶舱与 `/emergency`（P1 医疗 / 退税 / 住宿）
- [ ] P2 文化语言轻工具与长尾 FAQ（PRD §5.3 P2，可选增量）
- [ ] 离线 PWA（Phase 3）

## 技术栈

Vite 6 · React 19 · TypeScript（strict）· Tailwind CSS 4 · react-router-dom 7 · lucide-react · i18next + react-i18next  
测试：vitest · jsdom · Testing Library（40 cases）  
界面语言：默认英文，支持 EN / 中文切换（localStorage 持久化，`<html lang>` 自动同步）

## 本地开发

```bash
npm install
npm run dev        # 开发服务器（默认 http://localhost:5173）
npm run typecheck  # tsc --noEmit
npm test           # vitest（引擎单测 + 页面交互测试 + i18n 测试，40 cases）
npm run build      # 生产构建到 dist/
```

## 部署

推送到 `main` 会自动触发 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：`typecheck` → `test` → `build` → 部署到 GitHub Pages。
PR 则跑 [.github/workflows/ci.yml](.github/workflows/ci.yml)（只做校验，不部署）。

**首次启用**：仓库 `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**。

- 线上地址：`https://<user>.github.io/<repo>/`（本项目为 `https://pdd1996.github.io/china_travel/`）
- `vite.config.ts` 会从 `GITHUB_REPOSITORY` 自动推断 `base`：项目页用 `/<repo>/`，用户/组织页用 `/`，本地开发始终为 `/`
- `BrowserRouter` 的 `basename` 与 `import.meta.env.BASE_URL` 对齐，深链可正常路由
- 构建会把 `index.html` 复制为 `404.html`，保证刷新 `/<repo>/rules` 这类深链时仍能加载 SPA

## 目录

| 路径 | 说明 |
| --- | --- |
| `docs/` | 产品需求文档、技术架构与框架设计、需求初稿、Reddit 语料（只读参考，禁止 `src` import） |
| `src/` | 应用代码：`types/` 类型契约、`lib/` 规则引擎与单测、`data/` 拆分后的知识库、`context/`、`components/`；`pages/` 待实现 |

## 数据来源与版权

`docs/chinatravel_原帖原文/` 下的 103 篇原帖与评论树抓取自 Reddit [r/chinatravel](https://www.reddit.com/r/chinatravel/)（抓取时间 2026-10-27 ~ 2026-10-28），仅用于需求分析与产品规则核验，引用时请保留原始链接与作者信息；请勿用于商业再分发。

## 免责声明

本项目内容仅供旅行规划参考，具体以中国国家移民管理局（NIA）、航空公司及景区最新公告为准。紧急电话：110（报警）/ 120（急救）。

<sub>基线提交见 `git log`；分支 `main`。</sub>
