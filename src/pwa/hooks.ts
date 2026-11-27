import { useSyncExternalStore } from "react";
import {
  getInstallState,
  INITIAL_INSTALL_STATE,
  subscribeInstallState,
  type InstallState,
} from "./installPrompt";
import {
  getPwaUiState,
  INITIAL_PWA_UI_STATE,
  subscribePwaUiState,
  type PwaUiState,
} from "./pwaStore";

function subscribeOnlineStatus(onStoreChange: () => void): () => void {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getOnlineSnapshot(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function getOnlineServerSnapshot(): boolean {
  return true;
}

/**
 * Live `navigator.onLine` as a React value. `useSyncExternalStore` keeps every
 * banner in sync with the browser's online/offline events.
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribeOnlineStatus, getOnlineSnapshot, getOnlineServerSnapshot);
}

function getPwaUiServerSnapshot(): PwaUiState {
  return INITIAL_PWA_UI_STATE;
}

/** Service Worker lifecycle flags (first precache finished / update waiting). */
export function usePwaUiState(): PwaUiState {
  return useSyncExternalStore(subscribePwaUiState, getPwaUiState, getPwaUiServerSnapshot);
}

function getInstallServerSnapshot(): InstallState {
  return INITIAL_INSTALL_STATE;
}

/** Install-prompt availability (Chromium prompt, iOS manual hint, installed/dismissed). */
export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribeInstallState, getInstallState, getInstallServerSnapshot);
}
