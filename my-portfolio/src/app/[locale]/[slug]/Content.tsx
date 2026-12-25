import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { LuArrowDown, LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { projects } from "@/projects";
import { pagePath } from "@/site";
import styles from "./page.module.css";

const examples = {
  create: ["clairios", "kefir"],
  redesign: ["jffourcade", "serious"],
};

function Screenshot({ project }: { project: (typeof projects)[number] }) {
  const { id, images } = project;
  const t = useTranslations("Projects.items");
  return (
    <div className={styles.screen}>
      <Image
        fill
        src={`/projects/${images[0]}`}
        alt={`${t(`${id}.title`)}, ${t(`${id}.screens.0`)}`}
        sizes="(min-width: 1280px) 600px, (min-width: 800px) 44vw, 91vw"
      />
    </div>
  );
}

export function ServiceGuide({ page }: { page: keyof typeof examples }) {
  const t = useTranslations(`Pages.${page}`);
  const work = useTranslations("Projects");
  const archive = pagePath("work", useLocale());
  const questions: { title: string; answer: string }[] = t.raw("questions");
  return (
    <>
      {questions.map(({ title, answer }) => (
        <section key={title} className={styles.question}>
          <h2>{title}</h2>
          <p>{answer}</p>
        </section>
      ))}
      <section className={styles.examples}>
        <h2>{t("examples")}</h2>
        <div className={styles.pair}>
          {projects
            .filter(({ id }) => examples[page].includes(id))
            .map((project) => {
              const { id } = project;
              return (
                <a key={id} href={`${archive}#${id}`}>
                  <Screenshot project={project} />
                  <h3>
                    {work(`items.${id}.title`)} <LuArrowRight aria-hidden />
                  </h3>
                  <p>{t(id)}</p>
                </a>
              );
            })}
        </div>
        <a className={styles.more} href={archive}>
          {work("all", { count: projects.length })} <LuArrowRight aria-hidden />
        </a>
      </section>
    </>
  );
}

export function ProjectIndex() {
  const t = useTranslations("Projects");
  const work = useTranslations("Pages.work");
  return (
    <>
      <nav
        className={styles.index}
        aria-label={work("index", { count: projects.length })}
      >
        {projects.map(({ id }) => (
          <a key={id} href={`#${id}`}>
            {t(`items.${id}.title`)} <LuArrowDown aria-hidden />
          </a>
        ))}
      </nav>
      {projects.map((project) => {
        const { id, live } = project;
        return (
          <article className={styles.project} key={id} id={id}>
            <Screenshot project={project} />
            <div>
              <h2>{t(`items.${id}.title`)}</h2>
              <p className={styles.service}>{t(`items.${id}.service`)}</p>
              <p>{t(`items.${id}.desc`)}</p>
              <p className={styles.result}>{t(`items.${id}.result`)}</p>
              {live && (
                <a
                  className={styles.more}
                  href={live}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("visit")}
                  <span className="sr-only"> {t(`items.${id}.title`)}</span>
                  <LuArrowUpRight aria-hidden />
                </a>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
}
