/**
 * Single source of truth for when the curated rule library was last reviewed
 * (PRD §7.2: every rule must carry a "Last Verified" date).
 *
 * Bump this date after re-checking the datasets against official sources, and add
 * a matching entry to `src/data/pulse.ts` so users can see what changed.
 */
export const RULE_LIBRARY_LAST_VERIFIED = "2026-10-28";

/** Short alias used by the dataset tables in this folder. */
export const VERIFIED = RULE_LIBRARY_LAST_VERIFIED;
