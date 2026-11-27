import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./i18n";
import "./index.css";
import App from "./App";
import { registerPwaServiceWorker } from "./pwa/registerPwa";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Cache the app shell, all six routes and both locale packs for offline use.
// No-op on the dev server (see vite.config.ts / src/pwa/registerPwa.ts).
registerPwaServiceWorker();
