"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { SeedButton } from "./seed-button";
import { Badge, Button, EmptyState, Menu, PageHeader } from "./ui";
import {
  deletePost,
  listAllPosts,
  requestRevalidate,
  setFeatured,
  togglePostStatus,
} from "@/lib/admin-api";
import { formatDateShort } from "@/lib/format";
import { categoryLabel, type Post } from "@/lib/types";

type Filter = "all" | "published" | "draft";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "published", label: "Publicadas" },
  { key: "draft", label: "Borradores" },
];

export function PostsTable() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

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

  const run = async (post: Post, action: () => Promise<void>, fallback: string) => {
    setBusyId(post.id);
    setError(null);
    try {
      await action();
      await requestRevalidate();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: Post) => {
    const confirmed = window.confirm(
      `¿Eliminar "${post.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;
    await run(post, () => deletePost(post.id), "Error al eliminar.");
  };

  const counts = useMemo(() => {
    const published = posts.filter((p) => p.status === "published").length;
    return { all: posts.length, published, draft: posts.length - published };
  }, [posts]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (filter !== "all" && post.status !== filter) return false;
      if (!needle) return true;
      return (
        post.title.toLowerCase().includes(needle) ||
        post.author.toLowerCase().includes(needle)
      );
    });
  }, [posts, filter, query]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notas"
        description={`${counts.published} publicadas · ${counts.draft} borradores`}
        actions={
          <Link href="/admin/notas/nueva">
            <Button>Nueva nota</Button>
          </Link>
        }
      />

      {error && (
        <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[0.76rem] text-coral">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto">
          {FILTERS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[0.74rem] font-semibold transition ${
                  active
                    ? "bg-white/[0.1] text-cream"
                    : "text-muted hover:text-cream"
                }`}
              >
                {tab.label}
                <span className="ml-1.5 text-[0.68rem] opacity-60">
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por título o autor"
          className="w-full rounded-full border border-hairline bg-night/60 px-3.5 py-1.5 text-[0.78rem] text-cream placeholder:text-muted/60 focus:border-coral/50 focus:outline-none focus:ring-2 focus:ring-coral/15 sm:max-w-[260px]"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="skeleton h-[86px] rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          title={posts.length === 0 ? "Aún no hay notas" : "Sin resultados"}
          description={
            posts.length === 0
              ? "Crea la primera nota o carga las de ejemplo para ver cómo queda."
              : "Prueba con otro filtro o borra la búsqueda."
          }
          action={
            posts.length === 0 ? (
              <Link href="/admin/notas/nueva">
                <Button>Crear la primera nota</Button>
              </Link>
            ) : (
              <Button
                variant="ghost"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Limpiar filtros
              </Button>
            )
          }
        />
      ) : (
        <ul className="space-y-2">
          {visible.map((post) => {
            const busy = busyId === post.id;
            const isPublished = post.status === "published";

            return (
              <li
                key={post.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-hairline bg-surface/60 p-2.5 backdrop-blur-xl transition hover:border-hairline-strong sm:p-3"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-hairline bg-night/60 sm:h-16 sm:w-24">
                  {post.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.coverImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[0.58rem] text-muted">
                      Sin imagen
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <Badge tone={isPublished ? "live" : "draft"}>
                      {isPublished ? "Publicada" : "Borrador"}
                    </Badge>
                    {post.featured && <Badge tone="warn">Portada</Badge>}
                    <span className="truncate text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted">
                      {categoryLabel(post.category)}
                    </span>
                  </div>

                  <h2 className="clamp-2 mt-1 text-[0.88rem] font-semibold leading-snug text-cream">
                    {post.title}
                  </h2>

                  <p className="mt-0.5 truncate text-[0.68rem] text-muted">
                    {post.author} · {formatDateShort(post.publishedAt)}
                  </p>
                </div>

                <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
                  <Link href={`/admin/notas/${post.id}`} className="flex-1 sm:flex-none">
                    <Button size="sm" variant="subtle" className="w-full sm:w-auto">
                      Editar
                    </Button>
                  </Link>

                  <Menu
                    items={[
                      {
                        label: isPublished ? "Ver en el sitio" : "Abrir borrador",
                        onSelect: () => {
                          if (isPublished) {
                            window.open(`/nota/${post.slug}`, "_blank");
                          }
                        },
                        disabled: !isPublished,
                      },
                      {
                        label: post.featured
                          ? "Quitar de portada"
                          : "Poner en portada",
                        disabled: busy,
                        onSelect: () =>
                          void run(
                            post,
                            () => setFeatured(post, !post.featured),
                            "Error al cambiar la portada.",
                          ),
                      },
                      {
                        label: isPublished ? "Pasar a borrador" : "Publicar",
                        disabled: busy,
                        onSelect: () =>
                          void run(
                            post,
                            () => togglePostStatus(post),
                            "Error al cambiar el estado.",
                          ),
                      },
                      {
                        label: "Eliminar",
                        tone: "danger",
                        disabled: busy,
                        onSelect: () => void handleDelete(post),
                      },
                    ]}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex justify-end border-t border-hairline pt-4">
        <SeedButton onDone={load} />
      </div>
    </div>
  );
}