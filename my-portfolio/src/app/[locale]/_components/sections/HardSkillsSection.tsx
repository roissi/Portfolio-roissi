import { useLocale, useTranslations } from "next-intl";
import { pagePath } from "@/site";
import {
  LuArrowRight,
  LuPanelsTopLeft,
  LuShoppingBag,
  LuRefreshCw,
  LuLayoutDashboard,
  LuPencilLine,
  LuSearch,
  LuPlus,
} from "react-icons/lu";
import { ChapterHeading } from "./ChapterHeading";
import styles from "./HardSkillsSection.module.css";

const services = [
  { id: "showcase", Icon: LuPanelsTopLeft, page: "create" as const },
  { id: "shop", Icon: LuShoppingBag },
  { id: "redesign", Icon: LuRefreshCw, page: "redesign" as const },
  { id: "tools", Icon: LuLayoutDashboard },
  { id: "writing", Icon: LuPencilLine },
  { id: "search", Icon: LuSearch },
];

export function HardSkillsSection() {
  const t = useTranslations("HardSkills");
  const locale = useLocale();

  return (
    <section className={styles.services} id="hard-skills">
      <ChapterHeading motif="orbit" title={t("title")} />
      <div className={styles.layout}>
        <div className={styles.questions}>
          {["1", "2"].map((key) => (
            <div key={key}>
              <h3>{t(`hook${key}`)}</h3>
              <p>{t(`body${key}`)}</p>
            </div>
          ))}
        </div>

        <ul className={styles.index}>
          {services.map(({ id, Icon, page }) => (
            <li key={id}>
              <details name="services">
                <summary>
                  <Icon aria-hidden strokeWidth={1.65} />
                  {t(`services.${id}`)}
                  <LuPlus aria-hidden className={styles.plus} />
                </summary>
                <div className={styles.answer}>
                  <p>{t(`examples.${id}`)}</p>
                  {page && (
                    <a href={pagePath(page, locale)}>
                      {t(page)} <LuArrowRight aria-hidden />
                    </a>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
