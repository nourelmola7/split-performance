"use client";

import { useEffect, useState } from "react";

import { PostCard } from "@/components/admin/magazine/PostCard";
import {
  createEmptyMagazinePostValues,
  PostFormModal,
  toMagazinePostFormValues,
  type MagazinePostFormValues
} from "@/components/admin/magazine/PostFormModal";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createPost, deletePost, getPosts, updatePost } from "@/lib/admin/api";
import type { MagazinePost } from "@/lib/marketing/types";

export function AdminMagazineManager() {
  const [posts, setPosts] = useState<MagazinePost[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<MagazinePost | null>(null);
  const [editingPost, setEditingPost] = useState<MagazinePost | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [removingPostId, setRemovingPostId] = useState<string | null>(null);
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

  function openAddPostModal() {
    setEditingPost(null);
    setIsFormOpen(true);
  }

  function openEditPostModal(post: MagazinePost) {
    setEditingPost(post);
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setEditingPost(null);
    setIsFormOpen(false);
  }

  async function handleSubmit(values: MagazinePostFormValues) {
    try {
      if (editingPost) {
        const updatedPost = await updatePost(editingPost.id, values);
        setPosts((currentPosts) =>
          currentPosts.map((post) => (post.id === editingPost.id ? updatedPost : post))
        );
      } else {
        const createdPost = await createPost(values);
        setPosts((currentPosts) => [createdPost, ...currentPosts]);
      }

      setError(null);
      closeFormModal();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save the post.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setRemovingPostId(deleteTarget.id);

    window.setTimeout(async () => {
      try {
        await deletePost(deleteTarget.id);
        setPosts((currentPosts) => currentPosts.filter((post) => post.id !== deleteTarget.id));
        setDeleteTarget(null);
        setError(null);
      } catch (deleteError) {
        setError(
          deleteError instanceof Error ? deleteError.message : "Unable to delete the post."
        );
      } finally {
        setRemovingPostId(null);
      }
    }, 180);
  }

  const resultsCount = posts.filter((post) => post.type === "RESULT").length;

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={<Button onClick={openAddPostModal}>Add Post</Button>}
        description="Manage the public Split Magazine feed with local mock state that also powers the public page."
        eyebrow="Admin Magazine"
        title="Magazine Control Panel"
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
            Total Posts
          </div>
          <div className="mt-3 text-4xl font-extrabold text-white">{posts.length}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
            Results
          </div>
          <div className="mt-3 text-4xl font-extrabold text-white">{resultsCount}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
            Posts
          </div>
          <div className="mt-3 text-4xl font-extrabold text-white">{posts.length - resultsCount}</div>
        </Card>
      </div>

      {error ? (
        <Card className="border-brand-orange/30 p-5 text-brand-orange">{error}</Card>
      ) : null}

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-white/62">Loading magazine posts...</p>
        </Card>
      ) : posts.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PostCard
              isRemoving={removingPostId === post.id}
              key={post.id}
              onDelete={() => setDeleteTarget(post)}
              onEdit={() => openEditPostModal(post)}
              post={post}
            />
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <h2 className="text-2xl">No magazine posts yet</h2>
          <p className="mt-3 text-sm text-white/62">
            Add the first post to seed the public magazine feed.
          </p>
          <Button className="mt-5" onClick={openAddPostModal}>
            Add Post
          </Button>
        </Card>
      )}

      {isFormOpen ? (
        <PostFormModal
          initialValues={
            editingPost ? toMagazinePostFormValues(editingPost) : createEmptyMagazinePostValues()
          }
          isOpen={isFormOpen}
          key={editingPost?.id ?? "new-post"}
          mode={editingPost ? "edit" : "add"}
          onClose={closeFormModal}
          onSubmit={handleSubmit}
        />
      ) : null}

      <ConfirmDialog
        confirmLabel="Delete Post"
        description="This will remove the post from the admin panel and the public magazine feed."
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Post"
      />
    </div>
  );
}
