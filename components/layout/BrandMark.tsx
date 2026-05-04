import { cn } from "@/lib/utils/cn";

type BrandMarkProps = {
  className?: string;
};

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-brand-orange/40 bg-brand-orange text-sm font-black text-white">
        SP
      </div>
      <div>
        <div className="text-sm font-black text-white">Split Performance</div>
        <div className="text-xs font-semibold text-brand-orange">Coaching Platform</div>
      </div>
    </div>
  );
}
