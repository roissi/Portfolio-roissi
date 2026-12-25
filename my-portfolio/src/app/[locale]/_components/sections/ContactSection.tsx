import { useTranslations } from "next-intl";
import { LuClock3, LuPhone } from "react-icons/lu";
import { ChapterHeading } from "./ChapterHeading";
import { ContactEmail } from "./ContactEmail";
import { ContactForm } from "./ContactForm";
import styles from "./ContactSection.module.css";

export function ContactSection() {
  const t = useTranslations("Contact");

  return (
    <section className={styles.contact} id="contact">
      <ChapterHeading motif="signal" title={t("title")} />
      <div className={styles.layout}>
        <div>
          <h3>{t("question")}</h3>
          <p className={styles.intro}>{t("intro")}</p>
          <ContactEmail />
          <ul className={styles.trust}>
            <li>
              <LuClock3 aria-hidden />
              <span>
                {t.rich("trust.reply", {
                  time: (text) => <strong>{text}</strong>,
                })}
              </span>
            </li>
            <li>
              <LuPhone aria-hidden />
              <span>
                {t.rich("trust.call", {
                  time: (text) => <strong>{text}</strong>,
                })}
              </span>
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
