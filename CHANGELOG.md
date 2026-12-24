# Changelog

All notable changes to **China Travel Copilot** are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- **January 2027 review checklist** (`docs/2027-01-复核清单.md`): source-reachability probe results for the five 2026-10-28 datasets (`transit` / `emergency` / `stay`, plus the `troubleshoot` / `esim` blockers), per-entry verification points, and the ordered execution plan for the January batch.
- **Sentinel fetch-failure alerts** (`scripts/watch-sources.mjs`, `scripts/watch-sources.test.mjs`): when any watched source cannot be fetched, the weekly run still exits non-zero, and with `--open-issue` it now also opens/reuses one deduplicated `[Source change] 官方来源巡检抓取失败 — 需修复来源或重跑` issue listing the failed sources, errors, Actions run link and a fix checklist — a red run can no longer fail silently. New unit tests cover the issue payload and attachment-hash tolerance (4 tests; full suite is now **19 files / 169 tests**).
- **`/pulse` entry `powerbank-rule-draft-2026`** (EN + zh): CAAC's 2026-12-11 draft rules on passenger power banks — comments closed 2026-12-24; the draft would extend the CCC/recall ban to international/regional flights departing the mainland, cap power banks at 2 per passenger, ban in-flight use, and require mainland-purchased units to meet GB 47372-2026 from a date in 2027. Marked as **not yet in force**; the current 3C rule still applies until the final text is published. `WATCH_ITEMS` gains a 2027-01-15 follow-up to check the final rule and transition date.

### Fixed

