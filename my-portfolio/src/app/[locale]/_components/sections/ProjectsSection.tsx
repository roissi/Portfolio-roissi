"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { projects } from "@/projects";
import { pagePath } from "@/site";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { ChapterHeading } from "./ChapterHeading";
import { ProjectGallery } from "./ProjectGallery";
import styles from "./ProjectsSection.module.css";

export function ProjectsSection() {
  const t = useTranslations("Projects");
  const locale = useLocale();
  const dossierUrl = `https://bethere.cyrildegraeve.dev/${locale}`;
  const [currentIndex, setCurrentIndex] = useState(0);
  const nextButton = useRef<HTMLButtonElement>(null);
  const [nextVisible, setNextVisible] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    const button = nextButton.current;
    if (hasNavigated || !button) return;

    const observer = new IntersectionObserver(
      ([entry]) => setNextVisible(entry.intersectionRatio >= 0.9),
      { threshold: 0.9 },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, [hasNavigated]);

  function prev() {
    setCurrentIndex((current) => Math.max(0, current - 1));
  }

  function next() {
    setHasNavigated(true);
    setCurrentIndex((current) => Math.min(projects.length - 1, current + 1));
  }

  const activeProject = projects[currentIndex];
  const item = `items.${activeProject.id}`;
  const title = t(`${item}.title`);

  return (
    <section id="projects" className={styles.projects}>
      <ChapterHeading motif="frames" title={t("title")}>
        <div className={styles.controls}>
          <button
            type="button"
            onClick={prev}
            aria-label={t("previous")}
            disabled={currentIndex === 0}
          >
            <LuArrowLeft aria-hidden />
          </button>
          <span aria-hidden>
            {currentIndex + 1}/{projects.length}
          </span>
          <span role="status" className="sr-only">
            {t("position", {
              index: currentIndex + 1,
              count: projects.length,
              title,
            })}
          </span>
          <button
            ref={nextButton}
            className={nextVisible && !hasNavigated ? styles.hint : undefined}
            type="button"
            onClick={next}
            aria-label={t("next")}
            disabled={currentIndex === projects.length - 1}
          >
            <LuArrowRight aria-hidden />
          </button>
        </div>
      </ChapterHeading>

      <article key={activeProject.id} className={styles.project}>
        <div className={styles.title}>
          <h3>{title}</h3>
          <p>{t(`${item}.service`)}</p>
        </div>
        <ProjectGallery
          title={title}
          images={activeProject.images.map((file, index) => ({
            src: `/projects/${file}`,
            caption: t(`${item}.screens.${index}`),
          }))}
        />
        <div className={styles.copy}>
          <p>{t(`${item}.desc`)}</p>
          <p className={styles.result}>
            <strong>{t("outcome")}</strong>
            {t(`${item}.result`)}
          </p>
          {activeProject.live && (
            <a
              className={styles.visit}
              href={activeProject.live}
              target="_blank"
              rel="noreferrer"
            >
              {t("visit")} <LuArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </article>

      <a className={styles.all} href={pagePath("work", locale)}>
        {t("all", { count: projects.length })} <LuArrowRight aria-hidden />
      </a>

      <a
        className={styles.dossier}
        href={dossierUrl}
        target="_blank"
        rel="noreferrer"
      >
        <div>
          <h3>{t("dossier.title")}</h3>
          <p>{t("dossier.applications")}</p>
          <p>{t("dossier.body")}</p>
          <span>{t("dossier.cta")}</span>
        </div>
        <Image
          src={`/projects/bethere-${locale}.webp`}
          alt={t("dossier.imageAlt")}
          width={1280}
          height={672}
          sizes="(min-width: 1200px) 455px, (min-width: 800px) 37vw, min(80vw, 460px)"
        />
      </a>
    </section>
  );
}
