import type { AppLocale } from "@/i18n/routing";

export const SITE_URL = "https://www.cyrildegraeve.dev";
export const CONTACT_EMAIL = "contact@cyrildegraeve.dev";
export const profiles = {
  LinkedIn: "https://www.linkedin.com/in/cyril-de-graeve/",
  Malt: "https://www.malt.fr/profile/cyrildegraeve",
  Codeur: "https://www.codeur.com/-cyrilde26l",
  GitHub: "https://github.com/roissi",
  X: "https://x.com/roissi",
};

export const detailPages = ["create", "redesign", "work"] as const;
export type DetailPage = (typeof detailPages)[number];
export type SitePage = "home" | DetailPage;

export const slugs = {
  create: { fr: "creation-site-internet", en: "website-design" },
  redesign: { fr: "refonte-site-internet", en: "website-redesign" },
  work: { fr: "realisations", en: "work" },
} satisfies Record<DetailPage, Record<AppLocale, string>>;

export function pagePath(page: SitePage, locale: AppLocale) {
  return page === "home" ? `/${locale}` : `/${locale}/${slugs[page][locale]}`;
}

export function languageUrls(page: SitePage) {
  const fr = SITE_URL + pagePath(page, "fr");
  return {
    fr,
    en: SITE_URL + pagePath(page, "en"),
    "x-default": page === "home" ? SITE_URL : fr,
  };
}
