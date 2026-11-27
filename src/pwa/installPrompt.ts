/**
 * Install-prompt lifecycle for the offline PWA.
 *
 * Chromium fires `beforeinstallprompt` only after the manifest + Service Worker
 * make the app installable, so the event is captured once and replayed from our
 * own banner (`requestInstall`). iOS Safari has no prompt API at all — there we
 * show a manual "Share → Add to Home Screen" hint instead.
 *
 * State lives in a tiny external store so the banner can subscribe through
 * `useSyncExternalStore` and tests can drive it by dispatching real events.
 */
export interface InstallState {
  /** A deferred `beforeinstallprompt` event is available (Chromium). */
  promptReady: boolean;
  /** iOS Safari: show manual add-to-home-screen instructions. */
  iosHint: boolean;
  /** Already running as an installed / standalone app. */
  installed: boolean;
  /** The user dismissed the install banner (persisted in localStorage). */
  dismissed: boolean;
}

export type InstallOutcome = "accepted" | "dismissed" | "unavailable";

export const INSTALL_DISMISSED_STORAGE_KEY = "china-travel-copilot:install-dismissed";

const INITIAL_STATE: InstallState = Object.freeze({
  promptReady: false,
  iosHint: false,
  installed: false,
  dismissed: false,
});

/** Frozen pristine state (also used as the server snapshot for `useSyncExternalStore`). */
export const INITIAL_INSTALL_STATE = INITIAL_STATE;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let state: InstallState = INITIAL_STATE;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

export function getInstallState(): InstallState {
  return state;
}

export function subscribeInstallState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function patch(next: Partial<InstallState>): void {
  const merged: InstallState = { ...state, ...next };
  if (
    merged.promptReady === state.promptReady &&
    merged.iosHint === state.iosHint &&
    merged.installed === state.installed &&
    merged.dismissed === state.dismissed
  ) {
    return;
  }
  state = Object.freeze(merged);
  listeners.forEach((listener) => listener());
}

/** True when the app is already launched from the home screen / standalone window. */
export function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof window.matchMedia === "function") {
    try {
      if (window.matchMedia("(display-mode: standalone)").matches) return true;
    } catch {
      // jsdom / old browsers without media query support — fall through
    }
  }
  const legacyNavigator = window.navigator as Navigator & { standalone?: boolean };
  return legacyNavigator.standalone === true;
}

/** iPhone / iPad (including iPadOS reporting itself as MacIntel with touch). */
export function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(INSTALL_DISMISSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Attach the one-time install listeners. Safe to call on every boot; the dev
 * server is included so the banner can be inspected locally (browsers only fire
 * the event on an installable origin, i.e. production HTTPS/localhost builds).
 */
export function initInstallPrompt(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  if (isStandaloneDisplay()) {
    patch({ installed: true });
    return;
  }
  if (readDismissed()) {
    patch({ dismissed: true });
    return;
  }
  if (isIosDevice()) {
    patch({ iosHint: true });
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    patch({ promptReady: true });
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    patch({ promptReady: false, iosHint: false, installed: true });
  });
}

/** Replay the captured browser prompt; resolves with the user's choice. */
export async function requestInstall(): Promise<InstallOutcome> {
  if (!deferredPrompt) return "unavailable";
  const prompt = deferredPrompt;
  deferredPrompt = null;

  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") {
      patch({ promptReady: false, iosHint: false, installed: true });
    } else {
      // Do not nag: hide for the rest of this session.
      patch({ promptReady: false, dismissed: true });
    }
    return choice.outcome;
  } catch {
    patch({ promptReady: false });
    return "unavailable";
  }
}

/** Hide the banner for good (persisted across visits). */
export function dismissInstallPrompt(): void {
  try {
    window.localStorage.setItem(INSTALL_DISMISSED_STORAGE_KEY, "1");
  } catch {
    // Private browsing / quota — hide for this session only.
  }
  patch({ dismissed: true });
}

/** Test helper: reset the in-memory state (listeners stay attached). */
export function resetInstallStateForTests(): void {
  state = INITIAL_STATE;
  deferredPrompt = null;
  listeners.forEach((listener) => listener());
}

/** Test helper: drive UI states that require a real browser/device. */
export function setInstallStateForTests(next: Partial<InstallState>): void {
  patch(next);
}
