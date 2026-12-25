"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  LuMessagesSquare,
  LuListChecks,
  LuPenLine,
  LuMousePointerClick,
  LuDatabase,
  LuKeyRound,
  LuChevronDown,
} from "react-icons/lu";
import { ChapterHeading } from "./ChapterHeading";
import styles from "./SoftSkillsSection.module.css";

const steps = [
  { id: "discovery", Icon: LuMessagesSquare },
  { id: "scope", Icon: LuListChecks },
  { id: "content", Icon: LuPenLine },
  { id: "preview", Icon: LuMousePointerClick },
  { id: "migration", Icon: LuDatabase },
  { id: "handover", Icon: LuKeyRound },
];

function Step({ id, Icon }: (typeof steps)[number]) {
  const t = useTranslations(`SoftSkills.items.${id}`);
  const [open, setOpen] = useState(false);

  return (
    <li className={styles.step}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={`example-${id}`}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.marker}>
          <Icon aria-hidden />
        </span>
        <span className={styles.title}>
          {t("title")}
          <LuChevronDown aria-hidden />
        </span>
        <span className={styles.description}>{t("desc")}</span>
      </button>
      <p className={styles.example} id={`example-${id}`} hidden={!open}>
        {t("example")}
      </p>
    </li>
  );
}

export function SoftSkillsSection() {
  const t = useTranslations("SoftSkills");
  return (
    <section id="soft-skills" className={styles.section}>
      <ChapterHeading motif="steps" title={t("title")} />
      <p className={styles.intro}>{t("intro")}</p>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <Step key={step.id} {...step} />
        ))}
      </ol>
    </section>
  );
}
