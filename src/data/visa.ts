import type { NationalityVisaRule } from "../types/china-travel";
import { VERIFIED } from "./verified";

const NIA = "https://www.nia.gov.cn/";

/**
 * Curated entry policy per passport country (P0-1).
 *
 * Conservative by design: `visaFreeEntryDays: 0` means "not captured in this table",
 * never "you definitely need a visa". The engine always appends a "verify with NIA"
 * disclaimer, and every card links to the official source.
 */
export const VISA_ENTRY_RULES: NationalityVisaRule[] = [
  {
    passportCountry: "US",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "US passports are on the 240-hour transit visa-free list but have no unilateral visa-free entry. A -> China -> A round trip does NOT qualify; you need a third country/region (Hong Kong or Macau count) on one leg.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "GB",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "UK passports qualify for the 240-hour TWOV programme; onward travel must be to a third country/region, not back to the UK.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "CA",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Canadian passports are on the 240-hour TWOV list. Confirm the arrival port is one of the designated TWOV ports.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "AU",
    visaFreeEntryDays: 15,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Australia has been on China's unilateral visa-free list (15 days captured here). Recent policy extensions may raise the limit — verify the current window before booking a longer stay.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "NZ",
    visaFreeEntryDays: 15,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "New Zealand is on the unilateral visa-free list (15 days captured here). Confirm the latest limit with NIA.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "FR",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "France is covered by China's unilateral 30-day visa-free entry. Count the days carefully: overstaying is treated seriously.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "DE",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Germany is covered by China's unilateral 30-day visa-free entry. The stay counter starts on the day after arrival.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "IT",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Italy is covered by China's unilateral 30-day visa-free entry (verify the current policy window).",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "ES",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Spain is covered by China's unilateral 30-day visa-free entry (verify the current policy window).",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "JP",
    visaFreeEntryDays: 15,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Japan has visa-free entry arrangements (15 days captured here; recent extensions may allow longer). Verify the current limit before longer trips.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "KR",
    visaFreeEntryDays: 15,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "South Korea has visa-free entry arrangements (15 days captured here). Verify the current limit with NIA.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "SG",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Singapore has a mutual visa-exemption agreement with China (30 days for ordinary passports).",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "MY",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Malaysia has a mutual visa-exemption arrangement with China — currently 30 days for ordinary passports.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "TH",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Thailand has a mutual visa-exemption arrangement with China — currently 30 days for ordinary passports.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "PH",
    visaFreeEntryDays: 0,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Philippines passports are NOT on the curated 240-hour TWOV list. A 24-hour direct transit that stays airside may still be possible; confirm with the airline and NIA before booking a two-leg itinerary.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "IN",
    visaFreeEntryDays: 0,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Indian passports are not on the curated 240-hour TWOV list. Short airside transfers may still work; verify port eligibility with NIA before booking.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "BR",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Brazil is on the 240-hour TWOV list. Onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
];

/** Countries the engine can reason about; anything else gets a "verify manually" answer. */
export const CURATED_PASSPORT_COUNTRIES = new Set(
  VISA_ENTRY_RULES.map((rule) => rule.passportCountry)
);
