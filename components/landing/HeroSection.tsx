import Link from "next/link";

import { AbstractSPMark } from "@/components/landing/AbstractSPMark";
import { BrandMark } from "@/components/layout/BrandMark";
import { ButtonLink } from "@/components/ui/Button";

const navItems = [
  { href: "#services", label: "Services" },
  { href: "/magazine", label: "Magazine" },
  { href: "#about-us", label: "About Us" },
  { href: "#contact", label: "Contact" }
];

const heroSignals = [
  {
    label: "Elite Coaching",
    detail: "Built for champions"
  },
  {
    label: "Proven Systems",
    detail: "Data-driven results"
  },
  {
    label: "Athlete First",
    detail: "Your goals, our mission"
  }
];

export function HeroSection() {
  return (
    <section className="split-hero relative overflow-hidden border-b border-white/10">
      <div aria-hidden="true" className="hero-grid-overlay absolute inset-0" />
      <div aria-hidden="true" className="hero-particle-field absolute inset-0" />
      <div aria-hidden="true" className="hero-noise-overlay absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="landing-pulse-soft absolute left-[-8rem] top-[-4rem] h-80 w-80 rounded-full bg-brand-orange/14 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="landing-pulse-soft absolute right-[-10rem] top-20 h-[32rem] w-[32rem] rounded-full bg-brand-orange/18 blur-[160px]"
      />

      <div className="section-shell relative flex min-h-[100svh] flex-col py-4 sm:py-5">
        <header className="hero-fade-in flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/landing">
            <BrandMark />
          </Link>

          <nav className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-semibold text-white/72">
            {navItems.map((item) =>
              item.href.startsWith("#") ? (
                <a className="transition hover:text-white" href={item.href} key={item.href}>
                  {item.label}
                </a>
              ) : (
                <Link className="transition hover:text-white" href={item.href} key={item.href}>
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink className="min-h-10 px-4 py-2" href="/auth/login" variant="secondary">
              Login
            </ButtonLink>
            <ButtonLink className="min-h-10 px-4 py-2" href="#lead-form">
              Start Now
            </ButtonLink>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:py-14">
          <div className="max-w-2xl">
            <div className="hero-fade-in flex items-center gap-4">
              <div className="landing-kicker">ATHLETIC COACHING PLATFORM</div>
              <div className="h-px flex-1 bg-gradient-to-r from-brand-orange/80 to-transparent" />
            </div>

            <h1 className="hero-fade-in-delayed mt-5 text-5xl font-black uppercase leading-[0.88] sm:text-6xl lg:text-7xl xl:text-[5.8rem]">
              <span className="block text-white">Built For</span>
              <span className="hero-highlight-text block text-brand-orange">Strength.</span>
              <span className="block text-white">Driven By</span>
              <span className="hero-highlight-text block text-brand-orange">
                Performance.
              </span>
            </h1>

            <p className="hero-fade-in-delayed mt-6 max-w-xl text-base leading-8 text-white/68 sm:text-lg">
              Premium coaching for athletes who want sharper preparation, stronger
              execution, and a system that holds up under pressure.
            </p>

            <div className="hero-fade-in-delayed mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink className="min-h-12 px-6 text-sm" href="#lead-form">
                Reach Your Peak Performance
              </ButtonLink>
              <ButtonLink
                className="min-h-12 border-white/15 bg-black/20 px-6 text-sm hover:bg-brand-orange/10"
                href="/magazine"
                variant="secondary"
              >
                Explore Magazine
              </ButtonLink>
            </div>

            <div className="hero-fade-in-delayed mt-10 grid gap-3 sm:grid-cols-3">
              {heroSignals.map((signal) => (
                <div className="landing-panel px-4 py-4" key={signal.label}>
                  <div className="text-sm font-black text-brand-orange">{signal.label}</div>
                  <div className="mt-1 text-xs leading-5 text-white/58">{signal.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-fade-in-delayed relative flex min-h-[28rem] items-center justify-center lg:min-h-[42rem]">
            <div
              aria-hidden="true"
              className="absolute inset-[10%] rounded-[2rem] border border-white/10 bg-black/18 backdrop-blur-[2px]"
            />
            <div
              aria-hidden="true"
              className="absolute right-0 top-1/2 hidden -translate-y-1/2 items-center gap-4 lg:flex"
            >
              <div className="text-[11px] font-black uppercase tracking-[0.22em] text-white/52 [writing-mode:vertical-rl]">
                System. Precision. Repeat.
              </div>
              <div className="h-16 w-px bg-gradient-to-b from-transparent via-brand-orange to-transparent" />
            </div>

            <div className="relative z-10 w-full max-w-[34rem]">
              <AbstractSPMark className="h-[28rem] sm:h-[34rem] lg:h-[38rem]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
