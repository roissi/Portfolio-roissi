"use client";

import { useLocale, useTranslations } from "next-intl";
import { pagePath, type SitePage } from "@/site";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { LuArrowUpRight, LuMoon, LuSun } from "react-icons/lu";
import styles from "./SiteHeader.module.css";

const sections = [
  { key: "hardSkills", id: "hard-skills" },
  { key: "projects", id: "projects" },
  { key: "testimonials", id: "testimonials" },
  { key: "game", id: "game" },
  { key: "softSkills", id: "soft-skills" },
  { key: "contact", id: "contact" },
] as const;

function useCurrentSection() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    // Sections can change height when visitors browse the portfolio.
    function update() {
      const threshold = window.innerHeight * 0.28;
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      const current = targets.findLast(
        (el) => el && el.getBoundingClientRect().top <= threshold,
      );
      setActive(atEnd ? "contact" : (current?.id ?? "home"));
    }

    const observer = new ResizeObserver(update);
    targets.forEach((element) => {
      if (element) observer.observe(element);
    });
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return active;
}

export function SiteHeader({ page = "home" }: { page?: SitePage }) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const nextLocale = locale === "fr" ? "en" : "fr";
  const home = page === "home" ? "" : pagePath("home", locale);
  const { theme, setTheme } = useTheme();
  const section = useCurrentSection();
  const active = page === "home" || section === "contact" ? section : null;

  const [mobileOpen, setMobileOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMobile() {
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return;

    function closeOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      ) {
        closeMobile();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMobile();
        menuButton.current?.focus();
      }
    }

    const desktop = window.matchMedia("(min-width: 64rem)");
    desktop.addEventListener("change", closeMobile);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", closeMobile);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const links = sections.map(({ key, id }) => (
    <a
      key={id}
      href={id === "contact" ? "#contact" : `${home}#${id}`}
      className={styles.navLink}
      aria-current={active === id ? "location" : undefined}
      onClick={closeMobile}
    >
      {t(key)}
    </a>
  ));

  return (
    <header ref={header} className={styles.header}>
      <div className={styles.bar}>
        <a
          href={home || "#home"}
          aria-label={t("home")}
          onClick={closeMobile}
          className={styles.logo}
          aria-current={active === "home" ? "location" : undefined}
        >
          <svg
            width="76"
            height="32"
            viewBox="0 0 76 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            aria-hidden="true"
          >
            <path d="M17 10.5a8.5 8.5 0 1 0 0 11" />
            <path d="M22 7.5h6a8.5 8.5 0 0 1 0 17h-6z" />
            <path d="M56.5 10.5A8.5 8.5 0 1 0 57 21v-4h-7" />
            <path d="M73 2 62 30" stroke="var(--brand-green)" />
          </svg>
          <span>
            Cyril <span>De Graeve</span>
          </span>
        </a>
        <nav className={styles.desktop} aria-label={t("navigation")}>
          {links}
        </nav>
        <div className={styles.actions}>
          <a
            className={styles.language}
            href={pagePath(page, nextLocale)}
            hrefLang={nextLocale}
            aria-label={`${nextLocale.toUpperCase()} · ${t("switchLocale")}`}
          >
            {nextLocale.toUpperCase()}
          </a>
          <button
            type="button"
            className={styles.mode}
            aria-label={t("toggleTheme")}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <LuSun aria-hidden className="hidden dark:block" />
            <LuMoon aria-hidden className="dark:hidden" />
          </button>
          <a
            className={styles.contact}
            href="#contact"
            onClick={closeMobile}
            aria-current={active === "contact" ? "location" : undefined}
          >
            {t("contact")} <LuArrowUpRight aria-hidden strokeWidth={2.5} />
          </a>
          <button
            ref={menuButton}
            type="button"
            className={styles.burger}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div id="mobile-nav" className={styles.panel} inert={!mobileOpen}>
        <div>
          <nav aria-label={t("navigation")}>{links}</nav>
        </div>
      </div>
    </header>
  );
}
