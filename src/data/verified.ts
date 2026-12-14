/**
 * Single source of truth for when each curated dataset was last reviewed
 * (PRD §7.2: every rule must carry a "Last Verified" date).
 *
 * Review cycles update one dataset at a time: bump that dataset's date here, add
 * a matching entry to `src/data/pulse.ts`, and the UI automatically reflects
 * both the oldest (conservative) library date and what was re-checked since.
 */
export const DATASET_LAST_VERIFIED = {
  compliance: "2026-10-28",
  visa: "2026-12-10",
  troubleshoot: "2026-10-28",
  esim: "2026-10-28",
  itinerary: "2026-10-28",
  transit: "2026-10-28",
  emergency: "2026-10-28",
  stay: "2026-10-28",
  taxRefund: "2026-11-27",
} as const;

export type RuleDataset = keyof typeof DATASET_LAST_VERIFIED;

export const DATASET_LABELS: Record<RuleDataset, string> = {
  compliance: "Rules & packing",
  visa: "Visa & transit",
  troubleshoot: "Payments & apps",
  esim: "eSIM matrix",
  itinerary: "Itinerary diagnostics",
  transit: "Transit playbooks",
  emergency: "Hospitals & tax refund",
  stay: "Neighbourhoods",
  taxRefund: "Tax-refund policy",
};

export const DATASET_ORDER = Object.keys(DATASET_LAST_VERIFIED) as RuleDataset[];

const DATES = Object.values(DATASET_LAST_VERIFIED);

/** Oldest review date — the conservative "rule library last verified" shown in the UI. */
export const RULE_LIBRARY_LAST_VERIFIED = DATES.reduce((oldest, date) =>
  date < oldest ? date : oldest
);

/** Newest review date across the datasets (what was re-checked most recently). */
export const RULE_LIBRARY_LATEST_VERIFIED = DATES.reduce((newest, date) =>
  date > newest ? date : newest
);

/** Datasets reviewed more recently than the oldest one, newest first. */
export function listRefreshedDatasets(): { dataset: RuleDataset; label: string; date: string }[] {
  return DATASET_ORDER.filter(
    (dataset) => DATASET_LAST_VERIFIED[dataset] > RULE_LIBRARY_LAST_VERIFIED
  )
    .map((dataset) => ({
      dataset,
      label: DATASET_LABELS[dataset],
      date: DATASET_LAST_VERIFIED[dataset],
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** FAQ answers are reviewed together with the rule library's latest cycle. */
export const FAQ_LAST_VERIFIED = RULE_LIBRARY_LATEST_VERIFIED;
