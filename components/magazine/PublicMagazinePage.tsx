"use client";

import { useEffect, useState } from "react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { FeaturedPost } from "@/components/magazine/FeaturedPost";
import { MagazineGrid } from "@/components/magazine/MagazineGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getPosts } from "@/lib/admin/api";
import type { MagazinePost } from "@/lib/marketing/types";

export function PublicMagazinePage() {
  const [posts, setPosts] = useState<MagazinePost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPosts() {
      try {
        const nextPosts = await getPosts();

        if (isMounted) {
          setPosts(nextPosts);
          setError(null);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load posts.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  const featuredPost = posts.find((post) => post.type === "RESULT") ?? posts[0];

  return (
    <>
      <section className="border-b border-white/10 bg-surface-ink/70">
        <div className="section-shell py-6 sm:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3">
                <BrandLogo priority size="sm" />
                <div className="text-xs font-black uppercase tracking-[0.24em] text-brand-orange">
                  Split Magazine
                </div>
              </div>
              <h1 className="text-5xl leading-[0.94] sm:text-6xl">
                Results, training, and performance stories from the floor.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/68">
                This section gives the brand a public editorial surface for athlete results
                and performance updates that reinforce credibility.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ButtonLink href="/landing" variant="secondary">
                Back to Landing
              </ButtonLink>
              <ButtonLink href="/auth/login">Login</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="section-shell py-12">
          <Card className="p-8 text-center">Loading magazine...</Card>
        </div>
      ) : error ? (
        <div className="section-shell py-12">
          <Card className="p-8 text-center text-brand-orange">{error}</Card>
        </div>
      ) : (
        <>
          {featuredPost ? <FeaturedPost post={featuredPost} /> : null}
          <MagazineGrid posts={posts} />
        </>
      )}
    </>
  );
}
