// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Static output for Cloudflare Pages. Add @astrojs/cloudflare when SSR is needed.
export default defineConfig({
  site: "https://rattihy-the-dj.com",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Load the monorepo root .env (only PUBLIC_* vars are exposed to the client).
    envDir: fileURLToPath(new URL("../..", import.meta.url)),
  },
});
