# china_travel

> **China Travel Copilot** — 一站式来华旅行决策与实操工具站（Pre-Flight & On-Ground Copilot） · **v1.15.0**

面向来华外国自由行游客的静态工具站：行程体检与反 AI 幻觉校验、合规与禁带自检、数字基建（支付/通讯）救生包、跨城枢纽换乘 SOP、国际医院与离境退税向导。

**English overview** — A zero-backend, offline-ready travel toolkit for foreigners visiting China. Deterministic pre-flight checks (visa/transit, packing red lines, payments & eSIM), on-ground playbooks (transit SOPs, international hospitals, tax refunds) and 11 one-tap bilingual Chinese cards. EN / 简体中文 UI, installable PWA with an offline E2E gate, dated rules with a freshness warning and a curated “recent pitfalls” feed. Live at <https://pdd1996.github.io/china_travel/>.

## 项目状态

- [x] 需求与架构文档（[docs/](docs/)）
- [x] **Batch 1**：TripContext、Layout（移动端底部导航 + 全局急救抽屉）、SeverityBadge / BilingualCard / RuleCard
- [x] **Batch 2**：4 个确定性规则引擎 + `src/data/` 完整数据集拆分 + 23 条 vitest 单测
- [x] **Batch 3**：四个 P0 页面（`/rules`、`/survival`、`/itinerary`、`/transit`）+ 跨页上下文联动
- [x] **Batch 4**：`/` 驾驶舱与 `/emergency`（P1 医疗 / 退税 / 住宿）
- [x] **Batch 5**：i18n 基座与界面 chrome（EN / 简体中文切换、`<html lang>` 同步、语言包 key parity 测试）
- [x] **Batch 6**：离线 PWA（Web App Manifest + Workbox 预缓存 6 条路由与双语语言包 + 离线/更新提示）
- [x] **Batch 7**：Phase 3「最近踩坑」情报页 `/pulse` + 规则时效自动提示（90/180 天阈值）+ GitHub Issue 投稿与复核流程
- [x] **Batch 8**：PWA 安装引导（Chromium `beforeinstallprompt` / iOS 手动提示）+ 质量门禁（离线 E2E 入库并接入 CI、Lighthouse 审计与 a11y/CLS/SEO 修复）
- [x] **Batch 9**：P2 长尾内容——`/faq` 文化轻工具与长尾 FAQ（购物/电子、语言、小众目的地、夜生活、实用问答）+ 2 张双语卡 + 离线契约 7→8 路由
- [x] **Batch 25 / v1.15.0**：规则复核批次——`compliance` 9 条全量复核（北京无人机罚款按行为拆分、规则与数据集日期统一 2026-12-15）+ `itinerary` 按国务院办公厅 2026/2027 放假安排更新 6 个窗口（2027 春节 2/5–13、五一 5/1–5、国庆 10/1–7；2026 春节修正为 2/15–23，`isApproximate` 全部转正，数据集日期 2026-12-16）+ `/pulse` 新增 `itinerary` 分类与两条复核条目；另入库 `AGENTS.md` 双层门禁规范与 `npm run verify:all`
- [x] **Batch 24 / v1.14.0**：SSG 静态预渲染——`scripts/prerender.mjs` 把 7 条深链输出为 `dist/<route>/index.html`（真实 200 + 渲染后 `#root` + 每路由 title/description/self-canonical/`og:url`；`/faq` 的 `FAQPage` JSON-LD 静态化），Layout 按路由/语言更新标题与描述，sitemap 深链改为尾斜杠 canonical；CI/deploy 在 `verify:pwa` 与离线 E2E 之间执行 prerender。另含 P3 扩覆盖（facts 15→23）与周检 #7–#9 复核后的基线刷新
- [x] **Batch 23 / v1.13.0**：规则修复 Agent 闭环 P0 补齐（`allow-eval-change` 真生效、diff 守卫放行回归断言/快照、`facts.json` 15 条注册表 + `eval-score` 基线）+ 免签延期复核（MFA 2026-12-01，49 国延至 **2028-12-31**，Issue #1 关闭）+ 运行时政策窗口保护（双语横幅/引擎提示）+ P1 首条回归断言 + P2 官方源 3→8 与确定性事件分诊 + `docs/agent-playbook.md`
- [x] **Batch 22 / v1.12.0**：性能与可访问性——路由级代码分割（入口 JS 228.7→149.0 KB raw，7 个页面懒加载，SW 预缓存 23 个 chunk，离线契约不变）+ `/rules` 对比度与触控目标修复（8 条路由无障碍 100）
- [x] **Batch 21 / v1.11.0**：规则复核第二轮——2026-12-31 单方面免签窗口（50 国名单中 48 国到期）经 MFA/NIA 官方核验仍未延期，`visa` 数据集复核日期刷新 + `/pulse` 条目更新（48/50 拆分、官方核验时点、TWOV 兜底），`WATCH_ITEMS` 与复核 SOP 细化
- [x] **Batch 20 / v1.10.0**：i18n Phase 3f——引擎动态解释文本（签证资格说明 / 行程诊断理由 / 退税步骤与阻断项）接入 i18n 模板（`engines.*` 26 条）+ 引擎引用的数据文案中文覆盖（签证备注 27 / 节假日 6 / 过度旅游 7 / 离境口岸 3 + 深圳口岸说明），默认英文输出逐字节不变；中文模式全站内容级完整
- [x] **Batch 19 / v1.9.0**：i18n Phase 3e——医院 9 条（中文院名/费用/随身提示）与双语卡 11 条（标题/说明）中文覆盖；出示给本地人的中文大字保持 canonical
- [x] **Batch 18 / v1.8.0**：i18n Phase 3d——行程模板 6 条（标题/途经亮点/玩法提示）与住宿片区 10 条（氛围/适合人群/地形/外宾登记）中文覆盖
- [x] **Batch 17 / v1.7.0**：i18n Phase 3c——换乘指南 4 条 + 景区交通 SOP 4 条（含交通方式/成本/优缺点/贴士）中文覆盖，接入 `/transit`
- [x] **Batch 16 / v1.6.0**：i18n Phase 3b——故障排查树 16 个节点、eSIM 矩阵 5 个方案、护照速查 10 条内容中文覆盖（选项/步骤长度由测试守护）
- [x] **Batch 15 / v1.5.0**：i18n Phase 3a——规则卡 / Pulse / FAQ 共 32 条内容记录按 id 叠加中文（英文数据保持 canonical + 缺省回退），新增覆盖度与中文渲染测试
- [x] **Batch 14 / v1.4.0**：工程收尾——GitHub Actions 升到 checkout@v7 / setup-node@v7 / upload-pages-artifact@v5 / deploy-pages@v5（消除 Node 20 弃用提示）+ 每月规则复检提醒工作流（自动 Issue + 2026-12-31 免签到期监控）
- [x] **Batch 13 / v1.3.0**：i18n 内容层 Phase 2——7 个页面的 UI chrome、分类标签与共享标签（城市/月份/人群/装备/交通）全量 EN/中文切换 + 7 条中文页面冒烟测试
- [x] **Batch 12 / v1.2.0**：i18n 内容层 Phase 1——驾驶舱（Hero/快照/上下文/工具卡/急救横幅）与共享规则卡、严重度、时效提示全量 EN/中文切换
- [x] **Batch 11 / v1.1.0**：规则复核首轮——按数据集复核日期重构、visa/compliance/taxRefund 官方来源核验、4 条 pulse 更新与新护照条目
- [x] **Batch 10 / v1.0.0**：分享与发布包（1200×630 OG 分享卡、canonical、WebSite/WebApplication + FAQPage JSON-LD、GSC 指引、CHANGELOG、英文简介）
- [x] PRD 全部阶段完成（P0/P1、Phase 2、Phase 3、P2 可选增量）

