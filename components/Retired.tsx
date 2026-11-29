// The consultancy pages are retired: old links land here instead of on an offer that no longer exists.
import Link from "next/link";
import { SITE } from "@/lib/site";

export const retiredMetadata = (_path: string) => ({
  title: "VaultScaler — page retired",
  description: "This page is retired. VaultScaler is now an independent game studio. Its first game is Transmission, in development for PC.",
  alternates: { canonical: `${SITE.url}/` },
  robots: { index: false, follow: true },
});

export default function Retired() {
  return (
    <section className="min-h-[60vh] flex items-center">
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
        <p className="eyebrow">Page retired</p>
        <h1 className="mt-6 font-display font-light text-4xl text-bone">VaultScaler is now an independent game studio.</h1>
        <p className="mt-6 text-muted leading-relaxed">
          This earlier page is retired. Our first game, <Link href="/#transmission" className="text-bone underline underline-offset-4 hover:text-muted">Transmission</Link>,
          is a third-person horror shooter in development for PC. For questions about the studio, write to{" "}
          <a href={`mailto:${SITE.email}`} className="text-bone underline underline-offset-4 hover:text-muted">{SITE.email}</a>.
        </p>
      </div>
    </section>
  );
}
