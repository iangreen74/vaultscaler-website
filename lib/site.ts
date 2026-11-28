// Single source of truth for the company, consumed by metadata across every page.
// VaultScaler makes software; Takes is its first product. No claim here may run ahead of
// what has shipped: pricing, availability and platforms are stated only when true.

export const SITE = {
  name: "VaultScaler",
  url: "https://vaultscaler.com",
  email: "ian@vaultscaler.com",
  location: "Las Vegas",
  tagline: "Thoughtfully designed software, made in Las Vegas.",
  description:
    "VaultScaler makes thoughtfully designed software. Discover Takes, a writing workspace built around speaking, and Transmission, a cinematic horror escape-room game in development by founder Ian Green.",
  keywords: [
    "VaultScaler",
    "Takes",
    "writing workspace",
    "dictation writing workspace",
    "speak to write",
    "local transcription",
    "manuscript arrangement",
    "writing by voice",
    "Transmission",
    "Ian Green",
    "escape-room game",
    "Las Vegas",
  ],
};

// A founder project in development. This is not a release or publishing announcement.
export const TRANSMISSION = {
  name: "Transmission",
  url: "https://transmissionlv.com",
  status: "In development",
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
