import { CITY_LABELS } from "../data/labels";
import { COMPLIANCE_ALERTS, PASSPORT_SCENARIOS } from "../data/compliance";
import {
  CHINESE_HOLIDAY_WINDOWS,
  ITINERARY_PACE_RULE,
  ITINERARY_RULES_META,
  ITINERARY_TEMPLATES,
  NORTHERN_CITIES,
  OVERTRAVEL_NOTES,
  WINTER_MONTHS,
} from "../data/itinerary";
import { EXIT_PORTS, SHENZHEN_EXIT_NOTE, TAX_REFUND_POLICY } from "../data/taxRefund";
import { getPassportPolicyWindowWarning } from "../data/policyWindows";
import { TROUBLESHOOT_NODES, TROUBLESHOOT_ROOTS } from "../data/troubleshoot";
import { VISA_ENTRY_RULES } from "../data/visa";
import { ENGINE_COPY, type EngineI18n } from "./engineI18n";
import type {
  ChineseHolidayWindow,
  CityId,
  ComplianceAlert,
  ComplianceCheckInput,
  ComplianceCheckResult,
  ComplianceTrigger,
  ItineraryDiagnosisResult,
  ItineraryDiagnostic,
  ItineraryInput,
  NationalityVisaRule,
  TaxRefundInput,
  TaxRefundResult,
  TroubleshootNode,
} from "../types/china-travel";

/* =========================================================
 * Shared helpers
 * ========================================================= */

const SEVERITY_ORDER: Record<ComplianceAlert["severity"], number> = {
  blocker: 0,
  warning: 1,
  tip: 2,
};

function intersects<T>(required: T[] | undefined, actual: T[]): boolean {
  if (!required || required.length === 0) return false;
  return required.some((item) => actual.includes(item));
}

/**
 * Render one engine template through the injected i18n context, or return the
 * canonical English sentence when the caller works in English (default).
 */
function copy(
  i18n: EngineI18n | undefined,
  key: string,
  params: Record<string, string | number>,
  english: string
): string {
  return i18n ? i18n.t(key, params) : english;
}

/** Localised city name when an engine i18n context is active, else the data label. */
function cityName(i18n: EngineI18n | undefined, city: CityId): string {
  return i18n?.cityName(city) ?? CITY_LABELS[city];
}

/** All conditions in a trigger must be satisfied; a trigger-less rule always applies. */
function matchesTrigger(
  trigger: ComplianceTrigger | undefined,
  input: ComplianceCheckInput
): boolean {
  if (!trigger) return true;

  const conditions: boolean[] = [];
  if (trigger.citiesAny) conditions.push(intersects(trigger.citiesAny, input.cities));
  if (trigger.gearAny) conditions.push(intersects(trigger.gearAny, input.gear));
  if (trigger.transportsAny) {
    conditions.push(intersects(trigger.transportsAny, input.transports));
  }
  return conditions.length === 0 || conditions.every(Boolean);
}

function findVisaRule(passportCountry: string): NationalityVisaRule | undefined {
  const code = passportCountry.trim().toUpperCase();
  return VISA_ENTRY_RULES.find((rule) => rule.passportCountry === code);
}

/* =========================================================
 * P0-1: Compliance, transit visa & packing rules
 * ========================================================= */

/**
 * Deterministic compliance check: visa-free / 240h TWOV eligibility plus every packing,
 * baggage and passport rule whose declarative trigger matches the traveller's input.
 *
 * Pass an `EngineI18n` context to localise the generated explanation; without it the
 * output is the canonical English prose. The optional `now` clock drives the runtime
 * policy-window warning (expiring within 30 days / already closed); it is injectable
 * so tests can pin a date.
 */
