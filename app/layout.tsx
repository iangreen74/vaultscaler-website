import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navigation from "@/components/Navigation";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site";

// The files are kept here (app/fonts, SIL Open Font License), so that a build does not depend on Google. They hold Latin letters only.
const display = localFont({
  src: [
    { path: "./fonts/fraunces-normal.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const firm = localFont({
  src: [
    { path: "./fonts/barlow-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-firm",
  display: "swap",
});
const firmHead = localFont({ src: "./fonts/barlow-condensed-700.woff2", weight: "700", variable: "--font-firm-head", display: "swap" });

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
    images: [SITE.picture],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: [SITE.picture],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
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
        <Navigation />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
