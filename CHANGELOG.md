# Changelog

All notable changes to **China Travel Copilot** are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [Semantic Versioning](https://semver.org/).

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
