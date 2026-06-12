export interface MarketingFeature {
  title: string;
  description: string;
}

// Content for the landing page and auth backdrop. The app generator overwrites
// src/generated/marketing.ts with content compiled from the AppContract; the
// components in this folder only consume this shape.
export interface MarketingContent {
  appName: string;
  tagline: string;
  description: string;
  // Seeds the generative HeroArt so each app gets unique, stable artwork.
  seed: string;
  features: MarketingFeature[];
}