## 技术栈

Vite 6 · React 19 · TypeScript（strict）· Tailwind CSS 4 · react-router-dom 7 · lucide-react · i18next + react-i18next · React.lazy 路由级代码分割  
离线：vite-plugin-pwa 2（Workbox `generateSW`）· Web App Manifest · Service Worker · 安装引导 + 离线 E2E  
发布：OG/Twitter 分享卡 · canonical · JSON-LD（WebSite / WebApplication / FAQPage）· robots.txt + sitemap.xml  
测试：vitest · jsdom · Testing Library（165 cases / 18 files，含规则事实评测）+ puppeteer-core SSG 与离线 E2E（50 + 32 checks）  
界面语言：默认英文，支持 EN / 中文切换（localStorage 持久化，`<html lang>` 自动同步）；**全站 UI chrome、分类/城市/月份等标签已双语化**（Phase 1+2），**规则卡 / Pulse / FAQ / 故障树 / eSIM / 护照速查 / 换乘指南 / 景区 SOP / 行程模板 / 住宿片区 / 医院 / 双语卡共 107 条内容记录已有中文覆盖**（Phase 3a–3e），**引擎动态解释文本（签证资格说明 / 行程诊断理由 / 退税步骤）也已双语化**（Phase 3f）——中文模式全站内容级完整，默认英文输出与 v1.9.0 逐字节一致

