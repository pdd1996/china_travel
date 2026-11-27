import { describe, expect, it } from "vitest";
import {
  DATASET_LABELS,
  DATASET_LAST_VERIFIED,
  DATASET_ORDER,
  FAQ_LAST_VERIFIED,
  listRefreshedDatasets,
  RULE_LIBRARY_LAST_VERIFIED,
  RULE_LIBRARY_LATEST_VERIFIED,
} from "./verified";

describe("per-dataset review dates", () => {
  it("gives every dataset a valid ISO review date and a label", () => {
    expect(DATASET_ORDER).toHaveLength(9);
    for (const dataset of DATASET_ORDER) {
      expect(Number.isNaN(Date.parse(DATASET_LAST_VERIFIED[dataset]))).toBe(false);
      expect(DATASET_LABELS[dataset].length).toBeGreaterThan(0);
    }
  });

  it("derives the library date from the oldest dataset and tracks the latest", () => {
    const dates = Object.values(DATASET_LAST_VERIFIED);
    expect(RULE_LIBRARY_LAST_VERIFIED).toBe([...dates].sort()[0]);
    expect(RULE_LIBRARY_LATEST_VERIFIED).toBe([...dates].sort().at(-1));
    expect(RULE_LIBRARY_LAST_VERIFIED <= RULE_LIBRARY_LATEST_VERIFIED).toBe(true);
  });

  it("lists refreshed datasets newest-first and matches the latest date", () => {
    const refreshed = listRefreshedDatasets();
    const expected = Object.entries(DATASET_LAST_VERIFIED)
      .filter(([, date]) => date > RULE_LIBRARY_LAST_VERIFIED)
      .length;
    expect(refreshed).toHaveLength(expected);
    for (const item of refreshed) {
      expect(item.date).toBe(DATASET_LAST_VERIFIED[item.dataset]);
    }
    for (let index = 1; index < refreshed.length; index += 1) {
      expect(refreshed[index - 1].date >= refreshed[index].date).toBe(true);
    }
  });

  it("keeps the FAQ review date valid and no older than the newest rule review", () => {
    expect(Number.isNaN(Date.parse(FAQ_LAST_VERIFIED))).toBe(false);
    expect(FAQ_LAST_VERIFIED >= RULE_LIBRARY_LAST_VERIFIED).toBe(true);
  });
});
