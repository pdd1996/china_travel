import { registerSW } from "virtual:pwa-register";
import { setPwaUiState, setPwaUpdateHandler } from "./pwaStore";

/** Re-check for a new deployment at most once an hour while the app stays open. */
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

let started = false;

/**
 * Register the generated Service Worker (production build only).
 *
 * The first install caches the app shell, all six routes, both locale packs and
 * the icons; later deployments surface a non-blocking "update available" hint
 * via `needRefresh`. Dev server keeps the SW disabled (see `devOptions`), so we
 * skip registration there to avoid a console warning.
 */
export function registerPwaServiceWorker(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  if (import.meta.env.DEV) return;

  const updateServiceWorker = registerSW({
    immediate: true,
    onOfflineReady: () => setPwaUiState({ offlineReady: true }),
    onNeedRefresh: () => setPwaUiState({ needRefresh: true }),
    onRegisteredSW: (_swUrl, registration) => {
      if (!registration) return;
      window.setInterval(() => {
        void registration.update();
      }, UPDATE_CHECK_INTERVAL_MS);
    },
    onRegisterError: (error) => {
      console.warn("[pwa] Service Worker registration failed:", error);
    },
  });

  setPwaUpdateHandler(async () => {
    await updateServiceWorker(true);
  });
}
