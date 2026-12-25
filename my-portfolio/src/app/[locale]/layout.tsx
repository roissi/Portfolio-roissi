import "../globals.css";
import type { Metadata, Viewport } from "next";
import { Paytone_One, Outfit } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getMessages, setRequestLocale } from "next-intl/server";
import { SITE_URL } from "@/site";
import { ThemeProviders } from "../providers";

const heading = Paytone_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const body = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Cyril De Graeve — Portfolio",
  authors: [{ name: "Cyril De Graeve", url: SITE_URL }],
  creator: "Cyril De Graeve",
  publisher: "Cyril De Graeve",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f4da" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1a29" },
  ],
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const { Nav, Projects, Game, SoftSkills, Contact } = await getMessages();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${heading.variable} ${body.variable}`}
    >
      <body>
        <ThemeProviders>
          <NextIntlClientProvider
            locale={locale}
            messages={{ Nav, Projects, Game, SoftSkills, Contact }}
          >
            {children}
          </NextIntlClientProvider>
        </ThemeProviders>
      </body>
    </html>
  );
}
