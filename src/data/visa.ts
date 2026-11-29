import type { NationalityVisaRule } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.visa;

/** 240-hour TWOV policy interpretation (57 countries / 65 ports / 24 provinces, 2026-08-20). */
const NIA = "https://www.nia.gov.cn/n741440/n741577/c1731205/content.html";
/**
 * Unilateral visa-free list (50 countries / 30 days, as of 2026-02-17).
 * 48 of the 50 windows expire 2026-12-31 (Russia runs to 2027-12-31, Brunei is open-ended);
 * re-checked 2026-11-29 against the MFA notice list — no extension had been published yet.
 */
const NIA_VISA_FREE = "https://www.nia.gov.cn/n741440/n741577/c1731154/content.html";

/**
 * Curated entry policy per passport country (P0-1).
 *
 * Reviewed 2026-11-29 against:
 *  - NIA 240-hour TWOV policy page (2026-08-20): 57 countries, 65 ports in 24 provinces;
 *  - NIA unilateral visa-free list (2026-02-17): 50 countries / 30 days; 48 windows run to
 *    2026-12-31 (Russia 2027-12-31, Brunei open-ended);
 *  - MFA notice list (checked 2026-11-29, latest notice 2026-11-26): the 2025-11-03
 *    extension remains the latest visa-free notice — no renewal beyond 2026-12-31 has been
 *    announced, so confirm any extension before travelling after that date.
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
      "US passports are on the 57-country 240-hour transit visa-free list but have no unilateral visa-free entry. A -> China -> A round trip does NOT qualify; you need a third country/region (Hong Kong and Macau count) on one leg.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "GB",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "UK passports have 30-day unilateral visa-free entry and are also on the 240-hour TWOV list. The unilateral visa-free window currently runs to 2026-12-31 — confirm any extension before travel after that date.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "CA",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Canadian passports have 30-day unilateral visa-free entry (window currently to 2026-12-31) and are on the 240-hour TWOV list. For TWOV the onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "AU",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Australia is on China's unilateral 30-day visa-free list (window currently to 2026-12-31) and the 57-country TWOV list. Count the stay from the day after arrival.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "NZ",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "New Zealand is on China's unilateral 30-day visa-free list (window currently to 2026-12-31) and the 57-country TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "FR",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "France is covered by China's unilateral 30-day visa-free entry (window currently to 2026-12-31). The stay counter starts the day after arrival; overstaying is treated seriously.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "DE",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Germany is covered by China's unilateral 30-day visa-free entry (window currently to 2026-12-31). The stay counter starts the day after arrival.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "IT",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Italy is covered by China's unilateral 30-day visa-free entry (window currently to 2026-12-31).",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "ES",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Spain is covered by China's unilateral 30-day visa-free entry (window currently to 2026-12-31).",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "JP",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Japan is on China's unilateral 30-day visa-free list (window currently to 2026-12-31) and the 57-country TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "KR",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "South Korea is on China's unilateral 30-day visa-free list (window currently to 2026-12-31) and the 57-country TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "SG",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Singapore has a mutual visa-exemption agreement with China (30 days for ordinary passports) and is on the 240-hour TWOV list. The mutual agreement is separate from the unilateral list that currently expires 2026-12-31.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "MY",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Malaysia has a mutual visa-exemption arrangement (30 days for ordinary passports), but Malaysia is NOT on the 240-hour TWOV list — do not plan a long China transit on the TWOV assumption.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "TH",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Thailand has a mutual visa-exemption arrangement (30 days for ordinary passports), but Thailand is NOT on the 240-hour TWOV list — a China transit cannot rely on TWOV.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "BN",
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Brunei has unilateral visa-free entry with no expiry date (30 days) and is on the 240-hour TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "SA",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Saudi Arabia is on China's unilateral 30-day visa-free list (window currently to 2026-12-31); it is not on the 240-hour TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "OM",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Oman is on China's unilateral 30-day visa-free list (window currently to 2026-12-31); it is not on the 240-hour TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "KW",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Kuwait is on China's unilateral 30-day visa-free list (window currently to 2026-12-31); it is not on the 240-hour TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "BH",
    visaFreeEntryDays: 30,
    twovEligible: false,
    twovMaxHours: 240,
    notes:
      "Bahrain is on China's unilateral 30-day visa-free list (window currently to 2026-12-31); it is not on the 240-hour TWOV list.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
  {
    passportCountry: "AE",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "UAE passports are on the 57-country 240-hour TWOV list (no unilateral visa-free entry captured here). Onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "QA",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Qatar is on the 57-country 240-hour TWOV list. Onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "ID",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Indonesia is on the 57-country 240-hour TWOV list. Onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "VN",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Vietnam was added to the 240-hour TWOV list (announcement effective 2026). Onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA,
  },
  {
    passportCountry: "KG",
    visaFreeEntryDays: 0,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Kyrgyzstan was added to the 240-hour TWOV list (announcement effective 2026). Onward travel must be to a third country/region.",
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
    visaFreeEntryDays: 30,
    twovEligible: true,
    twovMaxHours: 240,
    notes:
      "Brazil is on China's unilateral 30-day visa-free list (window currently to 2026-12-31) and the 57-country 240-hour TWOV list. For TWOV, onward travel must be to a third country/region.",
    lastVerified: VERIFIED,
    officialSourceUrl: NIA_VISA_FREE,
  },
];

/** Countries the engine can reason about; anything else gets a "verify manually" answer. */
export const CURATED_PASSPORT_COUNTRIES = new Set(
  VISA_ENTRY_RULES.map((rule) => rule.passportCountry)
);
