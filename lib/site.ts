// Public studio facts, consumed by metadata across the website.
// Keep game availability and links within Ian's approved public brief.

export const SITE = {
  name: "VaultScaler",
  url: "https://vaultscaler.com",
  email: "ian@vaultscaler.com",
  title: "VaultScaler — independent game studio",
  tagline: "Independent game studio.",
  description:
    "VaultScaler is Ian Green’s independent game studio. Transmission, its first game, is a single-player, third-person horror shooter in development for PC.",
  keywords: [
    "VaultScaler",
    "Transmission",
    "Ian Green",
    "independent game studio",
    "third-person horror shooter",
    "single-player PC game",
  ],
};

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
