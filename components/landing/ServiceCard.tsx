import { Card } from "@/components/ui/Card";
import type { Service } from "@/lib/marketing/types";

type ServiceCardProps = {
  service: Service;
};

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 text-brand-orange"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M7 17 17 7M9 7h8v8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ServiceIcon({ title }: { title: string }) {
  if (title === "Strength & Conditioning") {
    return (
      <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M4 10v4M20 10v4M7 8v8M17 8v8M7 12h10"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (title === "Functional Training") {
    return (
      <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM11 10l-3 3m4-1 2 2m-3 0-2 5m5-3 4 3m-6-5 4-5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (title === "Rehabilitation") {
    return (
      <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 20s-6-3.5-8-8c-1.2-2.6.5-6 3.7-6 1.9 0 3.2 1 4.3 2.5C13 7 14.4 6 16.3 6 19.5 6 21.2 9.4 20 12c-2 4.5-8 8-8 8Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (title === "Nutrition") {
    return (
      <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M5 12h14l-1.3 6H6.3L5 12Zm2-3c0-2 1.7-3.5 3.8-3.5 1.7 0 3.2 1 3.7 2.5.8-.5 1.5-.7 2.3-.7 1.8 0 3.2 1.1 3.2 3"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (title === "Physiotherapy") {
    return (
      <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 4v16M8 8c0 2.2 1.8 4 4 4s4-1.8 4-4M8 16c0-2.2 1.8-4 4-4s4 1.8 4 4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="h-8 w-8 text-brand-orange" fill="none" viewBox="0 0 24 24">
      <path
        d="M8 8a4 4 0 0 1 8 0c0 2-1.5 3.6-3.5 3.9v2.2a3.3 3.3 0 0 1 2.5 3.2V19M8.5 19v-1.7a3.3 3.3 0 0 1 2.5-3.2V11.9C9 11.6 7.5 10 7.5 8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <Card className="landing-panel landing-panel-hover h-full p-5 sm:p-6">
      <div className="flex h-full flex-col">
        <ServiceIcon title={service.title} />
        <h3 className="mt-10 text-[1.75rem] leading-tight">{service.title}</h3>
        <p className="mt-5 text-sm leading-7 text-white/62">{service.blurb}</p>
        <div className="mt-auto pt-8">
          <ArrowIcon />
        </div>
      </div>
    </Card>
  );
}
