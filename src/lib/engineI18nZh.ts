import {
  EXIT_PORT_ZH,
  HOLIDAY_WINDOW_ZH,
  OVERTRAVEL_ZH,
  SHENZHEN_EXIT_NOTE_ZH,
  VISA_NOTES_ZH,
} from "../data/content-zh";
import { createEngineI18n, type EngineI18n, type EngineTranslator } from "./engineI18n";

/**
 * zh-CN engine context (Phase 3f): i18n templates from the language pack plus the
 * Chinese overlays for the data-layer snippets the engines quote. City names come
 * from the shared `labels.cities.*` entries so the prose matches the UI selectors.
 */
export function createZhEngineI18n(t: EngineTranslator): EngineI18n {
  return createEngineI18n(
    t,
    (city) => t(`labels.cities.${city}`),
    {
      visaNotes: VISA_NOTES_ZH,
      holidayWindows: HOLIDAY_WINDOW_ZH,
      overtravel: OVERTRAVEL_ZH,
      exitPorts: EXIT_PORT_ZH,
      shenzhenExitNote: SHENZHEN_EXIT_NOTE_ZH,
    },
    // Chinese typography: 、 between list items and no space between sentences.
    { list: "、", sentence: "" }
  );
}
