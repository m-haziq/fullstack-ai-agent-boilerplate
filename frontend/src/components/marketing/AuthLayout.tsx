import * as React from 'react';
import { Link } from '@tanstack/react-router';
import { HeroArt } from '@/components/marketing/HeroArt';
import { marketing } from '@/generated/marketing';

// Backdrop for login/signup: the landing page's generative hero art, blurred
// behind the auth card, with the brand mark linking back to the landing page.
export function AuthLayout({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <HeroArt seed={marketing.seed} />
      {/* soften the art so the card stays the focal point */}
      <div className="absolute inset-0 backdrop-blur-[70px]" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 110%, color-mix(in oklab, var(--background) 70%, transparent), transparent)' }}
      />

      <div className="relative z-10 flex flex-1 flex-col px-4">
        <header className="mx-auto flex h-20 w-full max-w-6xl items-center px-2">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-sm">
              {marketing.appName.charAt(0).toUpperCase()}
            </span>
            <span className="font-semibold tracking-tight">{marketing.appName}</span>
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center pb-24">{children}</main>
      </div>
    </div>
  );
}
