#!/usr/bin/env node
/**
 * Diff-scope guard for the agent loop (plan §5.2 "L0").
 *
 * The judge must not be editable by the thing being judged: a PR that touches
 * `eval/`, CI workflows, `scripts/`, tests or the Vite/Vitest config needs a
 * human to add the `allow-eval-change` label (the workflow passes that as
 * ALLOW_EVAL_CHANGE=true). Everything else — in particular `src/data/**` — is
 * fair game for the fixing agent.
 *
 * Three deliberate exceptions keep legitimate fix PRs unblocked without
 * weakening the ruler:
 *   1. **new** regression assertions under `eval/regressions/` are allowed —
 *      DoD requires one per closed issue, and an added test can only make the
 *      ruler stricter, never weaker;
 *   2. `eval/.snapshots/**` (official-source sentinel baselines) may be
 *      refreshed in the same PR that fixes a source change — editing a
 *      snapshot to *silence* the sentinel is still visible in review;
 *   3. `eval/facts.json` is assertion *metadata* (source / verified date /
 *      severity), not assertion code — it is allowed but announced on stdout so
 *      the reviewer sees it. `eval/visible/**`, `eval/holdout/**` and edits to
 *      existing regression assertions remain protected.
 *
 * Usage:
 *   node scripts/check-diff-scope.mjs                          # origin/main...HEAD
 *   node scripts/check-diff-scope.mjs --base origin/main
 *   node scripts/check-diff-scope.mjs --files eval/x.test.ts src/data/visa.ts
 *   node scripts/check-diff-scope.mjs --files ... --allow-eval-change
 *   node scripts/check-diff-scope.mjs --worktree               # also inspect uncommitted edits
 *
 * Exit codes: 0 = allowed, 1 = protected files touched, 2 = git error.
 */
import { execFileSync } from "node:child_process";

const ALLOW_LABEL = "allow-eval-change";
const PROTECTED = [
  /^eval\//,
  /^\.github\//,
  /^scripts\//,
  /(^|\/)[^/]+\.(test|spec)\.[cm]?[jt]sx?$/,
  /^vite\.config\./,
  /^vitest\.config\./,
  /^package(-lock)?\.json$/,
  /^tsconfig.*\.json$/,
];

/** Sentinel baselines: refreshed inside the fix PR, never graded. */
const SNAPSHOT_PATTERN = /^eval\/\.snapshots\//;
/** Assertion metadata (ids / sources / verified dates), not assertion code. */
const METADATA_PATTERN = /^eval\/facts\.json$/;
/** A brand-new regression assertion (status A only — edits stay protected). */
const REGRESSION_ADDITION_PATTERN = /^eval\/regressions\/.+\.(test|spec)\.[cm]?[jt]sx?$/;

function parseArgs(argv) {
  const filesIndex = argv.indexOf("--files");
  const baseIndex = argv.indexOf("--base");
  return {
    files:
      filesIndex >= 0
        ? argv.slice(filesIndex + 1).filter((arg) => !arg.startsWith("--"))
        : null,
    base: baseIndex >= 0 ? argv[baseIndex + 1] : "origin/main",
    allow:
      argv.includes(`--${ALLOW_LABEL}`) || process.env.ALLOW_EVAL_CHANGE === "true",
    worktree: argv.includes("--worktree"),
  };
}

/**
 * `git diff --name-status` gives the add/modify distinction the exceptions need.
 * Renames and copies are treated as modifications (the new path is reported).
 */
function changedEntries(base) {
  const output = execFileSync(
    "git",
    [
      "diff",
      "--name-status",
      "--find-renames",
      "--diff-filter=ACMR",
      `${base}...HEAD`,
    ],
    { encoding: "utf8" }
  );
  return output
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("\t");
      return {
        status: (parts[0] || "M").charAt(0),
        file: (parts[parts.length - 1] || "").trim(),
      };
    });
}