- **taxRefund attachment-hash noise (2026-12-24)**: after the CAAC fix, two manual CI dispatches (`51474531751`, `51474885718`) fetched the tax-bureau page text with an identical hash but all six `.doc` attachments hashed differently from local (local re-downloads matched the snapshot). Reproduced twice → environment-dependent bytes from the tax endpoint, not a policy change; issue #22 was verified as benign and closed. `eval/sources.json` now sets `"attachmentHash": false` for the taxRefund source so byte-hash jitter is ignored while added/removed attachment URLs and full text diffs are still detected; `diffAssets` gained an `ignoreHashChanges` option (unit-tested).
- **CAAC 3C source link-rot + draft-rule tracking (2026-12-24)**: CAAC redesigned `caac.gov.cn` in December 2026, so the 2025-06-26 powerbank notice URL (`/XWZX/MHYW/202506/t20250626_227805.html`) now returns **404**; the 2026-12-21 weekly watch run failed with two fetch errors (this 404 and a transient tax-bureau timeout) without opening an issue. Fixes: `compliance.powerbank-3c.officialSourceUrl` → `https://www.caac.gov.cn/` (durable official entry; tests require `caac.gov.cn` + https), rule summary/action and zh card now note the pending 2026-12-11 draft (not in force), entry-level `lastVerified` → 2026-12-24, `eval/facts.json` `compliance.powerbank-3c` statement/source/`verifiedAt` synced. `eval/sources.json` drops the dead page and now watches the [draft consultation page](https://www.caac.gov.cn/hdjl/yjzj/art/2026/art_04d42ebbfd6f4764bc4488deee9f4921.html) (text + PDF/DOCX attachment fingerprints) and the CAAC consultation list (9 sources total; snapshots refreshed, old `caac.powerbank-3c` snapshot removed). Sitemap `lastmod` for `/rules/` and `/pulse/` → 2026-12-24. Playbook case 6, SOP §6.1 and the 2027-01 checklist document the incident and rules ("draft ≠ in force"; "a red run ≠ someone saw it").
- **Transit corrections from the January-batch prep (2026-12-16)**: the Guangzhou Baiyun → Guangzhou North guide now uses the real metro path — Line 3 one stop to Gaozeng, then Line 9 eight stops to Guangzhou North (~35–45 min) — instead of the impossible "Line 2 from Jiahewanggang"; the Mutianyu SOP now cites the Mutianyu official site (it pointed at Badaling) and states the official real-name rule (book up to 30 days ahead, one ticket per document per day, physical passport required); the Forbidden City SOP now cites `ticket.dpm.org.cn` with the official "no same-day tickets, on sale 7 days ahead at 20:00" rule and the Monday-closure exception. Entry-level `lastVerified` → 2026-12-16; `DATASET_LAST_VERIFIED.transit` stays 2026-10-28 pending the full January review.
- **eSIM matrix corrections (2026-12-17, January-batch prep)**: Nomad's own guidance says purchases and top-ups are not possible once inside mainland China → `nomad-china.topUpInsideChina` true → **false**, plan name/notes updated (Unicom / Telecom; buy before you fly); Trip.com's official guides and 2026 field tests show its "Mainland China 5G eSIM" is a **roaming travel eSIM** (data routed outside the mainland; Google Maps/ChatGPT work) → `trip-mainland-5g.bypassesFirewall` false → **true**, TikTok `no` → `inconsistent`, notes/plan name rewritten ("despite the name…", 100GB/day may throttle to ~10 Mbps); Airalo/Trip.com sources now point at their China product/guide pages; four entries re-verified at entry level (`lastVerified` 2026-12-17); `DATASET_LAST_VERIFIED.esim` stays 2026-10-28 (Revolut page bot-blocked, Trip.com product page 432 → January batch). `eval/facts.json` `esim.plan-matrix` statement/`verifiedAt` synced; SurvivalPage test updated (Nomad no longer appears under "Top-up inside China").
- **Emergency source upgrades (2026-12-17, January-batch prep)**: four hospitals now cite their specific official international-department / hospital pages and are re-verified at entry level — PUMCH International Medical Services (`ims.pumch.cn`), Beijing United Family (`beijing.ufh.com.cn`), Shanghai United Family (`shanghai.ufh.com.cn`) and Huashan International Medical Center (`huashan.org.cn/jlm/nkxt/gjylzx.htm`); HKU-SZH now cites its International Medical Center page (`hku-szh.org/xgdxszyy/gjylzx/index.html`); the other four hospitals and eleven bilingual cards remain pending the January review (Guangzhou SYSU First and Sanya 301 are unreachable from the review environment). `eval/facts.json` `emergency.hospital-directory` `verifiedAt` → 2026-12-17; `DATASET_LAST_VERIFIED.emergency` stays 2026-10-28.
- **Transit detail fixes from the January-batch prep, batch 2 (2026-12-17)**: HKIA SkyPier guide rewritten from the official ferry-transfer page — SkyPier is **transfer-passenger only** (not for trips starting in Hong Kong), go to the Transfer Area E2 counter before immigration, allow 60 minutes before sailing with checked bags (30 with carry-on), never clear immigration or reclaim bags, CKS operates Shekou, and Macao Taipa / Zhuhai Jiuzhou were marked temporarily unavailable; source → HKIA ferry-transfer page. Zhangjiajie ticket prices corrected from the official Wulingyuan tourism site (`hnzjj.com`): park ticket **236 RMB** (3 RMB optional insurance) + Bailong Elevator **65 RMB one way / 130 RMB return** (was "~230 / ~75"); source → `hnzjj.com`. Both entry-level `lastVerified` → 2026-12-17; `DATASET_LAST_VERIFIED.transit` stays 2026-10-28 (Maglev hours, CKS sailing times and Yangshuo estimates remain for January).

## [1.15.0] — 2026-12-16

Two rule-library review rounds (compliance full review + official 2027 holiday schedule for itinerary), the repository collaboration & verification gate, and the 2027 holiday itinerary updates.

### Added

- **Collaboration & verification gate** (`AGENTS.md`, `npm run verify:all`, `npm run check:diff:worktree`): targeted local tests by impact area during development, then the full gate (`typecheck` → `test` → `build` → `verify:pwa` → `prerender` → `e2e:offline` → `eval:rules` → `eval:score`) plus the diff-scope guard before every commit/PR; README, PR template, playbook, review SOP and release guide now reference the same commands.
- **New `/pulse` category** `itinerary` ("Itinerary & holidays" / "行程与节假日") with the `itinerary-2027-holidays-official` entry, alongside the `compliance-full-review-2026-12` review entry (EN + zh).

### Changed

- **Itinerary holiday windows moved to official State Council schedules (2026-12-16)**: the 2027 holiday schedule (published 2026-11-05) runs Spring Festival **5–13 Feb** (9 days; make-up workdays 31 Jan & 14 Feb), Labour Day 1–5 May (8 May make-up) and National Day 1–7 Oct (make-up 26 Sep & 9 Oct); all six windows now point at the specific notice URLs and set `isApproximate: false`, and the 2026 Spring Festival window is corrected to **15–23 Feb**. `DATASET_LAST_VERIFIED.itinerary` and the itinerary facts move to 2026-12-16, `/pulse` gains an `itinerary` category plus the `itinerary-2027-holidays-official` entry, and sitemap `lastmod` for `/pulse/` and `/itinerary/` is 2026-12-16.
- **Compliance full review (2026-12-15)**: all nine compliance & packing rules re-checked against official sources. Beijing's drone regulation text confirms a split penalty — confiscation plus 500–5,000 RMB for holding/storing/transporting and 1,000–10,000 RMB for flying — so the rule summary, zh overlay and the historical `/pulse` entry now state both tiers. `compliance` rule dates and `DATASET_LAST_VERIFIED.compliance` are unified at **2026-12-15** (full-dataset review), closing the partial-review date gap. `/pulse` adds `compliance-full-review-2026-12` (EN + zh); the other eight rules are unchanged and CAAC's 3C notice re-confirmed. Oldest dataset date remains 2026-10-28 for the five remaining datasets (troubleshoot / esim / transit / emergency / stay), with the January 2027 batch and its known source-access blockers recorded in SOP §7.4.
- **Review records & sitemap**: SOP §7.3 (compliance full review), §7.4 (itinerary official 2026/2027 holiday schedules + the troubleshoot/esim probe blockers) and the plan appendix D update are recorded; `public/sitemap.xml` `lastmod` is refreshed to **2026-12-16** for all eight URLs.

## [1.14.0] — 2026-12-15

Static pre-render (SSG) for the seven deep routes, plus the post-1.13.0 agent-loop increments.

### Added

- **SSG pre-render** (`scripts/prerender.mjs`, run after `npm run build` in CI and deploy): boots the built app in headless Chrome and writes `dist/<route>/index.html` for `/pulse`, `/rules`, `/survival`, `/itinerary`, `/transit`, `/emergency` and `/faq`. Direct deep links now serve a real HTML document with rendered `#root` markup, route-specific `<title>` / meta description / self-canonical / `og:url`, and static `FAQPage` JSON-LD on `/faq`; unknown paths still fall back to the `404.html` SPA shell.
- **Per-route document metadata** (`Layout.tsx` + `meta.routes.*` in both locale packs): the browser tab title and meta description follow the active route and locale; the same values feed the pre-render, so tabs, static HTML and shared links agree.
- **P2/P3 loop increments (post-1.13.0)**: P3 fact assertions for the remaining six datasets (itinerary / emergency / stay / esim / transit / troubleshoot — `eval/facts.json` 15 → 23, baseline 23 fact ids / 26 assertions), and the 8-source sentinel baseline refresh after triaging the first scheduled run (#7–#9: all benign list-page / attachment churn).

### Changed

- `public/sitemap.xml`: the seven deep URLs now use their canonical trailing-slash form (`/rules/` … `/faq/`), matching the directory-index URLs produced by the pre-render; `lastmod` → 2026-12-15.
- CI `verify` and the deploy workflow run `npm run prerender` between `verify:pwa` and the offline E2E; deploy keeps the `404.html` fallback.
- `docs/发布与SEO.md`, `README.md` and the architecture doc now describe the SSG deep-link behaviour (no longer "404 + SPA shell only").

### Notes

- `npm test` **18 files / 165 tests**; `eval:rules` 26/26; `verify:pwa` 35 checks; pre-render 50 checks over 7 routes; offline E2E 32/32.
- All eight sitemap URLs are now real HTML documents, so deep links can be submitted to Google Search Console / Bing without tripping the 404 filter.

## [1.13.0] — 2026-12-14

Rule-data reliability + agent-loop release: the 2026-12-31 visa-free window was extended to **2028-12-31** (MFA notice 2026-12-01), and the rule-fix loop gained a real grader, a browser-time policy-window guard and deterministic issue triage.

### Changed

- **Visa policy update (MFA 2026-12-01)**: 49 of the 50 unilateral visa-free countries are extended to **2028-12-31 24:00** (Brunei remains open-ended); `visa.ts` notes, Chinese overlays, the `/pulse` entry, `eval/facts.json` and `DATASET_LAST_VERIFIED.visa` (→ 2026-12-10) were refreshed, and `WATCH_ITEMS` moved to 2028-12-31. Issue #1 was closed after live deployment verification.
- **Policy-window runtime guard**: `src/data/policyWindows.ts` makes the deadline computable in the browser (2028-12-31 16:00 UTC = Beijing 24:00); a bilingual banner on the cockpit and `/rules` warns during the last 30 days and after expiry, and the compliance engine appends a "verify with MFA/NIA" note for affected passports — covering the stale-PWA case without waiting for a deploy.
- **Rule-fact eval chain (P0)**: `allow-eval-change` now genuinely works (a maintainer-approved PR is graded with its own eval; `labeled` events re-run CI); the diff guard pre-allows new regression assertions, snapshot refreshes and facts metadata; `eval-score.mjs` + `eval-score.json` enforce a best-so-far baseline; `eval/facts.json` (15 ids) is aligned with `[fact:<id>]`-tagged assertions.
- **Agent loop P1/P2/P3**: first real regression assertion (`eval/regressions/issue-001-visa-window-extension.test.ts`); official-source watch expanded **3 → 8** entries (taxRefund, Beijing drone regulation, CAAC 3C, MFA notice list); deterministic issue-triage workflow (classify / dataset / de-dupe / labels / idempotent comment); `docs/agent-playbook.md` failure-case playbook.
- **CI / deploy**: main pushes now run the headless offline E2E before deploying; issue/PR templates and the 14 agent-loop labels are wired in.

### Notes

- `npm test` **152 tests / 17 files** (includes 15 visible eval assertions, 3 regressions, 7 triage unit tests and 13 policy-window/engine tests); `eval:rules` 18/18; `verify:pwa` 35 checks; offline E2E 32/32.
- Live bundle verified after deploy: contains `2028-12-31` and `policyWindow.windows.visa-free-unilateral-2028` in both locale packs.

## [1.12.0] — 2026-12-01

Performance release: route-level code splitting restores the Lighthouse mobile baseline after the i18n content growth, plus two accessibility fixes on `/rules`.

### Changed

- **Route-level code splitting** (`src/App.tsx` + `src/components/PageFallback.tsx`): the cockpit stays in the entry chunk and the other seven pages load as `React.lazy` chunks behind a Suspense fallback inside the app shell. Entry JS drops **228.7 KB → 149.0 KB raw** (72.4 → 53.6 KB gzip); the Service Worker precaches all 23 chunks, so the offline contract is unchanged (all eight routes still render offline).
- **`/rules` accessibility**: eligibility eyebrow contrast raised (slate-500 → slate-600), the NIA verification link now has a 24px tap height, and the rule-card “Handled” checkbox is 24px — `/rules` Accessibility **92 → 100** (all eight routes now score 100).
- Docs: `docs/发布与SEO.md` header refreshed (v1.0.0 → v1.12.0); the Lighthouse baseline recorded in the architecture doc.

### Notes

- Lighthouse (mobile preset, 2026-12-01): local production build home Performance **86 → 91**, `/rules` Accessibility **92 → 100** (all eight routes now 100), SEO 100, CLS 0, TBT 710 → 230 ms. Live GitHub Pages re-check on the same preset: **Performance 76 → 81**, Accessibility 100, Best Practices 100, SEO 100. Best Practices 81 locally is the known local security-software http injection.
- Test count unchanged (114); `verify:pwa` 35 checks (23 precached URLs); offline E2E 32/32.

## [1.11.0] — 2026-11-29

Second rule-review cycle: the 2026-12-31 unilateral visa-free window was re-verified and is still unextended.

### Changed

- **Visa dataset re-verified (2026-11-29)**: MFA's notice list (latest entry 2026-11-26) and NIA's policy pages show no renewal beyond 2026-12-31 — 48 of the 50 unilateral visa-free windows still expire on that date (Russia runs to 2027-12-31, Brunei is open-ended), and the 240-hour TWOV programme is unchanged (57 countries / 65 ports / 24 provinces). `DATASET_LAST_VERIFIED.visa` bumped to 2026-11-29; no visa facts changed.
- **Pulse entry refreshed**: `visa-free-window-2026` now states the 48/50 split, the re-verification date and a TWOV fallback, in both English and Chinese.
- **Watch-item precision**: the monthly rule-review reminder now names the 48-of-50 split and the Russia/Brunei exceptions; the review SOP records this second cycle and the follow-up plan.

### Notes

- Issue #1 (`[Rule review] 2026-12`) stays open as the tracker until an extension is published or the window expires; if it expires unextended, the affected passports flip to visa-required and a blocker-level pulse is published.
- Data-only refresh: test count unchanged at 114.

## [1.10.0] — 2026-11-28

i18n content layer, phase 3f: engine-generated explanations are now bilingual — the last English-only content on the site.

### Added

- **Engine copy i18n seam** (`src/lib/engineI18n.ts` + `src/lib/engineI18nZh.ts` + `src/lib/useEngineI18n.ts`): the engine functions accept an optional `EngineI18n` context. With no context they keep emitting the exact pre-3f English prose (locked by a baseline parity test); under `zh-CN` every generated sentence is rendered from the new `engines.*` i18next templates (26 keys) instead of the hard-coded English literals.
- **Chinese copy for engine-quoted data snippets** (`src/data/content-zh.ts`): all 27 curated visa-policy notes, 6 Chinese holiday windows (name + crowd note), 7 overtourism expectation notes, 3 tax-refund exit ports (label + customs note) and the Shenzhen → Hong Kong exit guidance.
- Wired into `/rules` (visa-eligibility explanation), `/itinerary` (diagnostic title/reason/recommendation) and `/emergency` (tax-refund steps and blockers); city names inside generated prose follow the shared `labels.cities.*` entries.
- Tests: `engines-i18n.test.ts` asserts the English i18n path is byte-identical to the canonical output across every branch, the zh templates cover all 26 keys with placeholder parity, and the zh engine output uses the Chinese data overlays; zh page tests assert localized visa/diagnostic/tax-refund prose renders. Default English DOM is unchanged.

### Notes

- Chinese mode is now content-complete across all 8 routes: UI chrome, static data content and engine-generated explanations.
- Test count 97 → 114.

## [1.9.0] — 2026-11-28

i18n content layer, phase 3e: the emergency hub is now fully bilingual.

### Added

- **Chinese copy for all 9 hospitals**: Chinese hospital names, consultation-fee strings and bring-your-own notes; wired into `/emergency` (medical tab) with the English name kept as a subtitle for orientation.
- **Chinese copy for all 11 bilingual cards**: card titles and explanations switch with the UI language, while the large `chineseText` shown to locals stays canonical Simplified Chinese (red line preserved).
- `BilingualCard` now tags the explanation paragraph with the active language (`lang="en"` / `lang="zh-CN"`) instead of always `en`.
- Coverage tests assert hospital/card id parity and that overlays never override `chineseText`.

### Notes

- Remaining: engine-generated explanations (visa-eligibility text, itinerary diagnostics, tax-refund steps) — phase 3f.
- Test count 96 → 97.

## [1.8.0] — 2026-11-28

i18n content layer, phase 3d: itinerary templates and neighbourhood picks are now bilingual.

### Added

- **Chinese copy for all 6 itinerary templates**: titles, per-stop route highlights (aligned with the route order) and honest caveats, wired into `/itinerary`.
- **Chinese copy for all 10 neighbourhood picks**: area names, vibe, best-for tags, terrain/transit notes and foreign-guest check-in tips, wired into the `/emergency` stay tab.
- Coverage tests assert route-highlight and tag-list parity; zh page test opens the stay tab and asserts Chinese neighbourhood content.

### Notes

- Still English: emergency hospital notes, bilingual-card English titles/explanations, and engine-generated explanations (phase 3e).
- Test count 94 → 96.

## [1.7.0] — 2026-11-28

i18n content layer, phase 3c: transit content is now bilingual.

### Added

- **Chinese copy for all 4 hub-transfer guides** (Guangzhou Baiyun→North Station, HKIA SkyPier→Shekou, PVG→downtown, Guilin→Yangshuo): hub names, numbered steps and common pitfalls, with step/pitfall parity enforced by tests.
- **Chinese copy for all 4 attraction SOPs** (Mutianyu, Zhangjiajie/Wulingyuan, Yangshuo/Li River, Forbidden City): attraction names, booking rules, transport options (mode/cost/pros/cons) and pro tips; option/tip length parity enforced.
- Wired into `/transit`; English records stay canonical and fall back automatically.

### Notes

- Still English: itinerary templates, emergency hospitals/neighbourhoods, stay data, and engine-generated explanations (phase 3d/3e).
- Test count 92 → 94.

## [1.6.0] — 2026-11-28

i18n content layer, phase 3b: the survival toolkit's data content is now bilingual.

### Added

- **Chinese copy for all 16 troubleshooter nodes** (Alipay / WeChat / eSIM / bikes & lockers / HSR food): titles, option labels, numbered resolution steps and fallback tips, with option/step length parity enforced by tests.
- **Chinese copy for all 5 eSIM plans** (plan name + notes) and all 10 passport cheat-sheet bullets.
- Wired into `/survival` (decision tree + eSIM matrix) and `/rules` (passport cheat-sheet); English records remain canonical and fall back automatically.

### Notes

- Data content still English: itinerary templates/diagnostics, transit SOPs, hospitals/neighbourhoods, visa notes and engine-generated explanations — phase 3c/3d.
- Test count 90 → 92 (troubleshooter/eSIM/passport parity + zh rendering assertions).

## [1.5.0] — 2026-11-28

i18n content layer, phase 3a: record-level Chinese overlays for the rule cards, pulse feed and long-tail FAQ.

### Added

- **Content overlay architecture** (`src/data/content-zh.ts` + `src/lib/useLocalizedContent.ts`): English records stay canonical (engines, JSON-LD, tests); the UI swaps in Chinese copy by record id when the locale is zh-CN, falling back to English for any record without an overlay.
- **Chinese copy for 32 records**: all 9 compliance rule cards (title/summary/action), all 13 pulse entries (title/summary/action) and all 10 FAQ entries (question/answer/details/action).
- **Coverage tests** (`src/data/content-zh.test.ts`): every source id has non-empty Chinese copy, no orphan ids, FAQ detail-list length parity; zh page tests assert the translated rules/pulse/FAQ content renders.

### Notes

- Pages wired so far: `/rules` rule cards, `/pulse` feed, cockpit "latest updates", `/faq` cards. The FAQ JSON-LD stays English for crawlers by design.
- Remaining data content (visa notes, troubleshooter trees, eSIM matrix, itinerary templates/diagnostics, transit SOPs, hospitals/neighbourhoods) is phase 3b; engines' generated explanations remain English.

## [1.4.0] — 2026-11-28

Maintenance release: GitHub Actions upgraded to current majors and a monthly rule-review reminder automated.

### Added

- **Monthly rule-review reminder** (`scripts/rule-review-reminder.mjs` + `.github/workflows/rule-review.yml`): runs on the 1st of each month (and on demand), reads `DATASET_LAST_VERIFIED`, flags datasets at ≥90 / ≥180 days, watches hard policy expiries (the 48-country visa-free window on 2026-12-31, Russia's window on 2027-12-31) and opens/updates a `[Rule review]` GitHub issue with a checklist when action is due.
- `npm run review:reminder` for local runs (`--json`, `--dry-run` supported); SOP §6 documents the loop.

### Changed

- GitHub Actions upgraded: `actions/checkout` 4 → **7**, `actions/setup-node` 4 → **7**, `actions/upload-pages-artifact` 3 → **5**, `actions/deploy-pages` 4 → **5** — removes the Node 20 deprecation warnings from CI/deploy runs.
- Workflow comments corrected to the current eight offline routes.

### Fixed

- `npm run e2e:offline` now mirrors `vite.config.ts`'s base derivation (`GITHUB_ACTIONS` → `/<repo>/`), so the offline gate passes on GitHub-hosted CI for project-page builds and locally for the root base (`E2E_BASE_PATH` override available). Manifest/cache/route assertions are base-aware.

## [1.3.0] — 2026-11-27

i18n content layer, phase 2: every page's UI chrome now switches between English and 简体中文.

### Added

- **Bilingual page chrome** for `/rules`, `/survival`, `/itinerary`, `/transit`, `/emergency`, `/pulse` and `/faq`: headers, intros, form labels, filter chips, tabs, result-status words, empty states, notes and aria-labels.
- **Bilingual category labels**: pulse categories (Visa/Packing/Payments/Transit/Medical/Tax refund/Apps) and FAQ categories (Shopping/Language/Offbeat/Nightlife/Practical).
- **Localized shared labels** (`src/lib/useLocalizedLabels.ts`): city, month, travel group, gear, transport, origin and next-region ids now render in the active UI language while data files keep their English source labels.
- **Page-level zh smoke tests** (`pages-i18n.test.tsx`): all seven pages assert their Chinese H1 after switching locale.

### Notes

- Data content (rule titles/summaries/actions, troubleshooter nodes, itinerary templates, transit SOPs, hospital and neighbourhood records, pulse entries, FAQ answers, dates and source handles) intentionally remains English; translating the knowledge base by record id is a possible phase 3.
- English output is byte-identical to v1.2.0, so all existing tests (79) stay green; route/PWA artifacts unchanged apart from the language packs.

## [1.2.0] — 2026-11-27

i18n content layer, phase 1: the cockpit and shared rule components now switch fully between English and 简体中文.

### Added

- **Bilingual cockpit** (`HomePage`): hero, snapshot cards, trip context labels, decision-tool cards and the emergency banner follow the language switch instantly.
- **Bilingual shared components**: `RuleCard` (What to do / Last verified / Handled / Official source), `SeverityBadge` (Blocker / Warning / Tip) and `RuleFreshnessNotice` (title, body copy, freshness levels, “Re-checked since …”) now use `react-i18next`.
- **Locale keys** for `common`, `severity`, `ruleCard`, `freshness` and `home`, kept in EN/zh-CN parity; new test asserts the cockpit renders in Chinese after switching locale.

### Notes

- Data content (rule titles, summaries, hospital names, FAQ answers, city/month labels) remains English by design in this phase; the remaining five page bodies (`/rules`, `/survival`, `/itinerary`, `/transit`, `/emergency`, `/pulse`, `/faq` chrome) are phase 2.
- No route, offline or artifact changes: PWA contract and verify gates unchanged.

## [1.1.0] — 2026-11-27

First rule-review cycle: per-dataset freshness, official-source verification and corrected policy facts.

### Added

- **Per-dataset review dates** (`src/data/verified.ts`): each of the 9 datasets now carries its own `lastVerified`; the UI shows the oldest date (conservative) plus a “Re-checked since …” list. `FAQ_LAST_VERIFIED` follows the latest cycle.
- **Pulse updates** (2026-11-27): Beijing drone regulation (effective 2026-11-15), 240-hour TWOV list (57 countries / 65 ports), 30-day visa-free windows ending 2026-12-31, tax-refund threshold lowered to 200 RMB with 28-day instant-refund window.
- **10 more passport rules**: Brunei, Saudi Arabia, Oman, Kuwait, Bahrain, UAE, Qatar, Indonesia, Vietnam and Kyrgyzstan.

### Changed

- **Visa data corrected against NIA (2026-08-20 / 2026-02-17 pages)**: UK, Canada, Australia, New Zealand, Japan, South Korea and Brazil now show 30-day unilateral visa-free entry (was 0 or 15 days); Malaysia and Thailand are no longer marked as 240-hour TWOV-eligible (mutual 30-day exemption only).
- **Tax refund** (`src/data/taxRefund.ts`): minimum spend 500 → **200 RMB**, instant-refund departure window 20 → **28 days**, official source switched to the revised 2025 measures; engine wording softened to “a card that can hold the pre-authorisation”.
- **Power-bank rule**: 3C requirement dated 2025-06-28, capacity limits (100/160 Wh, max 2) and domestic-flight scope added; source links to the CAAC notice.
- **Beijing drone rule**: “possession/storage/transit ban” wording, effective 2026-11-15, penalties and all transport modes; source links to the Beijing regulation + police notice.

### Fixed

- Stale visa-free durations and the outdated 500 RMB / 20-day tax-refund figures that appeared in FAQ, engine and pulse copy.

## [1.0.0] — 2026-11-27

First complete release: every roadmap phase from the PRD is implemented, tested and deployed to GitHub Pages.

### Added

- **P0 tools** — compliance / transit-visa / packing radar (`/rules`), payments & eSIM troubleshooter (`/survival`), reality-checked itinerary builder (`/itinerary`), hub-transfer & attraction SOP playbooks (`/transit`).
- **P1 on-ground fallbacks** — international hospital directory, tax-refund wizard and neighbourhood picker (`/emergency`), global bilingual emergency drawer with 11 one-tap Chinese cards.
- **Phase 3 live updates** — `/pulse` feed of reviewed traveller pitfalls with severity, category filters, sources and community-reported flags; rule-freshness warnings (90-day re-check / 180-day stale thresholds) on the cockpit, rules cards and every FAQ answer.
- **Phase 3 offline PWA** — installable manifest, Workbox precache of the app shell, both locale packs, icons and all eight routes; offline banner, update prompt, install guidance (Chromium `beforeinstallprompt`, iOS manual hint) and an offline smoke E2E that runs in CI.
- **P2 long-tail content** — `/faq` with 10 sourced long-tail answers across shopping/electronics, language, offbeat destinations, nightlife and practical Q&A; two extra bilingual cards (station/terminal drop-off, food allergy).
- **i18n** — EN / 简体中文 chrome switching with persisted locale, `<html lang>` sync and locale-pack key-parity tests.
- **Release & SEO** — 1200×630 Open Graph / Twitter social card, canonical URL, WebSite + WebApplication JSON-LD, FAQPage JSON-LD on `/faq`, `robots.txt` and an eight-route `sitemap.xml`.

### Changed

- Data sets now share one review date via `src/data/verified.ts`; bumping it requires a matching `/pulse` entry (documented curation SOP in `docs/规则复核与踩坑收录流程.md`).
- Layout/model navigation is capped at seven bottom tabs; `/faq` is reached from the cockpit card and the offline page list.
- Accessibility fixes (language-switch accessible names, contrast), zero layout shift from late PWA notices, and a Lighthouse baseline of Accessibility / Best Practices / SEO = 100 on the live HTTPS site.

### Notes

- Content is planning guidance only — always confirm visa, airline, venue and tax rules with the official source before travel (emergency numbers: 110 police / 120 ambulance).
- Known follow-ups: workflow actions still target Node 20 (`actions/*@v4` deprecation warnings), and the page-content i18n layer (Chinese UI copy for data records) is out of scope for v1.0.0.
