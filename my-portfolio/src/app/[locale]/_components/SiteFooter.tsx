import { useTranslations } from "next-intl";
import { LuArrowUp, LuArrowUpRight } from "react-icons/lu";
import { profiles } from "@/site";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const meta = useTranslations("Meta");

  return (
    <footer className={styles.footer}>
      <div className={styles.signature}>
        <strong>© {new Date().getFullYear()} Cyril De Graeve</strong>
        <span>{meta("footer")}</span>
      </div>
      <nav className={styles.profiles} aria-label={t("profiles")}>
        {Object.entries(profiles).map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noreferrer">
            {name}
            <LuArrowUpRight aria-hidden />
          </a>
        ))}
      </nav>
      <a className={styles.top} href="#home" aria-label={t("top")}>
        <span>{t("top")}</span>
        <LuArrowUp aria-hidden />
      </a>
    </footer>
  );
}
