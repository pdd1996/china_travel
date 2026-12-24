#!/usr/bin/env node
/**
 * Official-source watcher — "sentinel" prototype for the agent loop (P2).
 *
 * Reads the fixed official entry points in `eval/sources.json` and compares the
 * live page with the last snapshot in `eval/.snapshots/<id>.json`.
 *
 * Official pages hide their substance in different places, so we fingerprint
 * three things:
 *   1. normalised page text (announcement prose);
 *   2. content images >= 100 KB (e.g. NIA's 65-port table is a single ~820 KB PNG);
 *   3. downloadable attachments (.pdf/.wps/.doc/.xls/.zip — e.g. MFA's country list).
 *
 * The script is deterministic on purpose: it does NOT call an LLM. When
 * something changes it only produces evidence + an issue draft; deciding
 * whether the change actually alters a rule is the agent's job (with a human
 * confirming policy changes).
 *
 * Usage:
 *   node scripts/watch-sources.mjs                          # check (text + assets)
 *   node scripts/watch-sources.mjs --init                   # write baseline snapshots
 *   node scripts/watch-sources.mjs --simulate-change <id>   # demo: pretend text changed
 *   node scripts/watch-sources.mjs --simulate-image-change <id>  # demo: pretend an image changed
 *   node scripts/watch-sources.mjs --json                   # machine-readable report
 *   node scripts/watch-sources.mjs --open-issue             # open a [Source change] issue when changed (Actions)
 *   node scripts/watch-sources.mjs --dry-run                # with --open-issue: show what would be opened
 *
 * The weekly `watch-sources.yml` workflow runs this with `--open-issue`; it is
 * still safe to run by hand (default mode only reports).
 *
 * Exit codes: 0 = all unchanged (or changes handled via --open-issue),
 *             2 = at least one source changed, 1 = page fetch / issue error.
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES_PATH = join(ROOT, "eval", "sources.json");
const SNAPSHOT_DIR = join(ROOT, "eval", ".snapshots");
const USER_AGENT = "china-travel-copilot-watch/0.1 (+https://github.com/pdd1996/china_travel)";
const FETCH_TIMEOUT_MS = 25_000;
const MAX_DIFF_LINES = 8;
const MAX_IMAGES = 20;
const MAX_ATTACHMENTS = 10;
const MAX_ASSET_BYTES = 25 * 1024 * 1024;
/** NIA/MFA logos and icons are < 40 KB; the 65-port table is ~820 KB. */
const MIN_CONTENT_IMAGE_BYTES = 100_000;
const ATTACHMENT_EXT = /\.(pdf|wps|docx?|xlsx?|pptx?|zip|rar|7z|csv)(?:[?#].*)?$/i;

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

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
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

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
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

/**
 * Added/removed/changed assets, identified by URL; `contentOnly` ignores page chrome (logos).
 * `ignoreHashChanges` keeps added/removed detection but skips byte-hash changes — used when
 * an attachment endpoint serves environment-dependent bytes (GitHub runner vs local).
 */
export function diffAssets(
  previous = [],
  current = [],
  { contentOnly = false, ignoreHashChanges = false } = {}
) {
  const pick = (list) => list.filter((item) => !contentOnly || item.content);
  const before = new Map(pick(previous).map((item) => [item.url, item]));
  const after = new Map(pick(current).map((item) => [item.url, item]));
  return {
    added: [...after.keys()].filter((url) => !before.has(url)),
    removed: [...before.keys()].filter((url) => !after.has(url)),
    changed: ignoreHashChanges
      ? []
      : [...after.keys()].filter(
          (url) => before.has(url) && before.get(url).hash !== after.get(url).hash
        ),
  };
}

function clip(lines, limit) {
  const kept = lines.slice(0, limit);
  if (lines.length > limit) kept.push(`…（其余 ${lines.length - limit} 行省略）`);
  return kept;
}

function resolveUrl(raw, pageUrl) {
  if (!raw || /^(data:|javascript:|mailto:|#)/i.test(raw.trim())) return null;
  try {
    const url = new URL(raw.trim(), pageUrl);
    return /^https?:$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function extractImageUrls(html, pageUrl) {
  const urls = [...html.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
    .map((match) => resolveUrl(match[1], pageUrl))
    .filter(Boolean);
  return [...new Set(urls)].slice(0, MAX_IMAGES);
}

function extractAttachmentUrls(html, pageUrl) {
  const urls = [...html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)]
    .map((match) => resolveUrl(match[1], pageUrl))
    .filter((url) => url && ATTACHMENT_EXT.test(url));
  return [...new Set(urls)].slice(0, MAX_ATTACHMENTS);
}

const FETCH_ATTEMPTS = 3;

async function fetchPageOnce(url) {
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

/** Scheduled runs go through the public internet, so retry transient failures. */
async function fetchPage(url) {
  let lastError;
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    try {
      return await fetchPageOnce(url);
    } catch (error) {
      lastError = error;
      if (attempt < FETCH_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
      }
    }
  }
  throw new Error(`fetch failed after ${FETCH_ATTEMPTS} attempts: ${errorMessage(lastError)}`);
}

async function fetchAsset(url) {
  const response = await fetch(url, {
    headers: { accept: "*/*", "user-agent": USER_AGENT },
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > MAX_ASSET_BYTES) throw new Error(`too large (${bytes.length} bytes)`);
  return bytes;
}

/** Fingerprint the page's content images and downloadable attachments. */
async function fingerprintAssets(pageUrl, html) {
  const images = [];
  const attachments = [];
  const warnings = [];

  for (const url of extractImageUrls(html, pageUrl)) {
    try {
      const bytes = await fetchAsset(url);
      images.push({
        url,
        bytes: bytes.length,
        hash: sha256(bytes),
        content: bytes.length >= MIN_CONTENT_IMAGE_BYTES,
      });
    } catch (error) {
      warnings.push({ kind: "image", url, message: errorMessage(error) });
    }
  }
  for (const url of extractAttachmentUrls(html, pageUrl)) {
    try {
      const bytes = await fetchAsset(url);
      attachments.push({ url, bytes: bytes.length, hash: sha256(bytes) });
    } catch (error) {
      warnings.push({ kind: "attachment", url, message: errorMessage(error) });
    }
  }
  return { images, attachments, warnings };
}

function assetCount(diff) {
  return (diff?.added.length ?? 0) + (diff?.removed.length ?? 0) + (diff?.changed.length ?? 0);
}

function issueDraft(source, report) {
  const title = `[Source change] ${source.dataset} — ${source.label}`;
  const what = [
    report.textChanged ? "**正文**变化" : null,
    assetCount(report.imageDiff) > 0 ? "**内容图片**变化" : null,
    assetCount(report.attachmentDiff) > 0 ? "**附件**变化" : null,
  ].filter(Boolean);

  const added = clip(report.added, MAX_DIFF_LINES)
    .map((line) => `> + ${line}`)
    .join("\n");
  const removed = clip(report.removed, MAX_DIFF_LINES)
    .map((line) => `> - ${line}`)
    .join("\n");
  const imageLines = [
    ...report.imageDiff.changed.map((url) => `> - 内容图变化：${url}`),
    ...report.imageDiff.added.map((url) => `> - 新增内容图：${url}`),
    ...report.imageDiff.removed.map((url) => `> - 移除内容图：${url}`),
  ].join("\n");
  const attachmentLines = [
    ...report.attachmentDiff.changed.map((url) => `> - 附件变化：${url}`),
    ...report.attachmentDiff.added.map((url) => `> - 新增附件：${url}`),
    ...report.attachmentDiff.removed.map((url) => `> - 移除附件：${url}`),
  ].join("\n");

  const body = [
    `由 \`scripts/watch-sources.mjs\` 自动生成：${what.join("、") || "页面变化"}。`,
    "",
    `- **来源**：${source.label}`,
    `- **URL**：${source.url}`,
    `- **检测时间**：${report.fetchedAt}`,
    `- **上次快照**：${report.previousFetchedAt ?? "（无，首次运行）"}`,
    `- **正文哈希**：\`${report.currentHash}\`${report.previousHash ? `（上次 \`${report.previousHash}\`）` : ""}`,
    "",
    ...(report.textChanged
      ? [
          "### 变化的正文片段（新增）",
          "",
          added || "（无新增行）",
          ...(removed ? ["", "### 消失的正文片段", "", removed] : []),
          "",
        ]
      : []),
    ...(assetCount(report.imageDiff) > 0
      ? [
          "### 变化的内容图片（≥100 KB，页面里的表格/图片可能更新了）",
          "",
          imageLines,
          "",
          "> 图片内容机器读不了，**必须人工打开图片核对**（例如口岸表、名单表）。",
          "",
        ]
      : []),
    ...(assetCount(report.attachmentDiff) > 0
      ? ["### 变化的附件（附件里的名单可能更新了）", "", attachmentLines, ""]
      : []),
    "### 仓库当前表述",
    "",
    source.claim,
    "",
    "### 复核清单（交给 Agent）",
    "",
    `- [ ] 打开原文核实：变化是否影响 \`${source.dataset}\` 的事实（名单 / 数量 / 日期 / 口岸）`,
    "- [ ] 图片或附件有变化时，先人工打开确认内容，再判断是否需要改数据",
    "- [ ] 对照 `src/data/*.ts`、`content-zh.ts` 与 `pulse.ts` 的现行表述",
    "- [ ] 产出变更方案；政策类不确定项打 `needs-official-confirmation`，不自行下结论",
    "- [ ] 不修改 `eval/`、测试与 CI；全部通过后开 PR，由人终审",
  ].join("\n");
  return { title, body };
}

const ISSUE_TITLE_PREFIX = "[Source change]";
/** Intake label consumed by the triage state machine (plan §6.1). */
const ISSUE_LABEL = "source-change";

async function githubRequest(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "china-travel-copilot-watch",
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

/**
 * One open issue per changed source — a weekly re-run must not create duplicates.
 * The snapshot baseline is refreshed deliberately (with `--init`) inside the fix PR,
 * so until then the same change keeps being reported; that is why we dedupe.
 */
async function openOrUpdateIssue(report) {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token || !repository) throw new Error("GITHUB_TOKEN and GITHUB_REPOSITORY are required");

  const [owner, repo] = repository.split("/");
  const title = `${ISSUE_TITLE_PREFIX} ${report.dataset} — ${report.label}`;
  const body = [
    report.draft.body,
    "",
    "---",
    "_`.github/workflows/watch-sources.yml` 每周自动巡检生成；变化证据见上方 diff。核实并合并内容修复后，请在同一次 PR 里运行 `node scripts/watch-sources.mjs --init` 刷新 `eval/.snapshots/` 基线，否则下周会重复报同一变化。_",
  ].join("\n");

  const openIssues = await githubRequest(`/repos/${owner}/${repo}/issues?state=open&per_page=100`, {
    token,
  });
  const existing = openIssues.find((issue) => issue.title === title);
  if (existing) return { action: "already-open", number: existing.number, url: existing.html_url };

  const created = await githubRequest(`/repos/${owner}/${repo}/issues`, {
    method: "POST",
    token,
    body: { title, body, labels: [ISSUE_LABEL] },
  });
  return { action: "created", number: created.number, url: created.html_url };
}

const FAILURE_ISSUE_TITLE = `${ISSUE_TITLE_PREFIX} 官方来源巡检抓取失败 — 需修复来源或重跑`;

/**
 * A red Actions run is easy to miss (2026-12-21: CAAC link-rot 404 + a transient
 * tax-bureau timeout failed the run with no issue opened). Turn fetch failures
 * into a single deduplicated issue so the blind spot is visible in the Issues tab.
 */
export function buildFailureIssue(errors, reports, { generatedAt = new Date().toISOString(), runUrl = "" } = {}) {
  const cell = (value) => String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  const body = [
    "本周 `watch-sources.yml` 巡检**不完整**：以下来源抓取失败，未与快照比对（其余来源已正常比对）。",
    "",
    "| 失败来源 | 错误 |",
    "| --- | --- |",
    ...errors.map((error) => `| \`${cell(error.id)}\` | ${cell(error.message)} |`),
    "",
    `- 时间：${generatedAt}`,
    `- 成功比对：${reports.length} / ${reports.length + errors.length} 个来源`,
    ...(runUrl ? [`- Actions run：${runUrl}`] : []),
    "",
    "失败来源的快照仍停留在上次基线；若本周有政策更新，可能未被发现。",
    "",
    "### 处理清单（交给 Agent）",
    "",
    "- [ ] 先跑 `node scripts/watch-sources.mjs` 或重跑 `watch-sources.yml`：区分暂时性网络错误（5xx/超时）与页面 404/改版",
    "- [ ] 404/改版：找到官方新地址，更新 `eval/sources.json`、对应 `src/data/*.ts` 与 `eval/facts.json` 的 `officialSourceUrl`，并在同一 PR 运行 `node scripts/watch-sources.mjs --init` 刷新快照",
    "- [ ] 若涉及规则/事实变化：按 `docs/agent-playbook.md` 的「来源链接失效」案例处理，在 `/pulse` 或 SOP 记录；**未生效的草案不得写成现行规则**",
    "- [ ] 修复合并后关闭本 Issue；若只是暂时性网络错误，重跑通过后也请关闭并说明",
  ].join("\n");
  return { title: FAILURE_ISSUE_TITLE, body, labels: [ISSUE_LABEL] };
}

async function openOrUpdateFailureIssue(payload) {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token || !repository) throw new Error("GITHUB_TOKEN and GITHUB_REPOSITORY are required");

  const [owner, repo] = repository.split("/");
  const openIssues = await githubRequest(`/repos/${owner}/${repo}/issues?state=open&per_page=100`, {
    token,
  });
  const existing = openIssues.find((issue) => issue.title === payload.title);
  if (existing) return { action: "already-open", number: existing.number, url: existing.html_url };

  const created = await githubRequest(`/repos/${owner}/${repo}/issues`, {
    method: "POST",
    token,
    body: { title: payload.title, body: payload.body, labels: payload.labels },
  });
  return { action: "created", number: created.number, url: created.html_url };
}

function formatReport(reports, errors, { changed, simulatedId, simulatedImageId }) {
  const demo = simulatedId
    ? ` · 【演示：模拟 ${simulatedId} 正文变化】`
    : simulatedImageId
      ? ` · 【演示：模拟 ${simulatedImageId} 图片变化】`
      : "";
  const lines = [
    "=== 官方来源巡检（scripts/watch-sources.mjs） ===",
    `快照目录: eval/.snapshots/ · 来源数: ${reports.length}${demo}`,
    "",
  ];
  for (const report of reports) {
    const icon = { unchanged: "✅", changed: "⚠️", "first-run": "·" }[report.status];
    const assets = `图${report.images.length}/附件${report.attachments.length}`;
    lines.push(
      `${icon} ${report.id.padEnd(24)} ${report.dataset.padEnd(9)} ${report.status.padEnd(10)} ${report.currentHash.slice(0, 12)}  ${assets}  ${report.fetchedAt}`
    );
  }
  lines.push("");
  const firstRun = reports.filter((report) => report.status === "first-run").length;
  if (changed.length === 0) {
    lines.push(
      firstRun > 0
        ? `结论：首次运行，已写入 ${firstRun} 个基准快照（含正文 + 内容图 + 附件）；无需开 Issue。`
        : "结论：所有来源的正文、内容图与附件均与上次快照一致，无需开 Issue。"
    );
  } else {
    lines.push(`结论：${changed.length} 个来源发生变化 → 应自动开 Issue 交给 Agent 核实。`, "");
    for (const report of changed) {
      lines.push(`--- Issue 草稿：${report.id} ---`);
      lines.push(`标题: ${report.draft.title}`);
      lines.push(report.draft.body);
      lines.push("");
    }
  }
  const warnings = reports.flatMap((report) =>
    report.assetWarnings.map((warning) => ({ id: report.id, ...warning }))
  );
  if (warnings.length > 0) {
    lines.push("资产抓取警告（不影响正文判定，但该资产本次无法比对）：");
    for (const warning of warnings) {
      lines.push(`  ⚠ ${warning.id} [${warning.kind}] ${warning.url} — ${warning.message}`);
    }
  }
  if (errors.length > 0) {
    lines.push("页面抓取失败：");
    for (const error of errors) lines.push(`  ✗ ${error.id} — ${error.message}`);
  }
  return lines.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const args = new Set(argv.filter((arg) => arg.startsWith("--")));
  const simulateIndex = argv.indexOf("--simulate-change");
  const simulatedId = simulateIndex >= 0 ? argv[simulateIndex + 1] : null;
  const simulateImageIndex = argv.indexOf("--simulate-image-change");
  const simulatedImageId = simulateImageIndex >= 0 ? argv[simulateImageIndex + 1] : null;
  const openIssue = args.has("--open-issue");
  const dryRun = args.has("--dry-run");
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
      const assets = await fingerprintAssets(source.url, html);
      const path = snapshotPath(source.id);
      const previous = existsSync(path) ? loadJson(path) : null;

      // Demo-only: pretend the snapshot used to be different, without touching files.
      let oldText = previous?.text;
      let previousHash = previous?.hash;
      let previousFetchedAt = previous?.fetchedAt;
      let previousImages = previous?.images;
      if (simulatedId === source.id && previous) {
        oldText = previous.text
          .split("\n")
          .filter((line) => !/57国|65个开放口岸|2026年12月31日24时/.test(line))
          .join("\n");
        previousHash = sha256(oldText);
        previousFetchedAt = "2026-11-29T00:00:00.000Z · 模拟";
      }
      if (simulatedImageId === source.id && Array.isArray(previous?.images)) {
        const target = previous.images.find((image) => image.content) ?? previous.images[0];
        if (target) {
          previousImages = previous.images.map((image) =>
            image.url === target.url ? { ...image, hash: sha256("simulated-image-change") } : image
          );
          previousFetchedAt = `${previousFetchedAt ?? "（旧快照）"} · 图片模拟`;
        }
      }

      const textChanged = oldText != null && oldText !== text;
      const hasAssetBaseline = Boolean(previous && Array.isArray(previous.images));
      const imageDiff = hasAssetBaseline
        ? diffAssets(previousImages, assets.images, { contentOnly: true })
        : { added: [], removed: [], changed: [] };
      const attachmentDiff = hasAssetBaseline
        ? diffAssets(previous.attachments, assets.attachments, {
            ignoreHashChanges: source.attachmentHash === false,
          })
        : { added: [], removed: [], changed: [] };
      const assetsChanged = assetCount(imageDiff) > 0 || assetCount(attachmentDiff) > 0;
      const status =
        previous == null ? "first-run" : textChanged || assetsChanged ? "changed" : "unchanged";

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
        textChanged,
        added: [],
        removed: [],
        images: assets.images,
        attachments: assets.attachments,
        assetWarnings: assets.warnings,
        imageDiff,
        attachmentDiff,
      };

      if (status === "changed") {
        if (textChanged) {
          const diff = diffLines(oldText, text);
          report.added = diff.added;
          report.removed = diff.removed;
        }
        report.draft = issueDraft(source, report);
      }
      reports.push(report);

      if (args.has("--init")) {
        writeFileSync(
          path,
          `${JSON.stringify(
            {
              id: source.id,
              url: source.url,
              fetchedAt,
              hash: currentHash,
              text,
              images: assets.images,
              attachments: assets.attachments,
            },
            null,
            2
          )}\n`
        );
      }
    } catch (error) {
      errors.push({ id: source.id, message: errorMessage(error) });
    }
  }

  const changed = reports.filter((report) => report.status === "changed");
  const output = args.has("--json")
    ? JSON.stringify({ simulatedId, simulatedImageId, reports, errors }, null, 2)
    : formatReport(reports, errors, { changed, simulatedId, simulatedImageId });
  console.log(output);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${output}\n`);

  if (changed.length > 0 && !args.has("--init")) {
    if (dryRun) {
      console.log(
        `\n[dry-run] 将开/更新 ${changed.length} 个 Issue：${changed.map((report) => report.id).join(", ")}`
      );
    } else if (openIssue) {
      for (const report of changed) {
        try {
          const result = await openOrUpdateIssue(report);
          console.log(
            `[Source change] ${report.id}: ${result.action}${result.url ? ` ${result.url}` : ""}`
          );
        } catch (error) {
          errors.push({ id: report.id, message: `issue: ${errorMessage(error)}` });
        }
      }
    }
  }

  if (errors.length > 0 && !args.has("--init")) {
    const runUrl =
      process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
        ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
        : "";
    if (dryRun) {
      const draft = buildFailureIssue(errors, reports, { runUrl });
      console.log(`\n[dry-run] 将开/更新抓取失败 Issue：${draft.title}`);
    } else if (openIssue) {
      try {
        const result = await openOrUpdateFailureIssue(buildFailureIssue(errors, reports, { runUrl }));
        console.log(
          `[Source change] 抓取失败 Issue: ${result.action}${result.url ? ` ${result.url}` : ""}`
        );
      } catch (error) {
        console.error(`抓取失败 Issue 创建失败: ${errorMessage(error)}`);
      }
    }
  }

  if (errors.length > 0) process.exitCode = 1;
  else if (changed.length > 0 && !args.has("--init") && !openIssue) process.exitCode = 2;
}

const isDirectRun =
  Boolean(process.argv[1]) && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(errorMessage(error));
    process.exit(1);
  });
}
