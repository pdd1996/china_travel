# 发布、分享与收录指引

> 适用于当前线上版本 **v1.14.0**（https://pdd1996.github.io/china_travel/）。仓库内已包含分享卡片、canonical、JSON-LD、robots 与 sitemap；本文只记录需要人工在外部平台完成的一次性/周期性动作。

---

## 1. 分享卡片（OG / Twitter）

- 图片：`public/og-image.png`（1200×630，构建后随静态资源发布到 `/china_travel/og-image.png`）。
- 元信息：`index.html` 中的 `og:*` / `twitter:*`，全部使用**生产绝对 URL**（爬虫不解析部署 base）。
- 校验工具：
  - OpenGraph 预览：<https://www.opengraph.xyz/> 或 <https://opengraphcheck.com/>
  - Twitter/X Card：<https://cards-dev.twitter.com/validator>
  - 微信/WhatsApp/Telegram：直接粘贴链接到聊天窗口预览。
- 注意：社交平台会缓存首次抓取结果；换图后如未更新，用各平台的“重新抓取/Fetch new scrape”入口刷新。
- 更新方式：替换 `public/og-image.png`（保持 1200×630）、如需改标题/描述同步编辑 `index.html`，然后 push 部署。

## 2. 搜索引擎收录（需账号操作）

1. **Google Search Console**：<https://search.google.com/search-console>
   - 添加资源（URL 前缀：`https://pdd1996.github.io/china_travel/`）。
   - 验证推荐用「HTML 文件」：下载 `googlexxxxx.html` 放到 `public/` 根目录，push 部署后回到 GSC 点验证（文件会随站点发布）。
   - 提交 sitemap：`https://pdd1996.github.io/china_travel/sitemap.xml`（8 条 URL；7 条深链使用带尾斜杠的 canonical 形式）。
   - 对 8 条路由（`/`、`/pulse/`、`/rules/`、`/survival/`、`/itinerary/`、`/transit/`、`/emergency/`、`/faq/`）使用「网址检查 → 请求编入索引」。7 条深链已由 `npm run prerender` 输出静态 HTML（真实 200 + 每路由 title/description/canonical），可直接请求收录。
2. **Bing Webmaster Tools**：<https://www.bing.com/webmasters>，可一键从 GSC 导入，同样提交 sitemap。
3. **Yandex / 百度**：按需补充；面向外国游客时优先级低于 Google/Bing。

## 3. 结构化数据说明

- 静态：`index.html` 内嵌 `WebSite` + `WebApplication` JSON-LD。
- 静态（SSG）：7 条深链由 `scripts/prerender.mjs` 预渲染为 `dist/<route>/index.html`，含渲染后的 `#root`、每路由 `<title>` / description / self-canonical / `og:url`；`/faq` 的 `FAQPage` JSON-LD 也随之静态化（不再依赖 JS 注入）。
- 深链：直开 `/china_travel/<route>` 现在返回真实 HTML（GitHub Pages 目录索引；无尾斜杠时由 Pages 重定向到 `<route>/`）；首页仍是手写 `index.html` + SPA 渲染，未知路径仍由 `404.html` 的 SPA 外壳兜底。逐页 Lighthouse 线上审计可直接进行（或本地 `npm run build && npm run prerender && npm run preview`）。

## 4. 发布/发帖清单（Reddit 等）

- 先读版规：r/chinatravel 对自我推广有频次与格式要求；优先用「有帮助的干货帖 + 链接」而非纯广告。
- 标题突出痛点（例如 "I built an offline-ready China pre-flight checklist + bilingual hospital cards"）。
- 正文给出 3–5 条可直接使用的干货，再放链接；配 OG 图片或截图。
- 链接加 UTM 便于观察来源：`https://pdd1996.github.io/china_travel/?utm_source=reddit&utm_medium=post`。
- 发布后关注 GitHub Issue（规则纠错表单）与 `/pulse` 更新节奏。

## 5. 分析埋点（未接入，需决策）

当前**不收集任何用户数据**。若要度量 PRD 指标「PWA 离线保存率」，可选：

- 隐私友好的无 Cookie 方案（Plausible / Umami / Cloudflare Web Analytics）；
- 事件建议：`install_prompt_shown`、`install_accepted`、`appinstalled`、`sw_offline_ready`、`offline_page_view`；
- 接入前需在页脚补充隐私说明，并确保离线时脚本失败不影响核心功能。

## 6. 发版流程

1. `npm run verify:all`（含 `typecheck`、`test`、`build`、`verify:pwa`、`prerender`、`e2e:offline`、`eval:rules`、`eval:score`）
2. 更新 `CHANGELOG.md`、`package.json` / `package-lock.json` 版本号，并把 `public/sitemap.xml` 的 8 条 `<lastmod>` 刷成本次发版日期（深链保持尾斜杠 canonical 形式）；
3. push 到 `main` → GitHub Actions 自动 `verify:pwa` → `prerender` → `e2e:offline` 并部署；
4. 线上抽查：首页元信息、`og-image.png`、任意深链（如 `/rules/`）直开的状态码 / `<title>` / canonical、`/faq` 源码里的 `FAQPage`、离线 PWA（DevTools → Network → Offline）。
