import type { Metadata } from "next";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { projects } from "@/projects";
import {
  CONTACT_EMAIL,
  languageUrls,
  profiles,
  SITE_URL,
  type SitePage,
} from "@/site";

const name = "Cyril De Graeve";
const person = { "@id": SITE_URL + "/#person" };
const website = { "@id": SITE_URL + "/#website" };

export const pageMetadata = cache(async (page: SitePage, locale: AppLocale) => {
  const meta = await getTranslations({ locale, namespace: "Meta" });
  const t = await getTranslations({
    locale,
    namespace: page === "home" ? "Meta" : `Pages.${page}`,
  });
  const title = t("title");
  const description = t("description");
  const languages = languageUrls(page);
  const canonical = languages[locale];
  const images = [
    {
      url: `/portfolio-${locale}.jpg`,
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: `${name}, ${meta("footer")}`,
    },
  ];

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: name,
      url: canonical,
      locale: locale === "fr" ? "fr_FR" : "en_GB",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  } satisfies Metadata;
});

async function service(
  page: "create" | "redesign" | "applications",
  locale: AppLocale,
) {
  const t = await getTranslations({ locale });
  const applications = page === "applications";
  const url = languageUrls(applications ? "home" : page)[locale];
  return {
    "@type": "Service",
    "@id": url + (applications ? "#applications" : "#service"),
    url: applications ? url + "#projects" : url,
    name: applications ? t("Meta.applications") : t(`Pages.${page}.heading`),
    description: applications
      ? t("Projects.dossier.applications")
      : t(`Pages.${page}.intro`),
    provider: person,
  };
}

async function mainEntity(page: SitePage, locale: AppLocale, url: string) {
  if (page === "home") return person;
  if (page === "work") {
    const t = await getTranslations({ locale, namespace: "Projects.items" });
    return {
      "@type": "ItemList",
      itemListElement: projects.map(({ id }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: t(`${id}.title`),
        url: `${url}#${id}`,
      })),
    };
  }
  return service(page, locale);
}

export async function StructuredData({
  page,
  locale,
}: {
  page: SitePage;
  locale: AppLocale;
}) {
  const t = await getTranslations({ locale, namespace: "Meta" });
  const { title, description, alternates } = await pageMetadata(page, locale);
  const url = alternates.canonical;
  const offers =
    page === "home"
      ? await Promise.all(
          (["create", "redesign", "applications"] as const).map(
            async (key) => ({
              "@type": "Offer",
              itemOffered: await service(key, locale),
            }),
          ),
        )
      : undefined;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        ...person,
        name,
        jobTitle: t("jobTitle"),
        url: SITE_URL,
        image: SITE_URL + "/cyril-cinema.webp",
        email: CONTACT_EMAIL,
        workLocation: { "@type": "City", name: "Paris" },
        sameAs: Object.values(profiles),
        makesOffer: offers,
      },
      {
        "@type": "WebSite",
        ...website,
        url: SITE_URL,
        name,
        inLanguage: routing.locales,
        author: person,
      },
      {
        "@type": page === "work" ? "CollectionPage" : "WebPage",
        "@id": url + "#webpage",
        url,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: website,
        author: person,
        mainEntity: await mainEntity(page, locale, url),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