export function evaluateComplianceRules(
  input: ComplianceCheckInput,
  i18n?: EngineI18n,
  now: Date = new Date()
): ComplianceCheckResult {
  const countryCode = input.passportCountry.trim().toUpperCase() || "??";
  const visaRule = findVisaRule(countryCode);
  const days = Math.max(0, input.stayDays);
  const returningToOrigin = input.nextDestinationRegion === "same_as_origin";

  const visaFreeDays = visaRule?.visaFreeEntryDays ?? 0;
  const withinVisaFree = visaFreeDays > 0 && days <= visaFreeDays;

  const twovHours = visaRule?.twovMaxHours ?? 240;
  const withinTwovWindow = Boolean(visaRule?.twovEligible) && days * 24 <= twovHours;
  const twovEligible = withinTwovWindow && !returningToOrigin;
  const eligible = withinVisaFree || twovEligible;

  const explanation: string[] = [];
  if (!visaRule) {
    explanation.push(
      copy(
        i18n,
        ENGINE_COPY.visaUnknownPassport,
        { country: countryCode },
        `No curated entry rule exists for ${countryCode} passports yet. Assume a visa or manual TWOV verification is required, and check the official NIA guidance before booking flights.`
      )
    );
  } else {
    if (withinVisaFree) {
      explanation.push(
        copy(
          i18n,
          ENGINE_COPY.visaVisaFree,
          { country: countryCode, visaFreeDays, days },
          `${countryCode} passports currently have visa-free entry for up to ${visaFreeDays} days, and your ${days}-day stay fits inside that window.`
        )
      );
    }
    if (twovEligible) {
      explanation.push(
        copy(
          i18n,
          ENGINE_COPY.visaTwov,
          { twovHours, days, twovDays: twovHours / 24 },
          `Your route matches the ${twovHours}-hour transit visa-free (TWOV) pattern: you arrive from a third region and leave to a different third region. Your ${days}-day stay is inside the ${twovHours / 24}-day limit — keep the confirmed onward ticket handy. Within those ${twovHours} hours you may travel between the permitted stay areas of the 24 provinces/regions, but each province only allows the cities/areas listed by NIA.`
        )
      );
    }
    if (!withinVisaFree && !twovEligible) {
      if (returningToOrigin) {
        explanation.push(
          copy(
            i18n,
            ENGINE_COPY.visaReturningToOrigin,
            {},
            "A → China → A round trips do NOT qualify for TWOV. Put a third country/region (Hong Kong and Macau count) on one leg, or apply for a visa."
          )
        );
      } else if (days * 24 > twovHours) {
        explanation.push(
          copy(
            i18n,
            ENGINE_COPY.visaExceedsWindow,
            { days, twovHours, twovDays: Math.floor(twovHours / 24) },
            `Your ${days}-day stay exceeds the ${twovHours}-hour TWOV window. Shorten the trip to ${Math.floor(twovHours / 24)} days or less, or apply for a visa.`
          )
        );
      } else if (!visaRule.twovEligible) {
        explanation.push(
          copy(
            i18n,
            ENGINE_COPY.visaNotOnTwovList,
            {},
            "This passport is not on the curated TWOV list, so a 24-hour airside transit is the only no-visa option we can confirm."
          )
        );
      }
    }
    explanation.push(i18n?.visaNote(countryCode) ?? visaRule.notes);
  }
  // Runtime guard for hard policy deadlines: the curated data may still say
  // "30-day visa-free" while the official window is about to close or has just
  // closed. The guard never decides policy — it tells the traveller to verify.
  const policyWindow = getPassportPolicyWindowWarning(countryCode, now);
  if (policyWindow) {
    const date = policyWindow.window.endsAt.slice(0, 10);
    if (policyWindow.status === "expired") {
      explanation.push(
        copy(
          i18n,
          ENGINE_COPY.visaPolicyWindowExpired,
          { country: countryCode, date },
          `Heads-up: the 30-day unilateral visa-free window for ${countryCode} passports closed on ${date} 24:00 Beijing time. This guide may not reflect a late extension or a replacement policy — confirm with MFA/NIA before assuming visa-free entry; otherwise you need a visa or a qualifying 240-hour transit.`
        )
      );
    } else {
      explanation.push(
        copy(
          i18n,
          ENGINE_COPY.visaPolicyWindowExpiring,
          { country: countryCode, date, days: policyWindow.daysUntilClose },
          `Heads-up: the 30-day unilateral visa-free window for ${countryCode} passports ends on ${date} 24:00 Beijing time (in ${policyWindow.daysUntilClose} days). Verify an extension with MFA/NIA before booking; if it lapses unextended you will need a visa or a qualifying 240-hour transit.`
        )
      );
    }
  }

  if (!eligible) {
    explanation.push(
      copy(
        i18n,
        ENGINE_COPY.visaVerifyManually,
        {},
        "Treat this as “not verified” rather than “refused”: confirm eligibility with NIA and your airline before paying for flights."
      )
    );
  }

  const alerts = COMPLIANCE_ALERTS.filter((alert) => matchesTrigger(alert.trigger, input)).sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  );

  return {
    transitVisaEligible: eligible,
    transitVisaExplanation: explanation.join(i18n?.sentenceSeparator ?? " "),
    alerts,
    passportChecklist: PASSPORT_SCENARIOS,
  };
}

