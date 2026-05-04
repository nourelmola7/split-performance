import { CoverImage } from "@/components/ui/CoverImage";
import type { MagazinePost } from "@/lib/marketing/types";
import { formatMagazineDate } from "@/lib/marketing/utils";

type FeaturedPostProps = {
  post: MagazinePost;
};

export function FeaturedPost({ post }: FeaturedPostProps) {
  return (
    <section className="section-shell py-8 sm:py-10">
      <div className="overflow-hidden rounded-md border border-white/10 bg-surface-charcoal/85">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative min-h-[22rem] overflow-hidden">
            <CoverImage alt={post.caption} className="absolute inset-0" src={post.imageUrl} />
            <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/15 to-transparent" />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="text-xs font-black uppercase tracking-[0.24em] text-brand-orange">
                Featured {post.type === "RESULT" ? "Result" : "Story"}
              </div>
              <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{post.caption}</h2>
              <p className="mt-5 text-sm leading-7 text-white/58">
                {post.type === "RESULT"
                  ? "A results post highlighted from the latest competition cycle."
                  : "A performance post selected from the latest public magazine updates."}
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-xs font-black uppercase tracking-[0.16em] text-white/55">
              <span>{formatMagazineDate(post.date)}</span>
              {post.position ? <span>{post.position}</span> : null}
              {post.competition ? <span>{post.competition}</span> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
