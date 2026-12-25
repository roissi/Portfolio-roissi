// src/app/[locale]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { SITE_URL, languages, profiles } from "@/site";

import { SiteHeader } from "./_components/SiteHeader";
import { SiteFooter } from "./_components/SiteFooter";
import { Hero } from "./_components/Hero";
import { HardSkillsSection } from "./_components/sections/HardSkillsSection";
import { ProjectsSection } from "./_components/sections/ProjectsSection";
import { TestimonialsSection } from "./_components/sections/TestimonialsSection";
import { GameSection } from "./_components/sections/GameSection";
import { SoftSkillsSection } from "./_components/sections/SoftSkillsSection";
import { ContactSection } from "./_components/sections/ContactSection";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Meta" });
  const title = t("title");
  const description = t("description");
  const image = {
    url: "/og.png",
    width: 1398,
    height: 793,
    type: "image/png",
    alt: "Cyril De Graeve — Portfolio",
  };

  return {
    title,
    description,
    alternates: { canonical: languages[locale], languages },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Cyril De Graeve",
      url: languages[locale],
      locale: locale === "fr" ? "fr_FR" : "en_GB",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    keywords: t("keywords")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Meta");
  const personId = `${SITE_URL}/#person`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: "Cyril De Graeve",
        jobTitle: t("jobTitle"),
        url: SITE_URL,
        workLocation: { "@type": "City", name: "Paris" },
        sameAs: [profiles.LinkedIn, profiles.GitHub, profiles.Malt],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Cyril De Graeve",
        inLanguage: routing.locales,
        author: { "@id": personId },
      },
    ],
  };
  return (
    <div className="min-h-dvh flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />

      <main className="flex-1">
        <Hero />
        <HardSkillsSection />
        <ProjectsSection />
        <TestimonialsSection />
        <GameSection />
        <SoftSkillsSection />
        <ContactSection />
      </main>

      <SiteFooter />
    </div>
  );
}
