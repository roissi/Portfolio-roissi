import Image from "next/image";
import { useTranslations } from "next-intl";
import { LuArrowDown, LuArrowUpRight } from "react-icons/lu";
import styles from "./Hero.module.css";

export function Hero() {
  const t = useTranslations("Hero");
  const services = useTranslations("Nav");
  return (
    <section id="home" className={styles.hero} aria-labelledby="headline">
      <div className={styles.composition}>
        <div className={styles.copy}>
          <div className={styles.availability}>
            <span aria-hidden="true" />
            {t("available")}
          </div>
          <h1 id="headline" className={styles.headline}>
            <span>{t("first")}</span> <span>{t("second")}</span>{" "}
            <span>{t("last")}</span>
          </h1>
          <p className={styles.intro}>
            {t.rich("intro", { name: (text) => <strong>{text}</strong> })}
          </p>
          <div className={styles.actions}>
            <a href="#contact" className={styles.primary}>
              {t("cta")} <LuArrowUpRight aria-hidden="true" strokeWidth={2.5} />
            </a>
            <a href="#projects" className={styles.secondary}>
              {t("explore")}{" "}
              <LuArrowDown aria-hidden="true" strokeWidth={2.25} />
            </a>
          </div>
        </div>
        <div className={styles.illustration}>
          <Image
            src="/cyril-cinema.webp"
            width={1254}
            height={1254}
            sizes="(max-width: 799px) min(81vw, 352px), min(45vw, 596px)"
            alt={t("portrait")}
            priority
          />
          <span className={styles.film} aria-hidden="true" />
        </div>
      </div>
      <div className={styles.divider}>
        <a href="#hard-skills" aria-label={services("hardSkills")}>
          <LuArrowDown aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
