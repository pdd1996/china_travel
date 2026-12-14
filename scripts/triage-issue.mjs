#!/usr/bin/env node
/**
 * Deterministic issue triage (agent loop P2, plan §6.1).
 *
 * Event-driven intake for `.github/workflows/triage.yml`:
 *  - classify a new issue by title prefix ([Rule report] / [Source change] /
 *    [Rule review]);
 *  - infer the dataset from the issue-form `Category` section;
 *  - extract the official-source URL from the form's source section;
 *  - find same-title open duplicates;
 *  - apply the intake label (rule-report / source-change / rule-review) and, for
 *    a well-formed rule report, `triaged` (missing official link → needs-human);
 *  - post one idempotent triage comment (marker `<!-- agent-triage -->`).
 *
 * It is deterministic on purpose: no LLM, no network beyond the GitHub API.
 * Semantic judgement (是否在能力边界、要不要改数据、政策是否已确认) stays with
 * the agent/human per the SOP.
 *
 * Usage:
 *   node scripts/triage-issue.mjs --issue 42
 *   node scripts/triage-issue.mjs --issue 42 --dry-run   # read-only plan
 *
 * Requires GITHUB_TOKEN + GITHUB_REPOSITORY.
 * Exit codes: 0 ok, 1 API error, 2 usage/config error.
 */
import { fileURLToPath } from "node:url";

const MARKER = "<!-- agent-triage -->";
const KIND_LABEL = {
  "rule-report": "rule-report",
  "source-change": "source-change",
  "rule-review": "rule-review",
};

/** Issue-form Category option → curated dataset id (order matters). */
const CATEGORY_DATASETS = [
  ["visa", "visa"],
  ["packing", "compliance"],
  ["payments", "troubleshoot"],
  ["transit", "transit"],
  ["medical", "emergency"],
  ["tax refund", "taxRefund"],
];

export function detectKind(title = "") {
  if (/^\[rule report\]/i.test(title)) return "rule-report";
  if (/^\[source change\]/i.test(title)) return "source-change";
  if (/^\[rule review\]/i.test(title)) return "rule-review";
  return "unknown";
}

function formSection(body = "", heading) {
  const pattern = new RegExp(`###\\s*${heading}\\s*\\n+([\\s\\S]*?)(?:\\n###|$)`, "i");
  return pattern.exec(body)?.[1]?.trim() ?? "";
}

export function inferDataset(body = "") {
  const category = formSection(body, "Category").toLowerCase();
  if (!category) return null;
  for (const [needle, dataset] of CATEGORY_DATASETS) {
    if (category.includes(needle)) return dataset;
  }
  return null;
}

export function extractSourceUrl(body = "") {
  const section = formSection(body, "Official source or evidence") || body;
  return /https?:\/\/[^\s)\]"'<>]+/i.exec(section)?.[0] ?? null;
}

export function normalizeTitle(title = "") {
  return title
    .replace(/^\[[^\]]+\]\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function findDuplicateCandidates(issues = [], current = {}) {
  const key = normalizeTitle(current.title);
  if (!key) return [];
  return issues
    .filter(
      (issue) =>
        issue.number !== current.number &&
        (issue.state ?? "open") === "open" &&
        normalizeTitle(issue.title) === key
    )
    .map((issue) => issue.number);
}

/**
 * Pure triage plan: everything the workflow would do, without touching GitHub.
 * `existingComments` makes the comment step idempotent (issues `edited` events
 * re-run the workflow).
 */
export function buildTriage({ issue, openIssues = [], existingComments = [] }) {
  const kind = detectKind(issue.title);
  const dataset = kind === "rule-report" ? inferDataset(issue.body ?? "") : null;
  const sourceUrl = kind === "rule-report" ? extractSourceUrl(issue.body ?? "") : null;
  const duplicates = kind === "rule-report" ? findDuplicateCandidates(openIssues, issue) : [];

  const labels = [];
  if (KIND_LABEL[kind]) labels.push(KIND_LABEL[kind]);
  if (kind === "rule-report") labels.push(sourceUrl ? "triaged" : "needs-human");

  if (kind === "unknown") {
    return { kind, dataset: null, sourceUrl: null, duplicates: [], labels, comment: null };
  }

  const lines = [
    MARKER,
    "### 自动分诊（确定性规则，不是 AI 结论）",
    "",
    `- 类型：\`${kind}\``,
  ];
  if (dataset) lines.push(`- 数据集：\`${dataset}\`（来自表单 Category）`);
  if (kind === "rule-report") {
    lines.push(`- 官方来源：${sourceUrl ? sourceUrl : "**未检测到链接**，请补充官方页面 URL"}`);
    if (duplicates.length > 0) lines.push(`- 可能重复：${duplicates.map((n) => `#${n}`).join("、")}`);
  }
  lines.push(
    "",
    "下一步：按 `docs/规则复核与踩坑收录流程.md` 在 48h 内判定（确认 / 待官方确认 / 驳回）；",
    "政策类不确定项打 `needs-official-confirmation`，不要自行下结论。"
  );

  const alreadyCommented = existingComments.some((comment) =>
    (comment.body ?? "").includes(MARKER)
  );
  return {
    kind,
    dataset,
    sourceUrl,
    duplicates,
    labels: [...new Set(labels)],
    comment: alreadyCommented ? null : lines.join("\n"),
  };
}

/* ------------------------------------------------------------------ */
/* GitHub API plumbing                                                 */
/* ------------------------------------------------------------------ */

async function githubRequest(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "china-travel-copilot-triage",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(
      `GitHub API ${method} ${path} failed: ${response.status} ${await response.text()}`
    );
  }
  return response.json();
}

function parseArgs(argv) {
  const issueIndex = argv.indexOf("--issue");
  return {
    issue: Number(issueIndex >= 0 ? argv[issueIndex + 1] : NaN),
    dryRun: argv.includes("--dry-run"),
  };
}

async function main() {
  const { issue: issueNumber, dryRun } = parseArgs(process.argv.slice(2));
  if (!Number.isInteger(issueNumber) || issueNumber <= 0) {
    console.error("usage: node scripts/triage-issue.mjs --issue <number> [--dry-run]");
    process.exit(2);
  }
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token || !repository) {
    console.error("GITHUB_TOKEN and GITHUB_REPOSITORY are required");
    process.exit(2);
  }
  const [owner, repo] = repository.split("/");
  const base = `/repos/${owner}/${repo}`;

  const issue = await githubRequest(`${base}/issues/${issueNumber}`, { token });
  const openIssues = await githubRequest(`${base}/issues?state=open&per_page=100`, { token });
  const existingComments =
    issue.comments > 0
      ? await githubRequest(`${base}/issues/${issueNumber}/comments?per_page=100`, { token })
      : [];
  const plan = buildTriage({ issue, openIssues, existingComments });

  if (dryRun) {
    console.log(JSON.stringify({ number: issueNumber, dryRun: true, ...plan }, null, 2));
    return;
  }
  if (plan.labels.length > 0) {
    await githubRequest(`${base}/issues/${issueNumber}/labels`, {
      method: "POST",
      token,
      body: { labels: plan.labels },
    });
  }
  if (plan.comment) {
    await githubRequest(`${base}/issues/${issueNumber}/comments`, {
      method: "POST",
      token,
      body: { body: plan.comment },
    });
  }
  console.log(
    JSON.stringify(
      {
        number: issueNumber,
        kind: plan.kind,
        dataset: plan.dataset,
        labels: plan.labels,
        duplicates: plan.duplicates,
        commented: Boolean(plan.comment),
      },
      null,
      2
    )
  );
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
