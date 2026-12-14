import type { RuleDataset } from "./verified";

/**
 * Runtime policy-window guard (PRD §7.2 risk #1; agent-loop plan P3 "跨年切换").
 *
 * Some curated facts depend on an official window that closes on a fixed date
 * (the 30-day unilateral visa-free policy, extended by MFA's 2026-12-01 notice
 * to 2028-12-31 24:00 Beijing time). A purely static site plus a cached PWA can
 * keep showing "visa-free" after that deadline, so the deadline itself is stored
 * here as an ISO instant and evaluated against the clock at render time:
 *
 *  - `open`     — nothing to show;
 *  - `expiring` — within `warnWithinDays` of the close; show a verification banner;
 *  - `expired`  — the data may be stale; show a "verify before travel" warning.
 *
 * The guard never decides policy: it only says "verify with the official source".
 * When a new official notice is verified, update `endsAt` (or remove the window)
 * in the same data PR, then refresh this file's tests.
 */
export type PolicyWindowStatus = "open" | "expiring" | "expired";

export interface PolicyWindow {
  id: string;
  /** English label; zh copy lives under `policyWindow.windows.<id>` in the locale packs. */
  label: string;
  /** ISO instant the official window closes (2028-12-31 24:00 Beijing = 16:00Z). */
  endsAt: string;
  dataset: RuleDataset;
  /** Passport codes whose curated entry rule depends on this window. */
  affectedPassports: readonly string[];
  /** Show the runtime warning this many days before `endsAt`. */
  warnWithinDays: number;
  officialSourceUrl: string;
}

export const POLICY_WINDOWS: readonly PolicyWindow[] = [
  {
    id: "visa-free-unilateral-2028",
    label: "30-day unilateral visa-free window (49 of 50 listed countries)",
    // 2028-12-31 24:00 Beijing time === 2028-12-31 16:00 UTC.
    endsAt: "2028-12-31T16:00:00Z",
    dataset: "visa",
    affectedPassports: [
      "GB",
      "CA",
      "AU",
      "NZ",
      "FR",
      "DE",
      "IT",
      "ES",
      "JP",
      "KR",
      "SA",
      "OM",
      "KW",
      "BH",
      "BR",
    ],
    warnWithinDays: 30,
    officialSourceUrl:
      "https://www.mfa.gov.cn/wjbzwfwpt/kzx/tzgg/202612/t20261201_12070696.html",
  },
];

const DAY_MS = 86_400_000;

export interface PolicyWindowState {
  window: PolicyWindow;
  status: PolicyWindowStatus;
  /** Whole UTC calendar days until the close date (0 on the final day). */
  daysUntilClose: number;
}

function utcDayStart(now: Date): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export function getPolicyWindowState(
  window: PolicyWindow,
  now: Date = new Date()
): PolicyWindowState {
  const endsAt = Date.parse(window.endsAt);
  if (Number.isNaN(endsAt)) throw new Error(`invalid policy window endsAt: ${window.endsAt}`);
  const remainingMs = endsAt - now.getTime();
  const status: PolicyWindowStatus =
    remainingMs <= 0
      ? "expired"
      : remainingMs <= window.warnWithinDays * DAY_MS
        ? "expiring"
        : "open";
  const closeDay = Date.parse(`${window.endsAt.slice(0, 10)}T00:00:00Z`);
  const daysUntilClose = Math.max(0, Math.round((closeDay - utcDayStart(now)) / DAY_MS));
  return { window, status, daysUntilClose };
}

export function listPolicyWindowStates(now: Date = new Date()): PolicyWindowState[] {
  return POLICY_WINDOWS.map((window) => getPolicyWindowState(window, now));
}

/** Windows the UI should warn about (expiring within 30 days, or already closed). */
export function getActivePolicyWindowWarnings(now: Date = new Date()): PolicyWindowState[] {
  return listPolicyWindowStates(now).filter((state) => state.status !== "open");
}

/** Warning for one passport, or `null` when it is unaffected or the window is open. */
export function getPassportPolicyWindowWarning(
  passportCountry: string,
  now: Date = new Date()
): PolicyWindowState | null {
  const code = passportCountry.trim().toUpperCase();
  for (const window of POLICY_WINDOWS) {
    if (!window.affectedPassports.includes(code)) continue;
    const state = getPolicyWindowState(window, now);
    if (state.status !== "open") return state;
  }
  return null;
}