## 本地开发

```bash
npm install
npm run dev          # 开发服务器（默认 http://localhost:5173，SW 关闭）
npm run typecheck    # tsc --noEmit
npm test             # vitest（19 文件 168 用例：引擎/时效/页面/i18n/PWA/eval/分诊/哨兵失败告警）
npm run build        # 生产构建到 dist/（生成 sw.js 与 manifest.webmanifest）
npm run preview      # 预览生产构建；离线/安装/SSG 行为需在此模式下验证
npm run verify:pwa   # 校验 dist/：manifest、预缓存的 8 条路由与双语语言包、SW 注册
npm run prerender    # headless Chrome 预渲染 7 条深链到 dist/<route>/index.html（50 checks）
npm run e2e:offline  # headless Chrome 离线 E2E：SW 接管 + 8 条路由断网渲染（32 checks）
npm run eval:rules   # 规则事实与回归断言（eval/visible + eval/regressions）
npm run eval:score   # 规则事实注册表与基线检查（eval/eval-score.json）
npm run verify:all   # 提交前全量门禁（串联以上全部检查）
```

> 协作与测试规范见 [AGENTS.md](AGENTS.md)：开发期按改动和影响面跑局部测试，提交 / 开 PR 前必须跑通 `npm run verify:all`。  
> Service Worker 只在生产构建生效（`npm run build && npm run preview`）；`npm run dev` 下自动跳过注册，避免缓存开发模块。

## 部署

推送到 `main` 会自动触发 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：`typecheck` → `test` → `build` → `verify:pwa` → `prerender` → `e2e:offline` → 部署到 GitHub Pages。
PR 则跑 [.github/workflows/ci.yml](.github/workflows/ci.yml)：校验 + 构建 + `verify:pwa` + `prerender` + **离线 E2E**（不部署）。

