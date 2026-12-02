#!/usr/bin/env node
/**
 * Official-source watcher — prototype for the agent-loop plan (P2 "sentinel").
 *
 * Reads the fixed official entry points in `eval/sources.json`, fetches each
 * page, normalises the text (drops scripts/styles/tags/entities), and compares
 * it with the last snapshot in `eval/.snapshots/<id>.json`.
 *
 * This script is deterministic on purpose: it does NOT call an LLM. When a page
 * changes it only produces evidence + an issue draft; deciding whether the change
 * actually alters a rule is the agent's job (with a human confirmation for
 * policy changes).
 *
 * Usage:
 *   node scripts/watch-sources.mjs                     # check, report unchanged/changed
 *   node scripts/watch-sources.mjs --init              # write baseline snapshots
 *   node scripts/watch-sources.mjs --simulate-change <id>  # demo: pretend <id> changed
 *   node scripts/watch-sources.mjs --json              # machine-readable report
 *
 * Exit codes: 0 = all unchanged, 2 = at least one page changed, 1 = fetch error.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES_PATH = join(ROOT, "eval", "sources.json");
const SNAPSHOT_DIR = join(ROOT, "eval", ".snapshots");
const USER_AGENT = "china-travel-copilot-watch/0.1 (+https://github.com/pdd1996/china_travel)";
const FETCH_TIMEOUT_MS = 25_000;
const MAX_DIFF_LINES = 8;

const ENTITIES = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&middot;": "·",
  "&mdash;": "—",
  "&ndash;": "–",
};

function snapshotPath(id) {
  return join(SNAPSHOT_DIR, `${id.replace(/[^a-zA-Z0-9._-]/g, "_")}.json`);
}

function loadJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function decodeEntities(text) {
  return text.replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? entity);
}

/** HTML → stable plain text: scripts/styles/comments/tags removed, blank lines dropped. */
export function normaliseHtml(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<\/(p|div|li|tr|h[1-6]|table|section)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

export function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/** Added/removed lines between the snapshot text and the live text. */
export function diffLines(oldText, newText) {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);
  return {
    added: newLines.filter((line) => !oldSet.has(line)),
    removed: oldLines.filter((line) => !newSet.has(line)),
  };
}

function clip(lines, limit) {
  const kept = lines.slice(0, limit);
  if (lines.length > limit) kept.push(`…（其余 ${lines.length - limit} 行省略）`);
  return kept;
}

