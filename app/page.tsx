import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { SITE, TRANSMISSION } from "@/lib/site";
import GamePictures from "@/components/GamePictures";
import gamePictures from "@/lib/game-pictures.json";

const GAME_PICTURES = gamePictures.pictures;

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: SITE.url },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: SITE.url,
    type: "website",
    images: [],
  },
  twitter: { card: "summary", title: SITE.title, description: SITE.description, images: [] },
};

const GAME_FACTS = [
  { label: "Status", value: TRANSMISSION.status },
  { label: "Format", value: "Single-player" },
  { label: "Platform", value: "PC" },
  { label: "Audience", value: "Adults 18+" },
];

export default function Home() {
  const websiteLD = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: `${SITE.url}/`,
  };
  const gameLD = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: TRANSMISSION.name,
    url: TRANSMISSION.url,
    description: TRANSMISSION.description,
    gamePlatform: "PC",
    playMode: "SinglePlayer",
    genre: ["Horror", "Shooter"],
    creativeWorkStatus: TRANSMISSION.status,
    audience: { "@type": "Audience", audienceType: "Adults 18+" },
    creator: { "@type": "Person", name: "Ian Green" },
  };

  return (
    <div className="studio-home">
      <JsonLd data={websiteLD} />
      <JsonLd data={gameLD} />

      <section id="transmission" aria-labelledby="transmission-title" className="studio-hero scroll-mt-20">
        <GamePictures />
        <div className="studio-container">
          <p className="studio-kicker">VaultScaler · Independent game studio</p>
          <h1 id="transmission-title" className="studio-hero-title">Transmission</h1>
          <div className="studio-hero-copy">
            <p className="studio-hero-format">A third-person horror shooter.</p>
            <p className="studio-hero-description">
              Physical puzzles, uncanny things and absurd splatter.
              The story begins in present-day Las Vegas.
            </p>
            <div className="studio-hero-actions">
              <a href={`${TRANSMISSION.url}/#key`} className="studio-button">Ask for a key</a>
              <span className="text-sm text-muted">A key to the preview, by mail · 18+</span>
            </div>
          </div>
          <dl className="studio-game-facts">
            {GAME_FACTS.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Pictures from the game" className="studio-section game-strip">
        <div className="studio-container game-strip-grid">
          {GAME_PICTURES.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={p.src} alt={p.alt} loading="lazy" />
          ))}
        </div>
      </section>

      <section id="studio" aria-labelledby="studio-title" className="studio-section scroll-mt-20">
        <div className="studio-container">
          <div className="studio-introduction">
            <div>
              <p className="studio-kicker">The studio</p>
              <h2 id="studio-title" className="studio-section-title">One creator.<br />One universe.</h2>
            </div>
            <div className="studio-about-copy">
              <p>
                VaultScaler is an independent game studio founded by Ian Green.
                Transmission is its first game, and the reason the studio exists.
              </p>
              <p>
                Ian creates and directs the game, writes the accompanying serialized novel
                and composes the original music. Three forms of the same world, with one author behind them.
              </p>
            </div>
          </div>

          <div className="studio-principle">
            <h3>Fun first.</h3>
            <div>
              <p>That is the rule the work is judged by.</p>
              <p>
                The horror is unsettling; the splatter is absurd. A world of muted colour,
                clay-like textures, cloth, wire and ash.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="contact-title" className="studio-contact">
        <div className="studio-container studio-contact-inner">
          <div>
            <p className="studio-kicker">Contact</p>
            <h2 id="contact-title" className="mt-4 font-display text-3xl sm:text-4xl text-bone">Talk to Ian.</h2>
          </div>
          <a href={`mailto:${SITE.email}`} className="studio-email">{SITE.email}</a>
        </div>
      </section>
    </div>
  );
}
