// Route: /contact — one verified way to reach VaultScaler: email.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — VaultScaler",
  description: "Contact Ian Green about VaultScaler, the independent game studio behind Transmission.",
  alternates: { canonical: `${SITE.url}/contact/` },
};

export default function Contact() {
  return (
    <section className="py-20 md:py-28">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-6 font-display font-light text-4xl md:text-5xl text-bone">Talk to Ian.</h1>
        <p className="mt-6 text-lg text-muted leading-relaxed">
          For questions about VaultScaler or Transmission, write to Ian Green.
        </p>
        <p className="mt-4 text-2xl">
          <a href={`mailto:${SITE.email}`} className="text-bone underline underline-offset-4 hover:text-muted">{SITE.email}</a>
        </p>
        <p className="mt-8 text-muted leading-relaxed">
          For help with Takes, visit the <Link href="/takes/support/" className="text-bone underline underline-offset-4 hover:text-muted">Takes support page</Link>.
        </p>
      </div>
    </section>
  );
}
