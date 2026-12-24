// Route: /contact — one verified way to reach VaultScaler: email.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — VaultScaler",
  description: "Write to Ian Green about an AI agent that is waiting to be switched on, or a recovery test.",
  alternates: { canonical: `${SITE.url}/contact/` },
};

export default function Contact() {
  return (
    <section className="py-20 md:py-28">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <h1 className="font-firm font-bold text-4xl md:text-5xl text-firm-ink">Talk to Ian.</h1>
        <p className="mt-6 text-lg text-firm-soft leading-relaxed">
          Three lines are enough: what your agent does, what it would touch, and who has to say yes. For anything else, the same address works.
        </p>
        <p className="mt-4 text-2xl">
          <a href={`mailto:${SITE.email}`} className="text-firm-ink underline underline-offset-4 hover:no-underline">{SITE.email}</a>
        </p>
        <p className="mt-8 text-firm-soft leading-relaxed">
          For help with Takes, visit the <Link href="/takes/support/" className="text-firm-ink underline underline-offset-4 hover:no-underline">Takes support page</Link>.
        </p>
      </div>
    </section>
  );
}