/* =========================================================
 * P0-2: Digital survival kit troubleshooter
 * ========================================================= */

/** Read a decision-tree node by id (returns `undefined` for unknown ids). */
export function getTroubleshootNode(nodeId: string): TroubleshootNode | undefined {
  return TROUBLESHOOT_NODES.find((node) => node.id === nodeId);
}

/** Entry node for a topic, e.g. `getTroubleshootRootNode("alipay")`. */
export function getTroubleshootRootNode(
  topic: TroubleshootNode["topic"]
): TroubleshootNode | undefined {
  return getTroubleshootNode(TROUBLESHOOT_ROOTS[topic]);
}

/* =========================================================
 * P0-3: Reality-checked itinerary diagnostics
 * ========================================================= */

function monthsCovered(window: ChineseHolidayWindow): number[] {
  const months: number[] = [];
  let month = window.startMonth;
  // Guard against malformed windows; every curated window spans at most a few weeks.
  for (let step = 0; step < 12; step += 1) {
    months.push(month);
    if (month === window.endMonth) break;
    month = month === 12 ? 1 : month + 1;
  }
  return months;
}

const HOLIDAY_KEYWORDS: Record<
  Exclude<NonNullable<ItineraryInput["includesChineseHoliday"]>, "none">,
  string
> = {
  spring_festival: "Spring Festival",
  labour_day: "Labour Day",
  national_day: "National Day",
};

function buildHolidayDiagnostics(
  input: ItineraryInput,
  i18n?: EngineI18n
): ItineraryDiagnostic[] {
  const matched: ChineseHolidayWindow[] = [];

  for (const window of CHINESE_HOLIDAY_WINDOWS) {
    if (monthsCovered(window).includes(input.travelMonth)) matched.push(window);
  }

  const explicit =
    input.includesChineseHoliday && input.includesChineseHoliday !== "none"
      ? input.includesChineseHoliday
      : undefined;
  if (explicit) {
    const keyword = HOLIDAY_KEYWORDS[explicit];
    const window = CHINESE_HOLIDAY_WINDOWS.find((candidate) =>
      candidate.name.toLowerCase().includes(keyword.toLowerCase())
    );
    if (window) matched.push(window);
  }

  // The context only knows the month, so keep the most recent year per holiday name.
  const latestByName = new Map<string, ChineseHolidayWindow>();
  for (const window of matched) {
    const current = latestByName.get(window.name);
    if (!current || window.year > current.year) latestByName.set(window.name, window);
  }

  return [...latestByName.values()].map((window) => {
    const localizedWindow = i18n?.holidayWindow(window.id);
    return {
      id: `holiday-${window.id}`,
      severity: "blocker",
      title: copy(
        i18n,
        ENGINE_COPY.itineraryHolidayTitle,
        { name: localizedWindow?.name ?? window.name, year: window.year },
        `Dates overlap ${window.name} ${window.year}`
      ),
      reason: localizedWindow?.crowdNote ?? window.crowdNote,
      recommendation: copy(
        i18n,
        ENGINE_COPY.itineraryHolidayRecommendation,
        {},
        "Shift the dates if you can. Otherwise book HSR/flights the moment the 14-day window opens, reserve attractions early (Forbidden City, Great Wall, Zhangjiajie), and keep a flexible refundable hotel."
      ),
      lastVerified: window.lastVerified,
      redditRef: ITINERARY_RULES_META.redditRef,
      officialSourceUrl: window.officialSourceUrl,
    };
  });
}

