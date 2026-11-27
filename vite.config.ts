import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * GitHub Pages needs a non-root `base` for project pages (served under /<repo>/).
 * CI provides GITHUB_ACTIONS / GITHUB_REPOSITORY automatically; local dev and
 * user/org pages (owner.github.io) keep the root base.
 */
function resolveBase(): string {
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const runningInActions = process.env.GITHUB_ACTIONS === "true";
  if (!runningInActions || !repoName || repoName.endsWith(".github.io")) return "/";
  return `/${repoName}/`;
}

export default defineConfig({
  base: resolveBase(),
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "i18n-vendor": ["i18next", "react-i18next"],
          "icons-vendor": ["lucide-react"],
        },
      },
    },
  },
});
