import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { EngineI18n, EngineTranslator } from "./engineI18n";
import { createZhEngineI18n } from "./engineI18nZh";

/**
 * Phase 3f: hook returning the engine localisation context for the active locale.
 *
 * `undefined` means "English canonical" — `src/lib/engines.ts` then emits exactly the
 * pre-Phase-3f English prose. Only zh-CN currently has generated-copy translations.
 */
export function useEngineI18n(): EngineI18n | undefined {
  const { i18n } = useTranslation();
  const isZh = i18n.resolvedLanguage === "zh-CN";

  return useMemo(() => {
    if (!isZh) return undefined;
    // The i18next instance is typed against the `en` resource keys; engine template ids
    // are resolved dynamically, so adapt it to the engine translator signature.
    const translate: EngineTranslator = (key, params) =>
      i18n.t(key as never, params as never) as unknown as string;
    return createZhEngineI18n(translate);
  }, [isZh, i18n]);
}
