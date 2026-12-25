"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { LuCheck, LuCopy } from "react-icons/lu";
import { CONTACT_EMAIL } from "@/site";
import styles from "./ContactSection.module.css";

export function ContactEmail() {
  const t = useTranslations("Contact");
  const [feedback, setFeedback] = useState<"copied" | "copyError" | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(
      () => setFeedback(null),
      feedback === "copied" ? 2600 : 6000,
    );
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setFeedback("copied");
    } catch {
      setFeedback("copyError");
    }
  }

  return (
    <div className={styles.direct}>
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <button
        type="button"
        onClick={copyEmail}
        title={t("copy")}
        aria-label={t("copy")}
      >
        {feedback === "copied" ? (
          <LuCheck aria-hidden />
        ) : (
          <LuCopy aria-hidden />
        )}
      </button>
      <span role="status">{feedback && t(feedback)}</span>
    </div>
  );
}
