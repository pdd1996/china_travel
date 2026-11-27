import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./i18n";
import "./index.css";
import App from "./App";
import { initInstallPrompt } from "./pwa/installPrompt";
import { registerPwaServiceWorker } from "./pwa/registerPwa";

// Capture `beforeinstallprompt` before the first paint so the install banner can
// replay it later (Chromium only; iOS gets the manual hint instead).
initInstallPrompt();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Cache the app shell, all seven routes and both locale packs for offline use.
// No-op on the dev server (see vite.config.ts / src/pwa/registerPwa.ts).
registerPwaServiceWorker();