function buildPaceDiagnostic(
  input: ItineraryInput,
  stops: number,
  i18n?: EngineI18n
): ItineraryDiagnostic | null {
  if (stops <= 0) return null;
  const daysPerStop = input.days / stops;

  if (daysPerStop < ITINERARY_PACE_RULE.hardFloorDaysPerStop) {
    return {
      id: "pace-blocker",
      severity: "blocker",
      title: copy(
        i18n,
        ENGINE_COPY.itineraryPaceBlockerTitle,
        { days: input.days },
        `Too many cities for ${input.days} days`
      ),
      reason: copy(
        i18n,
        ENGINE_COPY.itineraryPaceBlockerReason,
        { stops, days: input.days, hardFloor: ITINERARY_PACE_RULE.hardFloorDaysPerStop },
        `Visiting ${stops} stops in ${input.days} days leaves under ${ITINERARY_PACE_RULE.hardFloorDaysPerStop} days per stop once intercity HSR/flight transfers are counted — this is a "packing, not travelling" itinerary.`
      ),
      recommendation: copy(
        i18n,
        ENGINE_COPY.itineraryPaceBlockerRecommendation,
        {},
        "Cut the list to 1 city per 3–4 days and drop the stop you care least about. A first trip is almost always better with 3–4 cities, not 6."
      ),
      lastVerified: ITINERARY_RULES_META.lastVerified,
      redditRef: ITINERARY_RULES_META.redditRef,
    };
  }

  if (daysPerStop < ITINERARY_PACE_RULE.minDaysPerStop) {
    return {
      id: "pace-warning",
      severity: "warning",
      title: copy(
        i18n,
        ENGINE_COPY.itineraryPaceWarningTitle,
        {},
        "Fairly aggressive pace"
      ),
      reason: copy(
        i18n,
        ENGINE_COPY.itineraryPaceWarningReason,
        { stops, days: input.days, daysPerStop: daysPerStop.toFixed(1) },
        `You have ${stops} stops in ${input.days} days (about ${daysPerStop.toFixed(1)} days per stop). Every intercity transfer costs roughly half a day of checking out, stations and checking in.`
      ),
      recommendation: copy(
        i18n,
        ENGINE_COPY.itineraryPaceWarningRecommendation,
        {},
        "Remove one stop, or give the big cities an extra night each. If the itinerary includes Zhangjiajie or Guilin, those deserve two full days on their own."
      ),
      lastVerified: ITINERARY_RULES_META.lastVerified,
      redditRef: ITINERARY_RULES_META.redditRef,
    };
  }

  return null;
}

