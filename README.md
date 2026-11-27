# china_travel

> **China Travel Copilot** — 一站式来华旅行决策与实操工具站（Pre-Flight & On-Ground Copilot）

面向来华外国自由行游客的静态工具站：行程体检与反 AI 幻觉校验、合规与禁带自检、数字基建（支付/通讯）救生包、跨城枢纽换乘 SOP、国际医院与离境退税向导。

## 项目状态

- [x] 需求与架构文档（[docs/](docs/)）
- [x] 数据集、TypeScript 类型契约、规则引擎接口桩（[src/](src/)）
- [ ] P0 页面实现（Batch 1–4，见 [技术架构与框架设计.md](docs/技术架构与框架设计.md)）
- [ ] P1/P2 页面与离线 PWA

## 技术栈

Vite 6 · React 19 · TypeScript（strict）· Tailwind CSS 4 · react-router-dom 7 · lucide-react

## 本地开发

```bash
npm install
npm run dev        # 开发服务器（默认 http://localhost:5173）
npm run typecheck  # tsc --noEmit
npm run build      # 生产构建到 dist/
```

## 目录

| 路径 | 说明 |
| --- | --- |
| `docs/` | 产品需求文档、技术架构与框架设计、需求初稿、Reddit 语料（只读参考，禁止 `src` import） |
| `src/` | 应用代码：`types/` 类型契约、`lib/` 规则引擎、`data/` 种子数据；`pages/` / `components/` / `context/` 待实现 |

## 数据来源与版权

`docs/chinatravel_原帖原文/` 下的 103 篇原帖与评论树抓取自 Reddit [r/chinatravel](https://www.reddit.com/r/chinatravel/)（抓取时间 2026-10-27 ~ 2026-10-28），仅用于需求分析与产品规则核验，引用时请保留原始链接与作者信息；请勿用于商业再分发。

## 免责声明

本项目内容仅供旅行规划参考，具体以中国国家移民管理局（NIA）、航空公司及景区最新公告为准。紧急电话：110（报警）/ 120（急救）。

<sub>基线提交见 `git log`；分支 `main`。</sub>
