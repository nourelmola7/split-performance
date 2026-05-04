import { ActionButtons } from "@/components/plans/ActionButtons";
import { Card } from "@/components/ui/Card";
import { CoverImage } from "@/components/ui/CoverImage";
import type { MagazinePost } from "@/lib/marketing/types";
import { formatMagazineDate } from "@/lib/marketing/utils";
import { cn } from "@/lib/utils/cn";

type PostCardProps = {
  isRemoving?: boolean;
  onDelete: () => void;
  onEdit: () => void;
  post: MagazinePost;
};

export function PostCard({ isRemoving = false, onDelete, onEdit, post }: PostCardProps) {
  return (
    <Card
      className={cn(
        "overflow-hidden p-4 transition duration-200 ease-out",
        isRemoving ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
      )}
    >
      <div className="relative aspect-[1.2] overflow-hidden rounded-md border border-white/10">
        <CoverImage alt={post.caption} className="absolute inset-0" src={post.imageUrl} />
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
            {post.type}
          </div>
          <p className="mt-2 line-clamp-3 text-sm leading-7 text-white/72">{post.caption}</p>
        </div>
        <ActionButtons
          deleteLabel="Delete post"
          editLabel="Edit post"
          onDelete={onDelete}
          onEdit={onEdit}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs font-black uppercase tracking-[0.16em] text-white/45">
        <span>{formatMagazineDate(post.date)}</span>
        {post.position ? <span>{post.position}</span> : null}
        {post.competition ? <span>{post.competition}</span> : null}
      </div>
    </Card>
  );
}
