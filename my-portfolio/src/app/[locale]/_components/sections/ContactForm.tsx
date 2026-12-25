"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { LuArrowUpRight, LuCircleAlert, LuCheck } from "react-icons/lu";
import { CONTACT_EMAIL } from "@/site";
import styles from "./ContactForm.module.css";

const endpoint = "https://formspree.io/f/xwkjgkpl";

type FormValues = {
  name: string;
  organisation?: string;
  email: string;
  message: string;
  consent: boolean;
};

export function ContactForm() {
  const t = useTranslations("Contact");
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      organisation: "",
      email: "",
      message: "",
      consent: false,
    },
  });

  // Keep the checkbox enabled while react-hook-form validates consent.
  const isSubmitting = status === "sending";
  const consent = watch("consent");
  const required = t("form.required");

  async function submit(data: FormValues) {
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Formspree rejected the request");
      reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      action={endpoint}
      method="post"
      className={styles.form}
      onChange={() => setStatus("idle")}
      onSubmit={handleSubmit(submit)}
    >
      <div className={styles.pair}>
        <div>
          <label htmlFor="contact-name">{t("form.name")}</label>
          <input
            id="contact-name"
            autoComplete="name"
            readOnly={isSubmitting}
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name && "contact-name-error"}
            {...register("name", {
              required,
              setValueAs: (value: string) => value.trim(),
            })}
          />
          {errors.name && (
            <p className={styles.error} id="contact-name-error">
              {errors.name.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-organisation">{t("form.organisation")}</label>
          <input
            id="contact-organisation"
            autoComplete="organization"
            readOnly={isSubmitting}
            {...register("organisation")}
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-email">{t("form.email")}</label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          readOnly={isSubmitting}
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email && "contact-email-error"}
          {...register("email", { required })}
        />
        {errors.email && (
          <p className={styles.error} id="contact-email-error">
            {errors.email.message}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="contact-message">{t("form.message")}</label>
        <textarea
          id="contact-message"
          rows={4}
          readOnly={isSubmitting}
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message && "contact-message-error"}
          {...register("message", {
            required,
            setValueAs: (value: string) => value.trim(),
          })}
        />
        {errors.message && (
          <p className={styles.error} id="contact-message-error">
            {errors.message.message}
          </p>
        )}
      </div>
      <div>
        <label className={styles.consent}>
          <input
            type="checkbox"
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent && "contact-consent-error"}
            {...register("consent", { required })}
          />
          <span>{t("form.rgpd")}</span>
        </label>
        {errors.consent && (
          <p className={styles.error} id="contact-consent-error">
            {errors.consent.message}
          </p>
        )}
      </div>
      <div
        role="status"
        aria-atomic="true"
        className={
          status === "idle" || isSubmitting ? "sr-only" : styles.feedback
        }
      >
        {status === "success" && (
          <p>
            <LuCheck aria-hidden />
            {t("success")}
          </p>
        )}
        {status === "error" && (
          <p className={styles.error}>
            <LuCircleAlert aria-hidden />
            <span>
              {t("error")}{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </span>
          </p>
        )}
      </div>
      <button type="submit" disabled={isSubmitting || !consent}>
        {isSubmitting ? t("form.sending") : t("form.submit")}
        <LuArrowUpRight strokeWidth={2.25} aria-hidden />
      </button>
    </form>
  );
}
