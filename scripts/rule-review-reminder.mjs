#!/usr/bin/env node
/**
 * Monthly rule-freshness reminder (PRD §7.2 risk #1).
 *
 * Reads the per-dataset review dates from `src/data/verified.ts`, classifies each
 * dataset (fresh ≤90d / due for re-check 90–179d / stale ≥180d), and checks the
 * hard policy expiry dates that a China travel guide must re-verify (e.g. the
 * 2028-12-31 visa-free extension).
 *
 * Usage:
 *   node scripts/rule-review-reminder.mjs            # human summary + step summary
 *   node scripts/rule-review-reminder.mjs --json     # machine-readable report
 *   node scripts/rule-review-reminder.mjs --dry-run  # show what would be opened
 *   node scripts/rule-review-reminder.mjs --open-issue
 *
 * `RULE_REVIEW_TODAY=YYYY-MM-DD` pins the clock (used by tests / manual dispatch).
 */
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const AGING_DAYS = 90;
const STALE_DAYS = 180;
const ISSUE_TITLE_PREFIX = "[Rule review]";
/** Intake label consumed by the triage state machine (plan §6.1). */
const ISSUE_LABEL = "rule-review";

/** Time-sensitive policy windows that are not captured by dataset review dates. */
export const WATCH_ITEMS = [
  {
    date: "2028-12-31",
    daysBefore: 30,
    label:
      "The 30-day unilateral visa-free window for 49 of the 50 listed countries expires — re-verify with MFA/NIA and update visa.ts + pulse (Brunei is open-ended; MFA notice 2026-12-01 extended it to 2028-12-31 24:00)",
    source: "https://www.mfa.gov.cn/wjbzwfwpt/kzx/tzgg/202612/t20261201_12070696.html",
  },
  {
    date: "2027-12-31",
    daysBefore: 30,
    label:
      "Russia's earlier unilateral visa-free window (2027-12-31) — confirm against the 2026-12-01 extension's 49-country list whether it was superseded (the list is authoritative)",
    source: "https://www.mfa.gov.cn/wjbzwfwpt/kzx/tzgg/202612/t20261201_12070696.html",
  },
  {
    date: "2027-01-15",
    daysBefore: 60,
    label:
      "CAAC powerbank rule: the 2026-12-11 draft consultation closed 2026-12-24 — check whether the final 《旅客携带充电宝乘机的规定》 and the GB 47372-2026 transition date have been published; if so update compliance.ts + pulse and replace this watch item with the real effective date",
    source:
      "https://www.caac.gov.cn/hdjl/yjzj/art/2026/art_04d42ebbfd6f4764bc4488deee9f4921.html",
  },
];

export function parseDatasetDates(source) {
  const block = /DATASET_LAST_VERIFIED\s*=\s*\{([\s\S]*?)\}\s*as const/.exec(source)?.[1];
  if (!block) throw new Error("DATASET_LAST_VERIFIED block not found in src/data/verified.ts");
  return [...block.matchAll(/([A-Za-z]+):\s*"(\d{4}-\d{2}-\d{2})"/g)].map((match) => ({
    dataset: match[1],
    date: match[2],
  }));
}

export function daysBetween(fromIso, toIso) {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) throw new Error(`invalid date: ${fromIso} / ${toIso}`);
  return Math.floor((to - from) / 86_400_000);
}

export function classify(days) {
  if (days >= STALE_DAYS) return "stale";
  if (days >= AGING_DAYS) return "aging";
  return "fresh";
}

export function buildReport({ today, datasets, watchItems = WATCH_ITEMS }) {
  const rows = datasets.map((item) => {
    const days = daysBetween(item.date, today);
    return { ...item, days, status: classify(days) };
  });
  const due = rows.filter((row) => row.status !== "fresh");
  const watch = watchItems
    .map((item) => ({ ...item, daysUntil: daysBetween(today, item.date) }))
    .filter((item) => item.daysUntil <= item.daysBefore);
  return {
    today,
    agingDays: AGING_DAYS,
    staleDays: STALE_DAYS,
    rows,
    due,
    watch,
    actionRequired: due.length > 0 || watch.length > 0,
  };
}

