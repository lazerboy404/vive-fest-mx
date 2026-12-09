import Image from "next/image";
import Link from "next/link";

import { formatDateShort, relativeDate } from "@/lib/format";
import { categoryLabel, type Post } from "@/lib/types";

/** Etiqueta de categoria con su color propio. */
function CategoryChip({ category }: { category: string }) {
  return (
    <span className={`cat-chip cat-${category}`}>
      <span className="cat-dot" />
      {categoryLabel(category)}
    </span>
  );
}

/**
 * Pieza vertical: imagen arriba, texto abajo. Para la fila de tendencias y
 * para la rejilla del feed.
 */
export function PostCard({
  post,
  priority = false,
}: {
  post: Post;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/nota/${post.slug}`}
      className={`cat-${post.category} group glass-panel flex flex-col overflow-hidden transition-all duration-400 hover:-translate-y-1.5 cat-card`}
    >
      <span className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-2">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs text-muted">
            Sin imagen
          </span>
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-night/55 via-transparent to-transparent opacity-70" />
        <span className="absolute left-3 top-3">
          <CategoryChip category={post.category} />
        </span>
      </span>

      <span className="flex flex-1 flex-col p-4">
        <span className="clamp-2 font-display text-[1.02rem] font-semibold leading-[1.2] tracking-[-0.015em] text-cream transition-colors group-hover:text-mango-soft">
          {post.title}
        </span>
        <span className="mt-auto flex items-center gap-2 pt-3 text-[0.68rem] text-muted/80">
          <span>{formatDateShort(post.publishedAt)}</span>
          <span className="h-2.5 w-px bg-hairline-strong" />
          <span>{post.readingTime} min</span>
        </span>
      </span>
    </Link>
  );
}

/**
 * Pieza horizontal: miniatura a la izquierda, texto a la derecha. Es el
 * formato de la lista principal (lectura rapida, mucho titulo por pantalla).
 */
export function PostRow({ post }: { post: Post }) {
  return (
    <Link
      href={`/nota/${post.slug}`}
      className={`cat-${post.category} group glass-panel flex items-stretch gap-0 overflow-hidden cat-card`}
    >
      <span className="relative block w-32 shrink-0 overflow-hidden bg-surface-2 sm:w-44">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            sizes="176px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[0.6rem] text-muted">
            Sin imagen
          </span>
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5">
        <span className="flex flex-wrap items-center gap-2">
          <CategoryChip category={post.category} />
          <span className="text-[0.64rem] text-muted/70">
            {relativeDate(post.publishedAt)}
          </span>
        </span>

        <span className="clamp-2 mt-2 font-display text-[1.05rem] font-semibold leading-[1.18] tracking-[-0.015em] text-cream transition-colors group-hover:text-mango-soft sm:text-[1.15rem]">
          {post.title}
        </span>

        {post.excerpt && (
          <span className="clamp-2 mt-1.5 hidden text-[0.82rem] leading-relaxed text-muted sm:block">
            {post.excerpt}
          </span>
        )}

        <span className="mt-2.5 flex items-center gap-2 text-[0.66rem] text-muted/70">
          <span>{post.author}</span>
          <span className="h-2.5 w-px bg-hairline-strong" />
          <span>{post.readingTime} min de lectura</span>
        </span>
      </span>
    </Link>
  );
}

/** Pieza compacta: solo miniatura y titulo. Para barras laterales. */
export function PostMini({ post }: { post: Post }) {
  return (
    <Link
      href={`/nota/${post.slug}`}
      className={`cat-${post.category} group flex items-start gap-3 rounded-xl p-1.5 transition-colors hover:bg-white/[0.07]`}
    >
      <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            sizes="64px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="cat-text block text-[0.62rem] font-semibold">
          {categoryLabel(post.category)}
        </span>
        <span className="clamp-2 mt-0.5 block text-[0.82rem] font-medium leading-snug text-cream transition-colors group-hover:text-mango-soft">
          {post.title}
        </span>
        <span className="mt-1 block text-[0.64rem] text-muted/70">
          {formatDateShort(post.publishedAt)}
        </span>
      </span>
    </Link>
  );
}