**首次启用**：仓库 `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**（本项目已启用，`build_type=workflow`）。

- 线上地址：`https://<user>.github.io/<repo>/`（本项目为 `https://pdd1996.github.io/china_travel/`）
- `vite.config.ts` 会从 `GITHUB_REPOSITORY` 自动推断 `base`：项目页用 `/<repo>/`，用户/组织页用 `/`，本地开发始终为 `/`
- `BrowserRouter` 的 `basename` 与 `import.meta.env.BASE_URL` 对齐，深链可正常路由
- 构建会把 `index.html` 复制为 `404.html`，保证刷新 `/<repo>/rules` 这类深链时仍能加载 SPA
- `npm run prerender` 用 headless Chrome 把 7 条深链预渲染为 `dist/<route>/index.html`（真实 200 + 渲染后 `#root` + 每路由 title/description/self-canonical/`og:url`；`/faq` 的 `FAQPage` JSON-LD 静态化）；首页保持手写 `index.html`，未知路径仍走 `404.html` 外壳
- `index.html` 的 canonical / `og:*` / `twitter:*` 使用**生产绝对 URL**（社交爬虫不解析 base）；7 条深链的 canonical 由 prerender 重写为各自 URL；`npm run verify:pwa` 校验首页元信息与 1200×630 分享图，`npm run prerender` 校验 7 条路由的标题/描述/canonical/`#root`

## 离线 PWA（PRD Phase 3）

面向“在华弱网 / 无 VPN”的核心场景：首次联网打开后，把整站装进设备，断网也能查医院与双语求助卡。

- **Web App Manifest**：`standalone` 安装模式、indigo 主题色、192/512 图标与 maskable 图标（`public/`），`start_url`/`scope` 随部署 base 自动切换（根路径或 `/<repo>/`）。
- **预缓存范围**（`vite.config.ts` 中 `VitePWA.workbox`）：应用外壳 `index.html`、全部 JS/CSS、字体/图标、`manifest.webmanifest`，以及 **EN / zh-CN 两个语言包 chunk**（由 `manualChunks` 单独拆出，见 `src/pwa/offline.ts` 的契约）。
- **8 条路由离线可用**：`/`、`/pulse`、`/rules`、`/survival`、`/itinerary`、`/transit`、`/emergency`、`/faq`。Workbox `navigateFallback` 指向预缓存的 `index.html`，并用 `navigateFallbackAllowlist` 把回退限定在这 8 条路径（含 base 与 query string）。
- **离线 / 更新提示**（`src/components/OfflineBanner.tsx`）：
  - 断网 → 黄色横幅提示“已缓存页面仍可用”，并列出 7 个页面与两种语言；
  - 首次缓存完成 → 绿色“已可离线使用”提示（8s 自动消失，可手动关闭）；
  - 部署新版本 → 蓝色“有新版本”横幅，点击刷新切换到新 Service Worker（`registerType: "prompt"`，不打断阅读）。
- **构建期校验**：`npm run verify:pwa` 在 CI 中校验 manifest 字段、预缓存条目（含两个语言包）、8 条路由回退与 SW 注册地址；任何一项缺失都会让构建/部署失败。
- **安装引导（Batch 8）**（`src/components/InstallPrompt.tsx` + `src/pwa/installPrompt.ts`）：
  - Chromium / Edge：捕获 `beforeinstallprompt` → 右上角固定卡片“安装后可离线使用”，点击回放浏览器安装提示；
  - iOS Safari：无安装 API → 显示“分享 → 添加到主屏幕”手动指引；
  - 已安装（`display-mode: standalone`）/ 已关闭（localStorage 记忆）/ 离线时自动隐藏；固定定位，不引起布局偏移（CLS）。
- **质量门禁（Batch 8）**：
  - `npm run e2e:offline`：自动启动 `vite preview` + headless Chrome，校验 SW 接管、manifest/预缓存、安装引导回放、断网后 8 条路由 + pulse + 医院/双语卡、恢复在线，共 **32 项断言**；已接入 PR CI。
  - Lighthouse（移动端预设）：线上 HTTPS **Performance 84 · Accessibility 100 · Best Practices 100 · SEO 100**；本地生产构建 Performance 92 / A11y 100 / SEO 100（Best Practices 81\*，\*本机安全软件注入 http 脚本导致 `is-on-https` 失败）；CLS 0、对比度与标签名称全部通过。
  - 本轮已修复：语言切换按钮 accessible name、快照标签对比度、延迟横幅导致的 CLS（改为固定 toast）、缺失的 `robots.txt` / `sitemap.xml`。

