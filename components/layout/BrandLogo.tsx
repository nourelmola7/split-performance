import Image from "next/image";

import { cn } from "@/lib/utils/cn";

type BrandLogoProps = {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-14 w-14",
  md: "h-24 w-24",
  lg: "h-32 w-32"
};

export function BrandLogo({
  className,
  imageClassName,
  priority = false,
  size = "md"
}: BrandLogoProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md border border-brand-orange/40 bg-surface-ink shadow-orange-glow",
        sizeClasses[size],
        className
      )}
    >
      <Image
        alt="Split Performance logo"
        className={cn("object-cover", imageClassName)}
        fill
        priority={priority}
        sizes={size === "lg" ? "128px" : size === "md" ? "96px" : "56px"}
        src="/logo.jpg"
      />
    </div>
  );
}
