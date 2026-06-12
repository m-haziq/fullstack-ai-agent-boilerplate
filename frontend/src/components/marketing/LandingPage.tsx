import * as React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BarChart3, Layers, Shield, Sparkles, Workflow, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroArt } from '@/components/marketing/HeroArt';
import type { MarketingContent } from '@/components/marketing/types';
import { useAuthStore } from '@/store/authStore';

const FEATURE_ICONS = [Sparkles, Layers, Shield, Zap, BarChart3, Workflow] as const;

// Stylized, abstract product preview — evokes the app (sidebar + table) without
// needing screenshots or image assets.
function ProductPreview({ content }: { content: MarketingContent }): React.ReactElement {
  return (
    <div className="relative mx-auto mt-16 w-full max-w-4xl">
      <div
        className="absolute -inset-x-8 -top-8 h-40 blur-2xl"
        style={{ background: 'radial-gradient(ellipse 60% 100% at 50% 0%, color-mix(in oklab, var(--primary) 25%, transparent), transparent)' }}
      />
      <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card/70 shadow-2xl backdrop-blur">
        {/* window chrome */}
        <div className="flex items-center gap-1.5 border-b border-border/60 bg-muted/40 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="flex">
          {/* mini sidebar */}
          <div className="hidden w-44 shrink-0 border-r border-border/60 bg-muted/20 p-3 sm:block">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded bg-primary text-[10px] font-bold text-primary-foreground">
                {content.appName.charAt(0).toUpperCase()}
              </span>
              <div className="h-2 w-20 rounded bg-foreground/20" />
            </div>
            <div className="space-y-2">
              <div className="h-7 rounded-md bg-primary/15" />
              {content.features.slice(0, 4).map((feature) => (
                <div key={feature.title} className="flex items-center gap-2 px-2 py-1.5">
                  <span className="size-4 rounded bg-muted-foreground/20" />
                  <span className="text-xs text-muted-foreground/80">{feature.title}</span>
                </div>
              ))}
            </div>
          </div>
          {/* mini content */}
          <div className="flex-1 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="space-y-1.5">
                <div className="h-3 w-32 rounded bg-foreground/25" />
                <div className="h-2 w-44 rounded bg-muted-foreground/20" />
              </div>
              <div className="h-7 w-24 rounded-md bg-primary/90" />
            </div>
            <div className="overflow-hidden rounded-lg border border-border/60">
              <div className="grid grid-cols-4 gap-4 border-b border-border/60 bg-muted/30 px-4 py-2.5">
                {[28, 20, 24, 16].map((w, i) => (
                  <div key={i} className="h-2 rounded bg-muted-foreground/25" style={{ width: `${w * 3}px` }} />
                ))}
              </div>
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="grid grid-cols-4 items-center gap-4 border-b border-border/40 px-4 py-3 last:border-0">
                  <div className="h-2.5 rounded bg-foreground/20" style={{ width: `${64 + ((row * 37) % 40)}px` }} />
                  <div className="h-2 rounded bg-muted-foreground/20" style={{ width: `${48 + ((row * 53) % 56)}px` }} />
                  <div className="h-5 w-16 rounded-full bg-primary/12 ring-1 ring-primary/25" />
                  <div className="h-2 rounded bg-muted-foreground/15" style={{ width: `${40 + ((row * 29) % 48)}px` }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({ content }: { content: MarketingContent }): React.ReactElement {
  const { isAuthenticated } = useAuthStore();
  const authed = isAuthenticated();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <HeroArt seed={content.seed} className="fixed" />

      <div className="relative">
        {/* glass nav */}
        <header className="sticky top-0 z-20 border-b border-border/50 bg-background/60 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-sm">
                {content.appName.charAt(0).toUpperCase()}
              </span>
              <span className="font-semibold tracking-tight">{content.appName}</span>
            </Link>
            <nav className="flex items-center gap-2">
              {authed ? (
                <Button asChild>
                  <Link to="/dashboard">
                    Open app <ArrowRight />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Log in</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/signup">
                      Get started <ArrowRight />
                    </Link>
                  </Button>
                </>
              )}
            </nav>
          </div>
        </header>

        {/* hero */}
        <section className="mx-auto w-full max-w-6xl px-6 pb-24 pt-20 text-center sm:pt-28">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-1.5 text-sm text-muted-foreground shadow-sm backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            {content.appName}
          </div>
          <h1 className="mx-auto max-w-3xl text-balance text-5xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-6xl">
            {content.tagline}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {content.description}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" className="h-12 px-7 text-base shadow-lg" asChild>
              <Link to={authed ? '/dashboard' : '/signup'}>
                {authed ? 'Open app' : 'Get started free'} <ArrowRight />
              </Link>
            </Button>
            {!authed && (
              <Button size="lg" variant="outline" className="h-12 bg-card/60 px-7 text-base backdrop-blur" asChild>
                <Link to="/login">Log in</Link>
              </Button>
            )}
          </div>

          <ProductPreview content={content} />
        </section>

        {/* features */}
        <section className="mx-auto w-full max-w-6xl px-6 pb-28">
          <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Everything you need
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length] ?? Sparkles;
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-border/60 bg-card/60 p-6 text-left shadow-sm backdrop-blur transition-colors hover:border-primary/40"
                >
                  <span className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* footer */}
        <footer className="border-t border-border/50 bg-background/60 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 text-sm text-muted-foreground">
            <span>
              © {new Date().getFullYear()} {content.appName}
            </span>
            <Link to="/login" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
