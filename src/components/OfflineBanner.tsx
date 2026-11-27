import { CheckCircle2, RefreshCw, WifiOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LOCALES } from "../i18n";
import { useOnlineStatus, usePwaUiState } from "../pwa/hooks";
import { OFFLINE_ROUTES } from "../pwa/offline";
import { requestPwaUpdate } from "../pwa/pwaStore";

/** How long the one-off "saved for offline use" confirmation stays visible. */
const OFFLINE_READY_NOTICE_MS = 8000;

/**
 * Connection / Service Worker status strip rendered right under the header.
 *
 * Three mutually exclusive states, in priority order:
 *  1. offline         → what still works from the precache (six pages + locales)
 *  2. update waiting  → reload to pick up the newest deployment
 *  3. first install   → transient "ready for offline use" confirmation
 */
export default function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const { offlineReady, needRefresh } = usePwaUiState();
  const [readyDismissed, setReadyDismissed] = useState(false);

  useEffect(() => {
    if (!offlineReady || readyDismissed) return;
    const timer = window.setTimeout(() => setReadyDismissed(true), OFFLINE_READY_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [offlineReady, readyDismissed]);

  if (!online) {
    return (
      <div role="status" aria-live="polite" className="border-b border-amber-300 bg-amber-50">
        <div className="mx-auto flex w-full max-w-6xl items-start gap-2.5 px-4 py-2.5">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-900">{t("offline.offlineTitle")}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
              {t("offline.offlineBody")}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px]">
              <span className="font-medium text-amber-800">{t("offline.availableLabel")}</span>
              {OFFLINE_ROUTES.map(({ path, navKey }) => (
                <span
                  key={path}
                  className="rounded bg-amber-100 px-1.5 py-px font-medium text-amber-900"
                >
                  {t(`nav.${navKey}`)}
                </span>
              ))}
              <span className="rounded bg-amber-100 px-1.5 py-px font-medium text-amber-900">
                {SUPPORTED_LOCALES.map(({ label }) => label).join(" / ")}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (needRefresh) {
    return (
      <div role="status" aria-live="polite" className="border-b border-indigo-300 bg-indigo-50">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2">
          <RefreshCw className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-xs leading-relaxed text-indigo-900">
            <span className="font-semibold">{t("offline.updateTitle")}</span>{" "}
            <span className="text-indigo-800">{t("offline.updateBody")}</span>
          </p>
          <button
            type="button"
            onClick={() => void requestPwaUpdate()}
            className="shrink-0 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {t("offline.reload")}
          </button>
        </div>
      </div>
    );
  }

  if (offlineReady && !readyDismissed) {
    // Fixed toast: appearing after the SW install must not shift the page (CLS).
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-4 bottom-20 z-40 mx-auto flex w-auto max-w-md items-start gap-2.5 rounded-xl border border-emerald-300 bg-white p-3 shadow-lg md:bottom-6"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-emerald-900">
          <span className="font-semibold">{t("offline.readyTitle")}</span>{" "}
          <span className="text-emerald-800">{t("offline.readyBody")}</span>
        </p>
        <button
          type="button"
          onClick={() => setReadyDismissed(true)}
          aria-label={t("offline.dismiss")}
          className="shrink-0 rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return null;
}
