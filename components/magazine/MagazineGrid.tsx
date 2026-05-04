"use client";

import { useMemo, useState } from "react";

import { MagazineCard } from "@/components/magazine/MagazineCard";
import { cn } from "@/lib/utils/cn";
import type { MagazinePost, MagazinePostType } from "@/lib/marketing/types";

type FilterOption = "ALL" | MagazinePostType;

type MagazineGridProps = {
  posts: MagazinePost[];
};

const filterOptions: Array<{ label: string; value: FilterOption }> = [
  { label: "All", value: "ALL" },
  { label: "Results", value: "RESULT" },
  { label: "Posts", value: "POST" }
];

export function MagazineGrid({ posts }: MagazineGridProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("ALL");

  const filteredPosts = useMemo(
    () =>
      activeFilter === "ALL"
        ? posts
        : posts.filter((post) => post.type === activeFilter),
    [activeFilter, posts]
  );

  return (
    <section className="section-shell pb-16 sm:pb-20">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.22em] text-brand-orange">
            Split Magazine
          </div>
          <h2 className="mt-3 text-3xl sm:text-4xl">Stories from the training floor.</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <button
              className={cn(
                "rounded-md border px-3 py-2 text-xs font-black uppercase tracking-[0.16em] transition",
                activeFilter === option.value
                  ? "border-brand-orange/50 bg-brand-orange/15 text-brand-orange"
                  : "border-white/10 bg-white/[0.03] text-white/60 hover:border-brand-orange/35 hover:text-white"
              )}
              key={option.value}
              onClick={() => setActiveFilter(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredPosts.map((post) => (
          <MagazineCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
