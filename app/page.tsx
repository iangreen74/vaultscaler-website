import type { Metadata } from "next";
import GateScene from "@/components/GateScene";
import JsonLd from "@/components/JsonLd";
import { OFFERS, SITE } from "@/lib/site";
import "./firm.css";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: SITE.url },
  openGraph: { title: SITE.title, description: SITE.description, url: SITE.url, type: "website", images: [SITE.picture] },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, images: [SITE.picture] },
};

const STEPS = [
  { name: "A call", text: "Half an hour on what the agent does and who is worried about it." },
  { name: "A fixed price", text: "One page that says what is tested, what is not, and what it costs." },
  { name: "The tests", text: "Run on a copy, with invented data where possible. Your team can watch." },
  { name: "The answer", text: "Yes, no, or yes once these things change. We go through it together." },
];

const QUESTIONS = [
  { q: "How big is VaultScaler?", a: "One person. The person you speak to on the first call does the work." },
  { q: "Who have you done this for?", a: "This is a new service with no client stories yet. The working demonstration is there so that you can judge the method yourself." },
  { q: "Do you sell the AI?", a: "No. The check works with the agent you already have, and VaultScaler takes no commission on any product." },
  { q: "Will you need our live systems?", a: "Not for the check. It needs a list of what the agent can reach and a copy to test on." },
];

export default function Home() {
  const websiteLD = { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/` };
  return (
    <div className="firm">
      <JsonLd data={websiteLD} />
      <section className="firm-band firm-top" aria-labelledby="top-title">
        <div className="firm-in">
          <h1 id="top-title">Is your AI agent safe to switch on?</h1>
          <p>It did well in the trial. Now someone has to let it touch real systems. VaultScaler finds out what it could break, puts limits around it, and tests whether its changes can be undone.</p>
        </div>
      </section>

      <GateScene />

      <section className="firm-band" id="work" aria-labelledby="work-title">
        <div className="firm-in">
          <h2 id="work-title">Start with a check. Buy the rest only if you need it.</h2>
          <div className="firm-offers">
            <article>
              <h3>The agent check</h3>
              <p className="firm-price">{OFFERS.check}</p>
              <p>For a company with an AI agent in trial that nobody will sign off. You get a written answer your board can read: safe to switch on, or what has to change first.</p>
              <ul>
                <li>A list of everything the agent can reach, and the worst it could do with each</li>
                <li>Trick requests and wrong requests, tried on a copy and never on live systems</li>
                <li>Three things it did, undone, with the time each took</li>
                <li>A one-page summary for the person who has to say yes</li>
              </ul>
              <p><a className="firm-more" href="/ai-agent-check/">What the check looks at, one by one</a></p>
            </article>
            <article>
              <h3>The full job</h3>
              <p className="firm-price">{OFFERS.job}</p>
              <p>Your agent in daily use, over six to eight weeks. Limits on what it can touch, a record of everything it does, and a tested way to undo it.</p>
              <p>The price is fixed before work starts. Care afterwards is a monthly fee, and you can stop it.</p>
              <h3 className="firm-second">Recovery test, {OFFERS.recovery}</h3>
              <p>You have backups. This proves whether they bring your systems back, how long that takes, and what to fix first. It is done by someone who has taken part in, and at times led, disaster recovery testing at remote sites, including ones cut off from the internet.</p>
              <p><a className="firm-more" href="/recovery-test/">What a recovery test proves</a></p>
            </article>
          </div>
        </div>
      </section>

      <section className="firm-band firm-steps" id="how" aria-labelledby="how-title">
        <div className="firm-in">
          <h2 id="how-title">How the check goes</h2>
          <ol>{STEPS.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </section>

      <section className="firm-band" id="ask" aria-labelledby="ask-title">
        <div className="firm-in">
          <h2 id="ask-title">Questions people ask first</h2>
          <dl>{QUESTIONS.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
        </div>
      </section>

      <section className="firm-band firm-start" id="start" aria-labelledby="start-title">
        <div className="firm-in">
          <h2 id="start-title">Tell us what your agent is waiting for</h2>
          <p>Three lines are enough: what it does, what it would touch, and who has to say yes.</p>
          <p><a className="firm-mail" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
      </section>
    </div>
  );
}
