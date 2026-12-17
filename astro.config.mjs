// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://fihobiana.is-a.dev",
  trailingSlash: "ignore",
  integrations: [
    sitemap({
      i18n: { defaultLocale: "fr", locales: { fr: "fr", en: "en" } },
    }),
  ],
  build: { inlineStylesheets: "auto" },
});
