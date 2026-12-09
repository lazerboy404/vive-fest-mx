"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { SeedButton } from "./seed-button";
import { Badge, Button, Card } from "./ui";
import {
  deletePost,
  listAllPosts,
  requestRevalidate,
  setFeatured,
  togglePostStatus,
} from "@/lib/admin-api";
import { formatDateShort } from "@/lib/format";
import { categoryLabel, type Post } from "@/lib/types";

export function PostsTable() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPosts(await listAllPosts());
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudieron cargar las notas: ${err.message}`
          : "No se pudieron cargar las notas.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleStatus = async (post: Post) => {
    setBusyId(post.id);
    try {
      await togglePostStatus(post);
      await requestRevalidate();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cambiar el estado.");
    } finally {
      setBusyId(null);
    }
  };

  const handleFeature = async (post: Post) => {
    setBusyId(post.id);
    try {
      await setFeatured(post, !post.featured);
      await requestRevalidate();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al destacar.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: Post) => {
    const confirmed = window.confirm(
      `¿Eliminar "${post.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    setBusyId(post.id);
    try {
      await deletePost(post.id);
      await requestRevalidate();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar.");
    } finally {
      setBusyId(null);
    }
  };

  const visible = posts.filter((post) =>
    filter === "all" ? true : post.status === filter,
  );

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-cream">
            Notas
          </h1>
          <p className="mt-1 text-[0.8rem] text-muted">
            {publishedCount} publicadas · {draftCount} borradores
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SeedButton onDone={load} />
          <Link href="/admin/notas/nueva">
            <Button>+ Nueva nota</Button>
          </Link>
        </div>
      </div>

      <div className="flex gap-1.5">
        {(
          [
            { key: "all", label: `Todas (${posts.length})` },
            { key: "published", label: `Publicadas (${publishedCount})` },
            { key: "draft", label: `Borradores (${draftCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-3 py-1.5 text-[0.74rem] font-semibold transition ${
              filter === tab.key
                ? "bg-white/[0.09] text-cream"
                : "text-muted hover:text-cream"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-[2px] border border-coral/30 bg-coral/10 px-3 py-2 text-[0.76rem] text-coral">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="skeleton h-20 rounded-[2px]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm text-muted">
            {posts.length === 0
              ? "Aún no hay notas. Crea la primera o carga las de prueba."
              : "No hay notas en este filtro."}
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {visible.map((post) => (
            <Card key={post.id} className="p-3 sm:p-4">
              <div className="flex items-start gap-3">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-hairline bg-night/60">
                  {post.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.coverImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[0.6rem] text-muted">
                      Sin imagen
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={post.status === "published" ? "live" : "draft"}>
                      {post.status === "published" ? "Publicado" : "Borrador"}
                    </Badge>
                    {post.featured && <Badge tone="warn">Destacada</Badge>}
                    <span className="text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-muted">
                      {categoryLabel(post.category)}
                    </span>
                  </div>

                  <h2 className="clamp-2 mt-1 text-[0.9rem] font-semibold leading-snug text-cream">
                    {post.title}
                  </h2>

                  <p className="mt-0.5 text-[0.68rem] text-muted">
                    {post.author} · {formatDateShort(post.publishedAt)} ·{" "}
                    {post.readingTime} min
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Link href={`/admin/notas/${post.id}`}>
                      <Button size="sm" variant="subtle">
                        Editar
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === post.id}
                      onClick={() => handleToggleStatus(post)}
                    >
                      {post.status === "published" ? "Despublicar" : "Publicar"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === post.id}
                      onClick={() => handleFeature(post)}
                    >
                      {post.featured ? "Quitar destacada" : "Destacar"}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busyId === post.id}
                      onClick={() => handleDelete(post)}
                    >
                      Eliminar
                    </Button>
                    {post.status === "published" && (
                      <Link
                        href={`/nota/${post.slug}`}
                        target="_blank"
                        className="inline-flex items-center rounded-full px-2 py-1.5 text-[0.7rem] text-muted underline transition hover:text-cream"
                      >
                        Ver
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