function uncommittedEntries() {
  const output = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" });
  return output
    .split(/\r?\n/)
    .filter((line) => line.length > 3 && !line.startsWith("??"))
    .map((line) => {
      const code = line.slice(0, 2);
      let path = line.slice(3).trim();
      if (path.includes(" -> ")) path = path.split(" -> ").pop();
      path = path.replace(/^"|"$/g, "");
      const status = code.includes("A") ? "A" : code.includes("D") ? "D" : "M";
      return { status, file: path };
    });
}

function currentBranch() {
  return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
    encoding: "utf8",
  }).trim();
}

function mergeEntries(...lists) {
  const byFile = new Map();
  for (const list of lists) {
    for (const entry of list) {
      const normalised = entry.file.replace(/\\/g, "/");
      if (!byFile.has(normalised)) byFile.set(normalised, { ...entry, file: normalised });
    }
  }
  return [...byFile.values()];
}

function classify(entry) {
  if (SNAPSHOT_PATTERN.test(entry.file)) {
    return { allowed: true, reason: "official-source snapshot baseline" };
  }
  if (METADATA_PATTERN.test(entry.file)) {
    return { allowed: true, reason: "assertion metadata (eval/facts.json)" };
  }
  if (entry.status === "A" && REGRESSION_ADDITION_PATTERN.test(entry.file)) {
    return { allowed: true, reason: "new regression assertion" };
  }
  return { allowed: false };
}

function main() {
  const { files, base, allow, worktree } = parseArgs(process.argv.slice(2));

  // On main the commit *is* the baseline: there is no PR to police. The guard
  // exists to stop a fixing agent from editing its own grader on a PR branch.
  if (!files && (currentBranch() === "main" || currentBranch() === "master")) {
    console.log(`diff-scope: on "${currentBranch()}" (maintainer baseline) — guard applies to PR branches`);
    console.log("✓ nothing to check");
    return;
  }

  let committed;
  try {
    committed = files
      ? files.map((file) => ({ status: "M", file }))
      : changedEntries(base);
  } catch (error) {
    console.error(`diff-scope: could not read git diff against "${base}"`);
    console.error(error instanceof Error ? error.message : error);
    process.exit(2);
  }

  // A PR is a commit range, so the default check ignores the working tree.
  // `--worktree` adds uncommitted tracked edits for local pre-flight checks.
  const uncommitted = files ? [] : uncommittedEntries();
  const changed = worktree ? mergeEntries(committed, uncommitted) : mergeEntries(committed);

  const protectedEntries = changed.filter((entry) =>
    PROTECTED.some((pattern) => pattern.test(entry.file))
  );
  const preAllowed = [];
  const violations = [];
  for (const entry of protectedEntries) {
    const verdict = classify(entry);
    if (verdict.allowed) preAllowed.push({ ...entry, reason: verdict.reason });
    else violations.push(entry);
  }

  console.log(
    `diff-scope: base=${base} changed=${changed.length} allow_eval_change=${allow}${worktree ? " worktree=true" : ""}`
  );
  if (!worktree && uncommitted.length > 0) {
    console.log(
      `note: ${uncommitted.length} uncommitted tracked file(s) are not part of the PR diff (add --worktree to include them):`
    );
    for (const entry of uncommitted) console.log(`  · ${entry.file}`);
  }
  if (preAllowed.length > 0) {
    console.log("allowed without a label (review these in the diff):");
    for (const entry of preAllowed) {
      console.log(`  · ${entry.status} ${entry.file} — ${entry.reason}`);
    }
  }
  if (violations.length === 0) {
    console.log("✓ no protected files touched");
    return;
  }

  console.log("✗ protected files touched (the ruler must not edit itself):");
  for (const entry of violations) console.log(`  - ${entry.status} ${entry.file}`);
  if (allow) {
    console.log(`✓ allowed by the "${ALLOW_LABEL}" label (human approval)`);
    return;
  }
  console.log(
    `Add the "${ALLOW_LABEL}" label (human review) or revert these changes. ` +
      "Prefer fixing src/data/** instead of weakening the assertions."
  );
  process.exitCode = 1;
}

main();
