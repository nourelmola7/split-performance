import type { Metadata } from "next";

import { AbstractSPMark } from "@/components/landing/AbstractSPMark";
import { HeroSection } from "@/components/landing/HeroSection";
import { LeadForm } from "@/components/landing/LeadForm";
import { ServiceCard } from "@/components/landing/ServiceCard";
import { BrandMark } from "@/components/layout/BrandMark";
import { ButtonLink } from "@/components/ui/Button";
import { services } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: "Landing"
};

const aboutFeatures = [
  {
    title: "Athlete-First",
    detail: "Every program is built around real goals, real constraints, and real competition."
  },
  {
    title: "Premium Standard",
    detail: "Clean planning, measurable output, and a brand system that reflects elite intent."
  },
  {
    title: "Long-Term Build",
    detail: "Stronger bodies, smarter routines, and performance habits that outlast one cycle."
  }
];

const stats = [
  { label: "Athletes Coached", value: "500+" },
  { label: "Competitions", value: "50+" },
  { label: "Performance Improvement", value: "95%" },
  { label: "Years Of Experience", value: "5+" }
];

const footerGroups = [
  {
    title: "Platform",
    links: ["Services", "Magazine", "About Us", "Contact"]
  },
  {
    title: "Resources",
    links: ["Training Principles", "Nutrition Guide", "Recovery", "Blog"]
  },
  {
    title: "Legal",
    links: ["Privacy Policy", "Terms of Service", "Cookies Policy"]
  }
];

