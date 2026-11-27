/**
 * Rule-freshness helpers (PRD §7.2 risk #1: policy information ages fast).
 *
 * Thresholds are intentionally conservative:
 *  - `fresh`  : reviewed within the last 90 days;
 *  - `aging`  : 90–179 days old — show a soft "double-check before you travel" hint;
 *  - `stale`  : 180+ days old — show a warning and push users to the official source.
 */
export type FreshnessLevel = "fresh" | "aging" | "stale";

export const FRESHNESS_AGING_DAYS = 90;
export const FRESHNESS_STALE_DAYS = 180;

export interface Freshness {
  level: FreshnessLevel;
  /** Whole days between the verification date and `now` (never negative). */
  days: number;
  /** The original ISO date string, e.g. "2026-10-28". */
  date: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole UTC days between an ISO date (`YYYY-MM-DD`) and `now`. */
export function daysSince(isoDate: string, now: Date = new Date()): number {
  const verified = Date.parse(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(verified)) return Number.MAX_SAFE_INTEGER;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - verified) / DAY_MS));
}

export function getFreshness(lastVerified: string, now: Date = new Date()): Freshness {
  const days = daysSince(lastVerified, now);
  const level: FreshnessLevel =
    days >= FRESHNESS_STALE_DAYS ? "stale" : days >= FRESHNESS_AGING_DAYS ? "aging" : "fresh";
  return { level, days, date: lastVerified };
}

export function formatDaysAgo(days: number): string {
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/** Human label used in the freshness notice. */
export const FRESHNESS_LEVEL_LABELS: Record<FreshnessLevel, string> = {
  fresh: "Fresh",
  aging: "Due for re-check",
  stale: "Possibly out of date",
};
