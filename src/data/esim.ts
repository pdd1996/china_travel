import type { EsimOption } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.esim;

/**
 * P0-2 eSIM comparison matrix.
 * `bypassesFirewall` = the plan's traffic exits outside mainland China (roaming profile).
 * A mainland-local data plan does NOT bypass the firewall.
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
      "Roaming profile that exits via Hong Kong/Singapore: Gmail, Maps, Instagram and YouTube generally work without a VPN. TikTok is inconsistent because of its own regional restrictions.",
    lastVerified: VERIFIED,
    redditRef: "1xdruef",
    officialSourceUrl: "https://www.trip.com/",
  },
  {
    id: "trip-mainland-5g",
    provider: "Trip.com",
    planName: '"Mainland China 5G" local plan',
    bypassesFirewall: false,
    tiktokWorks: "no",
    topUpInsideChina: true,
    notes:
      "A local-network plan: cheaper and faster inside China, but your traffic stays behind the Great Firewall. Budget a VPN if you need Gmail/Google/Instagram. Day passes can usually be added inside China.",
    lastVerified: VERIFIED,
    redditRef: "1xdruef",
    officialSourceUrl: "https://www.trip.com/",
  },
  {
    id: "nomad-china",
    provider: "Nomad",
    planName: "China / APAC eSIM",
    bypassesFirewall: true,
    tiktokWorks: "no",
    topUpInsideChina: true,
    notes:
      "Instagram/YouTube/Gmail work via the roaming route, but TikTok frequently reports 'No internet connection' even with a VPN. Keep a second eSIM or hotel Wi-Fi as a fallback.",
    lastVerified: VERIFIED,
    redditRef: "1xg3heo",
    officialSourceUrl: "https://www.nomadesim.com/",
  },
  {
    id: "airalo-china",
    provider: "Airalo",
    planName: "China eSIM",
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: true,
    notes:
      "Roaming profile; most Google services load without a VPN. Speeds vary by province. Top-ups are possible from inside China through the app.",
    lastVerified: VERIFIED,
    redditRef: "1xdruef / 1xg3heo",
    officialSourceUrl: "https://www.airalo.com/",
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