function FeatureIcon({ type }: { type: "shield" | "spark" | "growth" }) {
  if (type === "spark") {
    return (
      <svg aria-hidden="true" className="h-7 w-7 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="m12 3 2.1 4.9L19 10l-4.9 2.1L12 17l-2.1-4.9L5 10l4.9-2.1L12 3Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (type === "growth") {
    return (
      <svg aria-hidden="true" className="h-7 w-7 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M5 19V11M12 19V7M19 19V4M4 19h16"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="h-7 w-7 text-brand-orange" fill="none" viewBox="0 0 24 24">
      <path
        d="M12 3 5 6v5c0 5 3.2 8.2 7 10 3.8-1.8 7-5 7-10V6l-7-3Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function StatIcon({ index }: { index: number }) {
  const icons = [
    <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24" key="users">
      <path
        d="M7.5 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm9 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19a4 4 0 0 1 8 0M12.5 19a4 4 0 0 1 8 0"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>,
    <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24" key="trophy">
      <path
        d="M8 4h8v3h3v3c0 4.2-2.6 7-7 8-4.4-1-7-3.8-7-8V7h3V4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path d="M9 20h6M12 12v8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>,
    <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24" key="chart">
      <path
        d="M5 19V11M12 19V7M19 19V4M4 19h16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>,
    <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24" key="calendar">
      <path
        d="M7 4v3M17 4v3M5 9h14M6 6h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  ];

  return icons[index];
}

export default function LandingPage() {
  return (
    <>
      <HeroSection />

      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="landing-grid-surface absolute inset-0 opacity-30" />
        <div aria-hidden="true" className="hero-noise-overlay absolute inset-0 opacity-35" />
        <div
          aria-hidden="true"
          className="landing-pulse-soft absolute left-[-8rem] top-[18rem] h-80 w-80 rounded-full bg-brand-orange/10 blur-[150px]"
        />
        <div
          aria-hidden="true"
          className="landing-pulse-soft absolute right-[-12rem] top-[52rem] h-[30rem] w-[30rem] rounded-full bg-brand-orange/12 blur-[170px]"
        />

        <section className="section-shell relative py-16 sm:py-20" id="services">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="landing-kicker">Services</div>
              <h2 className="landing-heading mt-3">
                Coaching systems built to move performance forward.
              </h2>
              <p className="landing-copy max-w-2xl">
                Every module is designed like a product surface: focused, measurable, and
                built to hold up under pressure.
              </p>
            </div>
            <ButtonLink className="min-h-12 px-5" href="#lead-form" variant="secondary">
              View All Services
            </ButtonLink>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.title} service={service} />
            ))}
          </div>
        </section>

        <section className="section-shell relative py-16 sm:py-20" id="about-us">
          <div className="grid gap-6 lg:grid-cols-[0.88fr_1.06fr_0.86fr] lg:items-stretch">
            <div className="flex flex-col justify-center">
              <div className="landing-kicker">Who We Are</div>
              <h2 className="landing-heading mt-3">
                A performance-first brand built around athletes, pressure, and progress.
              </h2>
              <p className="landing-copy">
                We blend training, recovery, nutrition, and competition awareness into one
                system that keeps preparation sharp and execution reliable.
              </p>
              <div className="mt-8">
                <ButtonLink className="min-h-12 px-5" href="#contact" variant="secondary">
                  Learn More About Us
                </ButtonLink>
              </div>
            </div>

            <div className="landing-panel min-h-[24rem] border-brand-orange/18 p-6 sm:p-8">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="landing-kicker">System Core</div>
                    <div className="mt-2 text-xl font-black text-white">
                      Split Performance Engine
                    </div>
                  </div>
                  <div className="rounded-md border border-brand-orange/25 bg-brand-orange/10 px-3 py-2 text-xs font-black uppercase tracking-[0.2em] text-brand-orange">
                    Live
                  </div>
                </div>

                <div className="relative flex flex-1 items-center justify-center py-6">
                  <AbstractSPMark className="h-[18rem] w-full max-w-[22rem]" compact />
                  <div className="absolute left-0 top-8 landing-panel border-brand-orange/15 px-4 py-3">
                    <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
                      Velocity
                    </div>
                    <div className="mt-2 text-lg font-black text-white">+18%</div>
                  </div>
                  <div className="absolute bottom-6 right-0 landing-panel border-brand-orange/15 px-4 py-3">
                    <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
                      Readiness
                    </div>
                    <div className="mt-2 text-lg font-black text-white">92%</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {aboutFeatures.map((feature, index) => (
                <div className="landing-panel landing-panel-hover p-5" key={feature.title}>
                  <div className="flex items-start gap-4">
                    <FeatureIcon
                      type={index === 1 ? "spark" : index === 2 ? "growth" : "shield"}
                    />
                    <div>
                      <div className="landing-kicker !tracking-[0.2em]">{feature.title}</div>
                      <p className="mt-3 text-sm leading-7 text-white/62">{feature.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="landing-panel mt-8 grid gap-4 border-brand-orange/18 px-5 py-6 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                className="flex items-center gap-4 border-white/10 xl:border-r xl:last:border-r-0 xl:pr-6"
                key={stat.label}
              >
                <StatIcon index={index} />
                <div>
                  <div className="text-4xl font-black text-white">{stat.value}</div>
                  <div className="mt-1 text-sm text-white/58">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section-shell relative py-16 sm:py-20" id="contact">
          <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
            <div className="flex flex-col justify-center">
              <div className="landing-kicker">Reach Out</div>
              <h2 className="landing-heading mt-3">Start your next performance block.</h2>
              <p className="landing-copy max-w-xl">
                Share where you are and where you need to go. We will handle the rest with
                the same precision as the platform itself.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink className="min-h-12 px-5" href="#lead-form">
                  Submit Request
                </ButtonLink>
                <ButtonLink className="min-h-12 px-5" href="/magazine" variant="secondary">
                  Read Split Magazine
                </ButtonLink>
              </div>
            </div>

            <div id="lead-form">
              <LeadForm />
            </div>
          </div>
        </section>

        <footer className="relative border-t border-white/10">
          <div className="landing-footer-grid absolute inset-0 opacity-30" />
          <div className="section-shell relative py-10">
            <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr_1fr_1fr_1.25fr]">
              <div>
                <BrandMark />
                <p className="mt-5 max-w-xs text-sm leading-7 text-white/58">
                  Built for strength. Driven by performance.
                </p>
                <div className="mt-6 flex items-center gap-3">
                  {["IG", "YT", "X", "TK"].map((item) => (
                    <div
                      className="landing-panel flex h-10 w-10 items-center justify-center rounded-full border-white/10 text-xs font-black text-white/72"
                      key={item}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {footerGroups.map((group) => (
                <div key={group.title}>
                  <div className="text-sm font-black text-white">{group.title}</div>
                  <div className="mt-4 space-y-3">
                    {group.links.map((link) => (
                      <div className="text-sm text-white/58" key={link}>
                        {link}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <div className="text-2xl font-extrabold text-white">Stay Updated</div>
                <p className="mt-4 text-sm leading-7 text-white/58">
                  Get the latest training insights and performance tips.
                </p>
                <div className="landing-panel mt-6 flex items-center gap-3 border-brand-orange/18 p-2">
                  <input
                    className="min-h-10 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/35"
                    placeholder="Enter your email"
                    type="email"
                  />
                  <button
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand-orange text-white transition hover:bg-brand-orange-dark"
                    type="button"
                  >
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <path
                        d="M7 17 17 7M9 7h8v8"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-white/38">
              &copy; 2025 Split Performance. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
