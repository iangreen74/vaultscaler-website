// Pages from earlier offers: old links land here instead of on an offer that no longer exists.
import Link from "next/link";
import { SITE } from "@/lib/site";

export const retiredMetadata = (_path: string) => ({
  title: "VaultScaler — page retired",
  description: "This page is retired. VaultScaler now checks whether AI agents are safe to switch on.",
  alternates: { canonical: `${SITE.url}/` },
  robots: { index: false, follow: true },
});

export default function Retired() {
  return (
    <section className="min-h-[60vh] flex items-center">
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
        <h1 className="font-firm font-bold text-4xl text-firm-ink">This offer has ended.</h1>
        <p className="mt-6 text-firm-soft leading-relaxed">
          VaultScaler now does something else: it <Link href="/" className="text-firm-ink underline underline-offset-4 hover:no-underline">checks whether an AI agent is safe to switch on</Link>.
          For questions, write to{" "}
          <a href={`mailto:${SITE.email}`} className="text-firm-ink underline underline-offset-4 hover:no-underline">{SITE.email}</a>.
        </p>
      </div>
    </section>
  );
}