const STATUS_ICON = { fresh: "✅", aging: "⚠️", stale: "❌" };

export function formatMarkdown(report) {
  const lines = [
    `## Rule review — fresh check for ${report.today}`,
    "",
    report.actionRequired
      ? "**Action needed:** at least one dataset is outside the 90-day window, or a policy window is about to expire."
      : "No dataset is due for re-check and no policy window is within its reminder window.",
    "",
    "### Dataset review dates",
    "",
    "| Dataset | Last reviewed | Days ago | Status |",
    "| --- | --- | --- | --- |",
    ...report.rows.map(
      (row) =>
        `| \`${row.dataset}\` | ${row.date} | ${row.days} | ${STATUS_ICON[row.status]} ${row.status} |`
    ),
    "",
  ];
  if (report.watch.length > 0) {
    lines.push("### Policy windows needing re-verification", "");
    for (const item of report.watch) {
      lines.push(
        `- **${item.date}** (${item.daysUntil} day(s) away) — ${item.label}`,
        `  - Source to check: ${item.source}`
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}

export function formatIssueBody(report) {
  return [
    "This issue is opened/updated by the monthly `rule-review.yml` workflow.",
    "",
    formatMarkdown(report),
    "### Review checklist",
    "",
    "- [ ] Re-verify the due dataset(s) against the official source and update `DATASET_LAST_VERIFIED`",
    "- [ ] Add a `/pulse` entry (date + `lastVerified`) describing what changed",
    "- [ ] For policy-window items: check MFA/NIA and update `src/data/visa.ts` if needed",
    "- [ ] Run `npm run typecheck && npm test && npm run build && npm run verify:pwa && npm run e2e:offline`",
    "- [ ] Update `CHANGELOG.md` and close this issue after deployment",
    "",
    "SOP: `docs/规则复核与踩坑收录流程.md` · PRD §7.2 risk #1",
  ].join("\n");
}

export function resolveToday() {
  return process.env.RULE_REVIEW_TODAY || new Date().toISOString().slice(0, 10);
}

async function githubRequest(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "china-travel-copilot-rule-review",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${path} failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

async function openOrUpdateIssue(report) {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token || !repository) throw new Error("GITHUB_TOKEN and GITHUB_REPOSITORY are required");

  const [owner, repo] = repository.split("/");
  const openIssues = await githubRequest(
    `/repos/${owner}/${repo}/issues?state=open&per_page=100`,
    { token }
  );
  const existing = openIssues.find((issue) => issue.title?.startsWith(ISSUE_TITLE_PREFIX));
  const title = `${ISSUE_TITLE_PREFIX} ${report.today.slice(0, 7)} — ${
    report.due.length > 0 ? `${report.due.length} dataset(s) due` : "policy window reminder"
  }`;
  const body = formatIssueBody(report);

  if (existing) {
    const updated = await githubRequest(`/repos/${owner}/${repo}/issues/${existing.number}`, {
      method: "PATCH",
      token,
      body: { title, body, labels: [ISSUE_LABEL] },
    });
    return { action: "updated", number: updated.number, url: updated.html_url };
  }
  const created = await githubRequest(`/repos/${owner}/${repo}/issues`, {
    method: "POST",
    token,
    body: { title, body, labels: [ISSUE_LABEL] },
  });
  return { action: "created", number: created.number, url: created.html_url };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const source = readFileSync("src/data/verified.ts", "utf8");
  const report = buildReport({ today: resolveToday(), datasets: parseDatasetDates(source) });
  const summary = formatMarkdown(report);

  if (args.has("--json")) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  }

  if (!report.actionRequired) {
    console.log("\nNo reminder issue needed today.");
    return;
  }
  if (args.has("--dry-run")) {
    console.log("\n[dry-run] Would open/update the rule-review issue with the body above.");
    return;
  }
  if (args.has("--open-issue")) {
    const result = await openOrUpdateIssue(report);
    console.log(`\nRule-review issue ${result.action}: ${result.url}`);
    return;
  }
  console.log("\nPass --open-issue to create/update the GitHub reminder issue.");
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
