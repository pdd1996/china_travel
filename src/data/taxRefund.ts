import type { ExitPortOption, TaxRefundPolicy } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.taxRefund;

/** Revised refund measures (2025 No.11): 200 RMB threshold, 90-day departure window. */
const STA = "https://fgk.chinatax.gov.cn/zcfgk/c100012/c5240071/content.html";

/**
 * P1-2 departure / instant tax-refund policy, reviewed 2026-11-27.
 *  - minimum spend lowered to 200 RMB (per store, same day) by the 2025 rules;
 *  - refund rate 11% minus handling fee; goods must leave within 90 days;
 *  - instant refund ("即买即退") requires a credit-card pre-authorisation and the
 *    unified 2026 rules give a 28-day departure window after the in-store refund.
 * Rules stay conservative; the engine tells travellers to confirm thresholds at
 * the store and with customs.
 */
export const TAX_REFUND_POLICY: TaxRefundPolicy = {
  minSpendPerStoreRmb: 200,
  refundRatePct: 11,
  handlingFeePct: 2,
  departureRefundMaxDays: 90,
  instantRefundMaxDays: 28,
  instantRefundRequiresPhysicalCard: true,
  lastVerified: VERIFIED,
  officialSourceUrl: STA,
};

/** Exit routes the wizard can reason about; mirrors `TaxRefundInput["exitPort"]`. */
export const EXIT_PORTS: ExitPortOption[] = [
  {
    id: "mainland_airport",
    label: "Mainland airport departure (e.g. PVG, PEK, CAN)",
    supportsTaxRefund: true,
    note: "Customs refund counters sit before security in the international departure hall. Arrive 30–45 minutes earlier than usual.",
  },
  {
    id: "shenzhen_to_hk_land_or_rail",
    label: "Shenzhen → Hong Kong by land or high-speed rail",
    supportsTaxRefund: true,
    note: "Only designated Shenzhen exit ports with customs refund counters can verify goods. Confirm the exact port before you cross — once you are in Hong Kong the mainland refund cannot be processed.",
  },
  {
    id: "other_land",
    label: "Other land border crossing",
    supportsTaxRefund: false,
    note: "Tax-refund customs verification is not available at every land port; check the port in advance or route through an airport/designated Shenzhen port instead.",
  },
];

/** Extra guidance specific to the Shenzhen → Hong Kong exit path. */
export const SHENZHEN_EXIT_NOTE =
  "Shenzhen has multiple border crossings (Luohu, Futian, Huanggang, Shenzhen Bay, West Kowloon HSR). Refund verification is only available where customs operates a refund counter — verify the port on the Shenzhen customs site before you leave the mainland.";
