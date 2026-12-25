import { routing } from "@/i18n/routing";

export const SITE_URL = "https://www.cyrildegraeve.dev";
export const CONTACT_EMAIL = "contact@cyrildegraeve.dev";
export const profiles = {
  LinkedIn: "https://www.linkedin.com/in/cyril-de-graeve/",
  Malt: "https://www.malt.fr/profile/cyrildegraeve",
  Codeur: "https://www.codeur.com/-cyrilde26l",
  GitHub: "https://github.com/roissi",
  X: "https://x.com/roissi",
};
export const languages = Object.fromEntries(
  routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}`]),
);
