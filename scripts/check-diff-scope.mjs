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

function uncommittedTrackedFiles() {
  const output = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" });
  return output
    .split(/\r?\n/)
    .filter((line) => line.length > 3 && !line.startsWith("??"))
    .map((line) => {
      const path = line.slice(3).trim();
      const renamed = path.includes(" -> ") ? path.split(" -> ").pop() : path;
      return renamed.replace(/^"|"$/g, "");
    });
}

function changedFiles(base) {
  const output = execFileSync(
    "git",
    ["diff", "--name-only", "--diff-filter=ACMR", `${base}...HEAD`],
    { encoding: "utf8" }
  );
  return output.split(/\r?\n/).filter(Boolean);
}

function currentBranch() {
  return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
    encoding: "utf8",
  }).trim();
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
    committed = files ?? changedFiles(base);
  } catch (error) {
    console.error(`diff-scope: could not read git diff against "${base}"`);
    console.error(error instanceof Error ? error.message : error);
    process.exit(2);
  }

  // A PR is a commit range, so the default check ignores the working tree.
  // `--worktree` adds uncommitted tracked edits for local pre-flight checks.
  const uncommitted = files ? [] : uncommittedTrackedFiles();
  const changed = worktree
    ? [...new Set([...committed, ...uncommitted])]
    : committed;
  const normalised = changed.map((file) => file.replace(/\\/g, "/"));
  const violations = normalised.filter((file) =>
    PROTECTED.some((pattern) => pattern.test(file))
  );

  console.log(
    `diff-scope: base=${base} changed=${normalised.length} allow_eval_change=${allow}${worktree ? " worktree=true" : ""}`
  );
  if (!worktree && uncommitted.length > 0) {
    console.log(
      `note: ${uncommitted.length} uncommitted tracked file(s) are not part of the PR diff (add --worktree to include them):`
    );
    for (const file of uncommitted) console.log(`  · ${file}`);
  }
  if (violations.length === 0) {
    console.log("✓ no protected files touched");
    return;
  }

  console.log("✗ protected files touched (the ruler must not edit itself):");
  for (const file of violations) console.log(`  - ${file}`);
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
