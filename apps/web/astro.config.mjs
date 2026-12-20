// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Static output for Cloudflare Pages. Add @astrojs/cloudflare when SSR is needed.
export default defineConfig({
  site: "https://rattihy.pages.dev",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
