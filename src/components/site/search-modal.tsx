"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { formatDateShort } from "@/lib/format";
import { categoryLabel, type Post } from "@/lib/types";

/**
 * Modal de busqueda rapida.
 *
 * Consulta /api/posts (feed cacheado en el servidor) una sola vez al abrir y
 * filtra en memoria: cero lecturas extra a Firestore por cada tecla.
 */
export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || loaded) return;
    setLoading(true);
    fetch("/api/posts?limit=40")
      .then((res) => res.json())
      .then((payload: { posts?: Post[] }) => {
        setPosts(payload.posts ?? []);
        setLoaded(true);
      })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [open, loaded]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return posts.slice(0, 5);
    return posts
      .filter((post) => {
        const haystack = `${post.title} ${post.excerpt} ${post.author} ${post.tags.join(" ")} ${categoryLabel(post.category)}`.toLowerCase();
        return haystack.includes(term);
      })
      .slice(0, 8);
  }, [posts, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscar notas"
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]"
    >
      <button
        type="button"
        aria-label="Cerrar búsqueda"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-night/80 backdrop-blur-sm"
      />

      <div className="animate-fade-up glass-panel-lg relative w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-muted" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busca festivales, bandas, reseñas…"
            className="w-full bg-transparent text-sm text-cream placeholder:text-muted/70 focus:outline-none"
          />
          <kbd className="hidden rounded border border-white/12 bg-white/[0.06] px-1.5 py-0.5 text-[0.6rem] text-muted sm:block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {loading && (
            <p className="px-3 py-6 text-center text-sm text-muted">Buscando…</p>
          )}

          {!loading && results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted">
              Nada por aquí. Prueba con otro término.
            </p>
          )}

          {results.map((post) => (
            <Link
              key={post.id}
              href={`/nota/${post.slug}`}
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.06]"
            >
              <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                {post.coverImage && (
                  <Image
                    src={post.coverImage}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.7rem] font-semibold text-coral">
                  {categoryLabel(post.category)}
                </span>
                <span className="clamp-2 block text-[0.85rem] font-medium leading-snug text-cream">
                  {post.title}
                </span>
                <span className="block text-[0.68rem] text-muted">
                  {formatDateShort(post.publishedAt)}
                </span>
              </span>
            </Link>
          ))}
        </div>

        <div className="border-t border-hairline px-4 py-2 text-[0.65rem] text-muted">
          {query ? `${results.length} resultado(s)` : "Notas recientes"}
        </div>
      </div>
    </div>
  );
}
