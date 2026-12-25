// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { detailPages, languageUrls } from "@/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return (["home", ...detailPages] as const).flatMap((page) => {
    const languages = languageUrls(page);
    return routing.locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