**已知边界**：首次访问必须联网；离线时外部链接（官方来源、地图等）仍需网络；iOS 需“添加到主屏幕”后才获得完整独立窗口体验。

## 最近踩坑与规则时效（PRD Phase 3 §6）

PRD Phase 3 第 1 项「“最近踩坑”实时规则短讯」以零后端方式落地，与 PWA 离线能力互补：

- **`/pulse` 情报页**（`src/pages/PulsePage.tsx`）：按类别筛选的近期踩坑短讯，每条包含日期、城市、类别、severity、一句话结论、“怎么做”、逐条溯源（官方来源 / r/chinatravel 原帖）；社区报告但尚无官方公告时标记 `Community reported · pending official notice`。
- **首页「Latest pitfalls & rule updates」模块**：展示最新 3 条 + 规则库时效提示，点击进入完整 feed。
- **规则时效自动提示**（`src/lib/freshness.ts`）：`src/data/verified.ts` 按 **9 个数据集**分别维护复核日期，界面显示“最旧数据集日期”（保守口径）+ “Re-checked since …”已复核数据集列表；≤90 天显示 Fresh，90–179 天显示“Due for re-check”，≥180 天显示“Possibly out of date”红色警告。规则卡片（`RuleCard`）显示各自的“Last verified · N days ago”。首轮复核（2026-11-27）已更新 visa / taxRefund 数据集与 2 条 compliance 规则；第二轮（2026-11-29）复核时官方仍未发布延期；第三轮（2026-12-10）在外交部通知公告列表发现 **2026-12-01 延期公告**（法国等 49 国延至 2028-12-31 24:00），`visa` 数据集与 `/pulse` 已更新，Issue #1 关闭；第四轮（2026-12-15）完成 `compliance` 9 条全量复核（北京无人机罚款按行为拆分，数据集日期 → 2026-12-15）；第五轮（2026-12-16）按国务院办公厅 2027 放假安排更新 `itinerary` 6 个窗口（2027 春节 2/5–13、五一 5/1–5、国庆 10/1–7；2026 春节修正为 2/15–23），数据集日期 → 2026-12-16；剩余 5 个 2026-10-28 数据集待 2027-01 复核。详见 [CHANGELOG](CHANGELOG.md) 与 [复核 SOP](docs/规则复核与踩坑收录流程.md)。
- **社区回馈闭环（零后端）**：投稿走 [.github/ISSUE_TEMPLATE/rule-report.yml](.github/ISSUE_TEMPLATE/rule-report.yml) GitHub Issue 表单；维护者按 [docs/规则复核与踩坑收录流程.md](docs/规则复核与踩坑收录流程.md) 在 48 小时内判定、核对官方来源、更新 `src/data/pulse.ts` 与复核日期；部署后已安装用户通过 PWA 新版本提示获得更新。
- **数据扩展**：新增更新只需编辑 `src/data/pulse.ts`（数据结构 `PulseUpdate`，见 `src/types/china-travel.ts`），无需改页面逻辑。

## 长尾 FAQ 与文化轻工具（PRD §5.3 P2）

PRD 最后一个可选增量，以 `/faq` 页面 + 内容数据落地：

- **`/faq` 页面**（`src/pages/FaqPage.tsx`）：10 条长尾问答，按 5 类筛选——购物与电子（小米机型频段/Google 服务、电子产品离境退税）、语言与本地表达（英语普及度、川渝方言礼貌用语与拼音）、小众目的地（松阳乡村建筑、青海玉树）、夜生活与社交（北京夜店、认识旅伴）、实用问答（自来水、外籍护照买火车票）。每条含直接回答、要点列表、“怎么做”、验证日期与来源（官方页面 / r/chinatravel 原帖）。
- **入口**：首页驾驶舱新增「Long-tail FAQ」卡片；`/faq` 不在底部 7 项主导航中，避免移动端第 8 个 Tab 拥挤；离线横幅仍会列出全部 8 个可离线页面。
- **双语卡补充**：新增「送到车站/机场进站口」与「食物过敏（花生/海鲜/牛奶）」两张可出示卡片（全局急救抽屉可用）。
- **离线**：`/faq` 纳入 PWA 离线契约（第 8 条路由），断网后可读；正文中的外链（官方来源/Reddit）需要网络。

