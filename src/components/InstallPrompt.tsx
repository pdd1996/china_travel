import { Download, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useInstallState, useOnlineStatus } from "../pwa/hooks";
import { dismissInstallPrompt, requestInstall } from "../pwa/installPrompt";

/**
 * "Install for offline use" prompt (PRD Phase 3 KPI: offline save rate).
 *
 * Rendered as a fixed card below the header (top-right) so it never shifts the
 * page (Lighthouse CLS). Chromium: replays the captured `beforeinstallprompt`;
 * iOS Safari: shows the manual Share → Add to Home Screen hint. Hidden when
 * already installed, previously dismissed, or while offline (offline banner has
 * priority).
 */
export default function InstallPrompt() {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const { promptReady, iosHint, installed, dismissed } = useInstallState();

  if (!online || installed || dismissed || (!promptReady && !iosHint)) return null;

  return (
    <div
      role="region"
      aria-label={t("install.regionLabel")}
      className="fixed right-4 top-20 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-indigo-200 bg-white p-3 shadow-lg"
    >
      <div className="flex items-start gap-2.5">
        <Download className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-indigo-900">{t("install.title")}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {promptReady ? t("install.body") : t("install.iosBody")}
          </p>
        </div>
        <button
          type="button"
          onClick={dismissInstallPrompt}
          aria-label={t("install.dismiss")}
          className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {promptReady ? (
        <button
          type="button"
          onClick={() => void requestInstall()}
          className="mt-2 w-full rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          {t("install.action")}
        </button>
      ) : null}
    </div>
  );
}
