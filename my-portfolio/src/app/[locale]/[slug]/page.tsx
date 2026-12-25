import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { routing } from "@/i18n/routing";
import { detailPages, pagePath, slugs } from "@/site";
import { pageMetadata, StructuredData } from "../_components/Seo";
import { SiteHeader } from "../_components/SiteHeader";
import { SiteFooter } from "../_components/SiteFooter";
import { ContactSection } from "../_components/sections/ContactSection";
import { ProjectIndex, ServiceGuide } from "./Content";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = params;
  if (!hasLocale(routing.locales, locale)) return [];
  return detailPages.map((page) => ({ slug: slugs[page][locale] }));
}

async function resolvePage(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const page = detailPages.find((key) => slugs[key][locale] === slug);
  if (!page) notFound();
  return { page, locale };
}

export async function generateMetadata({ params }: Props) {
  const { page, locale } = await resolvePage(params);
  return pageMetadata(page, locale);
}

export default async function Page({ params }: Props) {
  const { page, locale } = await resolvePage(params);
  setRequestLocale(locale);
  const t = await getTranslations(`Pages.${page}`);
  const meta = await getTranslations("Meta");
  const services = await getTranslations("HardSkills");

  return (
    <div id="home">
      <StructuredData page={page} locale={locale} />
      <SiteHeader page={page} />
      <main>
        <div className={styles.page}>
          <div className={styles.intro}>
            <div>
              <a className={styles.byline} href={pagePath("home", locale)}>
                Cyril De Graeve <span> / </span> {meta("footer")}
              </a>
              <h1>{t("heading")}</h1>
            </div>
            <div>
              <p>{t("intro")}</p>
              <a className={styles.cta} href="#contact">
                {t("cta")} <LuArrowUpRight aria-hidden />
              </a>
            </div>
          </div>
          {page === "work" ? <ProjectIndex /> : <ServiceGuide page={page} />}
          <div className={styles.links}>
            {(["create", "redesign"] as const)
              .filter((key) => key !== page)
              .map((key) => (
                <a key={key} href={pagePath(key, locale)}>
                  {services(key)} <LuArrowRight aria-hidden />
                </a>
              ))}
          </div>
        </div>
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  );
}