## 分享、SEO 与发版（v1.15.0）

- **分享卡片**：`public/og-image.png`（1200×630，品牌渐变 + 星标），`index.html` 内配置 `og:*` / `twitter:summary_large_image`，粘贴链接到 Reddit / WhatsApp / Telegram 即有预览图。
- **SEO 基建**：每路由独立的 `<title>` / meta description / self-canonical（`meta.routes.*` 双语 + `Layout.tsx` 动态更新 + `npm run prerender` 静态化）、`WebSite` + `WebApplication` JSON-LD（静态）、`/faq` 的 `FAQPage` JSON-LD（静态化进预渲染 HTML）、`robots.txt` 与 8 条路由的 `sitemap.xml`（深链为尾斜杠 canonical 形式）；线上 Lighthouse SEO **100**。
- **收录与发帖**：Google Search Console / Bing 提交 sitemap 与验证方式、社交卡片校验、Reddit 发帖清单、UTM 约定与发版流程见 [docs/发布与SEO.md](docs/发布与SEO.md)。
- **版本管理**：[CHANGELOG.md](CHANGELOG.md) 按 Keep a Changelog 维护，当前 `v1.15.0`。
- **已知边界**：7 条深链已由 SSG 预渲染为静态 HTML（真实 200 + 每路由元信息），首页仍是手写 `index.html` + SPA 渲染；未知路径仍由 `404.html` 的 SPA 外壳兜底。当前未接入任何分析埋点。

## 目录

| 路径 | 说明 |
| --- | --- |
| `docs/` | 产品需求文档、技术架构与框架设计、规则复核与踩坑 SOP、发布与 SEO 指引、需求初稿、Reddit 语料（只读参考，禁止 `src` import） |
| `.github/ISSUE_TEMPLATE/` | 社区规则纠错表单（`rule-report.yml`），对应 `/pulse` 的投稿入口 |
| `src/` | 应用代码：`types/` 类型契约、`lib/` 规则引擎 + 时效工具、`data/` 知识库（含 `pulse.ts`、`faq.ts`）、`context/`、`components/`、`pages/`、`i18n/` + `locales/`、`pwa/`（离线契约、SW 注册与状态） |
| `scripts/` | 构建期校验与门禁：`verify-pwa.mjs`（产物 + 分享/SEO 元信息校验）、`prerender.mjs`（7 条深链 SSG + 每路由元信息校验）、`e2e-offline.mjs`（headless Chrome 离线门禁）；agent-loop 的 `watch-sources.mjs` / `triage-issue.mjs` / `eval-score.mjs` / `check-diff-scope.mjs` |
| `public/` | PWA 图标（192/512/maskable）、`apple-touch-icon`、`og-image.png`、`robots.txt`、`sitemap.xml` |
| `CHANGELOG.md` | 版本记录（Keep a Changelog），当前 v1.15.0 |

## 数据来源与版权

`docs/chinatravel_原帖原文/` 下的 103 篇原帖与评论树抓取自 Reddit [r/chinatravel](https://www.reddit.com/r/chinatravel/)（抓取时间 2026-10-27 ~ 2026-10-28），仅用于需求分析与产品规则核验，引用时请保留原始链接与作者信息；请勿用于商业再分发。

## 免责声明

本项目内容仅供旅行规划参考，具体以中国国家移民管理局（NIA）、航空公司及景区最新公告为准。紧急电话：110（报警）/ 120（急救）。

<sub>基线提交见 `git log`；分支 `main`。</sub>
