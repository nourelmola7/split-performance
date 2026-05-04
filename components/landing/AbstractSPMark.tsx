import { cn } from "@/lib/utils/cn";

type AbstractSPMarkProps = {
  className?: string;
  compact?: boolean;
};

export function AbstractSPMark({ className, compact = false }: AbstractSPMarkProps) {
  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-[14%] rounded-full bg-brand-orange/20 blur-[110px]",
          compact ? "opacity-70" : "opacity-100"
        )}
      />
      <div
        aria-hidden="true"
        className="absolute inset-[6%] rounded-[2rem] border border-brand-orange/10 bg-gradient-to-br from-brand-orange/8 via-transparent to-transparent"
      />

      <svg
        aria-hidden="true"
        className="landing-float-soft relative z-10 h-full w-full"
        fill="none"
        viewBox="0 0 640 640"
      >
        <defs>
          <filter id="sp-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur result="glow" stdDeviation="12" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="sp-stroke" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,154,61,1)" />
            <stop offset="100%" stopColor="rgba(255,107,0,1)" />
          </linearGradient>
          <linearGradient id="sp-fade" x1="0%" x2="100%" y1="50%" y2="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,107,0,0.5)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        <g opacity="0.24">
          <path d="M84 126H556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <path d="M84 320H556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <path d="M84 514H556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <path d="M126 84V556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <path d="M320 84V556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <path d="M514 84V556" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        </g>

        <g filter="url(#sp-glow)">
          <text
            fill="transparent"
            fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
            fontSize={compact ? "350" : "410"}
            fontWeight="900"
            letterSpacing="-10"
            stroke="url(#sp-stroke)"
            strokeWidth="10"
            x="66"
            y={compact ? "420" : "448"}
          >
            SP
          </text>
        </g>

        <path
          d="M120 148H520"
          stroke="url(#sp-fade)"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="M112 486H530"
          stroke="url(#sp-fade)"
          strokeLinecap="round"
          strokeWidth="2"
        />

        <g opacity="0.8">
          <circle cx="118" cy="148" fill="#ff6b00" r="5" />
          <circle cx="518" cy="486" fill="#ff6b00" r="5" />
          <circle cx="194" cy="530" fill="rgba(255,255,255,0.38)" r="3" />
          <circle cx="488" cy="106" fill="rgba(255,255,255,0.24)" r="3" />
        </g>

        <g opacity="0.6">
          <rect
            fill="rgba(255,107,0,0.12)"
            height="38"
            rx="10"
            width="144"
            x="88"
            y="544"
          />
          <rect
            fill="rgba(255,255,255,0.06)"
            height="38"
            rx="10"
            width="122"
            x="430"
            y="86"
          />
        </g>
      </svg>
    </div>
  );
}