async function fetchPage(url) {
  const response = await fetch(url, {
    headers: { accept: "text/html,application/xhtml+xml,*/*", "user-agent": USER_AGENT },
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const contentType = response.headers.get("content-type") ?? "";
  if (!/text\/html|text\/plain|application\/xhtml/i.test(contentType)) {
    throw new Error(`unexpected content-type: ${contentType}`);
  }
  return response.text();
}

function issueDraft(source, report) {
  const title = `[Source change] ${source.dataset} — ${source.label}`;
  const added = clip(report.added, MAX_DIFF_LINES)
    .map((line) => `> + ${line}`)
    .join("\n");
  const removed = clip(report.removed, MAX_DIFF_LINES)
    .map((line) => `> - ${line}`)
    .join("\n");
  const body = [
    "由 `scripts/watch-sources.mjs` 自动生成：官方页面内容与上次快照不一致。",
    "",
    `- **来源**：${source.label}`,
    `- **URL**：${source.url}`,
    `- **检测时间**：${report.fetchedAt}`,
    `- **上次快照**：\`${report.previousHash ?? "（无，首次运行）"}\`${report.previousFetchedAt ? `（${report.previousFetchedAt}）` : ""}`,
    `- **当前哈希**：\`${report.currentHash}\``,
    "",
    "### 变化的正文片段（新增）",
    "",
    added || "（无新增行）",
    ...(removed ? ["", "### 消失的正文片段", "", removed] : []),
    "",
    "### 仓库当前表述",
    "",
    source.claim,
    "",
    "### 复核清单（交给 Agent）",
    "",
    `- [ ] 打开原文核实：变化是否影响 \`${source.dataset}\` 的事实（名单 / 数量 / 日期 / 口岸）`,
    "- [ ] 对照 `src/data/*.ts`、`content-zh.ts` 与 `pulse.ts` 的现行表述",
    "- [ ] 产出变更方案；政策类不确定项打 `needs-official-confirmation`，不自行下结论",
    "- [ ] 不修改 `eval/`、测试与 CI；全部通过后开 PR，由人终审",
  ].join("\n");
  return { title, body };
}

function formatReport(reports, errors, { changed, simulatedId }) {
  const lines = [
    "=== 官方来源巡检（scripts/watch-sources.mjs） ===",
    `快照目录: eval/.snapshots/ · 来源数: ${reports.length}${simulatedId ? ` · 【演示：模拟 ${simulatedId} 发生变化】` : ""}`,
    "",
  ];
  for (const report of reports) {
    const icon = { unchanged: "✅", changed: "⚠️", "first-run": "·" }[report.status];
    lines.push(`${icon} ${report.id.padEnd(24)} ${report.dataset.padEnd(9)} ${report.status.padEnd(10)} ${report.currentHash.slice(0, 12)}  ${report.fetchedAt}`);
  }
  lines.push("");
  const firstRun = reports.filter((report) => report.status === "first-run").length;
  if (changed.length === 0) {
    lines.push(
      firstRun > 0
        ? `结论：首次运行，已写入 ${firstRun} 个基准快照；无需开 Issue。`
        : "结论：所有来源内容与上次快照一致，无需开 Issue。"
    );
  } else {
    lines.push(`结论：${changed.length} 个来源内容变化 → 应自动开 Issue 交给 Agent 核实。`, "");
    for (const report of changed) {
      lines.push(`--- Issue 草稿：${report.id} ---`);
      lines.push(`标题: ${report.draft.title}`);
      lines.push(report.draft.body);
      lines.push("");
    }
  }
  if (errors.length > 0) {
    lines.push("抓取失败：");
    for (const error of errors) lines.push(`  ✗ ${error.id} — ${error.message}`);
  }
  return lines.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const args = new Set(argv.filter((arg) => arg.startsWith("--")));
  const simulateIndex = argv.indexOf("--simulate-change");
  const simulatedId = simulateIndex >= 0 ? argv[simulateIndex + 1] : null;
  const sources = loadJson(SOURCES_PATH);
  const reports = [];
  const errors = [];

  mkdirSync(SNAPSHOT_DIR, { recursive: true });

  for (const source of sources) {
    const fetchedAt = new Date().toISOString();
    try {
      const html = await fetchPage(source.url);
      const text = normaliseHtml(html);
      const currentHash = sha256(text);
      const path = snapshotPath(source.id);
      const previous = existsSync(path) ? loadJson(path) : null;

      // Demo-only: pretend the page used to be different, without touching files.
      let oldText = previous?.text;
      let previousHash = previous?.hash;
      let previousFetchedAt = previous?.fetchedAt;
      if (simulatedId === source.id && previous) {
        oldText = previous.text
          .split("\n")
          .filter((line) => !/57国|65个开放口岸|2026年12月31日24时/.test(line))
          .join("\n");
        previousHash = sha256(oldText);
        previousFetchedAt = "2026-11-29T00:00:00.000Z · 模拟";
      }

      const status = oldText == null ? "first-run" : oldText === text ? "unchanged" : "changed";
      const report = {
        id: source.id,
        dataset: source.dataset,
        label: source.label,
        url: source.url,
        status,
        fetchedAt,
        currentHash,
        previousHash,
        previousFetchedAt,
        added: [],
        removed: [],
      };

      if (status === "changed") {
        const diff = diffLines(oldText, text);
        report.added = diff.added;
        report.removed = diff.removed;
        report.draft = issueDraft(source, report);
      }
      reports.push(report);

      if (args.has("--init")) {
        writeFileSync(
          path,
          `${JSON.stringify({ id: source.id, url: source.url, fetchedAt, hash: currentHash, text }, null, 2)}\n`
        );
      }
    } catch (error) {
      errors.push({ id: source.id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  const changed = reports.filter((report) => report.status === "changed");
  const output = args.has("--json")
    ? JSON.stringify({ simulatedId, reports, errors }, null, 2)
    : formatReport(reports, errors, { changed, simulatedId });
  console.log(output);

  if (errors.length > 0) process.exitCode = 1;
  else if (changed.length > 0 && !args.has("--init")) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
