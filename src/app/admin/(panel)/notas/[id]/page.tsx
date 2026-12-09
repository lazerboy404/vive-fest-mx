"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PostForm } from "@/components/admin/post-form";
import { getPostById } from "@/lib/admin-api";
import type { Post } from "@/lib/types";

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    getPostById(id)
      .then((result) => {
        if (cancelled) return;
        if (!result) setError("Esa nota no existe o fue eliminada.");
        else setPost(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar la nota.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin"
          className="text-[0.72rem] text-muted transition hover:text-cream"
        >
          ← Volver a notas
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-cream">
          Editar nota
        </h1>
      </div>

      {loading && (
        <div className="space-y-3">
          <div className="skeleton h-32 rounded-[2px]" />
          <div className="skeleton h-64 rounded-[2px]" />
        </div>
      )}

      {error && (
        <p className="rounded-[2px] border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
          {error}
        </p>
      )}

      {post && <PostForm post={post} />}
    </div>
  );
}