function buildFamilyWeatherDiagnostic(
  input: ItineraryInput,
  i18n?: EngineI18n
): ItineraryDiagnostic | null {
  if (input.groupType !== "family_baby" || !WINTER_MONTHS.includes(input.travelMonth)) {
    return null;
  }
  const northernCities = input.cities.filter((city) => NORTHERN_CITIES.includes(city));
  if (northernCities.length === 0) return null;

  const names = northernCities
    .map((city) => cityName(i18n, city))
    .join(i18n?.listSeparator ?? ", ");
  return {
    id: "baby-winter-north",
    severity: "warning",
    title: copy(
      i18n,
      ENGINE_COPY.itineraryBabyWinterTitle,
      { cities: names },
      `Winter + baby + ${names}`
    ),
    reason: copy(
      i18n,
      ENGINE_COPY.itineraryBabyWinterReason,
      { cities: names },
      `You are travelling with an infant/toddler in winter while including ${names}. Beijing/Xi'an/Harbin/Zhangjiajie in winter mean sub-zero stretches, heavy coats and a lot of indoor time; the PRD target for a baby trip is 20–25°C and a gentle transfer rhythm.`
    ),
    recommendation: copy(
      i18n,
      ENGINE_COPY.itineraryBabyWinterRecommendation,
      {},
      "Swap the northern leg for the warm south (Guangzhou, Shenzhen, Hong Kong, Yunnan, Guilin/Yangshuo) or keep the northern leg to 2 nights with an indoor-friendly plan."
    ),
    lastVerified: ITINERARY_RULES_META.lastVerified,
    redditRef: ITINERARY_RULES_META.redditRef,
  };
}

/**
 * Reality-check an itinerary against holidays, pace, family/weather mismatch and
 * overtourism expectations. Returns a feasibility score plus ranked templates.
 *
 * Pass an `EngineI18n` context to localise the generated diagnostic prose.
 */
export function diagnoseItinerary(
  input: ItineraryInput,
  i18n?: EngineI18n
): ItineraryDiagnosisResult {
  const days = Math.max(1, input.days);
  const stops = input.plannedStopsCount ?? input.cities.length;

  const diagnostics: ItineraryDiagnostic[] = [];

  const pace = buildPaceDiagnostic({ ...input, days }, stops, i18n);
  if (pace) diagnostics.push(pace);

  const holidayDiagnostics = buildHolidayDiagnostics(input, i18n);
  diagnostics.push(...holidayDiagnostics);

  const familyWeather = buildFamilyWeatherDiagnostic(input, i18n);
  if (familyWeather) diagnostics.push(familyWeather);

  for (const city of input.cities) {
    const note = OVERTRAVEL_NOTES[city];
    if (!note) continue;
    const localizedNote = i18n?.overtravelNote(city);
    diagnostics.push({
      id: `expectation-${city}`,
      severity: note.severity,
      title: copy(
        i18n,
        ENGINE_COPY.itineraryExpectationTitle,
        { city: cityName(i18n, city) },
        `Expectation check: ${CITY_LABELS[city]}`
      ),
      reason: localizedNote?.note ?? note.note,
      recommendation: localizedNote?.recommendation ?? note.recommendation,
      lastVerified: ITINERARY_RULES_META.lastVerified,
      redditRef: ITINERARY_RULES_META.redditRef,
    });
  }

  const feasibilityScore: ItineraryDiagnosisResult["feasibilityScore"] = diagnostics.some(
    (diagnostic) => diagnostic.severity === "blocker"
  )
    ? "red"
    : diagnostics.some((diagnostic) => diagnostic.severity === "warning")
      ? "amber"
      : "green";

  const groupPool = ITINERARY_TEMPLATES.filter((template) =>
    template.bestFor.includes(input.groupType)
  );
  const pool = groupPool.length > 0 ? groupPool : ITINERARY_TEMPLATES;
  const recommendedTemplates = [...pool]
    .sort((a, b) => Math.abs(a.days - days) - Math.abs(b.days - days))
    .slice(0, 3);

  return { feasibilityScore, diagnostics, recommendedTemplates };
}

/* =========================================================
 * P1-2: Departure / instant tax refund
 * ========================================================= */

/**
 * Determine departure refund and instant refund eligibility, including the
 * Shenzhen → Hong Kong exit path where port selection decides whether customs can verify.
 *
 * Pass an `EngineI18n` context to localise the generated steps/blockers.
 */
