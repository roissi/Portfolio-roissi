// src/app/[locale]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { pageMetadata, StructuredData } from "./_components/Seo";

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
  return pageMetadata("home", locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <div className="min-h-dvh flex flex-col">
      <StructuredData page="home" locale={locale} />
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
