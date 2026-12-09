import type { Metadata, Viewport } from "next";
import { SITE_URL, identity, journey, type Lang } from "./content";

const copy = {
  fr: {
    title: "Fihobiana Razafindraibe — Digital Creator, Marketing & IA",
    description:
      "Portfolio de Fihobiana Razafindraibe, Digital Creator à Madagascar : marketing, commerce et produits IA. Nouvaka, MadaDocs, E-Kata et Dashboard SEO.",
    ogAlt: "Fihobiana Razafindraibe — Digital Creator, Marketing & IA",
    locale: "fr_FR",
  },
  en: {
    title: "Fihobiana Razafindraibe — Digital Creator, Marketing & AI",
    description:
      "Portfolio of Fihobiana Razafindraibe, a digital creator based in Madagascar: marketing, commerce and AI products. Creator of Nouvaka, MadaDocs and E-Kata.",
    ogAlt: "Fihobiana Razafindraibe — Digital Creator, Marketing & AI",
    locale: "en_US",
  },
} as const;

export const pathFor = (lang: Lang) => (lang === "fr" ? "/" : "/en");

export function buildMetadata(lang: Lang): Metadata {
  const c = copy[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: c.title,
    description: c.description,
    applicationName: identity.name,
    authors: [{ name: identity.name, url: SITE_URL }],
    creator: identity.name,
    alternates: {
      canonical: pathFor(lang),
      languages: { fr: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      type: "profile",
      url: pathFor(lang),
      siteName: identity.name,
      title: c.title,
      description: c.description,
      locale: c.locale,
      alternateLocale: lang === "fr" ? ["en_US"] : ["fr_FR"],
      firstName: identity.firstName,
      lastName: identity.lastName,
    },
    twitter: { card: "summary_large_image", title: c.title, description: c.description },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export const ogCopy = copy;

export const viewport: Viewport = {
  themeColor: "#080811",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/** schema.org Person — only facts that appear on the page. */
export function personJsonLd(lang: Lang) {
  const dts = journey.find((s) => s.place?.startsWith("ESPIC"));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: identity.name,
    url: SITE_URL + (lang === "fr" ? "" : "/en"),
    image: `${SITE_URL}/images/photos/portrait-observatory.webp`,
    jobTitle: identity.role[lang],
    email: `mailto:${identity.email}`,
    address: { "@type": "PostalAddress", addressCountry: "MG" },
    sameAs: [identity.github],
    knowsLanguage: ["mg", "fr", "en"],
    ...(dts ? { alumniOf: { "@type": "EducationalOrganization", name: "ESPIC Madagascar" } } : {}),
  };
}
