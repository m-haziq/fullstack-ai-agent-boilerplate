import * as React from 'react';
import { cn } from '@/lib/utils';

// Deterministic generative background art for marketing surfaces (landing, auth).
// Seeded from the app slug, so every generated app gets its own — but stable —
// composition of gradient blobs in the active theme's palette. No image assets,
// no image-generation API: pure CSS/SVG, free at build time and runtime.

function hashSeed(seed: string): number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Blob {
  color: string;
  top: number;
  left: number;
  size: number;
  opacity: number;
}

interface HeroArtProps {
  seed: string;
  className?: string;
}

export function HeroArt({ seed, className }: HeroArtProps): React.ReactElement {
  const blobs = React.useMemo<Blob[]>(() => {
    const rand = mulberry32(hashSeed(seed));
    // Monochromatic glow around the theme primary reads as designed, not noisy.
    const palette = ['var(--primary)', 'var(--ring)', 'var(--primary)', 'var(--muted-foreground)'];
    return Array.from({ length: 7 }, (_, i) => ({
      color: palette[i % palette.length] ?? 'var(--primary)',
      top: rand() * 110 - 30,
      left: rand() * 110 - 25,
      size: 26 + rand() * 36,
      opacity: 0.14 + rand() * 0.18,
    }));
  }, [seed]);

  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden bg-background', className)}>
      {/* top light sweep */}
      <div
        className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2"
        style={{
          background: 'radial-gradient(ellipse 55% 60% at 50% 0%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 70%)',
        }}
      />
      {/* seeded gradient blobs */}
      {blobs.map((blob, i) => (
        <div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{
            top: `${blob.top}%`,
            left: `${blob.left}%`,
            width: `${blob.size}vw`,
            height: `${blob.size}vw`,
            opacity: blob.opacity,
            background: `radial-gradient(circle at center, ${blob.color}, transparent 70%)`,
          }}
        />
      ))}
      {/* faint grid, fading out from the top */}
      <svg
        className="absolute inset-0 size-full opacity-[0.14] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]"
      >
        <defs>
          <pattern id="hero-grid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke="var(--border)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grid)" />
      </svg>
      {/* film grain */}
      <svg className="absolute inset-0 size-full opacity-[0.05] mix-blend-overlay">
        <filter id="hero-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-grain)" />
      </svg>
    </div>
  );
}
