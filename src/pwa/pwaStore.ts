/**
 * Tiny external store for Service Worker lifecycle events.
 *
 * It is deliberately independent from `virtual:pwa-register` so UI components
 * (and tests) can subscribe without touching the Service Worker runtime.
 */
export interface PwaUiState {
  /** All six routes + both locale packs finished caching for the first time. */
  offlineReady: boolean;
  /** A new Service Worker is waiting; reload to pick it up. */
  needRefresh: boolean;
}

export const INITIAL_PWA_UI_STATE: PwaUiState = Object.freeze({
  offlineReady: false,
  needRefresh: false,
});

let state: PwaUiState = INITIAL_PWA_UI_STATE;
const listeners = new Set<() => void>();

let updateHandler: (() => Promise<void>) | undefined;

export function getPwaUiState(): PwaUiState {
  return state;
}

export function subscribePwaUiState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setPwaUiState(patch: Partial<PwaUiState>): void {
  const next: PwaUiState = { ...state, ...patch };
  if (next.offlineReady === state.offlineReady && next.needRefresh === state.needRefresh) return;
  state = Object.freeze(next);
  listeners.forEach((listener) => listener());
}

/** Test helper: back to the pristine "nothing happened yet" state. */
export function resetPwaUiState(): void {
  state = INITIAL_PWA_UI_STATE;
  listeners.forEach((listener) => listener());
}

/**
 * Bridge between the Service Worker runtime (`registerPwa.ts`, the only module
 * importing `virtual:pwa-register`) and UI components: the banner can request
 * an update without depending on the virtual module at all.
 */
export function setPwaUpdateHandler(handler: (() => Promise<void>) | undefined): void {
  updateHandler = handler;
}

export async function requestPwaUpdate(): Promise<void> {
  await updateHandler?.();
}