export function evaluateTaxRefund(
  input: TaxRefundInput,
  i18n?: EngineI18n
): TaxRefundResult {
  const policy = TAX_REFUND_POLICY;
  const port = EXIT_PORTS.find((option) => option.id === input.exitPort);
  const localizedPort = port ? i18n?.exitPort(port.id) : undefined;
  const blockers: string[] = [];
  const steps: string[] = [];

  const eligibleForDepartureRefund = port?.supportsTaxRefund ?? false;

  steps.push(
    copy(
      i18n,
      ENGINE_COPY.taxRefundStepThreshold,
      { minSpend: policy.minSpendPerStoreRmb },
      `Spend at least ${policy.minSpendPerStoreRmb} RMB in a single tax-refund-designated store on the same day (“Tax Free” / “退税” sign), and ask for the refund application form plus the official invoice (fapiao) using your physical passport.`
    )
  );
  steps.push(
    copy(
      i18n,
      ENGINE_COPY.taxRefundStepKeepGoods,
      {},
      "Keep the goods unused in their original packaging — customs may inspect them on departure, and opened/used items can be refused."
    )
  );
  steps.push(
    copy(
      i18n,
      ENGINE_COPY.taxRefundStepClaimWindow,
      {
        maxDays: policy.departureRefundMaxDays,
        refundRate: policy.refundRatePct,
        handlingFee: policy.handlingFeePct,
        netRate: policy.refundRatePct - policy.handlingFeePct,
      },
      `Claim the departure refund within ${policy.departureRefundMaxDays} days of purchase. The refund is about ${policy.refundRatePct}% VAT minus a ${policy.handlingFeePct}% handling fee, so plan on roughly ${policy.refundRatePct - policy.handlingFeePct}% back.`
    )
  );
  steps.push(
    copy(
      i18n,
      ENGINE_COPY.taxRefundStepCityStores,
      { city: cityName(i18n, input.purchaseCity) },
      `Purchases in ${CITY_LABELS[input.purchaseCity]}: only participating stores issue refundable invoices — confirm before you pay.`
    )
  );

  if (port) {
    steps.push(localizedPort?.note ?? port.note);
    if (!port.supportsTaxRefund) {
      blockers.push(
        copy(
          i18n,
          ENGINE_COPY.taxRefundUnsupportedPortBlocker,
          { portLabel: localizedPort?.label ?? port.label },
          `${port.label} does not support customs refund verification. Reroute via a mainland airport or a designated Shenzhen port, or you will lose the refund.`
        )
      );
    }
  }

  if (input.exitPort === "shenzhen_to_hk_land_or_rail") {
    steps.push(i18n?.shenzhenExitNote() ?? SHENZHEN_EXIT_NOTE);
  }

  const instantCardOk =
    !policy.instantRefundRequiresPhysicalCard || input.hasPhysicalCreditCard;
  const eligibleForInstantRefund = input.wantsInstantRefund && instantCardOk;

  if (input.wantsInstantRefund) {
    if (!instantCardOk) {
      blockers.push(
        copy(
          i18n,
          ENGINE_COPY.taxRefundInstantCardBlocker,
          {},
          "Instant tax refund (即买即退) requires a physical credit card that can hold a pre-authorisation guarantee. Foreign cards that live only inside Alipay/WeChat often cannot act as that guarantee — confirm with the store before relying on it."
        )
      );
    } else {
      steps.push(
        copy(
          i18n,
          ENGINE_COPY.taxRefundInstantRefundStep,
          { maxDays: policy.instantRefundMaxDays },
          `Instant refund pays you at the store. You must then leave mainland China within ${policy.instantRefundMaxDays} days through a designated refund port; otherwise the refunded tax is charged back to your pre-authorised card.`
        )
      );
    }
  }

  return {
    eligibleForDepartureRefund,
    eligibleForInstantRefund,
    steps,
    blockers,
    lastVerified: policy.lastVerified,
    officialSourceUrl: policy.officialSourceUrl,
  };
}
