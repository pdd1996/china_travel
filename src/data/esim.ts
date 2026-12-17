import type { EsimOption } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.esim;

/**
 * P0-2 eSIM comparison matrix.
 * `bypassesFirewall` = the plan's traffic exits outside mainland China (roaming profile).
 * A mainland-local data plan does NOT bypass the firewall.
 *
 * 2026-12-17 prep review (January batch): Trip.com's "Mainland China 5G" listing is a
 * roaming travel eSIM (not a local SIM) and Nomad states purchases/top-ups are not
 * possible inside mainland China; Revolut's page is bot-blocked and stays at the
 * 2026-10-28 dataset date until the January full review.
 */
export const ESIM_OPTIONS: EsimOption[] = [
  {
    id: "trip-china-travel",
    provider: "Trip.com",
    planName: '"China travel" roaming eSIM',
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: true,
    notes:
      "Roaming travel eSIM that exits via Hong Kong/Singapore: Gmail, Maps, Instagram and YouTube generally work without a VPN. TikTok is inconsistent because of its own regional restrictions. Top-ups and plan extensions go through Trip.com's app/website.",
    lastVerified: "2026-12-17",
    redditRef: "1xdruef",
    officialSourceUrl: "https://www.trip.com/guide/phone/china-esim.html",
  },
  {
    id: "trip-mainland-5g",
    provider: "Trip.com",
    planName: '"Mainland China 5G" travel eSIM (roaming)',
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: true,
    notes:
      "Despite the name, this is a roaming travel eSIM, not a local SIM: Trip.com routes data outside mainland China, so Google Maps and ChatGPT work without a separate VPN. It connects to China Mobile/Unicom/Telecom; high daily allowances (e.g. 100GB/day) can be throttled to ~10 Mbps, and TikTok varies by listing. Top-ups via Trip.com.",
    lastVerified: "2026-12-17",
    redditRef: "1xdruef",
    officialSourceUrl: "https://www.trip.com/guide/phone/china-esim.html",
  },
  {
    id: "nomad-china",
    provider: "Nomad",
    planName: "China eSIM (Unicom / Telecom)",
    bypassesFirewall: true,
    tiktokWorks: "no",
    topUpInsideChina: false,
    notes:
      "Routes data outside mainland China (no VPN needed for Instagram/YouTube/Gmail), running on China Unicom / China Telecom. Buy and install before you fly: Nomad says purchases and top-ups are not possible once you are inside mainland China. TikTok frequently reports 'No internet connection' even with a VPN — keep a second eSIM or hotel Wi-Fi as a fallback.",
    lastVerified: "2026-12-17",
    redditRef: "1xg3heo",
    officialSourceUrl: "https://www.nomadesim.com/china-eSIM",
  },
  {
    id: "airalo-china",
    provider: "Airalo",
    planName: "China eSIM",
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: true,
    notes:
      "Roaming profile (Chinacom via China Unicom; data exits via Hong Kong/Singapore): most Google services load without a VPN. Speeds vary by province and high daily caps can throttle. Top-ups are available in the Airalo app before and after purchase.",
    lastVerified: "2026-12-17",
    redditRef: "1xdruef / 1xg3heo",
    officialSourceUrl: "https://www.airalo.com/china-esim",
  },
  {
    id: "revolut-esim",
    provider: "Revolut",
    planName: "Revolut eSIM (China pack)",
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: false,
    notes:
      "Handy if you already bank with Revolut, but the Chinese roaming pack is not always available and top-ups inside China are limited. Expect inconsistent TikTok access.",
    lastVerified: VERIFIED,
    redditRef: "1xfrt2s",
    officialSourceUrl: "https://www.revolut.com/",
  },
];
