/**
 * Regression assertion for Issue #1 — the 2026-12 unilateral visa-free window.
 *
 * The bug: the repo re-verified the window on 2026-11-29 and correctly found "no
 * extension yet", but MFA published the extension on **2026-12-01** as a *new*
 * notice page that the 3-page sentinel did not watch. The data kept advertising a
 * 2026-12-31 expiry for nine days.
 *
 * This test pins the fix so the same class of error cannot silently return:
 *  - no curated visa note may still claim the old 2026-12-31 expiry;
 *  - the extension must be published on /pulse with the official MFA notice;
 *  - the policy watch item and the dataset review date must move with it.
 *
 * Do not delete this file to make a data edit pass: change the expectations only
 * with a fresh official notice and a maintainer-approved `allow-eval-change` PR.
 */
import { describe, expect, it } from "vitest";
import { PULSE_ZH } from "../../src/data/content-zh";
import { PULSE_UPDATES } from "../../src/data/pulse";
import { DATASET_LAST_VERIFIED } from "../../src/data/verified";
import { VISA_ENTRY_RULES } from "../../src/data/visa";
import { WATCH_ITEMS } from "../../scripts/rule-review-reminder.mjs";

/** MFA notice of 2026-12-01: 49 countries extended to 2028-12-31 24:00. */
const EXTENSION_NOTICE_URL = "t20261201_12070696";
const EXTENDED_WINDOW = "2028-12-31";
const OLD_WINDOW = "2026-12-31";
const EXTENSION_REVIEW_DATE = "2026-12-10";

describe("Issue #1 regression: unilateral visa-free window extension", () => {
  it("no curated visa note still advertises the old 2026-12-31 expiry", () => {
    const stale = VISA_ENTRY_RULES.filter((rule) => rule.notes.includes(OLD_WINDOW)).map(
      (rule) => rule.passportCountry
    );
    expect(stale, `stale 2026-12-31 window still in: ${stale.join(", ")}`).toEqual([]);

    const extended = VISA_ENTRY_RULES.filter((rule) => rule.notes.includes(EXTENDED_WINDOW));
    expect(extended.length).toBeGreaterThanOrEqual(15);
  });

  it("publishes the extension with the official MFA notice in both languages", () => {
    const update = PULSE_UPDATES.find((item) => item.id === "visa-free-window-extension-2028");
    expect(update, "visa-free-window-extension-2028 pulse entry is missing").toBeDefined();
    expect(update?.officialSourceUrl).toContain(EXTENSION_NOTICE_URL);
    expect(update?.lastVerified).toBe(EXTENSION_REVIEW_DATE);
    expect(PULSE_ZH["visa-free-window-extension-2028"]?.summary).toContain(EXTENDED_WINDOW);
    // The superseded "runs only to 2026-12-31" warning entry must be gone.
    expect(PULSE_UPDATES.some((item) => item.id === "visa-free-window-2026")).toBe(false);
  });

  it("moves the policy watch item to the extended deadline and stamps the dataset", () => {
    expect(WATCH_ITEMS.some((item) => item.date === EXTENDED_WINDOW)).toBe(true);
    expect(WATCH_ITEMS.some((item) => item.date === OLD_WINDOW)).toBe(false);
    expect(DATASET_LAST_VERIFIED.visa >= EXTENSION_REVIEW_DATE).toBe(true);
  });
});
