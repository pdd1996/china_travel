# china_travel

> **China Travel Copilot** — 一站式来华旅行决策与实操工具站（Pre-Flight & On-Ground Copilot）

面向来华外国自由行游客的静态工具站：行程体检与反 AI 幻觉校验、合规与禁带自检、数字基建（支付/通讯）救生包、跨城枢纽换乘 SOP、国际医院与离境退税向导。

## 项目状态

- [x] 需求与架构文档（[docs/](docs/)）
- [x] **Batch 1**：TripContext、Layout（移动端底部导航 + 全局急救抽屉）、SeverityBadge / BilingualCard / RuleCard
- [x] **Batch 2**：4 个确定性规则引擎 + `src/data/` 完整数据集拆分 + 23 条 vitest 单测
- [x] **Batch 3**：四个 P0 页面（`/rules`、`/survival`、`/itinerary`、`/transit`）+ 跨页上下文联动
- [x] **Batch 4**：`/` 驾驶舱与 `/emergency`（P1 医疗 / 退税 / 住宿）
- [x] **Batch 5**：全站 i18n 双语化（EN / 简体中文，语言包随 PWA 预缓存）
- [x] **Batch 6**：离线 PWA（Web App Manifest + Workbox 预缓存 6 条路由与双语语言包 + 离线/更新提示）
- [ ] P2 文化语言轻工具与长尾 FAQ（PRD §5.3 P2，可选增量）

## 技术栈

Vite 6 · React 19 · TypeScript（strict）· Tailwind CSS 4 · react-router-dom 7 · lucide-react · i18next + react-i18next  
离线：vite-plugin-pwa 2（Workbox `generateSW`）· Web App Manifest · Service Worker  
测试：vitest · jsdom · Testing Library（47 cases）  
界面语言：默认英文，支持 EN / 中文切换（localStorage 持久化，`<html lang>` 自动同步）

## 本地开发

```bash
npm install
npm run dev        # 开发服务器（默认 http://localhost:5173，SW 关闭）
npm run typecheck  # tsc --noEmit
npm test           # vitest（引擎单测 + 页面交互测试 + i18n + PWA，47 cases）
npm run build      # 生产构建到 dist/（生成 sw.js 与 manifest.webmanifest）
npm run preview    # 预览生产构建；离线/安装行为需在此模式下验证
npm run verify:pwa # 校验 dist/：manifest、预缓存的 6 条路由与双语语言包、SW 注册
```

> Service Worker 只在生产构建生效（`npm run build && npm run preview`）；`npm run dev` 下自动跳过注册，避免缓存开发模块。

## 部署

推送到 `main` 会自动触发 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：`typecheck` → `test` → `build` → `verify:pwa` → 部署到 GitHub Pages。
PR 则跑 [.github/workflows/ci.yml](.github/workflows/ci.yml)（同样校验 + 构建，不部署）。

**首次启用**：仓库 `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**。

- 线上地址：`https://<user>.github.io/<repo>/`（本项目为 `https://pdd1996.github.io/china_travel/`）
- `vite.config.ts` 会从 `GITHUB_REPOSITORY` 自动推断 `base`：项目页用 `/<repo>/`，用户/组织页用 `/`，本地开发始终为 `/`
- `BrowserRouter` 的 `basename` 与 `import.meta.env.BASE_URL` 对齐，深链可正常路由
- 构建会把 `index.html` 复制为 `404.html`，保证刷新 `/<repo>/rules` 这类深链时仍能加载 SPA

## 离线 PWA（PRD Phase 3）

面向“在华弱网 / 无 VPN”的核心场景：首次联网打开后，把整站装进设备，断网也能查医院与双语求助卡。

- **Web App Manifest**：`standalone` 安装模式、indigo 主题色、192/512 图标与 maskable 图标（`public/`），`start_url`/`scope` 随部署 base 自动切换（根路径或 `/<repo>/`）。
- **预缓存范围**（`vite.config.ts` 中 `VitePWA.workbox`）：应用外壳 `index.html`、全部 JS/CSS、字体/图标、`manifest.webmanifest`，以及 **EN / zh-CN 两个语言包 chunk**（由 `manualChunks` 单独拆出，见 `src/pwa/offline.ts` 的契约）。
- **6 条路由离线可用**：`/`、`/rules`、`/survival`、`/itinerary`、`/transit`、`/emergency`。Workbox `navigateFallback` 指向预缓存的 `index.html`，并用 `navigateFallbackAllowlist` 把回退限定在这 6 条路径（含 base 与 query string）。
- **离线 / 更新提示**（`src/components/OfflineBanner.tsx`）：
  - 断网 → 黄色横幅提示“已缓存页面仍可用”，并列出 6 个页面与两种语言；
  - 首次缓存完成 → 绿色“已可离线使用”提示（8s 自动消失，可手动关闭）；
  - 部署新版本 → 蓝色“有新版本”横幅，点击刷新切换到新 Service Worker（`registerType: "prompt"`，不打断阅读）。
- **构建期校验**：`npm run verify:pwa` 在 CI 中校验 manifest 字段、预缓存条目（含两个语言包）、6 条路由回退与 SW 注册地址；任何一项缺失都会让构建/部署失败。

**已知边界**：首次访问必须联网；离线时外部链接（官方来源、地图等）仍需网络；iOS 需“添加到主屏幕”后才获得完整独立窗口体验。

## 目录

| 路径 | 说明 |
| --- | --- |
| `docs/` | 产品需求文档、技术架构与框架设计、需求初稿、Reddit 语料（只读参考，禁止 `src` import） |
| `src/` | 应用代码：`types/` 类型契约、`lib/` 规则引擎与单测、`data/` 知识库、`context/`、`components/`、`pages/`、`i18n/` + `locales/`、`pwa/`（离线契约、SW 注册与状态） |
| `public/` | PWA 图标（192/512/maskable）与 iOS `apple-touch-icon` |
| `scripts/` | 构建期校验脚本（`verify-pwa.mjs`，CI 与本地通用） |

## 数据来源与版权

`docs/chinatravel_原帖原文/` 下的 103 篇原帖与评论树抓取自 Reddit [r/chinatravel](https://www.reddit.com/r/chinatravel/)（抓取时间 2026-10-27 ~ 2026-10-28），仅用于需求分析与产品规则核验，引用时请保留原始链接与作者信息；请勿用于商业再分发。

## 免责声明

本项目内容仅供旅行规划参考，具体以中国国家移民管理局（NIA）、航空公司及景区最新公告为准。紧急电话：110（报警）/ 120（急救）。

<sub>基线提交见 `git log`；分支 `main`。</sub>
