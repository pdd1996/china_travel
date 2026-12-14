import type { CityId } from "../types/china-travel";

/**
 * Phase 3f — engine copy localisation seam.
 *
 * `src/lib/engines.ts` remains the canonical English source: when no `EngineI18n`
 * context is passed, every engine function returns exactly the same English prose as
 * before (guarded by the existing engine tests plus the en-parity test). Pages build a
 * context from the i18n language packs (`engines.*` templates) and from the zh data
 * overlays so generated explanations follow the UI language.
 */

/** i18next-compatible translator; `{{placeholder}}` params are interpolated into the template. */
export type EngineTranslator = (key: string, params?: Record<string, string | number>) => string;

/** Stable template ids, mirrored in `src/locales/en.json` / `zh-CN.json` under `engines.*`. */
export const ENGINE_COPY = {
  visaUnknownPassport: "engines.visa.unknownPassport",
  visaVisaFree: "engines.visa.visaFree",
  visaTwov: "engines.visa.twov",
  visaReturningToOrigin: "engines.visa.returningToOrigin",
  visaExceedsWindow: "engines.visa.exceedsWindow",
  visaNotOnTwovList: "engines.visa.notOnTwovList",
  visaVerifyManually: "engines.visa.verifyManually",
  visaPolicyWindowExpiring: "engines.visa.policyWindowExpiring",
  visaPolicyWindowExpired: "engines.visa.policyWindowExpired",
  itineraryHolidayTitle: "engines.itinerary.holidayTitle",
  itineraryHolidayRecommendation: "engines.itinerary.holidayRecommendation",
  itineraryPaceBlockerTitle: "engines.itinerary.paceBlockerTitle",
  itineraryPaceBlockerReason: "engines.itinerary.paceBlockerReason",
  itineraryPaceBlockerRecommendation: "engines.itinerary.paceBlockerRecommendation",
  itineraryPaceWarningTitle: "engines.itinerary.paceWarningTitle",
  itineraryPaceWarningReason: "engines.itinerary.paceWarningReason",
  itineraryPaceWarningRecommendation: "engines.itinerary.paceWarningRecommendation",
  itineraryBabyWinterTitle: "engines.itinerary.babyWinterTitle",
  itineraryBabyWinterReason: "engines.itinerary.babyWinterReason",
  itineraryBabyWinterRecommendation: "engines.itinerary.babyWinterRecommendation",
  itineraryExpectationTitle: "engines.itinerary.expectationTitle",
  taxRefundStepThreshold: "engines.taxRefund.stepThreshold",
  taxRefundStepKeepGoods: "engines.taxRefund.stepKeepGoods",
  taxRefundStepClaimWindow: "engines.taxRefund.stepClaimWindow",
  taxRefundStepCityStores: "engines.taxRefund.stepCityStores",
  taxRefundUnsupportedPortBlocker: "engines.taxRefund.unsupportedPortBlocker",
  taxRefundInstantCardBlocker: "engines.taxRefund.instantCardBlocker",
  taxRefundInstantRefundStep: "engines.taxRefund.instantRefundStep",
} as const;

/** Every engine template key — contract test asserts both locale packs carry each one. */
export const ENGINE_COPY_KEYS: readonly string[] = Object.values(ENGINE_COPY);

export interface EngineHolidayWindowCopy {
  name: string;
  crowdNote: string;
}

export interface EngineOvertravelCopy {
  note: string;
  recommendation: string;
}

export interface EngineExitPortCopy {
  label: string;
  note: string;
}

/**
 * Data-layer copy quoted by the engines. The English originals live in
 * `src/data/*.ts`; the zh-CN overlays live in `src/data/content-zh.ts`.
 */
export interface EngineDataOverlays {
  visaNotes?: Record<string, string>;
  holidayWindows?: Record<string, EngineHolidayWindowCopy>;
  overtravel?: Partial<Record<CityId, EngineOvertravelCopy>>;
  exitPorts?: Record<string, EngineExitPortCopy>;
  shenzhenExitNote?: string;
}

/** Localisation context injected as the optional last argument of the engine functions. */
export interface EngineI18n {
  t: EngineTranslator;
  cityName: (city: CityId) => string;
  visaNote: (passportCountry: string) => string | undefined;
  holidayWindow: (windowId: string) => EngineHolidayWindowCopy | undefined;
  overtravelNote: (city: CityId) => EngineOvertravelCopy | undefined;
  exitPort: (exitPortId: string) => EngineExitPortCopy | undefined;
  shenzhenExitNote: () => string | undefined;
  /** Separator for comma-style lists inside generated prose (en ", " / zh "、"). */
  listSeparator: string;
  /** Separator between generated sentences (en " " / zh ""). */
  sentenceSeparator: string;
}

/** Locale-specific punctuation overrides for the generated prose. */
export interface EngineCopySeparators {
  list: string;
  sentence: string;
}

/**
 * Build an engine localisation context.
 *
 * `overlays` is optional: without it the engines keep quoting the English data text,
 * which is what the en-parity test uses to prove the i18n templates say the same thing
 * as the canonical English literals.
 */
export function createEngineI18n(
  t: EngineTranslator,
  cityName: (city: CityId) => string,
  overlays: EngineDataOverlays = {},
  separators: Partial<EngineCopySeparators> = {}
): EngineI18n {
  return {
    t,
    cityName,
    visaNote: (passportCountry) => overlays.visaNotes?.[passportCountry],
    holidayWindow: (windowId) => overlays.holidayWindows?.[windowId],
    overtravelNote: (city) => overlays.overtravel?.[city],
    exitPort: (exitPortId) => overlays.exitPorts?.[exitPortId],
    shenzhenExitNote: () => overlays.shenzhenExitNote,
    listSeparator: separators.list ?? ", ",
    sentenceSeparator: separators.sentence ?? " ",
  };
}
