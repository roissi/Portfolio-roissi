import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  // The HTML and sitemap supply hreflang pairs with translated slugs.
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];

declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
  }
}
