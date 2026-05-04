import { cn } from "@/lib/utils/cn";

type CoverImageProps = {
  alt: string;
  className?: string;
  src: string;
};

export function CoverImage({ alt, className, src }: CoverImageProps) {
  return (
    <div
      aria-label={alt}
      className={cn("bg-center bg-cover bg-no-repeat", className)}
      role="img"
      style={{ backgroundImage: `url("${src}")` }}
    />
  );
}
