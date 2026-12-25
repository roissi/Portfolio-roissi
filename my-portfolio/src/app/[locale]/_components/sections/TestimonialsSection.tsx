import { useTranslations } from "next-intl";
import { ChapterHeading } from "./ChapterHeading";
import styles from "./TestimonialsSection.module.css";

const reviews = [
  "testimonial3",
  "testimonial1",
  "testimonial2",
  "testimonial4",
  "testimonial5",
];

export function TestimonialsSection() {
  const t = useTranslations("Testimonials");

  return (
    <section id="testimonials" className={styles.section}>
      <ChapterHeading motif="voices" title={t("title")} />
      <div className={styles.reviews}>
        {reviews.map((key) => (
          <figure key={key} className={styles.review}>
            <blockquote>{t(`${key}.message`)}</blockquote>
            <figcaption>
              <strong>{t(`${key}.name`)}</strong>
              {t(`${key}.role`)}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
