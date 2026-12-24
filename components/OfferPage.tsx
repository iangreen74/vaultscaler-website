// One offer on its own page: what it answers, what is looked at, what you get, and what it costs.
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import "@/app/firm.css";

export type Offer = {
  path: string; name: string; title: string; intro: string; price: string; amount: string; summary: string;
  checksTitle: string; checks: { name: string; text: string }[];
  getTitle: string; get: string[]; limits: string;
  askTitle: string; ask: string;
};

export const offerMetadata = (o: Offer, title: string) => ({
  title,
  description: o.summary,
  alternates: { canonical: `${SITE.url}${o.path}` },
  openGraph: { title, description: o.summary, url: `${SITE.url}${o.path}`, type: "website" as const, images: [SITE.picture] },
  twitter: { card: "summary_large_image" as const, title, description: o.summary, images: [SITE.picture] },
});

export default function OfferPage({ offer: o }: { offer: Offer }) {
  const serviceLD = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: o.name,
    description: o.summary,
    url: `${SITE.url}${o.path}`,
    provider: { "@type": "ProfessionalService", name: SITE.name, url: `${SITE.url}/` },
    offers: { "@type": "Offer", price: o.amount, priceCurrency: "USD" },
  };
  return (
    <div className="firm">
      <JsonLd data={serviceLD} />
      <section className="firm-band firm-top">
        <div className="firm-in"><h1>{o.title}</h1><p>{o.intro}</p></div>
      </section>
      <section className="firm-band" aria-labelledby="checks">
        <div className="firm-in">
          <h2 id="checks">{o.checksTitle}</h2>
          <dl>{o.checks.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.text}</dd></div>)}</dl>
        </div>
      </section>
      <section className="firm-band firm-tint" aria-labelledby="get">
        <div className="firm-in">
          <h2 id="get">{o.getTitle}</h2>
          <p className="firm-price">{o.price}</p>
          <ul>{o.get.map((g) => <li key={g}>{g}</li>)}</ul>
          <p>{o.limits}</p>
        </div>
      </section>
      <section className="firm-band firm-start" aria-labelledby="ask">
        <div className="firm-in">
          <h2 id="ask">{o.askTitle}</h2>
          <p>{o.ask}</p>
          <p><a className="firm-mail" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          <p><Link className="firm-more" href="/#work">See everything you can buy</Link></p>
        </div>
      </section>
    </div>
  );
}
