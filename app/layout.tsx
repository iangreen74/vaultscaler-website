import type { Metadata } from "next";
import Script from "next/script";
import { Barlow, Barlow_Condensed, Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import { SITE } from "@/lib/site";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const firm = Barlow({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-firm", display: "swap" });
const firmHead = Barlow_Condensed({ subsets: ["latin"], weight: ["700"], variable: "--font-firm-head", display: "swap" });

const TITLE = SITE.title;
const DESC = SITE.description;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s" },
  description: DESC,
  keywords: SITE.keywords,
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: SITE.url,
    siteName: "VaultScaler",
    images: [],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESC,
    images: [],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC;
  const UMAMI_HOST_URL = process.env.NEXT_PUBLIC_UMAMI_HOST_URL;
  const UMAMI_DOMAINS = process.env.NEXT_PUBLIC_UMAMI_DOMAINS;

  const personLD = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Ian Green",
    jobTitle: "Founder",
    worksFor: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
    description: "Founder of VaultScaler, a one-person consultancy that checks whether AI agents are safe to switch on. Also the creator of the game Transmission.",
  };

  const organizationLD = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: `${SITE.url}/brand/vaultscaler-icon-v1.0/svg/vaultscaler-icon-primary.svg`,
    description: SITE.description,
    email: SITE.email,
    founder: { "@type": "Person", name: "Ian Green" },
    knowsAbout: ["AI agent safety", "backup and recovery testing"],
  };

  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${firm.variable} ${firmHead.variable}`}>
      <head>
        <JsonLd data={organizationLD} />
        <JsonLd data={personLD} />
      </head>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-white focus:text-firm-ink focus:rounded focus:outline-none"
        >
          Skip to main content
        </a>
        {UMAMI_WEBSITE_ID && UMAMI_SRC ? (
          <Script
            defer
            src={UMAMI_SRC}
            data-website-id={UMAMI_WEBSITE_ID}
            data-do-not-track="true"
            data-exclude-search="true"
            data-exclude-hash="true"
            {...(UMAMI_HOST_URL ? { "data-host-url": UMAMI_HOST_URL } : {})}
            {...(UMAMI_DOMAINS ? { "data-domains": UMAMI_DOMAINS } : {})}
          />
        ) : null}
        <Navigation />
        <AnalyticsProvider />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
