import { Card } from "@/components/ui/Card";
import { CoverImage } from "@/components/ui/CoverImage";
import type { MagazinePost } from "@/lib/marketing/types";
import { formatMagazineDate } from "@/lib/marketing/utils";

type MagazineCardProps = {
  post: MagazinePost;
};

export function MagazineCard({ post }: MagazineCardProps) {
  const isResult = post.type === "RESULT";

  return (
    <Card
      className={
        isResult
          ? "group overflow-hidden border-brand-orange/35 transition duration-200 hover:-translate-y-1 hover:border-brand-orange/55"
          : "group overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-brand-orange/40"
      }
    >
      <div className="relative aspect-[1.1] overflow-hidden">
        <CoverImage
          alt={post.caption}
          className="absolute inset-0 transition duration-300 group-hover:scale-[1.03]"
          src={post.imageUrl}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
        <div className="absolute left-4 top-4 rounded-md border border-brand-orange/35 bg-black/55 px-3 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-brand-orange backdrop-blur">
          {post.type}
        </div>
        {isResult ? (
          <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-white/85">
            {post.position ? (
              <span className="rounded-md border border-brand-orange/35 bg-brand-orange/15 px-3 py-2 text-brand-orange">
                {post.position}
              </span>
            ) : null}
            {post.competition ? (
              <span className="rounded-md border border-white/10 bg-black/55 px-3 py-2">
                {post.competition}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="p-5">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-white/45">
          {formatMagazineDate(post.date)}
        </div>
        <p className="mt-3 text-base leading-7 text-white/72">{post.caption}</p>
      </div>
    </Card>
  );
}
