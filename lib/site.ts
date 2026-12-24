// Public facts about VaultScaler, used across the website. Claim nothing here that is not true today.

export const SITE = {
  name: "VaultScaler",
  url: "https://vaultscaler.com",
  email: "ian@vaultscaler.com",
  picture: { url: "/share.png", width: 1200, height: 630, alt: "A small robot carrying a key card stops at a gate, watched from the booth beside it." },
  title: "VaultScaler — is your AI agent safe to switch on?",
  tagline: "Is your AI agent safe to switch on?",
  description:
    "VaultScaler is Ian Green’s one-person consultancy. It finds out what a company’s AI agent could break, puts limits around it, and tests whether its changes can be undone.",
  keywords: [
    "VaultScaler",
    "Ian Green",
    "AI agent safety check",
    "AI agent guardrails",
    "AI agent audit",
    "backup recovery test",
  ],
};

// Prices as offered on the homepage.
export const OFFERS = { check: "$5,000", job: "About $15,000", recovery: "about $5,000" };

// Transmission's website and resources are maintained separately and are out of scope.
export const TRANSMISSION = {
  name: "Transmission",
  url: "https://transmissionlv.com",
  status: "In development",
  description: "A single-player, third-person horror shooter in development for PC. Created and directed by Ian Green. For adults 18+.",
};

// Takes: what is true today. Update when a release is published, not before.
export const TAKES = {
  name: "Takes",
  headline: "A writing workspace built around speaking.",
  platforms: "macOS 13 Ventura or later, on a Mac with Apple silicon (M1 or later)",
  notSupported: "Intel Macs, Windows and Linux are not supported.",
  // No download exists until a signed, notarized release has been verified and published.
  downloadAvailable: false,
  previewStatus: "The first Mac preview is being prepared. It is not available to download yet.",
};
